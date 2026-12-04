import type { MetadataRoute } from "next";
import { getServerSupabase } from "@/lib/supabase-server";

export const revalidate = 3600;
const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages = ["", "/annonces", "/a-propos", "/comment-ca-marche", "/cgu", "/confidentialite", "/politique-annonces", "/contact"]
    .map((p) => ({ url: `${BASE}${p}`, lastModified: now }));
  try {
    const db = getServerSupabase(3600);
    const [l, s] = await Promise.all([
      db.from("listings").select("slug,updated_at").in("status", ["active", "reserved"]).order("updated_at", { ascending: false }).limit(5000),
      db.from("seller_stores").select("slug,updated_at").limit(2000),
    ]);
    return [
      ...pages,
      ...(l.data ?? []).map((r) => ({ url: `${BASE}/annonces/${r.slug}`, lastModified: new Date(r.updated_at) })),
      ...(s.data ?? []).map((r) => ({ url: `${BASE}/boutique/${r.slug}`, lastModified: new Date(r.updated_at) })),
    ];
  } catch {
    return pages;
  }
}
