"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import { formatDate } from "@/lib/format";

type L = { title: string; slug: string };
type Row = { id: string; message: string; status: string; created_at: string; listing?: L | L[] | null };
const LABEL: Record<string, string> = {
  new: "Envoyée", read: "Lue par le vendeur", answered: "Le vendeur a répondu", closed: "Clôturée",
};

export default function MyInquiries() {
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    (async () => {
      const db = getSupabase();
      const { data: { session } } = await db.auth.getSession();
      if (!session) return;
      const { data } = await db.from("inquiries")
        .select("id,message,status,created_at,listing:listings(title,slug)")
        .eq("buyer_id", session.user.id).order("created_at", { ascending: false }).limit(20);
      setRows((data ?? []) as unknown as Row[]);
    })();
  }, []);

  if (rows === null) return null;
  return (
    <section className="mt-8">
      <h2 className="font-display text-lg font-bold">Mes demandes de renseignements</h2>
      {rows.length === 0 && <p className="mt-3 text-sm text-gray-600">Aucune demande pour le moment. Ouvrez une annonce pour poser une question au vendeur.</p>}
      <ul className="mt-3 space-y-3">
        {rows.map((r) => {
          const listing = Array.isArray(r.listing) ? r.listing[0] : r.listing;
          return (
            <li key={r.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                {listing
                  ? <Link href={`/annonces/${listing.slug}`} className="font-semibold underline">{listing.title}</Link>
                  : <span className="font-semibold">Annonce indisponible</span>}
                <span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold">{LABEL[r.status] ?? r.status}</span>
              </div>
              <p className="mt-1 text-xs text-gray-500">{formatDate(r.created_at)}</p>
              <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm text-gray-800">{r.message}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
