import { Empty, PageHead, Tabs } from "@/components/seller/bits";
import { OrderCard } from "@/components/seller/order-card";
import { DONE_STATUSES, requireShop, SHIPMENT_COLS, type ShipmentRow } from "@/lib/seller";

export const metadata = { title: "Orders — Souq Auto Seller" };

const TABS = [
  { key: "new", label: "New", statuses: ["placed"] },
  { key: "active", label: "Working on", statuses: ["accepted", "packed", "out_for_delivery"] },
  { key: "done", label: "Done", statuses: DONE_STATUSES },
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
    <main className="page flex flex-col gap-3.5">
      <PageHead title="Orders" />
      <Tabs
        label="Orders"
        items={TABS.map((t) => ({
          href: `/seller/orders?tab=${t.key}`, label: t.label, on: t.key === tabKey,
          count: t.key === "done" ? undefined : rows.filter((r) => (t.statuses as readonly string[]).includes(r.status)).length,
        }))}
      />
      {list.length === 0 ? (
        <Empty
          title={tabKey === "new" ? "No new orders" : tabKey === "active" ? "Nothing to work on" : "No finished orders yet"}
          note={tabKey === "done" ? undefined : "New orders show up here."}
        />
      ) : (
        <>
          <div className="grid items-start gap-3 lg:grid-cols-2">{list.map((r) => <OrderCard key={r.id} row={r} />)}</div>
          {tabKey === "new" && <p className="text-center text-sm text-fg2">Answer soon. The customer is waiting to hear.</p>}
        </>
      )}
    </main>
  );
}
