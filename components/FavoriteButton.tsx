"use client";

import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { useFavorites } from "@/lib/useFavorites";

export default function FavoriteButton({ id, inline = false }: { id: string; inline?: boolean }) {
  const router = useRouter();
  const fav = useFavorites();
  const on = fav.has(id);

  async function click(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if ((await fav.toggle(id)) === "login") router.push("/connexion");
  }

  return (
    <button
      type="button" onClick={click} aria-pressed={on}
      aria-label={on ? "Retirer des favoris" : "Ajouter aux favoris"}
      className={inline
        ? "inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-3 py-3"
        : "absolute bottom-2 right-2 z-10 rounded-full bg-white/90 p-2 shadow"}
    >
      <Heart size={inline ? 18 : 16} className={on ? "fill-red-500 text-red-500" : "text-ink"} />
    </button>
  );
}
