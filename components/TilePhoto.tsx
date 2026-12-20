"use client";

import { useEffect, useRef, useState } from "react";

// Photo d'une tuile de catégorie : si le fichier est introuvable, elle disparaît
// et l'icône dorée située derrière reste visible (pas d'image cassée).
export default function TilePhoto({ src, alt, w, h, pos }: { src: string; alt: string; w: number; h: number; pos: string }) {
  const [ok, setOk] = useState(true);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setOk(false);
  }, []);
  if (!ok) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref} src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async"
      onError={() => setOk(false)}
      className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
      style={{ objectPosition: pos }}
    />
  );
}
