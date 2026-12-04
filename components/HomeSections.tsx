import Link from "next/link";
import { Store } from "lucide-react";
import ListingCard from "./ListingCard";
import type { HomeData } from "@/lib/home";

export default function HomeSections({ sponsored, recent, stores }: HomeData) {
  return (
    <>
      {sponsored.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-6">
          <h2 className="font-display text-2xl font-bold">Annonces sponsorisées</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {sponsored.map((l) => <ListingCard key={l.id} l={l} />)}
          </div>
        </section>
      )}
      {recent.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-10">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-2xl font-bold">Annonces récentes</h2>
            <Link href="/annonces" className="text-sm font-semibold underline">Tout voir</Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {recent.map((l) => <ListingCard key={l.id} l={l} />)}
          </div>
        </section>
      )}
      {stores.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-10">
          <h2 className="font-display text-2xl font-bold">Éleveurs et boutiques populaires</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {stores.map((s) => (
              <Link key={s.slug} href={`/boutique/${s.slug}`} className="flex items-center gap-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm hover:border-gold">
                <span className="rounded-xl bg-ink p-2.5 text-gold"><Store size={20} /></span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{s.name}</span>
                  <span className="block truncate text-xs text-gray-500">{s.region}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
