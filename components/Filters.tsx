"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

type Opt = { id: number; name: string };
type Cat = { slug: string; name: string; subcategories: { slug: string; name: string }[] };
type Reg = { id: number; name: string; slug: string };

function Sel({ label, value, onChange, options }: {
  label: string; value: string; onChange: (x: string) => void; options: [string, string][];
}) {
  return (
    <label className="block text-xs font-medium">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} disabled={options.length === 0} className="input mt-1 !py-2">
        <option value="">Tous</option>
        {options.map(([val, name]) => <option key={val} value={val}>{name}</option>)}
      </select>
    </label>
  );
}

export default function Filters() {
  const router = useRouter();
  const sp = useSearchParams();
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(sp.entries()));
  const [cats, setCats] = useState<Cat[]>([]);
  const [regions, setRegions] = useState<Reg[]>([]);
  const [depts, setDepts] = useState<Opt[]>([]);
  const [communes, setCommunes] = useState<Opt[]>([]);
  const set = (patch: Record<string, string>) => setV((p) => ({ ...p, ...patch }));
  const regionId = regions.find((r) => r.slug === v.region)?.id;

  useEffect(() => {
    const db = getSupabase();
    db.from("categories").select("slug,name,subcategories(slug,name)").eq("is_active", true).order("sort_order")
      .then(({ data }) => setCats((data ?? []) as Cat[]));
    db.from("regions").select("id,name,slug").order("name").then(({ data }) => setRegions(data ?? []));
  }, []);
  useEffect(() => {
    setDepts([]);
    if (!regionId) return;
    getSupabase().from("departments").select("id,name").eq("region_id", regionId).order("name")
      .then(({ data }) => setDepts(data ?? []));
  }, [regionId]);
  useEffect(() => {
    setCommunes([]);
    if (!v.departement) return;
    getSupabase().from("communes").select("id,name").eq("department_id", v.departement).order("name")
      .then(({ data }) => setCommunes(data ?? []));
  }, [v.departement]);

  function apply(e: React.FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams();
    Object.entries(v).forEach(([k, val]) => { if (val && k !== "page") p.set(k, val); });
    const s = p.toString();
    router.push(s ? `/annonces?${s}` : "/annonces");
  }

  const subs = cats.find((c) => c.slug === v.categorie)?.subcategories ?? [];
  const num = (key: string, label: string) => (
    <label className="block text-xs font-medium">
      {label}
      <input type="number" inputMode="numeric" min={0} value={v[key] ?? ""} onChange={(e) => set({ [key]: e.target.value })} className="input mt-1 !py-2" />
    </label>
  );

  return (
    <form onSubmit={apply} className="space-y-3 p-4">
      <input
        type="search" value={v.q ?? ""} onChange={(e) => set({ q: e.target.value })}
        placeholder="Rechercher…" aria-label="Rechercher" className="input"
      />
      <div className="grid grid-cols-2 gap-3">
        <Sel label="Catégorie" value={v.categorie ?? ""} onChange={(x) => set({ categorie: x, sous_categorie: "" })} options={cats.map((c) => [c.slug, c.name])} />
        <Sel label="Sous-catégorie" value={v.sous_categorie ?? ""} onChange={(x) => set({ sous_categorie: x })} options={subs.map((s) => [s.slug, s.name])} />
        <Sel label="Région" value={v.region ?? ""} onChange={(x) => set({ region: x, departement: "", commune: "" })} options={regions.map((r) => [r.slug, r.name])} />
        <Sel label="Département" value={v.departement ?? ""} onChange={(x) => set({ departement: x, commune: "" })} options={depts.map((d) => [String(d.id), d.name])} />
        <Sel label="Commune" value={v.commune ?? ""} onChange={(x) => set({ commune: x })} options={communes.map((c) => [String(c.id), c.name])} />
        <Sel label="Type de vendeur" value={v.vendeur ?? ""} onChange={(x) => set({ vendeur: x })} options={[["pro", "Boutique professionnelle"], ["free", "Boutique standard"]]} />
        {num("prix_min", "Prix min. (FCFA)")}
        {num("prix_max", "Prix max. (FCFA)")}
        {num("quantite", "Quantité minimale")}
        <Sel label="Publiée depuis" value={v.date ?? ""} onChange={(x) => set({ date: x })} options={[["1", "24 heures"], ["7", "7 jours"], ["30", "30 jours"]]} />
      </div>
      <div className="flex gap-2">
        <button type="submit" className="btn-gold flex-1">Appliquer</button>
        <button type="button" onClick={() => { setV({}); router.push("/annonces"); }} className="rounded-xl border border-gray-300 px-4 text-sm font-semibold">
          Réinitialiser
        </button>
      </div>
    </form>
  );
}
