"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

export type Geo = { region: string; dept: string; commune: string };
type Opt = { id: number; name: string };

function Sel({ label, value, onChange, options }: {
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

// Région → département → commune (listes issues de la base, jamais codées en dur).
export default function GeoFields({ value, onChange }: { value: Geo; onChange: (g: Geo) => void }) {
  const [regions, setRegions] = useState<Opt[]>([]);
  const [depts, setDepts] = useState<Opt[]>([]);
  const [communes, setCommunes] = useState<Opt[]>([]);

  useEffect(() => {
    getSupabase().from("regions").select("id,name").order("name").then(({ data }) => setRegions(data ?? []));
  }, []);
  useEffect(() => {
    setDepts([]);
    if (!value.region) return;
    getSupabase().from("departments").select("id,name").eq("region_id", value.region).order("name")
      .then(({ data }) => setDepts(data ?? []));
  }, [value.region]);
  useEffect(() => {
    setCommunes([]);
    if (!value.dept) return;
    getSupabase().from("communes").select("id,name").eq("department_id", value.dept).order("name")
      .then(({ data }) => setCommunes(data ?? []));
  }, [value.dept]);

  return (
    <>
      <Sel label="Région" value={value.region} onChange={(r) => onChange({ region: r, dept: "", commune: "" })} options={regions} />
      <Sel label="Département" value={value.dept} onChange={(d) => onChange({ ...value, dept: d, commune: "" })} options={depts} />
      <Sel label="Commune" value={value.commune} onChange={(c) => onChange({ ...value, commune: c })} options={communes} />
    </>
  );
}
