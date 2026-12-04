import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/Shell";

// Pages d’information et pages légales (une seule route, une entrée par page).
// TODO avant le lancement : faire relire les textes juridiques (CGU, confidentialité) par un juriste.
export const dynamicParams = false;

type Doc = { title: string; sections: [string, string][] };

const DOCS: Record<string, Doc> = {
  "a-propos": {
    title: "À propos",
    sections: [
      ["Qui sommes-nous ?", "KGS ÉLEVAGE est une marketplace de l’élevage créée par KGS – Kayor Global Services. Elle met en relation éleveurs, commerçants, fournisseurs et acheteurs dans les 14 régions du Sénégal."],
      ["Notre mission", "Faciliter l’achat et la vente d’animaux, de produits d’élevage, d’aliments et de matériel, et permettre à chaque vendeur de créer sa boutique numérique."],
      ["Ce que nous ne faisons pas", "KGS ÉLEVAGE ne vend pas les produits des annonces. Les négociations, paiements et livraisons se font directement entre acheteurs et vendeurs."],
    ],
  },
  "comment-ca-marche": {
    title: "Comment ça marche",
    sections: [
      ["Acheteurs", "Parcourez les annonces sans compte, filtrez par catégorie, région et prix, puis contactez le vendeur par WhatsApp ou téléphone. Un compte gratuit permet d’enregistrer des favoris."],
      ["Vendeurs", "Créez un compte vendeur, ouvrez votre boutique, puis publiez vos annonces avec photos. Selon les réglages, une annonce peut être validée par l’équipe avant d’apparaître en ligne."],
      ["Avant d’acheter", "Vérifiez l’animal ou le produit, les documents et les conditions de vente avant tout paiement. Privilégiez une rencontre en personne. En cas de doute, signalez l’annonce."],
    ],
  },
  cgu: {
    title: "Conditions d’utilisation",
    sections: [
      ["1. Objet", "Les présentes conditions encadrent l’utilisation de KGS ÉLEVAGE, plateforme de mise en relation entre vendeurs et acheteurs."],
      ["2. Comptes", "Vous fournissez des informations exactes et protégez votre mot de passe. Un compte peut être utilisé comme acheteur et comme vendeur."],
      ["3. Annonces", "Le vendeur est responsable du contenu de ses annonces (description, prix, photos, déclarations sur l’origine et l’état sanitaire). Les photos doivent représenter le produit réellement proposé. Ces déclarations ne constituent pas un certificat vétérinaire officiel."],
      ["4. Rôle de KGS ÉLEVAGE", "KGS ÉLEVAGE n’est pas partie aux ventes, ne garantit ni les produits, ni les vendeurs, ni les paiements. Acheteurs et vendeurs sont responsables de vérifier les informations, documents et conditions de vente avant toute transaction."],
      ["5. Contenus interdits", "Sont interdits : les fausses informations, les arnaques, les animaux ou produits interdits ou soumis à autorisation sans respect de la réglementation applicable, et tout contenu illégal ou trompeur."],
      ["6. Services payants", "L’inscription et les annonces classiques sont gratuites. Des options de mise en avant ou de boutique professionnelle peuvent être proposées ; leur paiement est confirmé avant activation."],
      ["7. Modération", "KGS ÉLEVAGE peut refuser ou retirer une annonce et suspendre un compte en cas de non-respect de ces conditions ou après signalement."],
      ["8. Évolution et droit applicable", "Ces conditions peuvent évoluer. Elles sont soumises au droit sénégalais."],
    ],
  },
  confidentialite: {
    title: "Politique de confidentialité",
    sections: [
      ["Données collectées", "Nom, numéro de téléphone, e-mail (facultatif), localisation (région, département, commune), contenu de vos annonces et photos, favoris et signalements."],
      ["Utilisation", "Ces données servent à gérer votre compte, afficher vos annonces, permettre les contacts entre utilisateurs, modérer la plateforme et lutter contre la fraude."],
      ["Ce qui est public", "Les informations de votre boutique et de vos annonces, dont les numéros WhatsApp et téléphone que vous y indiquez, sont visibles par tous les visiteurs. Votre profil privé ne l’est pas."],
      ["Partage et hébergement", "Vos données ne sont pas vendues. Elles sont hébergées chez des prestataires techniques (base de données et hébergement du site). Aucune donnée bancaire n’est stockée par KGS ÉLEVAGE."],
      ["Vos droits", "Vous pouvez demander l’accès, la correction ou la suppression de vos données en nous contactant (page Contact)."],
    ],
  },
  "politique-annonces": {
    title: "Politique de gestion des annonces",
    sections: [
      ["Publication", "Chaque annonce décrit un seul produit ou lot, avec un prix honnête, des photos réelles et une localisation exacte. Les doublons et annonces trompeuses sont refusés."],
      ["Validation", "Une annonce peut être vérifiée avant publication. En cas de refus, le motif est indiqué au vendeur, qui peut corriger et renvoyer l’annonce."],
      ["Animaux et produits réglementés", "Les animaux et produits interdits ou soumis à autorisation ne peuvent être publiés que dans le respect de la réglementation applicable."],
      ["Déclarations du vendeur", "L’état sanitaire, les vaccinations et l’origine sont des déclarations du vendeur, jamais un certificat officiel."],
      ["Signalement et retrait", "Tout utilisateur connecté peut signaler une annonce ou un vendeur. L’équipe examine chaque signalement et peut retirer l’annonce ou suspendre le compte."],
    ],
  },
  contact: {
    title: "Contact",
    sections: [
      ["Nous écrire", "Pour toute question, demande sur vos données ou problème avec une annonce, contactez l’équipe KGS ÉLEVAGE."],
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(DOCS).map((legal) => ({ legal }));
}

export function generateMetadata({ params }: { params: { legal: string } }): Metadata {
  return { title: DOCS[params.legal]?.title ?? "KGS ÉLEVAGE" };
}

export default function LegalPage({ params }: { params: { legal: string } }) {
  const doc = DOCS[params.legal];
  if (!doc) notFound();
  const wa = process.env.NEXT_PUBLIC_CONTACT_WHATSAPP?.replace(/\D/g, "");
  const mail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="font-display text-3xl font-bold">{doc.title}</h1>
        <div className="mt-6 space-y-6">
          {doc.sections.map(([h, p]) => (
            <section key={h}>
              <h2 className="font-semibold">{h}</h2>
              <p className="mt-1 text-sm leading-relaxed text-gray-700">{p}</p>
            </section>
          ))}
          {params.legal === "contact" && (
            <div className="flex flex-wrap gap-3">
              {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="btn-gold">WhatsApp</a>}
              {mail && <a href={`mailto:${mail}`} className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold">{mail}</a>}
              {!wa && !mail && <p className="text-sm text-gray-600">Les coordonnées de contact seront publiées prochainement.</p>}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
