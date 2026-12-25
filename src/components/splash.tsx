"use client";

import { useEffect, useState } from "react";
import { Car, Desert } from "./car";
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
      className={`intro fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-ground transition-[opacity,transform] duration-400 ${
        phase === "leaving" ? "scale-105 opacity-0" : "opacity-100"
      }`}
    >
      <Desert road={150} />
      <div className="intro-logo relative z-10 flex flex-col items-center gap-3 text-st">
        <LogoMark size={84} />
        <div className="font-display text-[34px] font-bold tracking-tight">Souq Auto</div>
        <div className="intro-tag font-semibold text-st2">Car accessories that fit</div>
      </div>
      <div className="intro-car absolute bottom-[78px]"><Car width={190} label="" /></div>
    </div>
  );
}
