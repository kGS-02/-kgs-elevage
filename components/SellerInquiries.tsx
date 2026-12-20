"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { formatDate } from "@/lib/format";

type L = { title: string; slug: string };
type Row = {
  id: string; message: string; status: string; created_at: string;
  buyer_name: string | null; buyer_phone: string | null; listing?: L | L[] | null;
};
const LABEL: Record<string, string> = { new: "Nouvelle", read: "Lue", answered: "Répondue" };

export default function SellerInquiries() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const db = getSupabase();
    const { data: { session } } = await db.auth.getSession();
    if (!session) return;
    const { data, error } = await db.from("inquiries")
      .select("id,message,status,created_at,buyer_name,buyer_phone,listing:listings(title,slug)")
      .eq("seller_id", session.user.id).neq("status", "closed")
      .order("created_at", { ascending: false }).limit(30);
    if (error) setMsg(error.message); else setRows((data ?? []) as unknown as Row[]);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function setStatus(id: string, status: string) {
    const { error } = await getSupabase().from("inquiries").update({ status }).eq("id", id);
    if (error) setMsg(error.message); else load();
  }

  if (rows === null && !msg) return null;
  const list = rows ?? [];
  const fresh = list.filter((r) => r.status === "new").length;

  return (
    <section className="mt-8">
      <h2 className="font-display text-lg font-bold">
        Demandes reçues
        {fresh > 0 && <span className="ml-2 rounded-full bg-gold px-2.5 py-0.5 align-middle text-xs font-bold text-ink">{fresh} nouvelle{fresh > 1 ? "s" : ""}</span>}
      </h2>
      {msg && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
      {list.length === 0 && !msg && <p className="mt-3 text-sm text-gray-600">Aucune demande en cours.</p>}
      <ul className="mt-3 space-y-3">
        {list.map((r) => {
          const listing = Array.isArray(r.listing) ? r.listing[0] : r.listing;
          const name = r.buyer_name ?? "Un acheteur";
          const wa = r.buyer_phone
            ? `https://wa.me/${r.buyer_phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Bonjour ${name}, je vous réponds au sujet de votre demande pour « ${listing?.title ?? "mon annonce"} » sur KGS ÉLEVAGE.`)}`
            : null;
          return (
            <li key={r.id} className={`rounded-2xl bg-white p-4 shadow-sm ${r.status === "new" ? "ring-2 ring-gold" : ""}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{name}</p>
                  <p className="text-xs text-gray-500">{r.buyer_phone ?? "Téléphone non renseigné"} · {formatDate(r.created_at)}</p>
                </div>
                <span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold">{LABEL[r.status] ?? r.status}</span>
              </div>
              {listing && <p className="mt-2 text-xs text-gray-600">À propos de : {listing.title}</p>}
              <p className="mt-2 whitespace-pre-line text-sm text-gray-800">{r.message}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => setStatus(r.id, "answered")}
                    className="rounded-lg bg-field px-3 py-2 text-white">Répondre sur WhatsApp</a>
                )}
                {r.buyer_phone && <a href={`tel:${r.buyer_phone}`} className="rounded-lg bg-gray-100 px-3 py-2">Appeler</a>}
                {r.status === "new" && <button onClick={() => setStatus(r.id, "read")} className="rounded-lg bg-gray-100 px-3 py-2">Marquer comme lue</button>}
                <button onClick={() => setStatus(r.id, "closed")} className="rounded-lg bg-gray-100 px-3 py-2">Clôturer</button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
