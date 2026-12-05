"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SiteHeader } from "@/components/Shell";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/useAccount";

type Row = {
  id: string; title: string; description: string; price: number; price_type: string; quantity: number; unit: string | null; locality: string | null;
  species: string | null; breed: string | null; sex: string | null; age_months: number | null; weight_kg: number | null;
  health_declared: string | null; vaccinations_declared: string | null; documents_available: string | null;
  category: { slug: string } | null;
};
const ANIMALS = ["volailles", "bovins", "ovins", "caprins", "autres-animaux"];

export default function ModifierPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { loading, profile } = useAccount();
  const [row, setRow] = useState<Row | null | undefined>(undefined);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const uid = profile?.id;

  useEffect(() => {
    if (!uid) return;
    getSupabase().from("listings").select("*,category:categories(slug)").eq("id", id).eq("seller_id", uid).maybeSingle()
      .then(({ data }) => setRow((data as Row | null) ?? null));
  }, [uid, id]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!row) return;
    setError("");
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim();
    const n = (k: string) => (s(k) === "" ? null : Number(s(k)));
    const price = n("price");
    if (s("title").length < 5 || s("description").length < 10) return setError("Titre (5 caractères min.) et description (10 min.) obligatoires.");
    if (price === null || !Number.isFinite(price) || price < 0) return setError("Prix invalide.");
    const animal = !!row.category && ANIMALS.includes(row.category.slug);
    const patch: Record<string, unknown> = {
      title: s("title"), description: s("description"), price: Math.round(price), price_type: s("price_type"),
      quantity: Math.round(n("quantity") ?? 1), unit: s("unit") || null, locality: s("locality") || null,
    };
    if (animal) {
      Object.assign(patch, {
        species: s("species") || null, breed: s("breed") || null, sex: s("sex") || null,
        age_months: n("age_months"), weight_kg: n("weight"), health_declared: s("health") || null,
        vaccinations_declared: s("vaccinations") || null, documents_available: s("documents") || null,
      });
    }
    setBusy(true);
    const { error: err } = await getSupabase().from("listings").update(patch).eq("id", row.id);
    setBusy(false);
    if (err) return setError("Modification impossible : " + err.message);
    router.push("/vendre?ok=updated");
  }

  if (loading || !profile || row === undefined) return <><SiteHeader /><p className="p-6 text-center text-gray-500">Chargement…</p></>;
  if (row === null) return <><SiteHeader /><p className="p-6 text-center">Annonce introuvable.</p></>;

  const animal = !!row.category && ANIMALS.includes(row.category.slug);
  const L = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="block text-sm font-medium">{t}{children}</label>;
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-lg px-4 py-8">
        <h1 className="font-display text-2xl font-bold">Modifier l’annonce</h1>
        <p className="mt-2 text-xs text-gray-500">Pour changer les photos, la catégorie ou le lieu, supprimez l’annonce et republiez-la. Si vous changez le titre ou la description d’une annonce en ligne, elle peut repasser en validation.</p>
        <form onSubmit={onSubmit} className="mt-5 space-y-4 rounded-2xl bg-white p-5 shadow-sm">
          <L t="Titre"><input name="title" defaultValue={row.title} required minLength={5} maxLength={120} className="input mt-1" /></L>
          <L t="Description"><textarea name="description" defaultValue={row.description} rows={5} required minLength={10} maxLength={5000} className="input mt-1" /></L>
          <div className="grid grid-cols-2 gap-3">
            <L t="Prix (FCFA)"><input name="price" type="number" min={0} defaultValue={row.price} required className="input mt-1" /></L>
            <L t="Type de prix">
              <select name="price_type" defaultValue={row.price_type} className="input mt-1">
                <option value="unit">Par unité</option><option value="kg">Par kilogramme</option><option value="lot">Par lot</option>
              </select>
            </L>
            <L t="Quantité"><input name="quantity" type="number" min={0} defaultValue={row.quantity} className="input mt-1" /></L>
            <L t="Unité"><input name="unit" defaultValue={row.unit ?? ""} className="input mt-1" /></L>
          </div>
          <L t="Quartier ou localité"><input name="locality" defaultValue={row.locality ?? ""} maxLength={100} className="input mt-1" /></L>
          {animal && (
            <fieldset className="space-y-4 rounded-xl border border-gray-200 p-4">
              <legend className="px-1 text-sm font-semibold">Caractéristiques de l’animal</legend>
              <div className="grid grid-cols-2 gap-3">
                <L t="Espèce"><input name="species" defaultValue={row.species ?? ""} className="input mt-1" /></L>
                <L t="Race ou variété"><input name="breed" defaultValue={row.breed ?? ""} className="input mt-1" /></L>
                <L t="Sexe">
                  <select name="sex" defaultValue={row.sex ?? ""} className="input mt-1">
                    <option value="">—</option><option value="male">Mâle</option><option value="female">Femelle</option><option value="mixed">Mixte</option>
                  </select>
                </L>
                <L t="Poids (kg)"><input name="weight" type="number" step="0.1" min={0} defaultValue={row.weight_kg ?? ""} className="input mt-1" /></L>
                <L t="Âge (en mois)"><input name="age_months" type="number" min={0} defaultValue={row.age_months ?? ""} className="input mt-1" /></L>
              </div>
              <L t="État sanitaire (déclaré par vous)"><input name="health" defaultValue={row.health_declared ?? ""} className="input mt-1" /></L>
              <L t="Vaccinations (déclarées par vous)"><input name="vaccinations" defaultValue={row.vaccinations_declared ?? ""} className="input mt-1" /></L>
              <L t="Documents disponibles"><input name="documents" defaultValue={row.documents_available ?? ""} className="input mt-1" /></L>
            </fieldset>
          )}
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="btn-gold w-full">{busy ? "Enregistrement…" : "Enregistrer"}</button>
        </form>
      </main>
    </>
  );
}
