import { notFound } from "next/navigation";
import { Card, PageHead, Pill } from "@/components/seller/bits";
import { ShipmentActions } from "@/components/seller/shipment-actions";
import { formatAed } from "@/lib/format";
import { DELIVERY, PAYMENT, type DeliveryOption, type PaymentOption } from "@/lib/orders";
import { orderStep, requireShop, SHIPMENT_COLS, type ShipmentRow } from "@/lib/seller";

export const metadata = { title: "Order — Souq Auto Seller" };

const FLOW = ["placed", "accepted", "packed", "out_for_delivery", "delivered"];

export default async function SellerOrder(props: PageProps<"/seller/orders/[id]">) {
  const { id } = await props.params;
  const { db, shop } = await requireShop(`/seller/orders/${id}`);
  const { data } = await db.from("order_shipments").select(SHIPMENT_COLS).eq("id", id).eq("seller_id", shop.id).maybeSingle();
  if (!data) notFound();
  const r = data as unknown as ShipmentRow;
  const pickup = r.orders?.delivery_option === "pickup";
  const step = orderStep(r.status, pickup);
  const flow = pickup ? FLOW.filter((s) => s !== "out_for_delivery") : FLOW;
  const at = flow.indexOf(r.status);
  const { data: address } = r.orders?.address_id
    ? await db.from("addresses").select("label, emirate, area, line, phone").eq("id", r.orders.address_id).maybeSingle()
    : { data: null };
  const items = r.order_items.reduce((a, i) => a + i.unit_price * i.qty, 0);
  const fitting = r.order_items.reduce((a, i) => a + (i.install ? Number(i.install_price) * i.qty : 0), 0);

  return (
    <main className="page flex flex-col gap-5">
      <PageHead
        back="/seller/orders"
        title={`#${r.order_id}`}
        sub={new Date(r.orders?.created_at ?? r.updated_at).toLocaleString("en-AE", { timeZone: "Asia/Dubai", dateStyle: "medium", timeStyle: "short" })}
        action={<Pill tone={step.tone}>{step.label}</Pill>}
      />

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="font-display text-lg font-semibold">Items</h2>
            {r.order_items.map((i) => (
              <div key={i.id} className="flex items-start justify-between gap-3 border-t border-line pt-3 text-sm first-of-type:border-t-0 first-of-type:pt-0">
                <span className="flex flex-col">
                  <span className="font-semibold">{i.qty}× {i.name}</span>
                  {i.install && <span className="text-xs text-gold-text">Customer booked fitting at your shop · {formatAed(Number(i.install_price))}</span>}
                </span>
                <span className="whitespace-nowrap tabular-nums">{formatAed(Number(i.unit_price) * i.qty)}</span>
              </div>
            ))}
            <dl className="mt-2 flex flex-col gap-1.5 rounded-2xl bg-surface-2 p-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Items</dt><dd className="tabular-nums">{formatAed(items)}</dd></div>
              {fitting > 0 && <div className="flex justify-between"><dt className="text-muted">Fitting</dt><dd className="tabular-nums">{formatAed(fitting)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">Souq Auto commission</dt><dd className="tabular-nums">− {formatAed(Number(r.commission_aed))}</dd></div>
              <div className="flex justify-between border-t border-line pt-2 font-semibold"><dt>You receive</dt><dd className="tabular-nums">{formatAed(Number(r.subtotal) - Number(r.commission_aed))}</dd></div>
            </dl>
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <h2 className="font-display text-lg font-semibold">Next step</h2>
            {step.next || step.alt ? (
              <ShipmentActions id={r.id} next={step.next} alt={step.alt} askCourier={r.status === "packed" && !pickup} />
            ) : (
              <span className="text-sm text-muted">This order is finished.</span>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-2 p-5 text-sm">
            <h2 className="font-display text-lg font-semibold">{pickup ? "Pickup" : "Deliver to"}</h2>
            {pickup ? (
              <span className="text-muted">The customer collects from your shop. Mark it ready when it&apos;s packed.</span>
            ) : address ? (
              <>
                <span className="font-semibold">{address.label}</span>
                <span className="text-fg/80">{address.line}, {address.area}, {address.emirate}</span>
                <a href={`tel:${address.phone}`} className="tap mt-1 inline-flex h-10 w-fit items-center rounded-full border border-line px-4 font-semibold">
                  Call customer · {address.phone}
                </a>
              </>
            ) : (
              <span className="text-muted">Address not available.</span>
            )}
            <div className="mt-2 flex flex-col gap-1 border-t border-line pt-3">
              <span><span className="text-muted">Delivery:</span> {DELIVERY[(r.orders?.delivery_option ?? "next-day") as DeliveryOption].label}</span>
              <span><span className="text-muted">Payment:</span> {PAYMENT[(r.orders?.payment_method ?? "cod") as PaymentOption]}{r.orders?.payment_status === "paid" ? " · paid" : r.orders?.payment_method === "cod" ? " · collect cash" : ""}</span>
              {r.courier && <span><span className="text-muted">Courier:</span> {r.courier}</span>}
            </div>
          </Card>

          <Card className="flex flex-col p-5">
            <h2 className="mb-3 font-display text-lg font-semibold">Progress</h2>
            <ol className="flex flex-col">
              {flow.map((s, k) => {
                const done = at >= 0 && k <= at;
                const label = orderStep(s, pickup).label;
                return (
                  <li key={s} className="flex gap-3">
                    <span className="flex flex-col items-center">
                      <span className={`h-3.5 w-3.5 rounded-full ${done ? (k === at ? "bg-gold ring-4 ring-gold-soft" : "bg-ok") : "border-2 border-line"}`} />
                      {k < flow.length - 1 && <span className={`h-7 w-0.5 ${done && k < at ? "bg-ok" : "bg-line"}`} />}
                    </span>
                    <span className={`-mt-0.5 text-sm ${done ? "font-semibold" : "text-muted"}`}>{label === "New" ? "Order placed" : label}</span>
                  </li>
                );
              })}
            </ol>
            {at < 0 && <span className="mt-2 text-sm font-semibold text-bad">{step.label}</span>}
          </Card>
        </div>
      </div>
    </main>
  );
}
