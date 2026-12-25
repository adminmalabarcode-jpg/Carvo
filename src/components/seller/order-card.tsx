import Link from "next/link";
import { ProductPicture } from "@/components/product-art";
import { Card, Pill } from "@/components/seller/bits";
import { ShipmentActions } from "@/components/seller/shipment-actions";
import { formatAed } from "@/lib/format";
import { allFit, howText, itemNames, orderStep, receives, timeAgo, type ShipmentRow } from "@/lib/seller";

export function OrderPicture({ row, className }: { row: ShipmentRow; className: string }) {
  const p = row.order_items[0]?.products;
  return <ProductPicture image={p?.images?.[0]} art={p?.art} category={p?.category_slug ?? "maintenance"} className={className} />;
}

/** One order with what to do next. */
export function OrderCard({ row, title, wide }: { row: ShipmentRow; title?: string; wide?: boolean }) {
  const pickup = row.orders?.delivery_option === "pickup";
  const step = orderStep(row.status, pickup, allFit(row));
  const cash = row.orders?.payment_method === "cod" && !["cancelled", "rejected", "returned"].includes(row.status);
  return (
    <Card className={`flex flex-col gap-3 p-4 ${wide ? "lg:grid lg:grid-cols-[1fr_auto_340px] lg:items-center lg:gap-x-7 lg:gap-y-2 lg:p-5" : ""}`}>
      <div className={`flex items-center justify-between gap-2 ${wide ? "lg:col-start-1" : ""}`}>
        <span className="min-w-0"><b>{title ?? row.order_id}</b> <span className="ml-1 whitespace-nowrap text-sm text-fg2">{timeAgo(row.orders?.created_at ?? row.updated_at)}</span></span>
        <Pill tone={step.tone}>{step.label}</Pill>
      </div>
      <Link href={`/seller/orders/${row.id}`} className="tap flex items-center gap-3">
        <OrderPicture row={row} className="h-14 w-16 flex-none rounded-xl" />
        <span className="min-w-0 flex-1">
          <b className="line-clamp-2 leading-[22px]">{itemNames(row)}</b>
          <span className="block text-sm text-fg2">{howText(row)}{cash ? ", pays cash" : ""}</span>
        </span>
      </Link>
      <div className={`flex flex-wrap justify-between gap-x-3 border-t border-line pt-2.5 text-[15px] ${wide ? "lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:flex-col lg:border-0 lg:pt-0" : ""}`}>
        <span className="text-fg2">You receive</span>
        <span className="tabular-nums"><b>{formatAed(receives(row))}</b> <span className="text-fg2">of {formatAed(Number(row.subtotal))}</span></span>
      </div>
      <div className={wide ? "lg:col-start-3 lg:row-span-2 lg:row-start-1" : ""}><ShipmentActions id={row.id} next={step.next} alt={step.alt} askCourier={row.status === "packed" && !pickup} /></div>
    </Card>
  );
}
