"use client";

import Link from "next/link";
import { createContext, useContext, useState } from "react";
import { formatAed } from "@/lib/format";
import { ROOF, SPOTS, ZONES, type ZoneSlug } from "@/lib/zones";
import { CarShape, type CarKind } from "./car";
import { ProductPicture } from "./product-art";

export type ZoneInfo = { slug: ZoneSlug; name: string; count: number; from: number; art?: string; image?: string };

const Ctx = createContext<{ zone: ZoneSlug; pick: (z: ZoneSlug) => void }>({ zone: "electronics", pick: () => {} });

/** Shares the chosen place on the car between the drawing and the panel beside it. */
export function ZoneProvider({ children }: { children: React.ReactNode }) {
  const [zone, pick] = useState<ZoneSlug>("electronics");
  return <Ctx.Provider value={{ zone, pick }}>{children}</Ctx.Provider>;
}

export function ZoneCar({ kind, label }: { kind: CarKind; label: string }) {
  const { zone, pick } = useContext(Ctx);
  const [x1, x2, y] = ROOF[kind];
  const [ex, ey] = SPOTS[kind].electronics;
  return (
    <div className="arrive relative" style={{ aspectRatio: "360 / 146" }}>
      <svg role="img" aria-label={label} viewBox="0 0 360 146" className="block h-full w-full overflow-visible">
        <defs><linearGradient id="beam"><stop offset="0" stopColor="#e3b95c" stopOpacity=".55" /><stop offset="1" stopColor="#e3b95c" stopOpacity="0" /></linearGradient></defs>
        <CarShape kind={kind} />
        <g key={zone} className="pop">
          {zone === "exterior" && <path d={`M${x1} ${y}H${x2}M${x1 + 10} ${y}v9M${x2 - 10} ${y}v9`} stroke="#e3b95c" strokeWidth="5" strokeLinecap="round" />}
          {zone === "electronics" && <path d={`M${ex} ${ey}L${ex + 96} ${ey - 24}V${ey + 20}Z`} fill="url(#beam)" />}
          {zone === "lighting" && <path d="M334 76L410 58V104Z" fill="url(#beam)" />}
          {zone === "car-care" && <path d="M36 94L56 68M52 94L72 68" stroke="#e3b95c" strokeWidth="4" />}
          {zone === "maintenance" && <path d="M250 57L318 64" stroke="#e3b95c" strokeWidth="5" strokeLinecap="round" />}
        </g>
      </svg>
      {ZONES.map((z) => {
        const [x, top] = SPOTS[kind][z.slug];
        const on = zone === z.slug;
        return (
          <button
            key={z.slug}
            type="button"
            aria-label={`${z.label} parts`}
            aria-pressed={on}
            onClick={() => pick(z.slug)}
            className="absolute flex h-11 w-11 items-center justify-center"
            style={{ left: `calc(${(x / 360) * 100}% - 22px)`, top: `calc(${(top / 146) * 100}% - 22px)` }}
          >
            <span className="h-5 w-5 rounded-full border-[3px] border-[#17130a]" style={{ background: on ? "#e3b95c" : "#fff", boxShadow: `0 0 0 2px ${on ? "#e3b95c" : "#fff"}` }} />
          </button>
        );
      })}
    </div>
  );
}

export function ZonePanel({ zones, fits }: { zones: ZoneInfo[]; fits: boolean }) {
  const { zone, pick } = useContext(Ctx);
  const z = zones.find((i) => i.slug === zone) ?? zones[0];
  if (!z) return null;
  return (
    <div>
      <div className="no-scrollbar flex overflow-x-auto">
        {ZONES.map((i) => {
          const on = zone === i.slug;
          return (
            <button key={i.slug} type="button" aria-pressed={on} onClick={() => pick(i.slug)} className={`min-h-11 flex-1 whitespace-nowrap border-b-[3px] px-1.5 text-[13px] font-semibold md:text-sm ${on ? "border-gold text-fg" : "border-transparent text-muted"}`}>
              {i.label}
            </button>
          );
        })}
      </div>
      <Link key={z.slug} href={`/shop?c=${z.slug}`} className="pop tap mt-3.5 flex items-center gap-3.5 px-1.5">
        <ProductPicture image={z.image} art={z.art} category={z.slug} className="h-16 w-[76px] flex-none rounded-xl" />
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold leading-6">{z.name}</span>
          <span className="block text-sm text-fg2">{z.count ? `${z.count} ${fits ? "fit" : z.count === 1 ? "part" : "parts"}, from ${formatAed(z.from)}` : "Nothing for this car yet"}</span>
        </span>
        <span className="flex h-11 flex-none items-center rounded-xl bg-gold px-4 text-[15px] font-bold text-on-gold">See all</span>
      </Link>
    </div>
  );
}
