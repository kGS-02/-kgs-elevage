"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/Shell";
import GeoFields, { type Geo } from "@/components/GeoFields";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/useAccount";
import { normalizePhone } from "@/lib/phone";
import { slugify } from "@/lib/slug";

export default function BoutiquePage() {
  const router = useRouter();
  const { loading, profile, store } = useAccount();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [phone, setPhone] = useState("");
  const [geo, setGeo] = useState<Geo>({ region: "", dept: "", commune: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!store) return;
    setName(store.name); setSlug(store.slug); setSlugTouched(true);
    setDescription(store.description ?? ""); setWhatsapp(store.whatsapp); setPhone(store.phone ?? "");
    setGeo({ region: String(store.region_id ?? ""), dept: String(store.department_id ?? ""), commune: String(store.commune_id ?? "") });
  }, [store]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!profile) return;
    const wa = normalizePhone(whatsapp);
    const ph = phone.trim() ? normalizePhone(phone) : null;
    if (name.trim().length < 2) return setError("Indiquez le nom de votre boutique.");
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return setError("Adresse invalide : lettres minuscules, chiffres et tirets seulement.");
    if (!wa) return setError("Numéro WhatsApp invalide. Exemple : 77 123 45 67");
    if (phone.trim() && !ph) return setError("Numéro de téléphone invalide.");

    const payload = {
      name: name.trim(), slug, description: description.trim() || null, whatsapp: wa, phone: ph,
      region_id: geo.region ? Number(geo.region) : null,
      department_id: geo.dept ? Number(geo.dept) : null,
      commune_id: geo.commune ? Number(geo.commune) : null,
    };
    setBusy(true);
    const db = getSupabase();
    const { error: err } = store
      ? await db.from("seller_stores").update(payload).eq("id", store.id)
      : await db.from("seller_stores").insert({ ...payload, owner_id: profile.id });
    setBusy(false);
    if (err) {
      return setError(err.code === "23505" ? "Cette adresse est déjà prise. Choisissez-en une autre." : "Enregistrement impossible : " + err.message);
    }
    router.push("/vendre");
  }

  if (loading || !profile) return <><SiteHeader /><p className="p-6 text-center text-gray-500">Chargement…</p></>;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-lg px-4 py-8">
        <h1 className="font-display text-2xl font-bold">{store ? "Ma boutique" : "Créer ma boutique"}</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-2xl bg-white p-5 shadow-sm">
          <label className="block text-sm font-medium">Nom commercial
            <input
              value={name} required className="input mt-1"
              onChange={(e) => { setName(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }}
            />
          </label>
          <label className="block text-sm font-medium">Adresse de la boutique
            <input
              value={slug} required className="input mt-1"
              onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)); }}
            />
            <span className="mt-1 block break-all text-xs font-normal text-gray-500">/boutique/{slug || "nom-de-la-boutique"}</span>
          </label>
          <label className="block text-sm font-medium">Présentation de votre activité
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={1000} className="input mt-1" />
          </label>
          <label className="block text-sm font-medium">Numéro WhatsApp
            <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} type="tel" inputMode="tel" required placeholder="77 123 45 67" className="input mt-1" />
          </label>
          <label className="block text-sm font-medium">Téléphone (si différent)
            <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" className="input mt-1" />
          </label>
          <GeoFields value={geo} onChange={setGeo} />
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="btn-gold w-full">{busy ? "Enregistrement…" : "Enregistrer"}</button>
        </form>
      </main>
    </>
  );
}
