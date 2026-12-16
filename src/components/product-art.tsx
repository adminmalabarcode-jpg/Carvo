// Product illustrations used until sellers upload real photos. Simple line drawings, one per product type.
const S = { fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const ART: Record<string, React.ReactNode> = {
  dashcam: (<g {...S}><rect x="12" y="22" width="34" height="22" rx="5" /><circle cx="29" cy="33" r="7" /><circle cx="29" cy="33" r="2.5" /><path d="M46 28h6l2 6h-8" /><path d="M24 22v-6h10v6" /></g>),
  screen: (<g {...S}><rect x="8" y="16" width="48" height="30" rx="4" /><path d="M14 40h10M30 40h4M40 40h10" /><path d="M14 22h16v12H14zM36 23h14M36 28h10" /><path d="M26 46v4h12v-4" /></g>),
  sensor: (<g {...S}><circle cx="22" cy="32" r="8" /><circle cx="22" cy="32" r="3" /><path d="M36 24c4 4 4 12 0 16M42 19c7 7 7 19 0 26M48 14c10 10 10 26 0 36" /></g>),
  camera: (<g {...S}><rect x="14" y="20" width="30" height="20" rx="4" /><circle cx="29" cy="30" r="6" /><path d="M44 26l8-4v16l-8-4" /><path d="M22 40v6h14v-6" /></g>),
  charger: (<g {...S}><rect x="22" y="12" width="20" height="30" rx="6" /><path d="M27 20h4M33 20h4M27 26h4M33 26h4" /><path d="M28 42v6h8v-6" /><path d="M32 48v6" /><path d="M34 31l-4 5h5l-4 5" /></g>),
  phone: (<g {...S}><rect x="22" y="10" width="20" height="36" rx="4" /><path d="M29 41h6" /><path d="M16 22h6M42 22h6M16 32h6M42 32h6" /><path d="M32 46v8M24 54h16" /></g>),
  inflator: (<g {...S}><rect x="14" y="18" width="26" height="32" rx="6" /><circle cx="27" cy="30" r="6" /><path d="M27 30l3-3" /><path d="M40 26h6c4 0 6 3 6 6v10" /><path d="M20 44h14" /></g>),
  battery: (<g {...S}><rect x="10" y="20" width="44" height="28" rx="4" /><path d="M18 20v-5h8v5M38 20v-5h8v5" /><path d="M18 32h8M22 28v8M38 32h8" /></g>),
  mats: (<g {...S}><path d="M14 14h22l4 8v28a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z" /><path d="M20 22h14M20 30h14M20 38h14M20 46h14" /><path d="M44 24h8v26a4 4 0 0 1-4 4h-4" /></g>),
  seat: (<g {...S}><path d="M22 10h14a4 4 0 0 1 4 4v22H20V14a4 4 0 0 1 2-4z" /><path d="M16 36h30a4 4 0 0 1 4 4v4H14v-4a2 2 0 0 1 2-4z" /><path d="M22 44v8M44 44v8M26 18h10M26 24h10" /></g>),
  sunshade: (<g {...S}><path d="M8 40c6-16 42-16 48 0" /><path d="M14 38l4-12M24 34l2-13M34 34l-1-13M44 37l-4-12" /><circle cx="48" cy="16" r="5" /><path d="M48 6v3M58 16h-3M55 9l-2 2" /></g>),
  steering: (<g {...S}><circle cx="32" cy="32" r="20" /><circle cx="32" cy="32" r="16" /><circle cx="32" cy="32" r="5" /><path d="M16 30h11M37 30h11M32 37v11" /></g>),
  perfume: (<g {...S}><path d="M22 26h20v22a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6z" /><path d="M28 26v-6h8v6M26 14h12" /><path d="M24 38c4 2 12 2 16 0" /></g>),
  organizer: (<g {...S}><path d="M8 24h48v24H8z" /><path d="M24 24v24M40 24v24" /><path d="M12 24l4-8h32l4 8" /><path d="M28 32h8" /></g>),
  foglight: (<g {...S}><circle cx="22" cy="32" r="12" /><circle cx="22" cy="32" r="6" /><path d="M38 24h16M38 32h18M38 40h16" /></g>),
  bulb: (<g {...S}><path d="M20 26a12 12 0 0 1 24 0c0 6-4 8-5 13H25c-1-5-5-7-5-13z" /><path d="M26 44h12M27 49h10M29 54h6" /><path d="M32 8v-2M48 14l2-2M16 14l-2-2" /></g>),
  lightbar: (<g {...S}><rect x="6" y="24" width="52" height="14" rx="4" /><circle cx="16" cy="31" r="3" /><circle cx="26" cy="31" r="3" /><circle cx="38" cy="31" r="3" /><circle cx="48" cy="31" r="3" /><path d="M14 38v8M50 38v8" /></g>),
  ambient: (<g {...S}><path d="M8 40c10-12 16 6 26-6s16-4 22-6" /><path d="M8 48c10-12 16 6 26-6s16-4 22-6" opacity=".5" /><circle cx="18" cy="18" r="3" /><circle cx="32" cy="14" r="3" /><circle cx="46" cy="18" r="3" /></g>),
  bottle: (<g {...S}><path d="M24 22h16v28a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4z" /><path d="M28 22v-6h8v6M30 10h4v6h-4z" /><path d="M24 34h16" /><path d="M46 20l4-4M48 28h5" /></g>),
  cloth: (<g {...S}><path d="M12 18h34l6 6v22H18l-6-6z" /><path d="M12 18v22M46 18v6h6" /><path d="M20 28c6 3 14-3 20 0M20 36c6 3 14-3 20 0" /></g>),
  spray: (<g {...S}><path d="M22 26h18v24a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z" /><path d="M26 26v-8h10l6 4h-6" /><path d="M46 16h2M48 22h3M46 28h2" /><path d="M22 38h18" /></g>),
  vacuum: (<g {...S}><path d="M14 30h22a6 6 0 0 1 6 6v0a6 6 0 0 1-6 6H14z" /><path d="M42 34h8l4 12" /><path d="M20 42v8h10v-8" /><path d="M14 30v12" /></g>),
  polisher: (<g {...S}><ellipse cx="30" cy="44" rx="18" ry="6" /><path d="M24 38V26h12v12" /><path d="M36 30h14a4 4 0 0 1 4 4" /><path d="M20 22h20" /></g>),
  tint: (<g {...S}><path d="M10 44l8-24h28l8 24z" /><path d="M18 20l6 24M30 20v24M42 20l-6 24" opacity=".5" /><path d="M10 44h44" /></g>),
  shield: (<g {...S}><path d="M32 8l18 6v14c0 12-8 20-18 24-10-4-18-12-18-24V14z" /><path d="M24 30l6 6 10-12" /></g>),
  cover: (<g {...S}><path d="M8 44l6-14c2-4 6-6 10-6h16c4 0 8 2 10 6l6 14" /><path d="M8 44h48" /><path d="M14 44c0-6 4-8 8-8M42 36c4 0 8 2 8 8" /><path d="M20 24c4-6 20-6 24 0" opacity=".5" /></g>),
  roofrack: (<g {...S}><path d="M8 26h48" /><path d="M12 26v-6h40v6M20 20v6M32 20v6M44 20v6" /><path d="M10 46l6-12h32l6 12z" /><circle cx="18" cy="48" r="3" /><circle cx="46" cy="48" r="3" /></g>),
  step: (<g {...S}><path d="M8 26h48l-4 10H12z" /><path d="M16 36v8M48 36v8" /><path d="M16 30h4M28 30h4M40 30h4" /></g>),
  mudflap: (<g {...S}><path d="M20 10h24v36l-6 8H26l-6-8z" /><path d="M26 18h12M26 26h12M26 34h12" /></g>),
  oil: (<g {...S}><path d="M16 18h24l8 8v24a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4z" /><path d="M40 18v-6h-8v6" /><path d="M24 34c0-4 4-8 4-8s4 4 4 8a4 4 0 0 1-8 0z" /></g>),
  filter: (<g {...S}><rect x="10" y="18" width="44" height="28" rx="3" /><path d="M16 18v28M22 18v28M28 18v28M34 18v28M40 18v28M46 18v28" /></g>),
  wiper: (<g {...S}><path d="M10 46L50 14" /><path d="M14 50L54 18" /><path d="M46 12l8 4-2 4" /><path d="M12 44l-2 6" /></g>),
  brake: (<g {...S}><circle cx="32" cy="32" r="20" /><circle cx="32" cy="32" r="6" /><path d="M14 22c4-8 12-12 18-12" strokeWidth="5" /><circle cx="32" cy="18" r="1.5" /><circle cx="44" cy="36" r="1.5" /><circle cx="22" cy="40" r="1.5" /></g>),
};

const TINTS: Record<string, [string, string]> = {
  electronics: ["#FEF3C7", "#92400E"],
  interior: ["#E0F2FE", "#075985"],
  lighting: ["#FEF9C3", "#854D0E"],
  "car-care": ["#DCFCE7", "#166534"],
  exterior: ["#EDE9FE", "#5B21B6"],
  maintenance: ["#FFE4E6", "#9F1239"],
};

export function ProductArt({ art, category, size = 64, className = "" }: { art?: string; category: string; size?: number; className?: string }) {
  const [bg, fg] = TINTS[category] ?? ["#F1F2F4", "#374151"];
  return (
    <div aria-hidden="true" className={`flex items-center justify-center rounded-xl ${className}`} style={{ background: bg, color: fg }}>
      <svg width={size} height={size} viewBox="0 0 64 64">{ART[art ?? ""] ?? ART.organizer}</svg>
    </div>
  );
}
