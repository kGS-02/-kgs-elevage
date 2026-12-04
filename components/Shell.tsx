import Link from "next/link";
import Logo from "./Logo";
import AuthNav from "./AuthNav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" aria-label="Accueil KGS ÉLEVAGE">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-white/80 md:flex">
          <Link href="/annonces" className="hover:text-gold">Annonces</Link>
          <Link href="/#categories" className="hover:text-gold">Catégories</Link>
          <Link href="/#fonctionnement" className="hover:text-gold">Comment ça marche</Link>
        </nav>
        <AuthNav />
      </div>
    </header>
  );
}

const LINKS = [
  ["À propos", "/a-propos"],
  ["Comment ça marche", "/comment-ca-marche"],
  ["Conditions d’utilisation", "/cgu"],
  ["Confidentialité", "/confidentialite"],
  ["Gestion des annonces", "/politique-annonces"],
  ["Contact", "/contact"],
  ["Signaler une annonce", "/signaler"],
];

export function SiteFooter() {
  return (
    <footer className="bg-ink text-white/70">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Logo />
        <p className="mt-3 text-sm">Acheter. Vendre. Développer son élevage.</p>
        <ul className="mt-6 grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
          {LINKS.map(([label, href]) => (
            <li key={href}><Link href={href} className="hover:text-gold">{label}</Link></li>
          ))}
        </ul>
        <p className="mt-8 border-t border-white/10 pt-6 text-xs leading-relaxed">
          KGS ÉLEVAGE met en relation acheteurs et vendeurs. Les informations des annonces sont des déclarations
          des vendeurs, et non des certificats officiels : vérifiez les informations, documents et conditions de
          vente avant toute transaction.
        </p>
        <p className="mt-3 text-xs">© 2026 KGS – Kayor Global Services</p>
      </div>
    </footer>
  );
}
