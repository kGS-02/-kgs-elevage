export type Listing = {
  id: string;
  slug: string;
  title: string;
  price: number;
  price_type: "unit" | "kg" | "lot";
  quantity: number;
  unit: string | null;
  locality?: string | null;
  status: string;
  store_id: string;
  published_at: string | null;
  is_featured: boolean;
  featured_until: string | null;
  region?: { name: string; slug: string };
  department?: { name: string } | null;
  commune?: { name: string } | null;
  category?: { name: string; slug: string };
  subcategory?: { name: string } | null;
  store?: { name: string; slug: string; plan?: string; whatsapp: string; phone: string | null; description?: string | null };
  listing_images?: { storage_path: string; position: number }[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

// Colonnes des cartes (liste). Aucune donnée privée : seuls les contacts publics de la boutique.
export const LISTING_SELECT =
  "id,slug,title,price,price_type,unit,quantity,locality,status,store_id,published_at,is_featured,featured_until," +
  "region:regions!inner(name,slug),department:departments(name),commune:communes(name)," +
  "category:categories!inner(name,slug),store:seller_stores!inner(name,slug,plan,whatsapp,phone)," +
  "listing_images(storage_path,position)";

// Colonnes de la fiche détail.
export const DETAIL_SELECT =
  "*,region:regions(name,slug),department:departments(name),commune:communes(name)," +
  "category:categories(name,slug),subcategory:subcategories(name)," +
  "store:seller_stores(name,slug,whatsapp,phone,description),listing_images(storage_path,position)";
