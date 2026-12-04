"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { logAdmin } from "@/lib/adminLog";
import { formatPrice, imageUrl } from "@/lib/format";

type Row = {
  id: string; slug: string; title: string; description: string; price: number; status: string; seller_id: string;
  store?: { name: string } | null; category?: { name: string } | null; region?: { name: string } | null;
  listing_images?: { storage_path: string; position: number }[];
};
type Offer = { code: string; name: string; price_fcfa: number; duration_days: number };
const STATUSES: [string, string][] = [
  ["pending", "En attente"], ["active", "En ligne"], ["rejected", "Refusées"], ["paused", "En pause"],
  ["reserved", "Réservées"], ["sold", "Vendues"], ["removed", "Retirées"],
];

export default function ListingsTab({ uid, onChange }: { uid: string; onChange: () => void }) {
  const [status, setStatus] = useState("pending");
  const [rows, setRows] = useState<Row[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await getSupabase().from("listings")
      .select("id,slug,title,description,price,status,seller_id,store:seller_stores(name),category:categories(name),region:regions(name),listing_images(storage_path,position)")
      .eq("status", status).order("created_at", { ascending: false }).limit(50);
    if (error) setMsg(error.message); else setRows((data ?? []) as unknown as Row[]);
  }, [status]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    getSupabase().from("offers").select("code,name,price_fcfa,duration_days").in("kind", ["featured", "premium"]).eq("is_active", true)
      .then(({ data }) => setOffers(data ?? []));
  }, []);

  async function update(r: Row, patch: Record<string, unknown>, action: string) {
    const { error } = await getSupabase().from("listings").update(patch).eq("id", r.id);
    if (error) return setMsg(error.message);
    await logAdmin(uid, action, "listings", r.id, patch);
    setMsg(""); load(); onChange();
  }
  function refuse(r: Row) {
    const reason = window.prompt("Motif du refus (visible par le vendeur) :");
    if (reason) update(r, { status: "rejected", rejection_reason: reason }, "listing_rejected");
  }
  async function remove(r: Row) {
    if (!window.confirm("Supprimer définitivement cette annonce (fraude) ?")) return;
    const db = getSupabase();
    const { error } = await db.from("listings").delete().eq("id", r.id);
    if (error) return setMsg(error.message);
    const paths = (r.listing_images ?? []).map((i) => i.storage_path);
    if (paths.length) await db.storage.from("listing-images").remove(paths);
    await logAdmin(uid, "listing_deleted", "listings", r.id, { title: r.title });
    load(); onChange();
  }
  async function sponsor(r: Row, code: string) {
    const o = offers.find((x) => x.code === code);
    if (!o || !window.confirm(`Paiement de ${o.price_fcfa} FCFA reçu pour « ${o.name} » ?`)) return;
    const db = getSupabase();
    const start = new Date();
    const end = new Date(start.getTime() + o.duration_days * 86_400_000);
    const promo = await db.from("promotions").insert({
      listing_id: r.id, offer_code: o.code, starts_at: start.toISOString(), ends_at: end.toISOString(), status: "active", created_by: uid,
    }).select("id").single();
    if (promo.error) return setMsg(promo.error.message);
    const pay = await db.from("payment_records").insert({
      user_id: r.seller_id, promotion_id: promo.data.id, amount_fcfa: o.price_fcfa, method: "manual",
      status: "confirmed", confirmed_by: uid, confirmed_at: start.toISOString(),
    });
    if (pay.error) return setMsg(pay.error.message);
    await update(r, { is_featured: true, featured_until: end.toISOString() }, "listing_sponsored");
  }

  return (
    <div>
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="input !w-auto !py-2" aria-label="Statut">
        {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      {msg && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
      {rows.length === 0 && <p className="mt-4 text-sm text-gray-600">Aucune annonce dans ce statut.</p>}
      <ul className="mt-4 space-y-3">
        {rows.map((r) => {
          const img = [...(r.listing_images ?? [])].sort((a, b) => a.position - b.position)[0];
          return (
            <li key={r.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex gap-3">
                {img && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl(img.storage_path)} alt="" loading="lazy" className="h-20 w-20 shrink-0 rounded-lg object-cover" />
                )}
                <div className="min-w-0">
                  <p className="font-semibold">{r.title}</p>
                  <p className="text-sm text-field">{formatPrice(r.price)}</p>
                  <p className="text-xs text-gray-500">{r.store?.name} · {r.category?.name} · {r.region?.name}</p>
                </div>
              </div>
              <p className="mt-2 line-clamp-3 text-sm text-gray-700">{r.description}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                {r.status !== "active" && <button onClick={() => update(r, { status: "active", rejection_reason: null }, "listing_approved")} className="rounded-lg bg-field px-3 py-2 text-white">Valider</button>}
                {r.status !== "rejected" && <button onClick={() => refuse(r)} className="rounded-lg bg-gray-100 px-3 py-2">Refuser</button>}
                {r.status !== "removed" && <button onClick={() => update(r, { status: "removed" }, "listing_removed")} className="rounded-lg bg-gray-100 px-3 py-2">Retirer</button>}
                {r.status === "active" && offers.length > 0 && (
                  <select aria-label="Sponsoriser" defaultValue="" onChange={(e) => { if (e.target.value) sponsor(r, e.target.value); e.target.value = ""; }}
                    className="rounded-lg bg-amber-50 px-2 py-2">
                    <option value="">Sponsoriser…</option>
                    {offers.map((o) => <option key={o.code} value={o.code}>{o.name} ({o.price_fcfa} F)</option>)}
                  </select>
                )}
                <button onClick={() => remove(r)} className="rounded-lg bg-red-50 px-3 py-2 text-red-700">Supprimer</button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
