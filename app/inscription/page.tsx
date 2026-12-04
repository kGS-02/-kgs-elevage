"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SiteHeader } from "@/components/Shell";
import { getSupabase } from "@/lib/supabase";
import { authEmail, normalizePhone } from "@/lib/phone";

type Opt = { id: number; name: string };

function Select({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void; options: Opt[];
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} disabled={options.length === 0} className="input mt-1">
        <option value="">—</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
    </label>
  );
}

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [type, setType] = useState<"buyer" | "seller">(params.get("type") === "seller" ? "seller" : "buyer");
  const [regions, setRegions] = useState<Opt[]>([]);
  const [departments, setDepartments] = useState<Opt[]>([]);
  const [communes, setCommunes] = useState<Opt[]>([]);
  const [region, setRegion] = useState("");
  const [dept, setDept] = useState("");
  const [commune, setCommune] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getSupabase().from("regions").select("id,name").order("name").then(({ data }) => setRegions(data ?? []));
  }, []);
  useEffect(() => {
    setDept(""); setDepartments([]);
    if (!region) return;
    getSupabase().from("departments").select("id,name").eq("region_id", region).order("name")
      .then(({ data }) => setDepartments(data ?? []));
  }, [region]);
  useEffect(() => {
    setCommune(""); setCommunes([]);
    if (!dept) return;
    getSupabase().from("communes").select("id,name").eq("department_id", dept).order("name")
      .then(({ data }) => setCommunes(data ?? []));
  }, [dept]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const phone = normalizePhone(String(f.get("phone") ?? ""));
    const password = String(f.get("password") ?? "");
    if (!phone) return setError("Numéro invalide. Exemple : 77 123 45 67");
    if (password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    if (password !== f.get("confirm")) return setError("Les mots de passe ne correspondent pas.");
    if (!f.get("terms")) return setError("Vous devez accepter les conditions d’utilisation.");

    setLoading(true);
    const { error: err } = await getSupabase().auth.signUp({
      email: authEmail(phone),
      password,
      options: {
        data: {
          full_name: String(f.get("name") ?? "").trim(),
          phone,
          contact_email: String(f.get("email") ?? "").trim(),
          account_type: type,
          region_id: region,
          department_id: dept,
          commune_id: commune,
          terms_accepted: "true",
        },
      },
    });
    setLoading(false);
    if (err) {
      return setError(
        /registered|already|database/i.test(err.message)
          ? "Ce numéro est déjà inscrit ou les informations sont invalides. Essayez de vous connecter."
          : "Inscription impossible pour le moment. Réessayez."
      );
    }
    router.push("/");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1 text-sm font-semibold">
        {([["buyer", "Acheteur"], ["seller", "Vendeur"]] as const).map(([v, label]) => (
          <button
            key={v} type="button" onClick={() => setType(v)}
            className={`rounded-lg py-2.5 ${type === v ? "bg-ink text-gold" : "text-gray-600"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="block text-sm font-medium">Nom et prénom
        <input name="name" required minLength={2} autoComplete="name" className="input mt-1" />
      </label>
      <label className="block text-sm font-medium">Téléphone
        <input name="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="77 123 45 67" className="input mt-1" />
        <span className="mt-1 block text-xs font-normal text-gray-500">L’indicatif +221 est ajouté automatiquement.</span>
      </label>
      <label className="block text-sm font-medium">E-mail (facultatif)
        <input name="email" type="email" autoComplete="email" className="input mt-1" />
      </label>
      <label className="block text-sm font-medium">Mot de passe
        <input name="password" type="password" required minLength={8} autoComplete="new-password" className="input mt-1" />
      </label>
      <label className="block text-sm font-medium">Confirmer le mot de passe
        <input name="confirm" type="password" required autoComplete="new-password" className="input mt-1" />
      </label>
      <Select label="Région" value={region} onChange={setRegion} options={regions} />
      <Select label="Département" value={dept} onChange={setDept} options={departments} />
      <Select label="Commune" value={commune} onChange={setCommune} options={communes} />
      <label className="flex items-start gap-2 text-sm">
        <input name="terms" type="checkbox" className="mt-1 h-4 w-4 accent-[#C69A38]" />
        <span>
          J’accepte les <Link href="/cgu" className="underline">conditions d’utilisation</Link> et la{" "}
          <Link href="/confidentialite" className="underline">politique de confidentialité</Link>.
        </span>
      </label>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={loading} className="btn-gold w-full">
        {loading ? "Création…" : "Créer mon compte"}
      </button>
      <p className="text-center text-sm">
        Déjà inscrit ? <Link href="/connexion" className="font-semibold underline">Connexion</Link>
      </p>
    </form>
  );
}

export default function InscriptionPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-lg px-4 py-8">
        <h1 className="font-display text-2xl font-bold">Créer un compte</h1>
        <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
          <Suspense fallback={null}><SignupForm /></Suspense>
        </div>
      </main>
    </>
  );
}
