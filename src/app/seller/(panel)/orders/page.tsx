import Link from "next/link";
import { Card, Empty, PageHead, Pill } from "@/components/seller/bits";
import { ShipmentActions } from "@/components/seller/shipment-actions";
import { formatAed } from "@/lib/format";
import { DELIVERY, PAYMENT, type DeliveryOption, type PaymentOption } from "@/lib/orders";
import { DONE_STATUSES, orderStep, requireShop, SHIPMENT_COLS, timeAgo, type ShipmentRow } from "@/lib/seller";

export const metadata = { title: "Orders — Souq Auto Seller" };

const TABS = [
  { key: "new", label: "New", statuses: ["placed"] },
  { key: "active", label: "In progress", statuses: ["accepted", "packed", "out_for_delivery"] },
  { key: "done", label: "Completed", statuses: DONE_STATUSES },
] as const;

export default async function SellerOrders(props: PageProps<"/seller/orders">) {
  const sp = await props.searchParams;
  const { db, shop } = await requireShop("/seller/orders");
  const { data } = await db.from("order_shipments").select(SHIPMENT_COLS).eq("seller_id", shop.id).order("updated_at", { ascending: false }).limit(300);
  const rows = (data ?? []) as unknown as ShipmentRow[];
  const tabKey = TABS.find((t) => t.key === sp.tab)?.key ?? (rows.some((r) => r.status === "placed") ? "new" : "active");
  const tab = TABS.find((t) => t.key === tabKey)!;
  const list = rows.filter((r) => (tab.statuses as readonly string[]).includes(r.status));

  return (
    <main className="page flex flex-col gap-5">
      <PageHead title="Orders" sub={`${rows.length} order${rows.length === 1 ? "" : "s"} in total`} />
      <nav aria-label="Order status" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {TABS.map((t) => {
          const n = rows.filter((r) => (t.statuses as readonly string[]).includes(r.status)).length;
          const on = t.key === tabKey;
          return (
            <Link
              key={t.key}
              href={`/seller/orders?tab=${t.key}`}
              aria-current={on ? "page" : undefined}
              className={`tap flex h-10 flex-none items-center gap-2 rounded-full border px-4 text-sm font-semibold ${on ? "border-transparent bg-fg text-ground" : "border-line bg-surface text-muted"}`}
            >
              {t.label}
              <span className={`rounded-full px-1.5 text-[11px] ${on ? "bg-ground/20" : "bg-surface-2"}`}>{n}</span>
            </Link>
          );
        })}
      </nav>

      {list.length === 0 ? (
        <Empty
          title={tabKey === "new" ? "No new orders" : tabKey === "active" ? "Nothing in progress" : "No completed orders yet"}
          note={tabKey === "new" ? "When a customer buys from your shop, the order appears here." : undefined}
        />
      ) : (
        <div className="stagger grid gap-3 lg:grid-cols-2">
          {list.map((r) => {
            const pickup = r.orders?.delivery_option === "pickup";
            const step = orderStep(r.status, pickup);
            const delivery = DELIVERY[(r.orders?.delivery_option ?? "next-day") as DeliveryOption];
            return (
              <Card key={r.id} className="flex flex-col gap-3 p-4">
                <Link href={`/seller/orders/${r.id}`} className="flex items-start gap-3">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-semibold">#{r.order_id}</span>
                    <span className="text-xs text-muted">
                      {timeAgo(r.orders?.created_at ?? r.updated_at)} · {delivery.label} · {PAYMENT[(r.orders?.payment_method ?? "cod") as PaymentOption]}
                    </span>
                  </span>
                  <Pill tone={step.tone}>{step.label}</Pill>
                </Link>
                <ul className="flex flex-col gap-1.5 rounded-2xl bg-surface-2 p-3 text-sm">
                  {r.order_items.map((i) => (
                    <li key={i.id} className="flex gap-2">
                      <span className="font-semibold tabular-nums">{i.qty}×</span>
                      <span className="min-w-0 flex-1">
                        {i.name}
                        {i.install && <span className="ml-1.5 rounded-md bg-gold-soft px-1.5 py-0.5 text-[11px] font-semibold text-gold-text">+ fitting</span>}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">You receive</span>
                  <span className="font-semibold tabular-nums">
                    {formatAed(Number(r.subtotal) - Number(r.commission_aed))}
                    <span className="ml-1.5 text-xs font-normal text-muted">of {formatAed(Number(r.subtotal))}</span>
                  </span>
                </div>
                <ShipmentActions id={r.id} next={step.next} alt={step.alt} askCourier={r.status === "packed" && !pickup} />
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}
