"use client";

import { useCallback, useEffect, useState } from "react";
import { SiteHeader } from "@/components/Shell";
import ListingsTab from "@/components/admin/ListingsTab";
import UsersTab from "@/components/admin/UsersTab";
import ReportsTab from "@/components/admin/ReportsTab";
import CategoriesTab from "@/components/admin/CategoriesTab";
import GeoTab from "@/components/admin/GeoTab";
import PasswordsTab from "@/components/admin/PasswordsTab";
import { getSupabase } from "@/lib/supabase";
import { useAdmin } from "@/lib/useAdmin";

const TABS = [["annonces", "Annonces"], ["utilisateurs", "Utilisateurs"], ["signalements", "Signalements"], ["categories", "Catégories"], ["geographie", "Géographie"], ["motsdepasse", "Mots de passe"]] as const;
const LABELS: [string, string][] = [
  ["users", "Utilisateurs"], ["sellers", "Vendeurs"], ["buyers", "Acheteurs"], ["stores", "Boutiques"],
  ["listings", "Annonces"], ["listings_active", "En ligne"], ["listings_sold", "Vendues"], ["listings_pending", "En attente"],
  ["reports_open", "Signalements ouverts"], ["sponsored", "Sponsorisées"], ["revenue_fcfa", "Revenus (FCFA)"],
];

export default function AdminPage() {
  const { loading, uid } = useAdmin();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("annonces");
  const [stats, setStats] = useState<Record<string, number> | null>(null);

  const loadStats = useCallback(async () => {
    const { data } = await getSupabase().rpc("admin_dashboard_stats");
    setStats(data);
  }, []);
  useEffect(() => { if (uid) loadStats(); }, [uid, loadStats]);

  if (loading || !uid) return <><SiteHeader /><p className="p-6 text-center text-gray-500">Chargement…</p></>;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="font-display text-2xl font-bold">Administration KGS</h1>
        {stats && (
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {LABELS.map(([k, label]) => (
              <div key={k} className="rounded-xl bg-white p-3 shadow-sm">
                <p className="text-xl font-bold text-field">{new Intl.NumberFormat("fr-FR").format(stats[k] ?? 0)}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            ))}
          </div>
        )}
        <div className="mt-6 grid grid-cols-3 gap-1 rounded-xl bg-gray-100 p-1 text-sm font-semibold">
          {TABS.map(([v, label]) => (
            <button key={v} onClick={() => setTab(v)} className={`rounded-lg py-2.5 ${tab === v ? "bg-ink text-gold" : "text-gray-600"}`}>{label}</button>
          ))}
        </div>
        <div className="mt-5">
          {tab === "annonces" && <ListingsTab uid={uid} onChange={loadStats} />}
          {tab === "utilisateurs" && <UsersTab uid={uid} onChange={loadStats} />}
          {tab === "signalements" && <ReportsTab uid={uid} onChange={loadStats} />}
          {tab === "categories" && <CategoriesTab uid={uid} />}
          {tab === "geographie" && <GeoTab uid={uid} />}
          {tab === "motsdepasse" && <PasswordsTab />}
        </div>
      </main>
    </>
  );
}
