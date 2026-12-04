"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SiteHeader } from "@/components/Shell";
import { getSupabase } from "@/lib/supabase";

type Target = { label: string; listing_id?: string; user_id?: string } | null;
const REASONS = [
  "Fraude ou arnaque", "Annonce déjà vendue", "Contenu inapproprié",
  "Animal ou produit interdit", "Prix ou photos trompeurs", "Autre",
];

function ReportForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const annonce = sp.get("annonce");
  const boutique = sp.get("boutique");
  const [target, setTarget] = useState<Target | undefined>(undefined);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const db = getSupabase();
      if (annonce) {
        const { data } = await db.from("listings").select("id,title").eq("slug", annonce).maybeSingle();
        setTarget(data ? { label: `l’annonce « ${data.title} »`, listing_id: data.id } : null);
      } else if (boutique) {
        const { data } = await db.from("seller_stores").select("owner_id,name").eq("slug", boutique).maybeSingle();
        setTarget(data ? { label: `la boutique « ${data.name} »`, user_id: data.owner_id } : null);
      } else setTarget(null);
    })();
  }, [annonce, boutique]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!target) return;
    setError("");
    const f = new FormData(e.currentTarget);
    const db = getSupabase();
    const { data: { session } } = await db.auth.getSession();
    if (!session) return router.push("/connexion");
    setBusy(true);
    const { error: err } = await db.from("reports").insert({
      reporter_id: session.user.id,
      listing_id: target.listing_id ?? null,
      reported_user_id: target.user_id ?? null,
      reason: String(f.get("reason")),
      details: String(f.get("details") ?? "").trim() || null,
      status: "open",
    });
    setBusy(false);
    if (err) return setError(err.message.includes("Trop de demandes") ? err.message : "Envoi impossible. Réessayez.");
    setDone(true);
  }

  if (target === undefined) return <p className="text-sm text-gray-500">Chargement…</p>;
  if (target === null) return <p className="text-sm">Ouvrez cette page depuis le bouton « Signaler » d’une annonce ou d’une boutique.</p>;
  if (done) {
    return (
      <div className="text-center">
        <p className="font-semibold">Merci, votre signalement a été transmis à l’équipe KGS.</p>
        <Link href="/annonces" className="btn-gold mt-4">Retour aux annonces</Link>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <p className="text-sm">Vous signalez {target.label}.</p>
      <label className="block text-sm font-medium">Motif
        <select name="reason" required className="input mt-1">
          {REASONS.map((r) => <option key={r}>{r}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium">Précisions (facultatif)
        <textarea name="details" rows={4} maxLength={1000} className="input mt-1" />
      </label>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={busy} className="btn-gold w-full">{busy ? "Envoi…" : "Envoyer le signalement"}</button>
      <p className="text-xs text-gray-500">Vous devez être connecté pour signaler.</p>
    </form>
  );
}

export default function SignalerPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-lg px-4 py-8">
        <h1 className="font-display text-2xl font-bold">Signaler</h1>
        <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm"><Suspense fallback={null}><ReportForm /></Suspense></div>
      </main>
    </>
  );
}
