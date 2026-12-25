import Link from "next/link";
import { Car, Desert, Van } from "@/components/car";
import { IconCheck, IconStore, IconTruck, IconWrench } from "@/components/icons";
import { BackLink, BottomNav, SiteFooter, SiteHeader } from "@/components/ui";
import { BTN } from "@/lib/ui";
import { getSellers } from "@/lib/catalog";
import { formatAed } from "@/lib/format";
import { myCar } from "@/lib/my-car";
import { myOrder } from "@/lib/my-orders";
import { ReviewForm } from "../review-form";
import { SHIPMENT_STEPS, stepIndex, type DeliveryOption } from "@/lib/orders";

const STOPPED = ["cancelled", "rejected", "returned"];
const HEAD = {
  ship: ["Waiting for the shop to say yes", "The shop is getting it ready", "Packed, waiting for the driver", "On the way to you", "Delivered"],
  shop: ["Waiting for the shop to say yes", "The shop is getting it ready", "Ready for you at the shop", "Ready for you at the shop", "All done"],
};
const STEP = {
  ship: ["Ordered", "Shop said yes", "Packed", "On the way", "Delivered"],
  shop: ["Ordered", "Shop said yes", "Ready at the shop", "", "Done"],
};

export default async function OrderPage(props: PageProps<"/orders/[id]">) {
  const { id } = await props.params;
  const [order, sellers, car] = await Promise.all([myOrder(id), getSellers(), myCar()]);

  if (!order)
    return (
      <main className="page flex min-h-[calc(100dvh-env(safe-area-inset-top))] flex-col items-center justify-center gap-4 p-8 text-center">
        <div><h1 className="font-display text-xl font-bold">We can&apos;t find order {id}</h1><p className="mt-1 text-fg2">Log in with the number you ordered with.</p></div>
        <Link href={`/login?next=/orders/${id}`} className={`${BTN} bg-gold text-on-gold`}>Log in</Link>
      </main>
    );

  const delivery = order.delivery_option as DeliveryOption;
  const kind = delivery === "pickup" ? "shop" : "ship";
  const live = order.order_shipments.filter((s) => !STOPPED.includes(s.status));
  // the headline follows the part that is furthest along but not finished yet
  const open = live.filter((s) => s.status !== "delivered");
  const lead = open.length ? Math.max(...open.map((s) => stepIndex(s.status))) : SHIPMENT_STEPS.length - 1;
  const title = live.length ? HEAD[kind][lead] : "This order was cancelled";
  const at = `${8 + lead * 13}%`;

  return (
    <main className="page pb-28 md:pb-0">
      <SiteHeader car={car?.short} />
      <section className="relative h-[290px] overflow-hidden text-st">
        <Desert road={54} />
        <div className="relative mx-auto flex max-w-[640px] gap-1 px-2 pt-3 md:pt-6">
          <BackLink href="/orders" label="Back to orders" />
          <div className="pr-4 pt-2.5">
            <p className="text-[15px] font-semibold text-st2">Order {order.id}</p>
            <h1 className="mt-1 font-display text-[27px] font-bold leading-[33px] tracking-tight">{title}</h1>
          </div>
        </div>
        {live.length > 0 && (
          <div className="absolute inset-x-0 bottom-3.5 mx-auto max-w-[640px] px-3">
            <div className="arrive w-[150px]" style={{ marginLeft: at }}>{kind === "ship" ? <Van className="w-full" /> : <Car width="100%" label="Your car" moving={false} />}</div>
          </div>
        )}
      </section>

      <div className="mx-auto flex max-w-[640px] flex-col gap-3 px-4 pt-3.5">
        {order.order_shipments.map((s) => {
          const step = stepIndex(s.status);
          const seller = sellers.find((x) => x.id === s.seller_id);
          const fitted = s.order_items.some((l) => l.install);
          return (
            <section key={s.id} className="rounded-2xl bg-surface px-4 py-3.5">
              <div className="flex gap-2.5">
                {fitted ? <IconWrench /> : kind === "ship" ? <IconTruck /> : <IconStore />}
                <div className="min-w-0">
                  <h2 className="font-bold leading-[22px]">{seller ? `${seller.name}, ${seller.emirate}` : "Shop"}</h2>
                  <ul className="text-sm text-fg2">{s.order_items.map((l) => <li key={l.id}>{l.qty > 1 ? `${l.qty} × ` : ""}{l.name}{l.install ? ", fitted" : ""}</li>)}</ul>
                </div>
              </div>
              {STOPPED.includes(s.status) ? (
                <p className="mt-3 rounded-xl bg-bad-soft px-3.5 py-3 font-bold text-bad">{s.status === "returned" ? "Returned" : s.status === "rejected" ? "The shop could not take this order" : "Cancelled"}</p>
              ) : (
                <ol className="mt-3.5">
                  {STEP[kind].map((t, k) => {
                    if (!t) return null;
                    const last = k === STEP[kind].length - 1;
                    const done = k < step || s.status === "delivered";
                    const now = !done && (k === step || (kind === "shop" && k === 2 && step === 3));
                    return (
                      <li key={t} className="flex gap-3" aria-current={now ? "step" : undefined}>
                        <span className="flex flex-col items-center">
                          {done ? <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ok-soft text-ok"><IconCheck size={14} /></span> : <span className={`h-6 w-6 rounded-full ${now ? "border-[7px] border-gold-text" : "border-2 border-ctl"}`} />}
                          {!last && <span className={`h-4 w-0.5 ${done ? "bg-ok" : "bg-line"}`} />}
                        </span>
                        <span className={`text-[15px] leading-6 ${now ? "font-bold" : done ? "" : "text-muted"}`}>{t}</span>
                      </li>
                    );
                  })}
                </ol>
              )}
              {fitted && !["delivered", ...STOPPED].includes(s.status) && <p className="mt-3 rounded-xl bg-gold-soft px-3.5 py-3 text-[15px] font-semibold text-gold-text">The shop calls you to agree a fitting time.</p>}
              {s.status === "delivered" && s.order_items.some((l) => l.product_id) && (
                <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
                  <h3 className="font-bold">How was it?</h3>
                  {s.order_items.filter((l) => l.product_id).map((l) => {
                    const mine = order.reviews.find((r) => r.order_item_id === l.id);
                    return <ReviewForm key={l.id} itemId={l.id} name={l.name} initial={mine ? { rating: mine.rating, comment: mine.comment } : undefined} />;
                  })}
                </div>
              )}
            </section>
          );
        })}
        <dl className="px-1 text-[15px] leading-[26px] text-fg2">
          <div className="flex justify-between"><dt>Ordered</dt><dd>{new Date(order.created_at).toLocaleString("en-AE", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Dubai" })}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{Number(order.delivery_fee) ? formatAed(Number(order.delivery_fee)) : "Free"}</dd></div>
          <div className="flex justify-between text-base font-bold text-fg"><dt>Total{order.payment_method === "cod" ? ", cash" : ""}</dt><dd>{formatAed(Number(order.total))}</dd></div>
        </dl>
      </div>
      <SiteFooter />
      <BottomNav />
    </main>
  );
}
