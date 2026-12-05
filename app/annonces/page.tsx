import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader, SiteFooter } from "@/components/Shell";
import ListingCard from "@/components/ListingCard";
import Filters from "@/components/Filters";
import { getServerSupabase } from "@/lib/supabase-server";
import { LISTING_SELECT, type Listing } from "@/lib/listings";

export const metadata = { title: "Annonces" };

const PAGE_SIZE = 12;
type SP = Record<string, string | string[] | undefined>;

export default async function AnnoncesPage({ searchParams }: { searchParams: SP }) {
  const g = (k: string) => {
    const v = searchParams[k];
    return ((Array.isArray(v) ? v[0] : v) ?? "").trim();
  };
  const num = (k: string) => {
    const n = Number(g(k));
    return g(k) && Number.isFinite(n) && n >= 0 ? n : null;
  };
  const page = Math.max(1, Math.floor(num("page") ?? 1));

  let select = LISTING_SELECT;
  if (g("sous_categorie")) select += ",subcategory:subcategories!inner(slug)";

  let query = getServerSupabase()
    .from("listings")
    .select(select, { count: "exact" })
    .in("status", ["active", "reserved"]);

  const q = g("q").replace(/[%,()*\\]/g, " ").trim();
  if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%,locality.ilike.%${q}%`);
  if (g("categorie")) query = query.eq("category.slug", g("categorie"));
  if (g("sous_categorie")) query = query.eq("subcategory.slug", g("sous_categorie"));
  if (g("region")) query = query.eq("region.slug", g("region"));
  if (num("departement") !== null) query = query.eq("department_id", num("departement")!);
  if (num("commune") !== null) query = query.eq("commune_id", num("commune")!);
  if (num("prix_min") !== null) query = query.gte("price", num("prix_min")!);
  if (num("prix_max") !== null) query = query.lte("price", num("prix_max")!);
  if (num("quantite") !== null) query = query.gte("quantity", num("quantite")!);
  if (g("vendeur") === "pro" || g("vendeur") === "free") query = query.eq("store.plan", g("vendeur"));
  const days = num("date");
  if (days) query = query.gte("published_at", new Date(Date.now() - days * 86_400_000).toISOString());

  const from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await query
    .order("published_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  const listings = (data ?? []) as unknown as Listing[];
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const href = (p: number) => {
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([k, val]) => {
      const s = Array.isArray(val) ? val[0] : val;
      if (s && k !== "page") params.set(k, s);
    });
    params.set("page", String(p));
    return `/annonces?${params}`;
  };

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <h1 className="font-display text-2xl font-bold">Annonces</h1>
        <details className="mt-4 rounded-2xl bg-white shadow-sm">
          <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold">Filtres et recherche</summary>
          <Suspense fallback={null}><Filters /></Suspense>
        </details>

        {error ? (
          <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            Impossible de charger les annonces pour le moment. Réessayez dans un instant.
          </p>
        ) : listings.length === 0 ? (
          <p className="mt-10 text-center text-gray-600">Aucune annonce ne correspond à votre recherche.</p>
        ) : (
          <>
            <p className="mt-4 text-sm text-gray-600">{count} annonce{(count ?? 0) > 1 ? "s" : ""}</p>
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {listings.map((l) => <ListingCard key={l.id} l={l} />)}
            </div>
            {pages > 1 && (
              <nav className="mt-8 flex items-center justify-between text-sm font-semibold" aria-label="Pagination">
                {page > 1 ? <Link href={href(page - 1)} className="btn-gold">Précédent</Link> : <span />}
                <span className="text-gray-600">Page {page} sur {pages}</span>
                {page < pages ? <Link href={href(page + 1)} className="btn-gold">Suivant</Link> : <span />}
              </nav>
            )}
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
