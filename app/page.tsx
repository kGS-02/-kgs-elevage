import Link from "next/link";
import { Search, Bird, Beef, PawPrint, Rabbit, Egg, Wheat, Wrench, Store, ShieldCheck, MessageCircle } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/Shell";
import HomeSections from "@/components/HomeSections";
import SpeciesBanner from "@/components/SpeciesBanner";
import { fetchHome } from "@/lib/home";

const CATEGORIES = [
  { slug: "volailles", name: "Volailles", Icon: Bird },
  { slug: "bovins", name: "Bovins", Icon: Beef },
  { slug: "ovins", name: "Ovins", Icon: PawPrint },
  { slug: "caprins", name: "Caprins", Icon: PawPrint },
  { slug: "autres-animaux", name: "Autres animaux", Icon: Rabbit },
  { slug: "produits-elevage", name: "Produits d’élevage", Icon: Egg },
  { slug: "alimentation-animale", name: "Alimentation animale", Icon: Wheat },
  { slug: "materiel-equipements", name: "Matériel et équipements", Icon: Wrench },
];

const STEPS = [
  { Icon: Search, title: "Cherchez", text: "Parcourez les annonces par catégorie, région et prix." },
  { Icon: MessageCircle, title: "Contactez", text: "Écrivez au vendeur sur WhatsApp ou appelez-le directement." },
  { Icon: ShieldCheck, title: "Vérifiez et concluez", text: "Négociation et paiement se font directement entre vous et le vendeur, après vérification des documents." },
];

export const revalidate = 60;

export default async function Home() {
  const home = await fetchHome();
  return (
    <>
      <SiteHeader />
      <main>
        <SpeciesBanner />
        <section className="relative overflow-hidden bg-ink text-white">
          {/* Ajoutez une photo libre de droits dans public/hero.jpg pour l’afficher ici */}
          <div className="absolute inset-0 bg-cover bg-center opacity-40" style={{ backgroundImage: "url(/hero.jpg)" }} />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(198,154,56,0.28),transparent_60%)]" />
          <div className="relative mx-auto max-w-6xl px-4 py-14 md:py-24">
            <h1 className="font-display text-3xl font-bold leading-tight md:text-5xl">
              Tout l’univers de l’élevage au Sénégal, à portée de main.
            </h1>
            <p className="mt-4 max-w-2xl text-base text-white/80 md:text-lg">
              Découvrez des éleveurs, achetez vos animaux et commercialisez vos produits partout au Sénégal grâce à KGS ÉLEVAGE.
            </p>
            <form action="/annonces" className="mt-8 flex max-w-2xl gap-2 rounded-2xl bg-white p-2">
              <input
                name="q" type="search" aria-label="Rechercher une annonce"
                placeholder="Mouton, poulets, provende…"
                className="min-w-0 flex-1 rounded-xl px-4 py-3 text-base text-ink outline-none"
              />
              <button className="btn-gold shrink-0" type="submit">
                <Search size={18} />
                <span className="hidden sm:inline">Rechercher</span>
              </button>
            </form>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/annonces" className="btn-gold">Découvrir les annonces</Link>
              <Link href="/inscription?type=seller" className="btn-outline">Devenir vendeur</Link>
              <Link href="/vendre" className="btn-outline">Publier une annonce</Link>
            </div>
          </div>
        </section>

        <section id="categories" className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="font-display text-2xl font-bold">Catégories</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {CATEGORIES.map(({ slug, name, Icon }) => (
              <Link
                key={slug} href={`/annonces?categorie=${slug}`}
                className="flex flex-col items-start gap-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm transition hover:border-gold"
              >
                <span className="rounded-xl bg-ink p-2.5 text-gold"><Icon size={22} /></span>
                <span className="text-sm font-semibold">{name}</span>
              </Link>
            ))}
          </div>
        </section>

        <HomeSections {...home} />

        <section id="fonctionnement" className="bg-white py-12">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="font-display text-2xl font-bold">Comment ça marche</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {STEPS.map(({ Icon, title, text }, i) => (
                <div key={title} className="rounded-2xl bg-sand p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold text-ink"><Icon size={20} /></span>
                  <h3 className="mt-3 font-semibold">{i + 1}. {title}</h3>
                  <p className="mt-1 text-sm text-gray-600">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-4 px-4 py-12 md:grid-cols-2">
          <div className="rounded-2xl bg-ink p-6 text-white">
            <Store className="text-gold" />
            <h3 className="mt-3 font-display text-xl font-bold">Vendeurs</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>• Votre boutique en ligne avec une adresse publique à votre nom</li>
              <li>• Annonces gratuites, visibles dans les 14 régions</li>
              <li>• Contacts directs par WhatsApp et téléphone</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-field/30 bg-white p-6">
            <Search className="text-field" />
            <h3 className="mt-3 font-display text-xl font-bold">Acheteurs</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-700">
              <li>• Consultation gratuite, sans compte obligatoire</li>
              <li>• Filtres par région, prix et catégorie</li>
              <li>• Favoris et partage d’annonces par WhatsApp</li>
            </ul>
          </div>
        </section>

        <section className="bg-ink py-12 text-center text-white">
          <div className="mx-auto max-w-xl px-4">
            <h2 className="font-display text-2xl font-bold">Rejoignez KGS ÉLEVAGE</h2>
            <p className="mt-2 text-white/70">Inscription gratuite, en moins de deux minutes.</p>
            <Link href="/inscription" className="btn-gold mt-6">Créer mon compte</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
