"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export default function AuthNav() {
  const router = useRouter();
  const [logged, setLogged] = useState<boolean | null>(null);

  useEffect(() => {
    const db = getSupabase();
    db.auth.getSession().then(({ data }) => setLogged(!!data.session));
    const { data: sub } = db.auth.onAuthStateChange((_e, s) => setLogged(!!s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (logged === null) return <div className="h-9 w-24" />;
  if (!logged) {
    return (
      <div className="flex items-center gap-1">
        <Link href="/connexion" className="px-3 py-2 text-sm font-medium text-white hover:text-gold">Connexion</Link>
        <Link href="/inscription" className="btn-gold !px-4 !py-2">
          <span className="sm:hidden">S’inscrire</span>
          <span className="hidden sm:inline">Créer un compte</span>
        </Link>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1">
      <Link href="/compte" className="px-3 py-2 text-sm font-medium text-white hover:text-gold">Mon espace</Link>
      <button
        type="button" className="btn-gold !px-4 !py-2"
        onClick={async () => { await getSupabase().auth.signOut(); router.push("/"); router.refresh(); }}
      >
        Déconnexion
      </button>
    </div>
  );
}
