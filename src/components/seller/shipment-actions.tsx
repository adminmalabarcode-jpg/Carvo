"use client";

import { useState, useTransition } from "react";
import { setShipmentStatus } from "@/app/seller/actions";
import { btn } from "@/components/seller/bits";

type Step = { to: string; label: string };

/** The buttons that move an order to its next step. Rejecting or cancelling asks first, because the customer is told. */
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
    <div className="flex flex-col gap-2.5">
      {confirming && alt ? (
        <>
          <p className="text-[15px]">{alt.label === "Returned" ? "Mark this order as returned?" : `${alt.label} this order?`} The customer will see it.</p>
          <div className="flex gap-2.5">
            <button disabled={pending} onClick={() => go(alt.to)} className="tap min-h-12 flex-1 rounded-xl bg-bad px-3 text-[15px] font-bold text-ground disabled:opacity-60">{pending ? "Saving…" : alt.label === "Returned" ? "Yes, returned" : `${alt.label} order`}</button>
            <button disabled={pending} onClick={() => setConfirming(false)} className={`${btn.line} flex-1`}>Keep it</button>
          </div>
        </>
      ) : (
        <>
          {askCourier && next && (
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              <span>Courier <span className="font-normal text-fg2">optional</span></span>
              <input value={courier} onChange={(e) => setCourier(e.target.value)} placeholder="Aramex or your own driver" className="h-12 rounded-xl border border-ctl bg-ground px-3.5 font-medium outline-none placeholder:text-muted focus:border-gold-text" />
            </label>
          )}
          <div className="flex gap-2.5">
            {next && <button disabled={pending} onClick={() => go(next.to)} className={`${btn.gold} flex-[1.6]`}>{pending ? "Saving…" : next.label}</button>}
            {alt && <button disabled={pending} onClick={() => setConfirming(true)} className={`${btn.line} flex-1`}>{alt.label}</button>}
          </div>
        </>
      )}
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
    </div>
  );
}
