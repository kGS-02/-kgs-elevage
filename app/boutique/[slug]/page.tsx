import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/Shell";
import ListingCard from "@/components/ListingCard";
import { getServerSupabase } from "@/lib/supabase-server";
import { LISTING_SELECT, type Listing } from "@/lib/listings";

export const revalidate = 60;

type StoreRow = {
  id: string; name: string; slug: string; description: string | null; whatsapp: string; phone: string | null;
  region?: { name: string } | null; department?: { name: string } | null; commune?: { name: string } | null;
};

const getStore = cache(async (slug: string) => {
  const { data } = await getServerSupabase(60).from("seller_stores")
    .select("id,name,slug,description,whatsapp,phone,region:regions(name),department:departments(name),commune:communes(name)")
    .eq("slug", slug).maybeSingle();
  return data as unknown as StoreRow | null;
});

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const s = await getStore(params.slug);
  if (!s) return { title: "Boutique introuvable" };
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: s.name,
    description: (s.description ?? `Boutique ${s.name} sur KGS ÉLEVAGE`).slice(0, 160),
    alternates: { canonical: `/boutique/${s.slug}` },
  };
}

export default async function BoutiquePage({ params }: { params: { slug: string } }) {
  const s = await getStore(params.slug);
  if (!s) notFound();
  const { data } = await getServerSupabase(60).from("listings").select(LISTING_SELECT)
    .eq("store_id", s.id).in("status", ["active", "reserved"])
    .order("published_at", { ascending: false }).limit(48);
  const listings = (data ?? []) as unknown as Listing[];
  const place = [s.commune?.name, s.department?.name, s.region?.name].filter(Boolean).join(", ");
  const wa = `https://wa.me/${s.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Bonjour, je vous contacte depuis votre boutique sur KGS ÉLEVAGE.")}`;

  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-ink text-white">
          <div className="mx-auto max-w-4xl px-4 py-8">
            <h1 className="font-display text-3xl font-bold">{s.name}</h1>
            {place && <p className="mt-1 text-sm text-gold">{place}</p>}
            {s.description && <p className="mt-3 whitespace-pre-line text-sm text-white/80">{s.description}</p>}
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-field px-5 py-3 text-sm font-semibold text-white">
                <MessageCircle size={18} /> WhatsApp
              </a>
              <a href={`tel:${s.phone ?? s.whatsapp}`} className="btn-outline"><Phone size={18} /> Appeler</a>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-4xl px-4 py-8">
          <h2 className="font-display text-xl font-bold">Annonces ({listings.length})</h2>
          {listings.length === 0
            ? <p className="mt-3 text-sm text-gray-600">Aucune annonce en ligne pour le moment.</p>
            : <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">{listings.map((l) => <ListingCard key={l.id} l={l} />)}</div>}
          <p className="mt-8 text-center text-xs">
            <Link href={`/signaler?boutique=${s.slug}`} className="underline">Signaler cette boutique</Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
