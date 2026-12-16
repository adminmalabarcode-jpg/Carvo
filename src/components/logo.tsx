
/** App mark: amber tile with the Souq Auto car silhouette. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="block flex-none">
      <defs>
        <linearGradient id="sa-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ECD398" />
          <stop offset="0.5" stopColor="#D6B36A" />
          <stop offset="1" stopColor="#B98D3F" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#sa-gold)" />
      <g transform="translate(6 20) scale(0.2167)">
        <path d="M14 70V55Q16 46 28 44L66 41L90 20Q95 16 103 16H170Q178 16 182 22L200 42L220 46Q232 49 232 60V70Q232 74 228 74H18Q14 74 14 70Z" fill="#0B0B0D" />
        <path d="M97 24L81 40H134V24Z M142 24V40H190L176 24Z" fill="#D6B36A" opacity="0.9" />
        <circle cx="62" cy="74" r="17" fill="#0B0B0D" stroke="#D6B36A" strokeWidth="6" />
        <circle cx="186" cy="74" r="17" fill="#0B0B0D" stroke="#D6B36A" strokeWidth="6" />
      </g>
    </svg>
  );
}

export function Logo({ size = 36, dark = true }: { size?: number; dark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className={`font-display text-xl font-bold tracking-tight ${dark ? "text-white" : "text-fg"}`}>
        Souq <span className="text-gold-grad">Auto</span>
      </span>
    </span>
  );
}
