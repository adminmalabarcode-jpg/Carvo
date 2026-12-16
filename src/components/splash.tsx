"use client";

import { useEffect, useState } from "react";
import { Car } from "./car";
import { LogoMark } from "./logo";

const KEY = "souqauto_splash_seen";
const LENGTH_MS = 2600;

/**
 * Launch intro, played once per app session: the car drives in with its headlights on,
 * the logo appears, the car speeds off and the app is revealed. Tap to skip.
 */
export function Splash() {
  const [phase, setPhase] = useState<"play" | "leaving" | "done">("play");

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(KEY) === "1";
      window.sessionStorage.setItem(KEY, "1");
    } catch {
      /* storage blocked: just play it */
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = seen ? 0 : reduce ? 900 : LENGTH_MS;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (seen) return setPhase("done");
    const t1 = setTimeout(() => setPhase("leaving"), total - 400);
    const t2 = setTimeout(() => setPhase("done"), total);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      onClick={() => setPhase("done")}
      className={`intro fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-ink transition-[opacity,transform] duration-400 ${
        phase === "leaving" ? "scale-105 opacity-0" : "opacity-100"
      }`}
    >
      {/* glow + skyline */}
      <div className="intro-glow absolute left-1/2 top-[38%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/20 blur-3xl" />
      <div className="intro-city absolute bottom-[34%] left-0 flex w-max items-end gap-1.5 opacity-60">
        {[46, 78, 58, 104, 40, 88, 64, 120, 52, 72, 96, 44, 66, 84, 46, 78, 58, 104, 40, 88, 64, 120, 52, 72].map((h, i) => (
          <span key={i} className="flex-none rounded-t-[3px] bg-[#17181c]" style={{ width: 22 + ((i * 7) % 18), height: h }} />
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 top-[66%] bg-[#0f1013]" />

      {/* logo */}
      <div className="intro-logo relative z-10 flex flex-col items-center gap-3">
        <LogoMark size={84} />
        <div className="font-display text-[34px] font-bold tracking-tight text-white">
          Souq <span className="text-gold-grad">Auto</span>
        </div>
        <div className="intro-tag text-sm text-[#9c988e]">Car accessories that fit</div>
      </div>

      {/* road + car */}
      <div className="absolute inset-x-0 top-[66%] h-24 -translate-y-full">
        <div className="road absolute inset-x-0 bottom-0 h-[3px]" />
        <div className="intro-car absolute bottom-1">
          <div className="relative">
            <div
              className="glow absolute left-[150px] top-[22px] h-10 w-40 bg-[#f3dca0] opacity-30"
              style={{ clipPath: "polygon(0 40%, 100% 0, 100% 100%, 0 60%)" }}
            />
            <div className="intro-speed absolute -left-16 top-6 flex flex-col gap-2">
              <span className="h-0.5 w-12 rounded bg-surface/40" />
              <span className="ml-4 h-0.5 w-8 rounded bg-surface/30" />
              <span className="h-0.5 w-10 rounded bg-surface/20" />
            </div>
            <Car width={170} label="" />
          </div>
        </div>
      </div>
    </div>
  );
}
