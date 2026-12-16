// Original SUV drawing used across the app. Wheels spin, body bobs (CSS in globals.css).
const BODY =
  "M14 70V55Q16 46 28 44L66 41L90 20Q95 16 103 16H170Q178 16 182 22L200 42L220 46Q232 49 232 60V70Q232 74 228 74H18Q14 74 14 70Z";
const GLASS = "M97 24L81 40H134V24Z M142 24V40H190L176 24Z";

function Wheel({ cx, stroke = "#4B5563", spin = true }: { cx: number; stroke?: string; spin?: boolean }) {
  return (
    <g className={spin ? "wheel" : undefined}>
      <circle cx={cx} cy="74" r="16" fill="#111827" stroke={stroke} strokeWidth="3" />
      <path d={`M${cx} 61V87M${cx - 13} 74H${cx + 13}`} stroke="#6B7280" strokeWidth="3" />
      <circle cx={cx} cy="74" r="6" fill="#CBD2DC" />
    </g>
  );
}

export function Car({
  width = 190,
  body = "#D6B36A",
  glass = "#0B0B0D",
  label = "Your car",
  moving = true,
}: {
  width?: number;
  body?: string;
  glass?: string;
  label?: string;
  moving?: boolean;
}) {
  return (
    <svg role="img" aria-label={label} width={width} height={(width * 96) / 240} viewBox="0 0 240 96" className="block overflow-visible">
      <g className={moving ? "bob" : undefined}>
        <path d={BODY} fill={body} />
        <path d={GLASS} fill={glass} opacity="0.85" />
        <path d="M100 50H116M150 50H166" stroke={glass} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
        <rect x="219" y="51" width="12" height="6" rx="3" fill="#FFF3CF" />
        <rect x="14" y="52" width="7" height="7" rx="2" fill="#EF4444" />
      </g>
      <Wheel cx={62} spin={moving} />
      <Wheel cx={186} spin={moving} />
    </svg>
  );
}

/** Outline that draws itself, then fills — used when a vehicle is picked. Re-key it to replay. */
export function CarDrawing({ width = 150, label = "Your vehicle" }: { width?: number; label?: string }) {
  return (
    <svg role="img" aria-label={label} width={width} height={(width * 96) / 240} viewBox="0 0 240 96" className="block overflow-visible">
      <path d={BODY} fill="#D6B36A" className="fade-late" />
      <path d={BODY} fill="none" stroke="#E5C886" strokeWidth="2" className="draw" />
      <path d={GLASS} fill="#0B0B0D" className="fade-late" />
      <Wheel cx={62} stroke="#E5C886" />
      <Wheel cx={186} stroke="#E5C886" />
    </svg>
  );
}

/** Road strip with moving dashes */
export function Road({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`road h-[3px] ${className}`} />;
}
