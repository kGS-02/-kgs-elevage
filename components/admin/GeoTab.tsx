"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { logAdmin } from "@/lib/adminLog";
import { slugify } from "@/lib/slug";

type Opt = { id: number; name: string };

// Départements et communes : à importer depuis une source officielle (ANSD), un nom par ligne.
export default function GeoTab({ uid }: { uid: string }) {
  const [regions, setRegions] = useState<Opt[]>([]);
  const [region, setRegion] = useState("");
  const [depts, setDepts] = useState<Opt[]>([]);
  const [dept, setDept] = useState("");
  const [communes, setCommunes] = useState<Opt[]>([]);
  const [bulkD, setBulkD] = useState("");
  const [bulkC, setBulkC] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    getSupabase().from("regions").select("id,name").order("name").then(({ data }) => setRegions(data ?? []));
  }, []);
  const loadDepts = useCallback(async () => {
    setDepts([]); setDept("");
    if (!region) return;
    const { data } = await getSupabase().from("departments").select("id,name").eq("region_id", region).order("name");
    setDepts(data ?? []);
  }, [region]);
  const loadCommunes = useCallback(async () => {
    setCommunes([]);
    if (!dept) return;
    const { data } = await getSupabase().from("communes").select("id,name").eq("department_id", dept).order("name").limit(500);
    setCommunes(data ?? []);
  }, [dept]);
  useEffect(() => { loadDepts(); }, [loadDepts]);
  useEffect(() => { loadCommunes(); }, [loadCommunes]);

  const lines = (t: string) => Array.from(new Set(t.split("\n").map((x) => x.trim()).filter(Boolean)));

  async function addDepts() {
    const rows = lines(bulkD).map((name) => ({ region_id: Number(region), name, slug: slugify(name) }));
    if (!rows.length) return;
    const { error } = await getSupabase().from("departments").upsert(rows, { onConflict: "region_id,slug", ignoreDuplicates: true });
    if (error) return setMsg(error.message);
    await logAdmin(uid, "departments_added", "departments", region, { count: rows.length });
    setMsg(""); setBulkD("");
    const keep = region; setRegion(""); setTimeout(() => setRegion(keep), 0);
  }
  async function addCommunes() {
    const rows = lines(bulkC).map((name) => ({ department_id: Number(dept), name, slug: slugify(name) }));
    if (!rows.length) return;
    const { error } = await getSupabase().from("communes").upsert(rows, { onConflict: "department_id,slug", ignoreDuplicates: true });
    if (error) return setMsg(error.message);
    await logAdmin(uid, "communes_added", "communes", dept, { count: rows.length });
    setMsg(""); setBulkC(""); loadCommunes();
  }
  async function del(table: "departments" | "communes", item: Opt) {
    if (!window.confirm(`Supprimer « ${item.name} » ?`)) return;
    const { error } = await getSupabase().from(table).delete().eq("id", item.id);
    if (error) return setMsg(error.code === "23503" ? "Élément encore utilisé (communes, comptes ou annonces)." : error.message);
    await logAdmin(uid, "geo_deleted", table, String(item.id), { name: item.name });
    setMsg("");
    if (table === "departments") { const keep = region; setRegion(""); setTimeout(() => setRegion(keep), 0); } else loadCommunes();
  }

  const chip = "flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-sm shadow-sm";
  return (
    <div className="space-y-4">
      {msg && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
      <label className="block text-sm font-medium">Région
        <select value={region} onChange={(e) => setRegion(e.target.value)} className="input mt-1">
          <option value="">—</option>
          {regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </label>
      {region && (
        <>
          <p className="text-sm text-gray-600">{depts.length} département(s)</p>
          <ul className="grid gap-2 md:grid-cols-2">
            {depts.map((d) => (
              <li key={d.id} className={chip}>{d.name}
                <button onClick={() => del("departments", d)} className="text-xs font-semibold text-red-700">Supprimer</button>
              </li>
            ))}
          </ul>
          <textarea value={bulkD} onChange={(e) => setBulkD(e.target.value)} rows={3} placeholder="Ajouter des départements (un par ligne)" className="input" />
          <button onClick={addDepts} className="btn-gold">Ajouter les départements</button>

          <label className="block text-sm font-medium">Département
            <select value={dept} onChange={(e) => setDept(e.target.value)} className="input mt-1">
              <option value="">—</option>
              {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
        </>
      )}
      {dept && (
        <>
          <p className="text-sm text-gray-600">{communes.length} commune(s)</p>
          <ul className="grid gap-2 md:grid-cols-2">
            {communes.map((c) => (
              <li key={c.id} className={chip}>{c.name}
                <button onClick={() => del("communes", c)} className="text-xs font-semibold text-red-700">Supprimer</button>
              </li>
            ))}
          </ul>
          <textarea value={bulkC} onChange={(e) => setBulkC(e.target.value)} rows={4} placeholder="Ajouter des communes (une par ligne)" className="input" />
          <button onClick={addCommunes} className="btn-gold">Ajouter les communes</button>
        </>
      )}
    </div>
  );
}
