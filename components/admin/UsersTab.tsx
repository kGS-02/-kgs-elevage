"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { logAdmin } from "@/lib/adminLog";

type Row = {
  id: string; full_name: string; phone: string | null; email: string | null; account_type: string; status: string;
  region?: { name: string } | null; store?: { name: string } | { name: string }[] | null;
};

export default function UsersTab({ uid, onChange }: { uid: string; onChange: () => void }) {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");

  const load = useCallback(async (term: string) => {
    let query = getSupabase().from("profiles")
      .select("id,full_name,phone,email,account_type,status,region:regions(name),store:seller_stores(name)")
      .order("created_at", { ascending: false }).limit(30);
    const t = term.replace(/[%,()*\\]/g, " ").trim();
    if (t) query = query.or(`full_name.ilike.%${t}%,phone.ilike.%${t}%`);
    const { data, error } = await query;
    if (error) setMsg(error.message); else setRows((data ?? []) as unknown as Row[]);
  }, []);
  useEffect(() => { load(""); }, [load]);

  async function setStatus(r: Row, status: "active" | "suspended") {
    if (status === "suspended" && !window.confirm(`Suspendre ${r.full_name} ? Sa boutique et ses annonces seront masquées.`)) return;
    const { error } = await getSupabase().from("profiles").update({ status }).eq("id", r.id);
    if (error) return setMsg(error.message);
    await logAdmin(uid, status === "suspended" ? "user_suspended" : "user_reactivated", "profiles", r.id);
    setMsg(""); load(q); onChange();
  }

  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); load(q); }} className="flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom ou téléphone (+221…)" className="input" aria-label="Rechercher un utilisateur" />
        <button className="btn-gold shrink-0" type="submit">Chercher</button>
      </form>
      {msg && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
      <ul className="mt-4 space-y-3">
        {rows.map((r) => {
          const store = Array.isArray(r.store) ? r.store[0] : r.store;
          return (
            <li key={r.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{r.full_name}</p>
                  <p className="text-xs text-gray-500">{r.phone ?? "—"}{r.email ? ` · ${r.email}` : ""}</p>
                  <p className="text-xs text-gray-500">
                    {r.account_type === "seller" ? "Vendeur" : "Acheteur"}{r.region ? ` · ${r.region.name}` : ""}{store ? ` · Boutique : ${store.name}` : ""}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${r.status === "active" ? "bg-gray-100" : "bg-red-50 text-red-700"}`}>
                  {r.status === "active" ? "Actif" : "Suspendu"}
                </span>
              </div>
              {r.id !== uid && (
                <div className="mt-3 text-xs font-semibold">
                  {r.status === "active"
                    ? <button onClick={() => setStatus(r, "suspended")} className="rounded-lg bg-red-50 px-3 py-2 text-red-700">Suspendre</button>
                    : <button onClick={() => setStatus(r, "active")} className="rounded-lg bg-field px-3 py-2 text-white">Réactiver</button>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
