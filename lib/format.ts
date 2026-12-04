import type { Listing } from "./listings";

export const formatPrice = (price: number) => `${new Intl.NumberFormat("fr-FR").format(price)} FCFA`;

export const priceSuffix = { unit: "/ unité", kg: "/ kg", lot: "le lot" } as const;

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

export const imageUrl = (path: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/listing-images/${path}`;

export const isPremium = (l: Listing) =>
  Boolean(l.is_featured && l.featured_until && new Date(l.featured_until) > new Date());

// Lien WhatsApp généré à partir du numéro du vendeur, message prérempli mentionnant le produit.
export const whatsappUrl = (phone: string, title: string, link: string) =>
  `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Bonjour, je suis intéressé par votre annonce sur KGS ÉLEVAGE : ${title}. Le produit est-il toujours disponible ?\n${link}`
  )}`;
