import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import RegisterSW from "@/components/RegisterSW";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const display = Playfair_Display({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "KGS ÉLEVAGE", statusBarStyle: "black" },
  title: {
    default: "KGS ÉLEVAGE — Acheter. Vendre. Développer son élevage.",
    template: "%s | KGS ÉLEVAGE",
  },
  description:
    "La marketplace de l’élevage au Sénégal : animaux, produits d’élevage, alimentation et matériel dans les 14 régions.",
};

export const viewport: Viewport = {
  themeColor: "#111111",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${display.variable}`}>
      <body className="bg-sand font-sans text-ink antialiased">{children}<RegisterSW /></body>
    </html>
  );
}
