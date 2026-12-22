import { Megaphone, MessageCircle } from "lucide-react";

// Bannière du haut : espace publicitaire KGS ÉLEVAGE.
// Le numéro et le message du bouton WhatsApp se modifient ici.
const WHATSAPP = "221763758769"; // +221 76 375 87 69
const MESSAGE = "Bonjour KGS ÉLEVAGE, je souhaite réserver un espace publicitaire sur votre plateforme.";
const WA_URL = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MESSAGE)}`;

export default function AdBanner() {
  return (
    <section
      aria-label="Espace publicitaire KGS ÉLEVAGE"
      className="relative isolate overflow-hidden border-b border-gold/30 bg-gradient-to-br from-[#0e4126] via-[#0b2e1b] to-ink"
    >
      {/* Photo du mouton, fondue dans le vert */}
      <div
        className="absolute inset-y-0 right-0 w-full opacity-60 md:w-[60%] md:opacity-100 md:[-webkit-mask-image:linear-gradient(to_right,transparent,black_42%)] md:[mask-image:linear-gradient(to_right,transparent,black_42%)]"
        aria-hidden="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/banner/moutons-pub.webp" alt="" width={1000} height={1501}
          loading="eager" decoding="async"
          className="kgs-zoom h-full w-full object-cover object-[30%_22%]"
        />
      </div>
      {/* Dégradés : lisibilité du texte */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-[#0b2e1b]/55 to-[#0b2e1b]/90 md:bg-gradient-to-r md:from-[#0b2e1b]/95 md:via-[#0b2e1b]/55 md:to-transparent" />
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />

      <div className="kgs-rise relative mx-auto max-w-6xl px-4 py-7 md:py-11">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-black/30 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-gold">
            <Megaphone size={12} /> Espace publicitaire
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight text-white md:text-4xl">
            RÉSERVEZ VOTRE <span className="text-gold">ESPACE PUBLICITAIRE</span> !
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/85 md:text-base">
            Vous souhaitez promouvoir vos animaux, vos produits ou votre activité ? KGS ÉLEVAGE vous offre une
            visibilité auprès de sa communauté.
          </p>
          <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">Contactez KGS ÉLEVAGE</p>
              <p className="mt-0.5 text-sm font-semibold text-white">WhatsApp : +221 76 375 87 69</p>
            </div>
            <a
              href={WA_URL} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-sm font-extrabold uppercase tracking-wide text-ink shadow-[0_10px_30px_-8px_rgba(37,211,102,0.6)] transition hover:brightness-110 active:scale-[0.98]"
            >
              <MessageCircle size={18} /> Réserver ma publicité
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
