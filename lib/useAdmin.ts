"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

// Garde d’affichage : le rôle est lu dans user_roles. La vraie protection reste les règles RLS.
export function useAdmin() {
  const router = useRouter();
  const [state, setState] = useState<{ loading: boolean; uid: string | null }>({ loading: true, uid: null });
  useEffect(() => {
    (async () => {
      const db = getSupabase();
      const { data: { session } } = await db.auth.getSession();
      if (!session) { router.replace("/connexion"); return; }
      const { data } = await db.from("user_roles").select("role").eq("user_id", session.user.id).eq("role", "admin").maybeSingle();
      if (!data) { router.replace("/"); return; }
      setState({ loading: false, uid: session.user.id });
    })();
  }, [router]);
  return state;
}
