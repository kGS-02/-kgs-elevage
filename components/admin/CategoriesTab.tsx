"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { logAdmin } from "@/lib/adminLog";
import { slugify } from "@/lib/slug";

type Sub = { id: number; name: string; slug: string; is_active: boolean };
type Cat = { id: number; name: string; slug: string; is_active: boolean; subcategories: Sub[] };
type Table = "categories" | "subcategories";
type Op = PromiseLike<{ error: { message: string; code?: string } | null }>;

export default function CategoriesTab({ uid }: { uid: string }) {
  const [cats, setCats] = useState<Cat[]>([]);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await getSupabase().from("categories")
      .select("id,name,slug,is_active,subcategories(id,name,slug,is_active)").order("sort_order");
    if (error) setMsg(error.message); else setCats((data ?? []) as Cat[]);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function run(action: string, table: Table, id: string | number, op: Op) {
    const { error } = await op;
    if (error) {
      return setMsg(
        error.code === "23503" ? "Élément utilisé par des annonces : désactivez-le plutôt que de le supprimer."
        : error.code === "23505" ? "Ce nom existe déjà." : error.message
      );
    }
    await logAdmin(uid, action, table, String(id));
    setMsg(""); load();
  }
  const db = () => getSupabase();
  const addCat = () => {
    const name = window.prompt("Nom de la nouvelle catégorie ?")?.trim();
    if (name) run("category_created", "categories", name, db().from("categories").insert({ name, slug: slugify(name), sort_order: cats.length + 1 }));
  };
  const addSub = (c: Cat) => {
    const name = window.prompt(`Nouvelle sous-catégorie de « ${c.name} » ?`)?.trim();
    if (name) run("subcategory_created", "subcategories", name, db().from("subcategories").insert({ category_id: c.id, name, slug: slugify(name), sort_order: c.subcategories.length + 1 }));
  };
  const rename = (t: Table, id: number, cur: string) => {
    const name = window.prompt("Nouveau nom :", cur)?.trim();
    if (name && name !== cur) run("renamed", t, id, db().from(t).update({ name }).eq("id", id));
  };
  const toggle = (t: Table, id: number, on: boolean) =>
    run(on ? "deactivated" : "activated", t, id, db().from(t).update({ is_active: !on }).eq("id", id));
  const del = (t: Table, id: number, label: string) => {
    if (window.confirm(`Supprimer « ${label} » ?`)) run("deleted", t, id, db().from(t).delete().eq("id", id));
  };
  const btn = "rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-semibold";

  return (
    <div>
      <button onClick={addCat} className="btn-gold">Ajouter une catégorie</button>
      {msg && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
      <ul className="mt-4 space-y-3">
        {cats.map((c) => (
          <li key={c.id} className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`font-semibold ${c.is_active ? "" : "text-gray-400 line-through"}`}>{c.name}</span>
              <button onClick={() => rename("categories", c.id, c.name)} className={btn}>Renommer</button>
              <button onClick={() => toggle("categories", c.id, c.is_active)} className={btn}>{c.is_active ? "Désactiver" : "Activer"}</button>
              <button onClick={() => addSub(c)} className={btn}>+ Sous-catégorie</button>
              <button onClick={() => del("categories", c.id, c.name)} className={`${btn} !bg-red-50 text-red-700`}>Supprimer</button>
            </div>
            <ul className="mt-3 space-y-2 border-l-2 border-gold/40 pl-3">
              {c.subcategories.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center gap-2 text-sm">
                  <span className={s.is_active ? "" : "text-gray-400 line-through"}>{s.name}</span>
                  <button onClick={() => rename("subcategories", s.id, s.name)} className={btn}>Renommer</button>
                  <button onClick={() => toggle("subcategories", s.id, s.is_active)} className={btn}>{s.is_active ? "Désactiver" : "Activer"}</button>
                  <button onClick={() => del("subcategories", s.id, s.name)} className={`${btn} !bg-red-50 text-red-700`}>Supprimer</button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
