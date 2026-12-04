"use client";

import { useEffect, useState } from "react";
import { Check, Link2, MessageCircle, Phone, Share2 } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { whatsappUrl } from "@/lib/format";
import FavoriteButton from "./FavoriteButton";

type Props = { id: string; slug: string; title: string; whatsapp: string; phone: string | null; sold: boolean };

export default function ListingActions({ id, slug, title, whatsapp, phone, sold }: Props) {
  const [url, setUrl] = useState("");
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const track = (event: string) => {
    getSupabase().rpc("register_listing_event", { p_listing: id, p_event: event }).then(() => {}, () => {});
  };

  useEffect(() => {
    setUrl(`${window.location.origin}/annonces/${slug}`);
    try {
      if (!sessionStorage.getItem(`kgs-view-${id}`)) {
        sessionStorage.setItem(`kgs-view-${id}`, "1");
        track("view");
      }
    } catch {
      /* stockage indisponible : on ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, slug]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copiez ce lien :", url);
    }
  }

  if (sold) {
    return <p className="rounded-xl bg-gray-100 p-4 text-center text-sm font-semibold">Cette annonce est vendue.</p>;
  }

  const phoneNumber = phone ?? whatsapp;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/10 bg-white p-3 md:static md:border-0 md:p-0">
      {open && (
        <div className="mb-2 flex flex-wrap gap-2 text-sm font-semibold">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
            target="_blank" rel="noopener noreferrer"
            className="rounded-lg bg-gray-100 px-3 py-2"
          >
            WhatsApp
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
            target="_blank" rel="noopener noreferrer"
            className="rounded-lg bg-gray-100 px-3 py-2"
          >
            Facebook
          </a>
          <button type="button" onClick={copy} className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-2">
            {copied ? <Check size={16} /> : <Link2 size={16} />}
            {copied ? "Lien copié" : "Copier le lien"}
          </button>
        </div>
      )}
      <div className="flex gap-2">
        <a
          href={whatsappUrl(whatsapp, title, url)}
          target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp")}
          className="inline-flex flex-[2] items-center justify-center gap-2 rounded-xl bg-field px-3 py-3 text-sm font-semibold text-white"
        >
          <MessageCircle size={18} /> WhatsApp
        </a>
        <a
          href={`tel:${phoneNumber}`} onClick={() => track("call")}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-ink px-3 py-3 text-sm font-semibold text-white"
        >
          <Phone size={18} /> Appeler
        </a>
        <FavoriteButton id={id} inline />
        <button
          type="button" onClick={() => setOpen((o) => !o)} aria-label="Partager l’annonce"
          className="inline-flex items-center justify-center rounded-xl border border-gray-300 px-3 py-3"
        >
          <Share2 size={18} />
        </button>
      </div>
    </div>
  );
}
