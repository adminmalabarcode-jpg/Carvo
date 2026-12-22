import Link from "next/link";
import { Car, Road } from "@/components/car";
import { IconHome } from "@/components/icons";
import { BackLink } from "@/components/ui";
import { getSellers } from "@/lib/catalog";
import { formatAed } from "@/lib/format";
import { myOrder } from "@/lib/my-orders";
import { ReviewForm } from "../review-form";
import { DELIVERY, PAYMENT, SHIPMENT_STEPS, stepIndex, type DeliveryOption, type PaymentOption } from "@/lib/orders";

export default async function OrderPage(props: PageProps<"/orders/[id]">) {
  const { id } = await props.params;
  const [order, sellers] = await Promise.all([myOrder(id), getSellers()]);

  if (!order)
    return (
      <main className="page flex min-h-[calc(100dvh-env(safe-area-inset-top))] flex-col items-center justify-center gap-3 p-8 text-center">
        <span className="font-semibold">We couldn&apos;t find order {id}.</span>
        <span className="text-sm text-muted">Log in with the number you ordered from.</span>
        <Link href={`/login?next=/orders/${id}`} className="tap rounded-xl bg-fg px-5 py-3 text-sm font-bold text-ground">Log in</Link>
      </main>
    );

  const shipments = order.order_shipments;
  const lead = Math.max(0, ...shipments.map((s) => stepIndex(s.status)));
  const allDone = shipments.every((s) => s.status === "delivered");
  const delivery = order.delivery_option as DeliveryOption;
  const placed = new Date(order.created_at);
  const carX = Math.round((lead / (SHIPMENT_STEPS.length - 1)) * 190);
  const installs = shipments.flatMap((s) => s.order_items).filter((i) => i.install);

  return (
    <main className="page pb-10">
      <section className="flex flex-col gap-4 bg-ink px-5 pb-5 pt-4 text-fg">
        <div className="flex items-center gap-3">
          <BackLink href="/orders" label="Back to orders" dark />
          <div className="flex flex-col">
            <h1 className="font-display text-xl font-semibold">Order #{order.id}</h1>
            <span className="text-xs text-muted">
              {placed.toLocaleString("en-AE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" })} · {shipments.length} shipment{shipments.length > 1 ? "s" : ""}
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[13px] font-semibold text-gold-text">{SHIPMENT_STEPS[lead].label}</span>
          <span className="font-display text-[26px] font-semibold">
            {allDone ? "Delivered" : delivery === "pickup" ? "Pick up from the shop" : delivery === "same-day" ? "Arriving today" : "Arriving tomorrow"}
          </span>
        </div>
        <div className="relative h-14">
          <Road className="absolute bottom-1.5 left-0 right-10 opacity-70" />
          <div className="absolute bottom-2 left-0" style={{ transform: `translateX(${carX}px)` }}>
            <Car width={110} label="Your delivery" moving={!allDone} />
          </div>
          <span aria-hidden="true" className="absolute bottom-0.5 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-gold text-on-gold">
            <IconHome size={16} />
          </span>
        </div>
      </section>

      <div className="stagger flex flex-col gap-3 px-5 pt-4">
        {shipments.map((s, i) => {
          const step = stepIndex(s.status);
          const stopped = ["cancelled", "rejected", "returned"].includes(s.status);
          return (
            <div key={s.id} className="flex flex-col gap-3.5 rounded-2xl border border-line bg-surface p-4">
              <span className="text-sm font-bold">Shipment {i + 1} · {sellers.find((x) => x.id === s.seller_id)?.name ?? "Seller"}</span>
              {stopped ? (
                <span className="rounded-lg bg-bad/10 px-3 py-2 text-sm font-semibold capitalize text-bad">{s.status}</span>
              ) : (
                <ol className="flex flex-col">
                  {SHIPMENT_STEPS.map((st, k) => (
                    <li key={st.status} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className={`h-3.5 w-3.5 rounded-full ${k < step ? "bg-ok" : k === step ? "bg-gold ring-4 ring-gold-soft" : "border-2 border-line"}`} />
                        {k < SHIPMENT_STEPS.length - 1 && <span className={`h-6 w-0.5 ${k < step ? "bg-ok" : "bg-line"}`} />}
                      </div>
                      <span className={`-mt-0.5 text-[13px] ${k <= step ? "font-semibold" : "text-muted"}`}>{st.label}</span>
                    </li>
                  ))}
                </ol>
              )}
              <ul className="flex flex-col gap-1 border-t border-line pt-3 text-xs text-muted">
                {s.order_items.map((l) => (
                  <li key={l.id} className="truncate">{l.qty} × {l.name}{l.install ? " + installation" : ""}</li>
                ))}
              </ul>
              {s.status === "delivered" && s.order_items.some((l) => l.product_id) && (
                <div className="flex flex-col gap-2 border-t border-line pt-3">
                  <span className="text-sm font-bold">Rate your items</span>
                  {s.order_items.filter((l) => l.product_id).map((l) => {
                    const mine = order.reviews.find((r) => r.order_item_id === l.id);
                    return <ReviewForm key={l.id} itemId={l.id} name={l.name} initial={mine ? { rating: mine.rating, comment: mine.comment } : undefined} />;
                  })}
                </div>
              )}
            </div>
          );
        })}

        {installs.length > 0 && (
          <div className="flex flex-col gap-1 rounded-2xl bg-gold-soft px-4 py-3.5">
            <span className="text-sm font-bold">Installation to book</span>
            <span className="text-[13px] text-gold-text">The seller will call you to fix a time at their shop.</span>
          </div>
        )}

        <div className="flex justify-between rounded-2xl border border-line bg-surface px-4 py-3.5 text-[13px]">
          <span className="text-muted">{PAYMENT[order.payment_method as PaymentOption]} · {DELIVERY[delivery].label}</span>
          <span className="font-bold">{formatAed(Number(order.total))}</span>
        </div>
      </div>
    </main>
  );
}
