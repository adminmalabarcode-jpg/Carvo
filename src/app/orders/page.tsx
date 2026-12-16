"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { BottomNav } from "@/components/ui";
import { formatAed } from "@/lib/format";
import { readOrders, type PlacedOrder } from "@/lib/orders";

let cached: PlacedOrder[] | null = null;
const noop = () => () => {};

export default function OrdersPage() {
  const orders = useSyncExternalStore(noop, () => (cached ??= readOrders()), () => null);
  return (
    <main className="page px-5 pb-28 pt-5">
      <h1 className="mb-4 font-display text-2xl font-semibold">My orders</h1>
      {orders && orders.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-white p-8 text-center">
          <span className="font-semibold">No orders yet</span>
          <Link href="/home" className="tap rounded-xl bg-amber px-5 py-3 text-sm font-bold">Start shopping</Link>
        </div>
      )}
      <div className="stagger flex flex-col gap-3">
        {orders?.map((o) => (
          <Link key={o.id} href={`/orders/${o.id}`} className="tap flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3.5">
            <div className="flex flex-col">
              <span className="text-sm font-bold">#{o.id}</span>
              <span className="text-xs text-muted">{o.lines.length} item{o.lines.length > 1 ? "s" : ""} · {new Date(o.placedAt).toLocaleDateString("en-AE", { day: "numeric", month: "short" })}</span>
            </div>
            <span className="text-sm font-bold">{formatAed(o.totalAed)}</span>
          </Link>
        ))}
      </div>
      <BottomNav />
    </main>
  );
}
