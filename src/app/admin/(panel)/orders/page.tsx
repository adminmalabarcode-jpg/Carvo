import Link from "next/link";
import { Card, Empty, PageHead, Pill } from "@/components/seller/bits";
import { formatAed } from "@/lib/format";
import { requireAdmin } from "@/lib/admin";
import { DELIVERY, PAYMENT, type DeliveryOption, type PaymentOption } from "@/lib/orders";
import { orderStep, timeAgo } from "@/lib/seller";

export const metadata = { title: "Orders — Souq Auto Admin" };

type O = {
  id: string; created_at: string; total: number; delivery_option: string; payment_method: string; payment_status: string;
  order_shipments: { id: string; seller_id: string; status: string; subtotal: number; sellers: { name: string } | null }[];
};

const FILTERS = [
  { key: "open", label: "Open" },
  { key: "late", label: "Waiting > 2 h" },
  { key: "done", label: "Done" },
  { key: "problem", label: "Cancelled / returned" },
  { key: "all", label: "All" },
];
const OPEN = ["placed", "accepted", "packed", "out_for_delivery"];
const BAD = ["cancelled", "rejected", "returned"];

function matches(o: O, f: string, now: number) {
  const st = o.order_shipments.map((s) => s.status);
  if (f === "open") return st.some((s) => OPEN.includes(s));
  if (f === "late") return o.order_shipments.some((s) => s.status === "placed") && now - new Date(o.created_at).getTime() > 2 * 3600000;
  if (f === "done") return st.length > 0 && st.every((s) => s === "delivered");
  if (f === "problem") return st.some((s) => BAD.includes(s));
  return true;
}
const nowMs = () => Date.now();

export default async function AdminOrders(props: PageProps<"/admin/orders">) {
  const sp = await props.searchParams;
  const f = FILTERS.find((x) => x.key === sp.f)?.key ?? "open";
  const { db } = await requireAdmin("/admin/orders");
  const { data } = await db
    .from("orders")
    .select("id, created_at, total, delivery_option, payment_method, payment_status, order_shipments(id, seller_id, status, subtotal, sellers(name))")
    .order("created_at", { ascending: false })
    .limit(300);
  const all = (data ?? []) as unknown as O[];
  const now = nowMs();
  const list = all.filter((o) => matches(o, f, now));

  return (
    <main className="page flex flex-col gap-5">
      <PageHead title="Orders" sub={`Latest ${all.length} orders across all shops`} />
      <nav aria-label="Filter" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {FILTERS.map((x) => {
          const n = all.filter((o) => matches(o, x.key, now)).length;
          const on = x.key === f;
          return (
            <Link key={x.key} href={`/admin/orders?f=${x.key}`} aria-current={on ? "page" : undefined}
              className={`tap flex h-9 flex-none items-center gap-2 rounded-full border px-3.5 text-sm font-semibold ${on ? "border-transparent bg-fg text-ground" : "border-line bg-surface text-muted"}`}>
              {x.label}<span className={`rounded-full px-1.5 text-[11px] ${on ? "bg-ground/20" : "bg-surface-2"}`}>{n}</span>
            </Link>
          );
        })}
      </nav>
      {list.length === 0 ? (
        <Empty title="No orders here" />
      ) : (
        <div className="stagger grid gap-3 lg:grid-cols-2">
          {list.map((o) => (
            <Card key={o.id} className="flex flex-col gap-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="flex flex-col">
                  <b>#{o.id}</b>
                  <span className="text-xs text-muted">
                    {timeAgo(o.created_at)} · {DELIVERY[o.delivery_option as DeliveryOption]?.label} · {PAYMENT[o.payment_method as PaymentOption]}
                    {o.payment_status === "paid" ? " · paid" : ""}
                  </span>
                </span>
                <b className="whitespace-nowrap tabular-nums">{formatAed(Number(o.total))}</b>
              </div>
              <ul className="flex flex-col gap-1.5">
                {o.order_shipments.map((s) => {
                  const step = orderStep(s.status, o.delivery_option === "pickup");
                  return (
                    <li key={s.id} className="flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2 text-sm">
                      <Link href={`/admin/sellers/${s.seller_id}`} className="min-w-0 flex-1 truncate font-semibold">{s.sellers?.name ?? s.seller_id}</Link>
                      <span className="tabular-nums text-muted">{formatAed(Number(s.subtotal))}</span>
                      <Pill tone={step.tone}>{step.label}</Pill>
                    </li>
                  );
                })}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
