"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export type Profile = { id: string; full_name: string; account_type: "buyer" | "seller"; status: string };
export type Store = {
  id: string; name: string; slug: string; description: string | null; whatsapp: string; phone: string | null;
  region_id: number | null; department_id: number | null; commune_id: number | null;
};

// Charge la session, le profil et la boutique. Sans session : redirection vers /connexion.
// (Garde d’affichage seulement : la vraie protection des données est assurée par les règles RLS.)
export function useAccount() {
  const router = useRouter();
  const [state, setState] = useState<{ loading: boolean; profile: Profile | null; store: Store | null }>({
    loading: true, profile: null, store: null,
  });

  const reload = useCallback(async () => {
    const db = getSupabase();
    const { data: { session } } = await db.auth.getSession();
    if (!session) { router.replace("/connexion"); return; }
    const uid = session.user.id;
    const [p, s] = await Promise.all([
      db.from("profiles").select("id,full_name,account_type,status").eq("id", uid).maybeSingle(),
      db.from("seller_stores").select("*").eq("owner_id", uid).maybeSingle(),
    ]);
    setState({ loading: false, profile: p.data as Profile | null, store: s.data as Store | null });
  }, [router]);

  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}
