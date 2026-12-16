"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Car, Road } from "@/components/car";
import { IconHome } from "@/components/icons";
import { BackLink } from "@/components/ui";
import { formatAed } from "@/lib/format";
import { DELIVERY, PAYMENT, readOrders, type PlacedOrder } from "@/lib/orders";
import type { Seller } from "@/lib/types";

const STEPS = ["Order placed", "Seller accepted", "Packed", "Out for delivery", "Delivered"];

// Read the saved orders once on the client; the server renders the loading state.
const noop = () => () => {};
// getSnapshot must return the same object between calls, so cache by id.
const cache = new Map<string, PlacedOrder | null>();
function useOrder(id: string): PlacedOrder | null | undefined {
  return useSyncExternalStore(
    noop,
    () => {
      if (!cache.has(id)) cache.set(id, readOrders().find((o) => o.id === id) ?? null);
      return cache.get(id) ?? null;
    },
    () => undefined,
  );
}

export function Tracking({ id, sellers }: { id: string; sellers: Seller[] }) {
  const order = useOrder(id);
  const [now] = useState(() => Date.now());

  if (order === undefined) return <main className="min-h-dvh bg-ink" />;
  if (order === null)
    return (
      <main className="page flex min-h-dvh flex-col items-center justify-center gap-3 p-8 text-center">
        <span className="font-semibold">We couldn&apos;t find order {id} on this device.</span>
        <Link href="/home" className="tap rounded-xl bg-amber px-5 py-3 text-sm font-bold">Back to shopping</Link>
      </main>
    );

  const placed = new Date(order.placedAt);
  // Demo progress: the first shipment moves along as minutes pass since the order.
  const mins = (now - placed.getTime()) / 60000;
  const progress = Math.min(4, 1 + Math.floor(mins / 2));
  const bySeller = Object.entries(
    order.lines.reduce<Record<string, PlacedOrder["lines"]>>((acc, l) => ((acc[l.sellerId] ??= []).push(l), acc), {}),
  );
  const installs = order.lines.filter((l) => l.install);

  return (
    <main className="page pb-10">
      <section className="flex flex-col gap-4 bg-ink px-5 pb-5 pt-4 text-white">
        <div className="flex items-center gap-3">
          <BackLink href="/home" label="Back to home" dark />
          <div className="flex flex-col">
            <h1 className="font-display text-xl font-semibold">Order #{order.id}</h1>
            <span className="text-xs text-[#a7b0be]">
              {placed.toLocaleString("en-AE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · {bySeller.length} shipment{bySeller.length > 1 ? "s" : ""}
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[13px] font-semibold text-[#fcd34d]">{STEPS[progress]}</span>
          <span className="font-display text-[26px] font-semibold">
            {order.delivery === "pickup" ? "Ready for pickup today" : order.delivery === "same-day" ? "Arriving today" : "Arriving tomorrow"}
          </span>
        </div>
        <div className="relative h-14">
          <Road className="absolute bottom-1.5 left-0 right-10 opacity-70" />
          <div className="absolute bottom-2 left-0 transition-transform duration-1000" style={{ transform: `translateX(${Math.round(((progress - 1) / 3) * 190)}px)` }}>
            <Car width={110} label="Your delivery" />
          </div>
          <span aria-hidden="true" className="absolute bottom-0.5 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-amber text-ink">
            <IconHome size={16} />
          </span>
        </div>
      </section>

      <div className="stagger flex flex-col gap-3 px-5 pt-4">
        {bySeller.map(([sellerId, lines], i) => {
          const step = i === 0 ? progress : Math.max(1, progress - 1);
          return (
            <div key={sellerId} className="flex flex-col gap-3.5 rounded-2xl border border-line bg-white p-4">
              <span className="text-sm font-bold">Shipment {i + 1} · {sellers.find((s) => s.id === sellerId)?.name}</span>
              <ol className="flex flex-col">
                {STEPS.map((s, k) => (
                  <li key={s} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={`h-3.5 w-3.5 rounded-full ${k < step ? "bg-emerald-700" : k === step ? "bg-amber ring-4 ring-amber-soft" : "border-2 border-gray-300"}`}
                      />
                      {k < STEPS.length - 1 && <span className={`h-6 w-0.5 ${k < step ? "bg-emerald-700" : "bg-line"}`} />}
                    </div>
                    <span className={`-mt-0.5 text-[13px] ${k <= step ? "font-semibold" : "text-muted"}`}>{s}</span>
                  </li>
                ))}
              </ol>
              <ul className="flex flex-col gap-1 border-t border-gray-100 pt-3 text-xs text-muted">
                {lines.map((l) => (
                  <li key={l.productId} className="flex justify-between gap-3">
                    <span className="truncate">{l.qty} × {l.name}{l.install ? " + installation" : ""}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}

        {installs.length > 0 && (
          <div className="flex flex-col gap-1 rounded-2xl bg-amber-soft px-4 py-3.5">
            <span className="text-sm font-bold">Installation to book</span>
            <span className="text-[13px] text-amber-900">The seller will call you to fix a time at their shop.</span>
          </div>
        )}

        <div className="flex justify-between rounded-2xl border border-line bg-white px-4 py-3.5 text-[13px]">
          <span className="text-muted">{PAYMENT[order.payment]} · {DELIVERY[order.delivery].label}</span>
          <span className="font-bold">{formatAed(order.totalAed)}</span>
        </div>
      </div>
    </main>
  );
}
