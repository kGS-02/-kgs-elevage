"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";

type Props = { listingId: string; sellerId: string; title: string; sold: boolean };

export default function InquiryForm({ listingId, sellerId, title, sold }: Props) {
  const [uid, setUid] = useState<string | null | undefined>(undefined);
  const [message, setMessage] = useState(`Bonjour, votre annonce « ${title} » est-elle toujours disponible ? Pouvez-vous m’en dire plus ?`);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getSupabase().auth.getSession().then(({ data }) => setUid(data.session?.user.id ?? null));
  }, []);

  if (sold || uid === undefined || uid === sellerId) return null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const text = message.trim();
    if (text.length < 3) return setError("Écrivez votre message (3 caractères minimum).");
    setBusy(true);
    const { error: err } = await getSupabase().from("inquiries").insert({
      listing_id: listingId, buyer_id: uid, seller_id: sellerId, message: text,
    });
    setBusy(false);
    if (err) return setError(err.message.includes("Trop de demandes") ? err.message : "Envoi impossible. Réessayez.");
    setSent(true);
  }

  return (
    <section className="mt-8 rounded-2xl bg-white p-5 shadow-sm" aria-label="Demande de renseignements">
      <h2 className="font-display text-lg font-bold">Poser une question au vendeur</h2>
      {!uid ? (
        <p className="mt-2 text-sm text-gray-700">
          Pour envoyer une demande, <Link href="/connexion" className="font-semibold underline">connectez-vous</Link> ou{" "}
          <Link href="/inscription" className="font-semibold underline">créez un compte gratuit</Link>.
        </p>
      ) : sent ? (
        <p className="mt-2 text-sm font-semibold text-field">Votre demande a été envoyée. Le vendeur vous répondra directement. Retrouvez-la dans « Mon compte ».</p>
      ) : (
        <form onSubmit={onSubmit} className="mt-3 space-y-3">
          <textarea
            value={message} onChange={(e) => setMessage(e.target.value)}
            rows={4} maxLength={1000} className="input" aria-label="Votre message"
          />
          <p className="text-xs text-gray-500">Votre nom et votre numéro de téléphone seront transmis au vendeur pour qu’il puisse vous répondre.</p>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="btn-gold w-full">{busy ? "Envoi…" : "Envoyer ma demande"}</button>
        </form>
      )}
    </section>
  );
}
