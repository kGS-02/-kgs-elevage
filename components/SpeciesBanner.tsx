import Link from "next/link";

// Bannière des espèces : 4 panneaux en arche avec les photos de l'éleveur.
// Animations légères (opacité et transform uniquement), désactivées si « réduire les animations ».
type Photo = { src: string; alt: string; w: number; h: number; pos: string };
type Panel = {
  href: string;
  label: string;
  mode: "single" | "x5" | "x2";
  cls: string;
  photos: Photo[];
};

const PANELS: Panel[] = [
  {
    href: "/annonces?categorie=ovins", label: "Moutons", mode: "single",
    cls: "w-36 md:w-auto md:flex-1 md:h-[250px]",
    photos: [{ src: "/banner/moutons.webp", alt: "Mouton et son éleveur", w: 560, h: 841, pos: "30% 35%" }],
  },
  {
    href: "/annonces?categorie=bovins", label: "Bovins", mode: "single",
    cls: "w-56 md:w-auto md:flex-[1.9] md:h-[270px]",
    photos: [{ src: "/banner/bovins.webp", alt: "Vache et son veau dans une étable", w: 960, h: 589, pos: "60% 50%" }],
  },
  {
    href: "/annonces?categorie=volailles", label: "Volailles", mode: "x5",
    cls: "w-40 md:w-auto md:flex-[1.2] md:h-[250px]",
    photos: [
      { src: "/banner/volailles-1.webp", alt: "Grand coq blanc et noir", w: 520, h: 826, pos: "50% 22%" },
      { src: "/banner/volailles-2.webp", alt: "Coq blanc dans un poulailler", w: 520, h: 693, pos: "50% 15%" },
      { src: "/banner/volailles-3.webp", alt: "Dinde blanche dans un élevage", w: 560, h: 560, pos: "50% 40%" },
      { src: "/banner/volailles-4.webp", alt: "Pintade", w: 520, h: 632, pos: "50% 45%" },
      { src: "/banner/volailles-5.webp", alt: "Caille blanche", w: 520, h: 816, pos: "50% 35%" },
    ],
  },
  {
    href: "/annonces?categorie=autres-animaux", label: "Autres animaux", mode: "x2",
    cls: "w-36 md:w-auto md:flex-1 md:h-[270px]",
    photos: [
      { src: "/banner/autres-1.webp", alt: "Autruches", w: 540, h: 720, pos: "50% 25%" },
      { src: "/banner/autres-2.webp", alt: "Chiot", w: 540, h: 725, pos: "50% 8%" },
    ],
  },
];

export default function SpeciesBanner() {
  return (
    <section aria-label="Les espèces proposées sur KGS ÉLEVAGE" className="border-b border-white/10 bg-ink">
      <div className="mx-auto max-w-6xl px-4 py-4">
        <div className="kgs-noscroll -mx-4 flex snap-x snap-mandatory items-end gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:overflow-visible md:px-0 md:pb-0">
          {PANELS.map((p, i) => (
            <Link
              key={p.href}
              href={p.href}
              aria-label={`Voir les annonces : ${p.label}`}
              className={`kgs-rise group relative block h-[170px] shrink-0 snap-start overflow-hidden rounded-b-2xl rounded-t-[72px] bg-neutral-800 ring-1 ring-white/10 shadow-[0_18px_36px_-14px_rgba(0,0,0,0.7)] md:shrink md:rounded-t-[110px] ${p.cls}`}
              style={{ animationDelay: `${i * 0.12}s` }}
            >
              {p.photos.map((ph, k) => (
                <div
                  key={ph.src}
                  className={`absolute inset-0 ${p.mode === "x5" ? "kgs-x5" : p.mode === "x2" ? "kgs-x2" : ""}`}
                  style={p.mode === "single" ? undefined : { animationDelay: `${k * (p.mode === "x5" ? 3.6 : 4)}s` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ph.src} alt={ph.alt} width={ph.w} height={ph.h}
                    loading={k === 0 ? "eager" : "lazy"} decoding="async"
                    className="kgs-zoom h-full w-full object-cover"
                    style={{ objectPosition: ph.pos }}
                  />
                </div>
              ))}
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pb-3 pt-12 text-center">
                <span className="block text-[9px] font-semibold uppercase tracking-[0.3em] text-gold">Élevage</span>
                <span className="block font-display text-base font-bold leading-tight text-white md:text-lg">{p.label}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
