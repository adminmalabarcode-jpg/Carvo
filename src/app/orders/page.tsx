import Link from "next/link";
import { IconNext } from "@/components/icons";
import { BottomNav, SiteFooter, SiteHeader } from "@/components/ui";
import { BTN } from "@/lib/ui";
import { formatAed } from "@/lib/format";
import { myCar } from "@/lib/my-car";
import { myOrders } from "@/lib/my-orders";

export const metadata = { title: "My orders — Souq Auto" };

export default async function OrdersPage() {
  const [orders, car] = await Promise.all([myOrders(), myCar()]);
  return (
    <main className="page pb-28 md:pb-0">
      <SiteHeader car={car?.short} />
      <div className="mx-auto max-w-[640px] px-5 pt-5 md:pt-9">
        <h1 className="font-display text-[28px] font-bold tracking-tight">Orders</h1>
        {!orders?.length ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <p className="text-fg2">{orders === null ? "Log in to see your orders." : "You have no orders yet."}</p>
            <Link href={orders === null ? "/login?next=/orders" : "/shop"} className={`${BTN} bg-gold text-on-gold`}>{orders === null ? "Log in" : "Go to the shop"}</Link>
          </div>
        ) : (
          <ul className="mt-3 rounded-2xl bg-surface px-4">
            {orders.map((o, i) => (
              <li key={o.id} className={i ? "border-t border-line" : ""}>
                <Link href={`/orders/${o.id}`} className="tap flex min-h-[66px] items-center gap-3 py-2.5">
                  <span className="flex-1"><b className="block">{o.id}</b><span className="text-sm text-fg2">{new Date(o.created_at).toLocaleDateString("en-AE", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Dubai" })}</span></span>
                  <b>{formatAed(Number(o.total))}</b><IconNext color="var(--c-muted)" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <SiteFooter />
      <BottomNav />
    </main>
  );
}
