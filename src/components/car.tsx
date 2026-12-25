import { useId } from "react";

// Side views drawn for Souq Auto: a double-cab pickup, an SUV and a sedan. The wheels turn when the car moves.
export type CarKind = "pickup" | "suv" | "sedan";

const PICKUPS = ["toyota-hilux", "ford-ranger"];
const SEDANS = [
  "toyota-camry", "toyota-corolla", "toyota-yaris", "nissan-altima", "nissan-sunny", "lexus-es", "mitsubishi-attrage",
  "hyundai-elantra", "hyundai-accent", "kia-pegas", "honda-civic", "honda-accord",
];
export function carKind(modelId?: string | null): CarKind {
  if (!modelId) return "suv";
  return PICKUPS.includes(modelId) ? "pickup" : SEDANS.includes(modelId) ? "sedan" : "suv";
}

const SHAPE: Record<CarKind, { body: string; glass: string[]; lines: string; handles: string; mirror: string }> = {
  pickup: {
    body: "M14 99L14 66Q14 61 19 61L122 59L136 27Q139 19 148 18L214 17Q225 17 232 26L254 56L318 62Q337 65 341 80L345 96Q346 106 338 108L312 108A30 30 0 0 0 252 108L108 108A30 30 0 0 0 48 108L20 108Q14 107 14 99Z",
    glass: ["M147 29Q149 25 154 25L176 25L176 56L136 57Z", "M183 25L212 25Q219 25 224 31L243 56L183 56Z"],
    lines: "M128 60L128 106M180 24L180 104M246 60L246 82M20 68L126 66",
    handles: "M140 68h14M190 68h14",
    mirror: "M236 50h9q3 0 3 4v5h-12z",
  },
  suv: {
    body: "M14 99L15 64Q17 57 21 50L33 26Q37 17 47 17L208 16Q220 16 228 25L254 56L318 62Q337 65 341 80L345 96Q346 106 338 108L312 108A30 30 0 0 0 252 108L108 108A30 30 0 0 0 48 108L20 108Q14 107 14 99Z",
    glass: ["M44 29Q46 25 52 25L92 25L92 56L31 57Z", "M99 25L166 25L166 56L99 56Z", "M173 25L207 25Q214 25 219 31L240 56L173 56Z"],
    lines: "M96 24L96 84M170 24L170 104M246 60L246 82M20 66L240 64",
    handles: "M108 68h14M180 68h14",
    mirror: "M236 50h9q3 0 3 4v5h-12z",
  },
  sedan: {
    body: "M14 99L14 72Q15 64 24 62L70 57L98 34Q106 27 118 27L190 26Q203 26 212 34L246 58L314 66Q336 69 341 82L345 96Q346 106 338 108L312 108A30 30 0 0 0 252 108L108 108A30 30 0 0 0 48 108L20 108Q14 107 14 99Z",
    glass: ["M84 57L103 40Q109 35 118 35L156 34L156 58Z", "M163 34L190 34Q199 34 206 40L230 59L163 58Z"],
    lines: "M100 62L100 80M160 33L160 104M240 62L240 82M22 72L236 66",
    handles: "M116 72h14M172 71h14",
    mirror: "M226 53h9q3 0 3 4v4h-12z",
  },
};

function Wheel({ x, moving }: { x: number; moving: boolean }) {
  return (
    <g transform={`translate(${x} 114)`}>
      <circle r="25" fill="#16171b" />
      <circle r="17" fill="#8d939d" stroke="#c9cdd4" strokeWidth="2" />
      <g className={moving ? "wheel" : "roll"}>
        <circle r="15" fill="none" />
        <path d="M0-15V15M-14.3-4.6L14.3 4.6M-8.8 12.1L8.8-12.1M8.8 12.1L-8.8-12.1M14.3-4.6L-14.3 4.6" stroke="#3a3e47" strokeWidth="3.5" />
      </g>
      <circle r="4.500" fill="#dde0e5" />
    </g>
  );
}

/** The drawing itself, for use inside an <svg viewBox="0 0 360 146">. */
export function CarShape({ kind = "suv", moving = false }: { kind?: CarKind; moving?: boolean }) {
  const id = useId();
  const s = SHAPE[kind];
  return (
    <>
      <ellipse cx="180" cy="139" rx="172" ry="6" fill="#000" opacity=".28" />
      <path d="M48 108A30 30 0 0 1 108 108ZM252 108A30 30 0 0 1 312 108Z" fill="#1b1d22" />
      <clipPath id={id}><path d={s.body} /></clipPath>
      <path d={s.body} fill="#f0f1f3" />
      <g clipPath={`url(#${id})`}>
        <rect y="80" width="360" height="40" fill="#c3c8d0" />
        <rect y="98" width="360" height="20" fill="#3b3f48" />
      </g>
      {s.glass.map((d) => <path key={d} d={d} fill="#28303d" />)}
      <path d={s.lines} stroke="#a3a9b3" strokeWidth="1.5" fill="none" />
      <path d={s.handles} stroke="#8b919b" strokeWidth="3" strokeLinecap="round" />
      <path d="M48 108A30 30 0 0 1 108 108M252 108A30 30 0 0 1 312 108" fill="none" stroke="#2a2d34" strokeWidth="7" />
      <path d="M118 110H242" stroke="#2a2d34" strokeWidth="5" strokeLinecap="round" />
      <path d="M314 67L333 70Q339 74 340 80L320 78Z" fill="#fff3cf" stroke="#8b919b" />
      <rect x="13" y={kind === "sedan" ? 72 : 66} width="7" height={kind === "sedan" ? 14 : 22} rx="2" fill="#c5392f" />
      <path d={s.mirror} fill="#d7dae0" stroke="#8b919b" />
      <circle cx="330" cy="98" r="4.500" fill="#dde0e5" />
      <Wheel x={78} moving={moving} />
      <Wheel x={282} moving={moving} />
    </>
  );
}

export function Car({ width = 190, label = "Your car", moving = true, kind = "pickup" }: { width?: number | string; label?: string; moving?: boolean; kind?: CarKind }) {
  return (
    <svg role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} viewBox="0 0 360 146" style={{ width, aspectRatio: "360 / 146" }} className="block overflow-visible">
      <CarShape kind={kind} moving={moving} />
    </svg>
  );
}

export function Van({ className = "" }: { className?: string }) {
  return (
    <svg role="img" aria-label="Delivery van" viewBox="0 0 160 88" className={`block ${className}`}>
      <ellipse cx="80" cy="82" rx="76" ry="4" fill="#000" opacity=".28" />
      <path d="M6 70V18Q6 12 12 12H92Q98 12 102 17L122 42L144 48Q152 51 152 59V70Q152 74 148 74H10Q6 74 6 70Z" fill="#f0f1f3" />
      <path d="M6 60H152V70Q152 74 148 74H10Q6 74 6 70Z" fill="#c3c8d0" />
      <path d="M84 20H92Q95 20 97 23L111 42H84Z" fill="#28303d" />
      <path d="M76 16V72" stroke="#a3a9b3" strokeWidth="1.5" />
      <path d="M14 36H68V46H14Z" fill="#e0b04a" />
      <path d="M142 52L150 55V61H142Z" fill="#fff3cf" />
      <rect x="5" y="44" width="5" height="12" fill="#c5392f" />
      {[36, 122].map((x) => <g key={x}><circle cx={x} cy="72" r="12" fill="#16171b" /><circle cx={x} cy="72" r="6" fill="#a3a9b3" /></g>)}
    </svg>
  );
}

/** Desert road background: dusk in dark mode, daytime in light mode. Put it first inside a relative, overflow-hidden box. */
export function Desert({ road = 54 }: { road?: number }) {
  return (
    <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(var(--s1), var(--s2) 52%, var(--s3) 90%)" }}>
      <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="absolute left-0 h-[34%] max-h-[210px] w-[220%] max-w-none md:w-full" style={{ bottom: road - 2 }}>
        <path d="M0 110C180 30 340 40 560 96S1080 20 1440 84V200H0Z" fill="var(--d1)" />
        <path d="M0 150C240 130 420 60 720 120S1180 130 1440 96V200H0Z" fill="var(--d2)" />
        <path d="M720 120C860 150 1040 146 1440 96V200H620Z" fill="var(--d3)" opacity=".55" />
      </svg>
      <div className="absolute inset-x-0 bottom-0" style={{ height: road, background: "var(--road)" }} />
      <div className="absolute inset-x-0 h-[3px]" style={{ bottom: Math.round(road * 0.36), background: "repeating-linear-gradient(90deg, var(--mark) 0 26px, transparent 26px 46px)" }} />
    </div>
  );
}

/** Road strip with moving dashes */
export function Road({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`road h-[3px] ${className}`} />;
}
