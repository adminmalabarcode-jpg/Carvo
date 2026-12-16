"use client";

import { useState, useTransition } from "react";
import { setShipmentStatus } from "@/app/seller/actions";

type Step = { to: string; label: string };

/** The buttons that move an order to its next step. Cancelling asks first. */
export function ShipmentActions({ id, next, alt, askCourier }: { id: string; next?: Step; alt?: Step; askCourier?: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [courier, setCourier] = useState("");
  if (!next && !alt) return null;

  const go = (to: string) =>
    start(async () => {
      setError(null);
      const r = await setShipmentStatus(id, to, askCourier && to === next?.to ? courier : undefined);
      if (r.error) setError(r.error);
      setConfirming(false);
    });

  return (
    <div className="flex flex-col gap-2">
      {askCourier && next && (
        <label className="flex flex-col gap-1">
          <span className="text-xs text-muted">Courier (optional)</span>
          <input
            value={courier}
            onChange={(e) => setCourier(e.target.value)}
            placeholder="Aramex, own driver…"
            className="h-11 rounded-xl border border-line bg-surface-2 px-3 outline-none focus:border-gold"
          />
        </label>
      )}
      {confirming && alt ? (
        <div className="flex flex-col gap-2 rounded-2xl border border-bad/30 bg-bad/10 p-3">
          <span className="text-sm">{alt.label} this order? The customer will see this on their order page.</span>
          <div className="flex gap-2">
            <button disabled={pending} onClick={() => go(alt.to)} className="tap h-10 flex-1 rounded-full bg-bad text-sm font-bold text-white disabled:opacity-60">
              Yes, {alt.label.toLowerCase()}
            </button>
            <button disabled={pending} onClick={() => setConfirming(false)} className="tap h-10 flex-1 rounded-full border border-line text-sm font-semibold">
              Keep order
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          {next && (
            <button disabled={pending} onClick={() => go(next.to)} className="tap h-11 flex-1 rounded-full bg-gold text-sm font-bold disabled:opacity-60">
              {pending ? "Saving…" : next.label}
            </button>
          )}
          {alt && (
            <button disabled={pending} onClick={() => setConfirming(true)} className="tap h-11 rounded-full border border-line px-4 text-sm font-semibold text-muted">
              {alt.label}
            </button>
          )}
        </div>
      )}
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
    </div>
  );
}
