"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/Shell";
import { getSupabase } from "@/lib/supabase";
import { authEmail, normalizePhone } from "@/lib/phone";

export default function ConnexionPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const id = String(f.get("phone") ?? "").trim();
    const isEmail = id.includes("@");
    const phone = isEmail ? null : normalizePhone(id);
    if (!isEmail && !phone) return setError("Numéro invalide. Exemple : 77 123 45 67");
    setLoading(true);
    const { error: err } = await getSupabase().auth.signInWithPassword({
      email: isEmail ? id : authEmail(phone!),
      password: String(f.get("password") ?? ""),
    });
    setLoading(false);
    if (err) return setError("Numéro ou mot de passe incorrect.");
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-lg px-4 py-8">
        <h1 className="font-display text-2xl font-bold">Connexion</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-2xl bg-white p-5 shadow-sm">
          <label className="block text-sm font-medium">Téléphone (ou e-mail administrateur)
            <input name="phone" type="text" required autoComplete="username" placeholder="77 123 45 67" className="input mt-1" />
          </label>
          <label className="block text-sm font-medium">Mot de passe
            <input name="password" type="password" required autoComplete="current-password" className="input mt-1" />
          </label>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={loading} className="btn-gold w-full">
            {loading ? "Connexion…" : "Se connecter"}
          </button>
          <p className="text-center text-sm">
            <Link href="/mot-de-passe-oublie" className="underline">Mot de passe oublié ?</Link>
          </p>
          <p className="text-center text-sm">
            Pas encore de compte ? <Link href="/inscription" className="font-semibold underline">Créer un compte</Link>
          </p>
        </form>
      </main>
    </>
  );
}
