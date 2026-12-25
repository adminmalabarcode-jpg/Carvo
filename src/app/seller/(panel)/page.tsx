import Link from "next/link";
import { IconCheck, IconFile, IconPlus } from "@/components/icons";
import { ProductPicture } from "@/components/product-art";
import { btn, Card, cell, Figure, PageHead, Pill } from "@/components/seller/bits";
import { OrderCard } from "@/components/seller/order-card";
import { SalesChart } from "@/components/seller/sales-chart";
import { formatAed } from "@/lib/format";
import { allFit, howText, itemNames, orderStep, requireShop, SHIPMENT_COLS, SHOP_STATUS, timeAgo, type ShipmentRow } from "@/lib/seller";

const DUBAI = "Asia/Dubai";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: DUBAI });

/** Sales numbers for the dashboard, in UAE time. Cancelled and rejected orders don't count. */
function summarise(rows: ShipmentRow[]) {
  const now = new Date();
  const counted = rows.filter((r) => !["cancelled", "rejected", "returned"].includes(r.status));
  const today = dayKey(now);
  const month = today.slice(0, 7);
  const sum = (list: ShipmentRow[]) => list.reduce((a, r) => a + Number(r.subtotal), 0);
  const at = (r: ShipmentRow) => dayKey(new Date(r.orders?.created_at ?? r.updated_at));

  const days = Array.from({ length: 7 }, (_, k) => {
    const d = new Date(now.getTime() - (6 - k) * 86400000);
    const key = dayKey(d);
    const list = counted.filter((r) => at(r) === key);
    return {
      date: d.toLocaleDateString("en-AE", { timeZone: DUBAI, weekday: "short", day: "numeric", month: "short" }),
      label: k === 6 ? "Today" : d.toLocaleDateString("en-AE", { timeZone: DUBAI, weekday: "short" }),
      total: sum(list),
      orders: list.length,
    };
  });
  const delivered = rows.filter((r) => r.status === "delivered");
  return {
    today: sum(counted.filter((r) => at(r) === today)),
    todayOrders: counted.filter((r) => at(r) === today).length,
    month: sum(counted.filter((r) => at(r).startsWith(month))),
    earned: sum(delivered) - delivered.reduce((a, r) => a + Number(r.commission_aed), 0),
    days,
    weekTotal: days.reduce((a, d) => a + d.total, 0),
  };
}

export default async function SellerHome(props: PageProps<"/seller">) {
  const sp = await props.searchParams;
  const { db, shop, commission } = await requireShop("/seller", typeof sp.shop === "string" ? sp.shop : undefined);
  const [{ data: shipments }, { data: products }, { data: reviews }] = await Promise.all([
    db.from("order_shipments").select(SHIPMENT_COLS).eq("seller_id", shop.id).order("updated_at", { ascending: false }).limit(300),
    db.from("products").select("id, name, stock, status, art, images, category_slug").eq("seller_id", shop.id).order("stock"),
    db.from("product_reviews").select("id, author, rating, comment, created_at, products(name)").eq("seller_id", shop.id).eq("status", "visible").order("created_at", { ascending: false }).limit(1),
  ]);
  const latest = (reviews ?? []) as unknown as { id: string; author: string | null; rating: number; comment: string | null; created_at: string; products: { name: string } | null }[];
  const rows = (shipments ?? []) as unknown as ShipmentRow[];
  const s = summarise(rows);
  const fresh = rows.filter((r) => r.status === "placed");
  const list = products ?? [];
  const low = list.filter((p) => p.status === "active" && p.stock <= 5);
  const monthLabel = new Date().toLocaleDateString("en-AE", { timeZone: DUBAI, month: "long" });
  const st = SHOP_STATUS[shop.status];
  const welcome = sp.welcome === "1";

  const lowList = (
    <>
      <h2 className="font-display text-lg font-bold md:text-xl">{low.length ? "Running low" : "Stock"}</h2>
      {low.length === 0 && <p className="text-[15px] text-fg2">{list.length ? "Every product has more than 5 left." : "Add your first product and it shows here."}</p>}
      {low.slice(0, 4).map((p) => (
        <div key={p.id} className="flex items-center gap-3">
          <ProductPicture image={p.images?.[0]} art={p.art} category={p.category_slug} className="h-[46px] w-[52px] flex-none rounded-xl" />
          <span className="min-w-0 flex-1 text-[15px] font-bold leading-5"><span className="line-clamp-2">{p.name}</span><span className="block text-sm font-semibold text-bad">{p.stock === 0 ? "None left" : `${p.stock} left`}</span></span>
          <Link href={`/seller/products?f=low`} aria-label={`Restock ${p.name}`} className="tap flex min-h-11 items-center text-[15px] font-bold text-gold-text">Restock</Link>
        </div>
      ))}
    </>
  );

  return (
    <main className="page flex flex-col gap-3.5 md:gap-[18px]">
      <PageHead
        title={shop.name}
        sub={
          shop.status === "active"
            ? <span className="flex items-center gap-1.5 font-bold text-ok"><IconCheck size={15} /> Shop is open</span>
            : <span className={`font-bold ${st.tone === "bad" ? "text-bad" : "text-gold-text"}`}>{st.label}</span>
        }
        action={
          <span className="hidden gap-2.5 md:flex">
            <Link href="/seller/products/import" className={btn.soft}><IconFile size={18} /> Import from Excel</Link>
            <Link href="/seller/products/new" className={btn.soft}><IconPlus size={18} /> Add product</Link>
          </span>
        }
      />

      {(shop.status !== "active" || welcome) && (
        <Card className="flex flex-col gap-1 p-4 md:p-5">
          <h2 className="font-display text-lg font-bold">{welcome ? "Your shop is registered" : st.label}</h2>
          <span className="text-[15px] text-fg2">{st.note}</span>
          {shop.status_note && <span className="text-[15px]"><b>Note from Souq Auto:</b> {shop.status_note}</span>}
        </Card>
      )}

      {fresh.length > 0 && <OrderCard wide row={fresh[0]} title={`New order, ${fresh[0].order_id}`} />}
      {fresh.length > 1 && <Link href="/seller/orders?tab=new" className="tap flex min-h-11 items-center self-start px-1 text-[15px] font-bold text-gold-text">{fresh.length - 1} more new order{fresh.length > 2 ? "s" : ""}</Link>}

      <div className="grid gap-3.5 md:gap-[18px] lg:grid-cols-[1.7fr_1fr]">
        <Card className="p-4 md:p-5">
          <div className="mb-5 flex flex-wrap gap-x-6 gap-y-3.5">
            <Figure label="Today" value={formatAed(s.today)} note={`${s.todayOrders} order${s.todayOrders === 1 ? "" : "s"}`} />
            <Figure label="Last 7 days" value={formatAed(s.weekTotal)} note="with today" />
            <Figure label={monthLabel} value={formatAed(s.month)} note={`before ${commission}% commission`} />
          </div>
          <SalesChart days={s.days} />
        </Card>
        <Card className="flex flex-col gap-3.5 p-4 md:p-5">
          {lowList}
          {latest.length > 0 && (
            <div className="border-t border-line pt-3.5">
              <h2 className="font-display text-lg font-bold md:text-xl">Latest review</h2>
              {latest[0].comment && <p className="mt-1.5 text-[15px] leading-[22px]">{latest[0].comment}</p>}
              <p className="mt-1 text-sm text-fg2">{latest[0].author ?? "Customer"}, {latest[0].rating} of 5 stars, {latest[0].products?.name}</p>
            </div>
          )}
        </Card>
      </div>

      <Card className="hidden px-2 pb-2 pt-5 md:block">
        <div className="flex items-center justify-between px-3 pb-1.5">
          <h2 className="font-display text-xl font-bold">Orders</h2>
          <Link href="/seller/orders" className="tap flex min-h-11 items-center text-[15px] font-bold text-gold-text">All orders</Link>
        </div>
        {rows.length === 0 ? <p className="px-3 pb-4 text-[15px] text-fg2">New orders show up here the moment a customer buys.</p> : (
          <table className="w-full border-separate border-spacing-0 [&_tbody_tr:last-child>*]:border-b-0">
            <thead><tr>{["Order", "Part", "How", "When"].map((h) => <th key={h} scope="col" className={cell.th}>{h}</th>)}<th scope="col" className={`${cell.th} !text-right`}>Total</th><th scope="col" className={cell.th}>Status</th></tr></thead>
            <tbody>
              {rows.slice(0, 6).map((r) => {
                const step = orderStep(r.status, r.orders?.delivery_option === "pickup", allFit(r));
                return (
                  <tr key={r.id}>
                    <th scope="row" className={`${cell.td} whitespace-nowrap text-left font-bold`}><Link href={`/seller/orders/${r.id}`} className="flex min-h-9 items-center underline-offset-4 hover:underline">{r.order_id}</Link></th>
                    <td className={cell.td}><span className="line-clamp-2">{itemNames(r)}</span></td>
                    <td className={cell.td}>{howText(r)}</td>
                    <td className={`${cell.td} whitespace-nowrap first-letter:uppercase`}>{timeAgo(r.orders?.created_at ?? r.updated_at)}</td>
                    <td className={`${cell.td} whitespace-nowrap text-right tabular-nums`}>{formatAed(Number(r.subtotal))}</td>
                    <td className={cell.td}><Pill tone={step.tone}>{step.label}</Pill></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </main>
  );
}
