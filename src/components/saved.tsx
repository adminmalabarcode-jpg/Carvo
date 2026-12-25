"use client";

import { useSyncExternalStore } from "react";
import { IconHeart } from "./icons";

const KEY = "souqauto_saved";
const EVENT = "souqauto-saved";
const read = () => { try { return localStorage.getItem(KEY) ?? "[]"; } catch { return "[]"; } };
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("storage", cb); };
}

/** Parts saved for later, kept on this phone. */
export function useSaved() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  let ids: string[] = [];
  try { const v = JSON.parse(raw); if (Array.isArray(v)) ids = v.filter((x) => typeof x === "string"); } catch { /* start empty */ }
  const toggle = (id: string) => {
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids].slice(0, 100);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
    window.dispatchEvent(new Event(EVENT));
  };
  return { ids, toggle };
}

export function SaveButton({ id }: { id: string }) {
  const { ids, toggle } = useSaved();
  const on = ids.includes(id);
  return (
    <button type="button" aria-pressed={on} aria-label={on ? "Remove from saved parts" : "Save for later"} onClick={() => toggle(id)} className={`tap flex h-11 w-11 items-center justify-center rounded-xl bg-[#181a1f] ${on ? "text-[#e3b95c]" : "text-white"}`}>
      <IconHeart size={22} fill={on} />
    </button>
  );
}
export function SavedCount() {
  return <>{useSaved().ids.length || "None"}</>;
}
