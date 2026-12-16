
/** App mark: amber tile with the Souq Auto car silhouette. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="block flex-none">
      <rect width="64" height="64" rx="16" fill="#F59E0B" />
      <g transform="translate(6 20) scale(0.2167)">
        <path d="M14 70V55Q16 46 28 44L66 41L90 20Q95 16 103 16H170Q178 16 182 22L200 42L220 46Q232 49 232 60V70Q232 74 228 74H18Q14 74 14 70Z" fill="#0B1220" />
        <path d="M97 24L81 40H134V24Z M142 24V40H190L176 24Z" fill="#F59E0B" opacity="0.9" />
        <circle cx="62" cy="74" r="17" fill="#0B1220" stroke="#F59E0B" strokeWidth="6" />
        <circle cx="186" cy="74" r="17" fill="#0B1220" stroke="#F59E0B" strokeWidth="6" />
      </g>
    </svg>
  );
}

export function Logo({ size = 36, dark = true }: { size?: number; dark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className={`font-display text-xl font-bold tracking-tight ${dark ? "text-white" : "text-ink"}`}>
        Souq <span className="text-amber">Auto</span>
      </span>
    </span>
  );
}
