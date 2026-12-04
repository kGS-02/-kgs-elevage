import { getServerSupabase } from "@/lib/supabase-server";
import { LISTING_SELECT, type Listing } from "@/lib/listings";

export type HomeData = {
  sponsored: Listing[];
  recent: Listing[];
  stores: { name: string; slug: string; region: string }[];
};

// Données de l’accueil. En cas d’erreur ou de base vide, les sections concernées sont simplement masquées.
export async function fetchHome(): Promise<HomeData> {
  try {
    const db = getServerSupabase(60);
    const base = () => db.from("listings").select(LISTING_SELECT).in("status", ["active", "reserved"]);
    const [s, r, p] = await Promise.all([
      base().eq("is_featured", true).gt("featured_until", new Date().toISOString())
        .order("featured_until", { ascending: false }).limit(4),
      base().order("published_at", { ascending: false }).limit(8),
      base().order("views_count", { ascending: false }).limit(24),
    ]);
    // Boutiques « populaires » : celles dont les annonces sont les plus consultées.
    const seen = new Set<string>();
    const stores: HomeData["stores"] = [];
    for (const l of (p.data ?? []) as unknown as Listing[]) {
      if (!l.store || seen.has(l.store.slug) || stores.length >= 4) continue;
      seen.add(l.store.slug);
      stores.push({ name: l.store.name, slug: l.store.slug, region: l.region?.name ?? "" });
    }
    return {
      sponsored: (s.data ?? []) as unknown as Listing[],
      recent: (r.data ?? []) as unknown as Listing[],
      stores,
    };
  } catch {
    return { sponsored: [], recent: [], stores: [] };
  }
}
