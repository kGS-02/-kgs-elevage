import Link from "next/link";
import FavoriteButton from "./FavoriteButton";
import type { Listing } from "@/lib/listings";
import { formatDate, formatPrice, imageUrl, isPremium, priceSuffix } from "@/lib/format";

export default function ListingCard({ l }: { l: Listing }) {
  const img = [...(l.listing_images ?? [])].sort((a, b) => a.position - b.position)[0];
  const place = [l.locality, l.commune?.name, l.region?.name].filter(Boolean).join(", ");
  const href = `/annonces/${l.slug}`;
  return (
    <article className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">
      <div className="relative">
      <FavoriteButton id={l.id} />
      <Link href={href} className="relative block aspect-[4/3] bg-gray-100">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl(img.storage_path)} alt={l.title} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-sm text-gray-400">Pas de photo</span>
        )}
        {isPremium(l) && (
          <span className="absolute left-2 top-2 rounded-full bg-gold px-2.5 py-1 text-xs font-bold text-ink">Premium</span>
        )}
        {l.status === "reserved" && (
          <span className="absolute right-2 top-2 rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-white">Réservé</span>
        )}
      </Link>
      </div>
      <div className="space-y-1 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold">{l.title}</h3>
        <p className="font-bold text-field">
          {formatPrice(l.price)} <span className="text-xs font-normal text-gray-500">{priceSuffix[l.price_type]}</span>
        </p>
        <p className="text-xs text-gray-600">{place}</p>
        <p className="text-xs text-gray-500">
          {l.store?.name}
          {l.published_at ? ` · ${formatDate(l.published_at)}` : ""}
        </p>
        <Link href={href} className="btn-gold mt-2 w-full !py-2">Voir l’annonce</Link>
      </div>
    </article>
  );
}
