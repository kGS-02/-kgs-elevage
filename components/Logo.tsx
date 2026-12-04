// Logo KGS ÉLEVAGE : cornes de bovin stylisées + tête + initiales KGS, noir et or.
export default function Logo({ size = 40, tone = "light" }: { size?: number; tone?: "light" | "dark" }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Logo KGS ÉLEVAGE">
        <circle cx="24" cy="24" r="22.5" fill="#111111" stroke="#C69A38" strokeWidth="2" />
        <path d="M15 22C7 20 7 9 16 6.5" fill="none" stroke="#C69A38" strokeWidth="3" strokeLinecap="round" />
        <path d="M33 22C41 20 41 9 32 6.5" fill="none" stroke="#C69A38" strokeWidth="3" strokeLinecap="round" />
        <path d="M17.5 21h13l-3 10h-7z" fill="#C69A38" />
        <text
          x="24" y="42" textAnchor="middle" fontSize="8.5" fontWeight="800"
          fill="#C69A38" fontFamily="Inter, Arial, sans-serif" letterSpacing="1"
        >
          KGS
        </text>
      </svg>
      <span className="leading-none">
        <span className={`block font-display text-lg font-bold tracking-wide ${tone === "light" ? "text-white" : "text-ink"}`}>
          KGS
        </span>
        <span className="block text-[10px] font-semibold tracking-[0.28em] text-gold">ÉLEVAGE</span>
      </span>
    </span>
  );
}
