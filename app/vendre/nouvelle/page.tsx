"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/Shell";
import GeoFields, { type Geo } from "@/components/GeoFields";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/useAccount";
import { compressImage } from "@/lib/images";
import { randomSuffix, slugify } from "@/lib/slug";

type Cat = { id: number; slug: string; name: string; subcategories: { id: number; name: string }[] };
const ANIMALS = ["volailles", "bovins", "ovins", "caprins", "autres-animaux"];

export default function NouvelleAnnoncePage() {
  const router = useRouter();
  const { loading, profile, store } = useAccount();
  const [cats, setCats] = useState<Cat[]>([]);
  const [catId, setCatId] = useState("");
  const [geo, setGeo] = useState<Geo>({ region: "", dept: "", commune: "" });
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getSupabase().from("categories").select("id,slug,name,subcategories(id,name)").eq("is_active", true).order("sort_order")
      .then(({ data }) => setCats((data ?? []) as Cat[]));
  }, []);
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);

  const cat = cats.find((c) => String(c.id) === catId);
  const isAnimal = !!cat && ANIMALS.includes(cat.slug);

  function setPicked(next: File[]) {
    setFiles(next);
    setPreviews(next.map((f) => URL.createObjectURL(f)));
  }
  function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    setPicked([...files, ...Array.from(e.target.files ?? [])].slice(0, 8));
    e.target.value = "";
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!profile || !store) return;
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim();
    const n = (k: string) => (s(k) === "" ? null : Number(s(k)));
    const price = n("price");
    const quantity = n("quantity") ?? 1;
    if (s("title").length < 5) return setError("Le titre doit contenir au moins 5 caractères.");
    if (!catId) return setError("Choisissez une catégorie.");
    if (!geo.region) return setError("Choisissez la région.");
    if (price === null || !Number.isFinite(price) || price < 0) return setError("Prix invalide.");
    if (!Number.isFinite(quantity) || quantity < 0) return setError("Quantité invalide.");
    if (s("description").length < 10) return setError("Ajoutez une description (10 caractères minimum).");
    if (files.length === 0) return setError("Ajoutez au moins une photo.");

    setBusy(true);
    const db = getSupabase();
    const age = n("age");
    const { data: listing, error: err } = await db.from("listings").insert({
      seller_id: profile.id,
      store_id: store.id,
      title: s("title"),
      slug: `${slugify(s("title")).slice(0, 60).replace(/-+$/, "")}-${randomSuffix()}`,
      description: s("description"),
      category_id: Number(catId),
      subcategory_id: s("subcategory") ? Number(s("subcategory")) : null,
      price: Math.round(price),
      price_type: s("price_type") || "unit",
      quantity: Math.round(quantity),
      unit: s("unit") || null,
      region_id: Number(geo.region),
      department_id: geo.dept ? Number(geo.dept) : null,
      commune_id: geo.commune ? Number(geo.commune) : null,
      locality: s("locality") || null,
      species: isAnimal ? s("species") || null : null,
      breed: isAnimal ? s("breed") || null : null,
      sex: isAnimal ? s("sex") || null : null,
      age_months: isAnimal && age !== null ? Math.round(s("age_unit") === "years" ? age * 12 : age) : null,
      weight_kg: isAnimal ? n("weight") : null,
      health_declared: isAnimal ? s("health") || null : null,
      vaccinations_declared: isAnimal ? s("vaccinations") || null : null,
      documents_available: isAnimal ? s("documents") || null : null,
      status: "pending",
    }).select("id,status").single();

    if (err || !listing) {
      setBusy(false);
      return setError(err?.message.includes("Trop de demandes") ? err.message : "Publication impossible : " + (err?.message ?? "erreur"));
    }

    let failed = 0;
    for (let i = 0; i < files.length; i++) {
      try {
        const blob = await compressImage(files[i]);
        const path = `${profile.id}/${listing.id}/${i}.jpg`;
        const up = await db.storage.from("listing-images").upload(path, blob, { contentType: "image/jpeg" });
        if (up.error) throw up.error;
        const ins = await db.from("listing_images").insert({ listing_id: listing.id, storage_path: path, position: i });
        if (ins.error) throw ins.error;
      } catch {
        failed++;
      }
    }
    setBusy(false);
    router.push(`/vendre?ok=${failed ? "photos" : listing.status}`);
  }

  if (loading || !profile) return <><SiteHeader /><p className="p-6 text-center text-gray-500">Chargement…</p></>;
  if (profile.account_type !== "seller" || !store) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-lg px-4 py-8 text-center">
          <p className="text-sm">Pour publier, vous devez être vendeur et avoir créé votre boutique.</p>
          <Link href="/vendre" className="btn-gold mt-4">Aller à mon espace vendeur</Link>
        </main>
      </>
    );
  }

  const L = ({ t, children }: { t: string; children: React.ReactNode }) => (
    <label className="block text-sm font-medium">{t}{children}</label>
  );

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-lg px-4 py-8">
        <h1 className="font-display text-2xl font-bold">Publier une annonce</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-2xl bg-white p-5 shadow-sm">
          <L t="Titre"><input name="title" required minLength={5} maxLength={120} className="input mt-1" /></L>
          <L t="Catégorie">
            <select value={catId} onChange={(e) => setCatId(e.target.value)} className="input mt-1">
              <option value="">—</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </L>
          {cat && cat.subcategories.length > 0 && (
            <L t="Sous-catégorie">
              <select name="subcategory" className="input mt-1">
                <option value="">—</option>
                {cat.subcategories.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </L>
          )}
          <div className="grid grid-cols-2 gap-3">
            <L t="Prix (FCFA)"><input name="price" type="number" inputMode="numeric" min={0} required className="input mt-1" /></L>
            <L t="Type de prix">
              <select name="price_type" className="input mt-1">
                <option value="unit">Par unité</option><option value="kg">Par kilogramme</option><option value="lot">Par lot</option>
              </select>
            </L>
            <L t="Quantité"><input name="quantity" type="number" inputMode="numeric" min={0} defaultValue={1} className="input mt-1" /></L>
            <L t="Unité"><input name="unit" placeholder="têtes, kg, sacs…" className="input mt-1" /></L>
          </div>
          <GeoFields value={geo} onChange={setGeo} />
          <L t="Quartier ou localité (facultatif)"><input name="locality" maxLength={100} placeholder="Ex. : Thiaroye, Keur Mbaye Fall…" className="input mt-1" /></L>
          <L t="Description"><textarea name="description" rows={5} required minLength={10} maxLength={5000} className="input mt-1" /></L>

          {isAnimal && (
            <fieldset className="space-y-4 rounded-xl border border-gray-200 p-4">
              <legend className="px-1 text-sm font-semibold">Caractéristiques de l’animal</legend>
              <div className="grid grid-cols-2 gap-3">
                <L t="Espèce"><input name="species" className="input mt-1" /></L>
                <L t="Race ou variété"><input name="breed" className="input mt-1" /></L>
                <L t="Sexe">
                  <select name="sex" className="input mt-1">
                    <option value="">—</option><option value="male">Mâle</option><option value="female">Femelle</option><option value="mixed">Mixte</option>
                  </select>
                </L>
                <L t="Poids (kg)"><input name="weight" type="number" step="0.1" min={0} inputMode="decimal" className="input mt-1" /></L>
                <L t="Âge"><input name="age" type="number" min={0} inputMode="numeric" className="input mt-1" /></L>
                <L t="Unité d’âge">
                  <select name="age_unit" className="input mt-1"><option value="months">Mois</option><option value="years">Ans</option></select>
                </L>
              </div>
              <L t="État sanitaire (déclaré par vous)"><input name="health" className="input mt-1" /></L>
              <L t="Vaccinations (déclarées par vous)"><input name="vaccinations" className="input mt-1" /></L>
              <L t="Documents disponibles"><input name="documents" className="input mt-1" /></L>
              <p className="text-xs text-gray-500">Ces informations sont des déclarations de votre part, pas un certificat vétérinaire officiel.</p>
            </fieldset>
          )}

          <div>
            <p className="text-sm font-medium">Photos ({files.length}/8)</p>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {previews.map((src, i) => (
                <div key={src} className="relative aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`Photo ${i + 1}`} className="h-full w-full rounded-lg object-cover" />
                  <button type="button" aria-label="Retirer la photo" onClick={() => setPicked(files.filter((_, j) => j !== i))}
                    className="absolute right-1 top-1 rounded-full bg-ink px-1.5 text-xs text-white">×</button>
                </div>
              ))}
            </div>
            {files.length < 8 && (
              <input type="file" accept="image/*" multiple onChange={onFiles} className="mt-2 block w-full text-sm" />
            )}
            <p className="mt-1 text-xs text-gray-500">Les photos sont réduites automatiquement avant l’envoi.</p>
          </div>

          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="btn-gold w-full">{busy ? "Envoi en cours…" : "Publier l’annonce"}</button>
          <p className="text-center text-xs text-gray-500">L’annonce peut être soumise à validation avant d’apparaître en ligne.</p>
        </form>
      </main>
    </>
  );
}
