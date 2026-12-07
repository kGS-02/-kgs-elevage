import Link from "next/link";
import { ArrowUpRight, Egg, PawPrint, Wheat, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";

// Catégories en tuiles photo (fichiers dans public/banner/ et public/categories/).
// Une catégorie sans `photo` garde une tuile sombre avec icône dorée.
type Tile = {
  slug: string;
  name: string;
  Icon?: LucideIcon;
  photo?: { src: string; alt: string; w: number; h: number; pos: string };
};

const TILES: Tile[] = [
  { slug: "volailles", name: "Volailles", photo: { src: "/banner/volailles-2.webp", alt: "Coq blanc dans un poulailler", w: 520, h: 693, pos: "50% 20%" } },
  { slug: "bovins", name: "Bovins", photo: { src: "/banner/bovins.webp", alt: "Vache et son veau", w: 960, h: 589, pos: "100% 50%" } },
  { slug: "ovins", name: "Ovins", photo: { src: "/banner/moutons.webp", alt: "Mouton et son éleveur", w: 560, h: 841, pos: "25% 40%" } },
  { slug: "caprins", name: "Caprins", Icon: PawPrint, photo: { src: "/categories/caprins.webp", alt: "Chèvres dans une cour d’élevage", w: 1280, h: 698, pos: "62% 50%" } },
  { slug: "autres-animaux", name: "Autres animaux", photo: { src: "/banner/autres-1.webp", alt: "Autruches", w: 540, h: 720, pos: "50% 25%" } },
  { slug: "produits-elevage", name: "Produits d’élevage", Icon: Egg, photo: { src: "/categories/produits-elevage.webp", alt: "Panier d’œufs frais", w: 1280, h: 698, pos: "18% 50%" } },
  { slug: "alimentation-animale", name: "Alimentation animale", Icon: Wheat, photo: { src: "/categories/alimentation-animale.webp", alt: "Sacs de provende et de maïs", w: 1280, h: 698, pos: "20% 50%" } },
  { slug: "materiel-equipements", name: "Matériel et équipements", Icon: Wrench, photo: { src: "/categories/materiel-equipements.webp", alt: "Mangeoires, abreuvoirs et couveuse", w: 1280, h: 698, pos: "12% 50%" } },
];

export default function CategoryTiles() {
  return (
    <section id="categories" className="mx-auto max-w-6xl px-4 py-12">
      <h2 className="font-display text-2xl font-bold">Catégories</h2>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {TILES.map(({ slug, name, photo, Icon }) => (
          <Link
            key={slug}
            href={`/annonces?categorie=${slug}`}
            aria-label={`Voir les annonces : ${name}`}
            className="group relative block aspect-square overflow-hidden rounded-2xl bg-ink shadow-sm ring-1 ring-black/5 transition hover:shadow-xl md:aspect-[4/5]"
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photo.src} alt={photo.alt} width={photo.w} height={photo.h}
                loading="lazy" decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                style={{ objectPosition: photo.pos }}
              />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-neutral-800 via-ink to-black">
                {Icon && (
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 text-gold">
                    <Icon size={28} />
                  </span>
                )}
              </span>
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
            <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-gold text-ink opacity-90 transition group-hover:scale-110">
              <ArrowUpRight size={16} />
            </span>
            <span className="absolute inset-x-0 bottom-0 p-3.5">
              <span className="block h-0.5 w-6 bg-gold" />
              <span className="mt-2 block font-display text-base font-bold leading-tight text-white md:text-lg">{name}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
