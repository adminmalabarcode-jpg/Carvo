import Link from "next/link";
import { BottomNav } from "@/components/ui";
import { formatAed } from "@/lib/format";
import { myOrders } from "@/lib/my-orders";

export const metadata = { title: "My orders — Souq Auto" };

export default async function OrdersPage() {
  const orders = await myOrders();
  return (
    <main className="page px-5 pb-28 pt-5">
      <h1 className="mb-4 font-display text-2xl font-semibold">My orders</h1>
      {orders === null ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface p-8 text-center">
          <span className="font-semibold">Log in to see your orders</span>
          <Link href="/login?next=/orders" className="tap rounded-xl bg-fg px-5 py-3 text-sm font-bold text-ground">Log in</Link>
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface p-8 text-center">
          <span className="font-semibold">No orders yet</span>
          <Link href="/home" className="tap rounded-xl bg-gold px-5 py-3 text-sm font-bold">Start shopping</Link>
        </div>
      ) : (
        <div className="stagger flex flex-col gap-3">
          {orders.map((o) => (
            <Link key={o.id} href={`/orders/${o.id}`} className="tap flex items-center justify-between rounded-2xl border border-line bg-surface px-4 py-3.5">
              <div className="flex flex-col">
                <span className="text-sm font-bold">#{o.id}</span>
                <span className="text-xs text-muted">{new Date(o.created_at).toLocaleDateString("en-AE", { day: "numeric", month: "short", year: "numeric" })}</span>
              </div>
              <span className="text-sm font-bold">{formatAed(Number(o.total))}</span>
            </Link>
          ))}
        </div>
      )}
      <BottomNav />
    </main>
  );
}
