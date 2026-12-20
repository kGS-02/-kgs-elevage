"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/Shell";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/useAccount";
import { formatPrice } from "@/lib/format";
import SellerInquiries from "@/components/SellerInquiries";

type Row = {
  id: string; slug: string; title: string; price: number; status: string;
  views_count: number; contact_clicks: number; rejection_reason: string | null;
};

const LABEL: Record<string, string> = {
  draft: "Brouillon", pending: "En attente de validation", active: "En ligne", paused: "En pause",
  reserved: "Réservé", sold: "Vendu", rejected: "Refusée", removed: "Retirée", expired: "Expirée",
};
const ACTIONS: Record<string, [string, string][]> = {
  active: [["paused", "Mettre en pause"], ["reserved", "Réservé"], ["sold", "Vendu"]],
  paused: [["active", "Remettre en ligne"], ["sold", "Vendu"]],
  reserved: [["active", "Remettre en ligne"], ["sold", "Vendu"]],
  rejected: [["pending", "Renvoyer en validation"]],
};
const NOTICES: Record<string, string> = {
  pending: "Annonce envoyée : elle sera visible après validation par l’équipe KGS.",
  active: "Annonce publiée.",
  updated: "Annonce mise à jour (elle peut repasser en validation si le titre ou la description a changé).",
  draft: "Brouillon enregistré.",
  photos: "Annonce créée, mais certaines photos n’ont pas pu être envoyées.",
};

export default function VendrePage() {
  const { loading, profile, store, reload } = useAccount();
  const [rows, setRows] = useState<Row[]>([]);
  const [inquiries, setInquiries] = useState(0);
  const [notice, setNotice] = useState("");
  const uid = profile?.id;

  const load = useCallback(async () => {
    if (!uid) return;
    const db = getSupabase();
    const [l, q] = await Promise.all([
      db.from("listings").select("id,slug,title,price,status,views_count,contact_clicks,rejection_reason")
        .eq("seller_id", uid).order("created_at", { ascending: false }),
      db.from("inquiries").select("id", { count: "exact", head: true }).eq("seller_id", uid),
    ]);
    setRows((l.data ?? []) as Row[]);
    setInquiries(q.count ?? 0);
  }, [uid]);

  useEffect(() => { if (uid && store) load(); }, [uid, store, load]);
  useEffect(() => {
    const ok = new URLSearchParams(window.location.search).get("ok");
    if (ok) setNotice(NOTICES[ok] ?? "");
  }, []);

  async function setStatus(id: string, status: string) {
    const { error } = await getSupabase().from("listings").update({ status }).eq("id", id);
    if (error) setNotice("Action impossible : " + error.message);
    else { setNotice(""); load(); }
  }
  async function remove(id: string) {
    if (!window.confirm("Supprimer définitivement cette annonce ?")) return;
    const db = getSupabase();
    const { data: imgs } = await db.from("listing_images").select("storage_path").eq("listing_id", id);
    const { error } = await db.from("listings").delete().eq("id", id);
    if (error) return setNotice("Suppression impossible : " + error.message);
    if (imgs?.length) await db.storage.from("listing-images").remove(imgs.map((i) => i.storage_path));
    load();
  }
  async function becomeSeller() {
    if (!uid) return;
    await getSupabase().from("profiles").update({ account_type: "seller" }).eq("id", uid);
    reload();
  }

  if (loading || !profile) return <><SiteHeader /><p className="p-6 text-center text-gray-500">Chargement…</p></>;

  const count = (s: string) => rows.filter((r) => r.status === s).length;
  const stats: [string, number][] = [
    ["Annonces", rows.length], ["En ligne", count("active")], ["Vendues", count("sold")],
    ["En attente", count("pending")],
    ["Consultations", rows.reduce((a, r) => a + r.views_count, 0)],
    ["Contacts WhatsApp / appel", rows.reduce((a, r) => a + r.contact_clicks, 0)],
    ["Demandes reçues", inquiries],
  ];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="font-display text-2xl font-bold">Espace vendeur</h1>
        {profile.status === "suspended" && (
          <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">Votre compte est suspendu. Contactez l’équipe KGS.</p>
        )}
        {notice && <p role="status" className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{notice}</p>}

        {profile.account_type !== "seller" ? (
          <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm">Votre compte est un compte acheteur. Vous pouvez aussi vendre avec le même compte.</p>
            <button onClick={becomeSeller} className="btn-gold mt-4">Devenir vendeur</button>
          </div>
        ) : !store ? (
          <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm">Créez votre boutique pour publier vos annonces.</p>
            <Link href="/vendre/boutique" className="btn-gold mt-4">Créer ma boutique</Link>
          </div>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/vendre/nouvelle" className="btn-gold">Publier une annonce</Link>
              <Link href="/vendre/boutique" className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold">Ma boutique</Link>
              <Link href={`/boutique/${store.slug}`} className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold">Voir ma page</Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
              {stats.map(([k, n]) => (
                <div key={k} className="rounded-xl bg-white p-3 shadow-sm">
                  <p className="text-2xl font-bold text-field">{n}</p>
                  <p className="text-xs text-gray-500">{k}</p>
                </div>
              ))}
            </div>

            <SellerInquiries />

            <h2 className="mt-8 font-display text-lg font-bold">Mes annonces</h2>
            {rows.length === 0 && <p className="mt-3 text-sm text-gray-600">Vous n’avez pas encore d’annonce.</p>}
            <ul className="mt-3 space-y-3">
              {rows.map((r) => (
                <li key={r.id} className="rounded-2xl bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      {["active", "reserved", "sold"].includes(r.status)
                        ? <Link href={`/annonces/${r.slug}`} className="font-semibold underline">{r.title}</Link>
                        : <span className="font-semibold">{r.title}</span>}
                      <p className="text-sm text-field">{formatPrice(r.price)}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold">{LABEL[r.status] ?? r.status}</span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">{r.views_count} vues · {r.contact_clicks} contacts</p>
                  {r.status === "rejected" && r.rejection_reason && (
                    <p className="mt-2 text-xs text-red-700">Motif : {r.rejection_reason}</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                    {(ACTIONS[r.status] ?? []).map(([s, label]) => (
                      <button key={s} onClick={() => setStatus(r.id, s)} className="rounded-lg bg-gray-100 px-3 py-2">{label}</button>
                    ))}
                    <Link href={`/vendre/${r.id}/modifier`} className="rounded-lg bg-gray-100 px-3 py-2">Modifier</Link>
                    <button onClick={() => remove(r.id)} className="rounded-lg bg-red-50 px-3 py-2 text-red-700">Supprimer</button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </>
  );
}
