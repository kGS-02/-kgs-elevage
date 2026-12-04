import { createClient } from "@supabase/supabase-js";

// Client serveur pour les données publiques (clé anon, aucune session).
// revalidate = 0 : toujours frais ; sinon cache de N secondes.
export function getServerSupabase(revalidate = 0) {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          ...(revalidate ? { next: { revalidate } } : { cache: "no-store" }),
        } as RequestInit),
    },
  });
}
