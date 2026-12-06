"use client";

import { useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/Shell";
import { getSupabase } from "@/lib/supabase";
import { normalizePhone } from "@/lib/phone";

export default function MotDePasseOubliePage() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const phone = normalizePhone(String(new FormData(e.currentTarget).get("phone") ?? ""));
    if (!phone) return setError("Numéro invalide. Exemple : 77 123 45 67");
    setBusy(true);
    const { error: err } = await getSupabase().from("password_requests").insert({ phone });
    setBusy(false);
    if (err) return setError(err.message.includes("Trop de demandes") ? err.message : "Envoi impossible. Réessayez.");
    setDone(true);
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-lg px-4 py-8">
        <h1 className="font-display text-2xl font-bold">Mot de passe oublié</h1>
        <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
          {done ? (
            <div className="space-y-3 text-sm">
              <p className="font-semibold">Votre demande a été transmise.</p>
              <p>Si ce numéro correspond à un compte, l’équipe KGS ÉLEVAGE vous contactera sur WhatsApp pour confirmer, puis vous enverra un mot de passe provisoire. Changez-le ensuite dans « Mon compte ».</p>
              <Link href="/connexion" className="btn-gold">Retour à la connexion</Link>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <p className="text-sm text-gray-600">Entrez le numéro de téléphone de votre compte. Vous serez contacté sur WhatsApp pour vérifier votre identité.</p>
              <label className="block text-sm font-medium">Téléphone
                <input name="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="77 123 45 67" className="input mt-1" />
              </label>
              {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <button type="submit" disabled={busy} className="btn-gold w-full">{busy ? "Envoi…" : "Envoyer la demande"}</button>
            </form>
          )}
        </div>
      </main>
    </>
  );
}
