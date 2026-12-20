import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/Shell";
import ListingCard from "@/components/ListingCard";
import ListingActions from "@/components/ListingActions";
import InquiryForm from "@/components/InquiryForm";
import { getServerSupabase } from "@/lib/supabase-server";
import { DETAIL_SELECT, LISTING_SELECT, type Listing } from "@/lib/listings";
import { formatDate, formatPrice, imageUrl, isPremium, priceSuffix } from "@/lib/format";

export const revalidate = 60;

const SEX = { male: "Mâle", female: "Femelle", mixed: "Mixte" } as const;
const sortedImages = (l: Listing) => [...(l.listing_images ?? [])].sort((a, b) => a.position - b.position);

const getListing = cache(async (slug: string) => {
  const { data } = await getServerSupabase(60).from("listings").select(DETAIL_SELECT).eq("slug", slug).maybeSingle();
  return data as unknown as Listing | null;
});

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const l = await getListing(params.slug);
  if (!l) return { title: "Annonce introuvable" };
  const img = sortedImages(l)[0];
  const title = `${l.title} — ${formatPrice(l.price)}`;
  const description = String(l.description ?? "").slice(0, 160);
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title,
    description,
    alternates: { canonical: `/annonces/${l.slug}` },
    openGraph: {
      title, description, type: "website", siteName: "KGS ÉLEVAGE", locale: "fr_SN",
      url: `/annonces/${l.slug}`,
      images: img ? [imageUrl(img.storage_path)] : undefined,
    },
  };
}

export default async function ListingPage({ params }: { params: { slug: string } }) {
  const l = await getListing(params.slug);
  if (!l || !l.store) notFound();

  const images = sortedImages(l);
  const { data: others } = await getServerSupabase(60)
    .from("listings").select(LISTING_SELECT)
    .eq("store_id", l.store_id).neq("id", l.id).in("status", ["active", "reserved"])
    .order("published_at", { ascending: false }).limit(4);

  const age = l.age_months == null ? null : l.age_months >= 24 ? `${Math.floor(l.age_months / 12)} ans` : `${l.age_months} mois`;
  const facts: [string, string | null][] = [
    ["Quantité disponible", `${l.quantity}${l.unit ? " " + l.unit : ""}`],
    ["Localisation", [l.locality, l.commune?.name, l.department?.name, l.region?.name].filter(Boolean).join(", ")],
    ["Catégorie", [l.category?.name, l.subcategory?.name].filter(Boolean).join(" › ")],
    ["Publiée le", l.published_at ? formatDate(l.published_at) : null],
  ];
  const specs = ([
    ["Espèce", l.species],
    ["Race ou variété", l.breed],
    ["Sexe", l.sex ? SEX[l.sex as keyof typeof SEX] : null],
    ["Âge", age],
    ["Poids", l.weight_kg ? `${l.weight_kg} kg` : null],
    ["État sanitaire (déclaré)", l.health_declared],
    ["Vaccinations (déclarées)", l.vaccinations_declared],
    ["Documents disponibles", l.documents_available],
  ] as [string, string | null][]).filter(([, val]) => val);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 pb-28 pt-4 md:pb-12">
        <nav className="text-xs text-gray-500" aria-label="Fil d’Ariane">
          <Link href="/annonces" className="underline">Annonces</Link>
          {l.category && <> / <Link href={`/annonces?categorie=${l.category.slug}`} className="underline">{l.category.name}</Link></>}
        </nav>

        {images.length > 0 ? (
          <div className="mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto rounded-2xl">
            {images.map((im, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={im.storage_path} src={imageUrl(im.storage_path)} alt={`${l.title} — photo ${i + 1}`}
                loading={i === 0 ? "eager" : "lazy"}
                className="aspect-[4/3] w-full shrink-0 snap-center rounded-2xl bg-gray-100 object-cover"
              />
            ))}
          </div>
        ) : (
          <div className="mt-3 flex aspect-[4/3] items-center justify-center rounded-2xl bg-gray-100 text-gray-400">Pas de photo</div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {isPremium(l) && <span className="rounded-full bg-gold px-2.5 py-1 text-xs font-bold text-ink">Premium</span>}
          {l.status === "reserved" && <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-white">Réservé</span>}
          {l.status === "sold" && <span className="rounded-full bg-gray-600 px-2.5 py-1 text-xs font-bold text-white">Vendu</span>}
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold">{l.title}</h1>
        <p className="mt-1 text-2xl font-bold text-field">
          {formatPrice(l.price)} <span className="text-sm font-normal text-gray-500">{priceSuffix[l.price_type]}</span>
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
          {facts.filter(([, val]) => val).map(([k, val]) => (
            <div key={k} className="rounded-xl bg-white p-3 shadow-sm">
              <dt className="text-xs text-gray-500">{k}</dt>
              <dd className="font-semibold">{val}</dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-8 font-display text-lg font-bold">Description</h2>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-800">{l.description}</p>

        {specs.length > 0 && (
          <>
            <h2 className="mt-8 font-display text-lg font-bold">Caractéristiques</h2>
            <dl className="mt-2 divide-y divide-black/5 rounded-xl bg-white text-sm shadow-sm">
              {specs.map(([k, val]) => (
                <div key={k} className="flex justify-between gap-4 p-3">
                  <dt className="text-gray-500">{k}</dt>
                  <dd className="text-right font-medium">{val}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
        <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
          Ces informations sont des déclarations du vendeur et non un certificat vétérinaire officiel. Vérifiez les
          informations, documents et conditions de vente avant toute transaction.{" "}
          <Link href={`/signaler?annonce=${l.slug}`} className="font-semibold underline">Signaler cette annonce</Link>
        </p>

        <section className="mt-8 rounded-2xl bg-ink p-5 text-white">
          <p className="text-xs uppercase tracking-widest text-gold">Vendeur</p>
          <Link href={`/boutique/${l.store.slug}`} className="mt-1 block font-display text-xl font-bold hover:text-gold">
            {l.store.name}
          </Link>
          {l.store.description && <p className="mt-2 line-clamp-3 text-sm text-white/70">{l.store.description}</p>}
        </section>

        <InquiryForm listingId={l.id} sellerId={l.seller_id} title={l.title} sold={l.status === "sold"} />

        <div className="mt-6">
          <ListingActions
            id={l.id} slug={l.slug} title={l.title}
            whatsapp={l.store.whatsapp} phone={l.store.phone} sold={l.status === "sold"}
          />
        </div>

        {others && others.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-lg font-bold">Autres annonces de ce vendeur</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
              {(others as unknown as Listing[]).map((o) => <ListingCard key={o.id} l={o} />)}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
