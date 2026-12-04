"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

// Favoris de l’utilisateur chargés une seule fois puis partagés par toutes les cartes.
let cache: Set<string> | null = null;
let uid: string | null = null;
let pending: Promise<void> | null = null;
let subscribed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((f) => f());

function ensureLoaded() {
  const db = getSupabase();
  if (!subscribed) {
    subscribed = true;
    db.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") { cache = null; pending = null; uid = null; ensureLoaded(); }
    });
  }
  if (cache || pending) return;
  pending = (async () => {
    const { data: { session } } = await db.auth.getSession();
    uid = session?.user.id ?? null;
    if (uid) {
      const { data } = await db.from("favorites").select("listing_id").eq("user_id", uid);
      cache = new Set((data ?? []).map((r) => r.listing_id as string));
    } else {
      cache = new Set();
    }
    pending = null;
    notify();
  })();
}

export function useFavorites() {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    listeners.add(f);
    ensureLoaded();
    return () => { listeners.delete(f); };
  }, []);
  return {
    has: (id: string) => cache?.has(id) ?? false,
    async toggle(id: string): Promise<"login" | "ok" | "error"> {
      if (!uid || !cache) return "login";
      const db = getSupabase();
      const was = cache.has(id);
      const { error } = was
        ? await db.from("favorites").delete().eq("user_id", uid).eq("listing_id", id)
        : await db.from("favorites").insert({ user_id: uid, listing_id: id });
      if (error) return "error";
      if (was) cache.delete(id); else cache.add(id);
      notify();
      return "ok";
    },
  };
}
