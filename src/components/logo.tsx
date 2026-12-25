/** App mark: gold tile with the Souq Auto pickup. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="block flex-none">
      <rect width="64" height="64" rx="16" fill="#e3b95c" />
      <g transform="translate(7 22) scale(0.139)">
        <path d="M14 99L14 66Q14 61 19 61L122 59L136 27Q139 19 148 18L214 17Q225 17 232 26L254 56L318 62Q337 65 341 80L345 96Q346 106 338 108H20Q14 107 14 99Z" fill="#17130a" />
        <circle cx="78" cy="114" r="27" fill="#17130a" stroke="#e3b95c" strokeWidth="8" />
        <circle cx="282" cy="114" r="27" fill="#17130a" stroke="#e3b95c" strokeWidth="8" />
      </g>
    </svg>
  );
}

export function Logo({ size = 40, sub }: { size?: number; sub?: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className="leading-tight">
        <span className="block font-display text-[19px] font-bold tracking-tight">Souq Auto</span>
        {sub && <span className="block text-[13px] font-semibold text-fg2">{sub}</span>}
      </span>
    </span>
  );
}
