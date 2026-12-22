import Link from "next/link";
import { Card, Empty, PageHead, Pill } from "@/components/seller/bits";
import { SalesChart } from "@/components/seller/sales-chart";
import { Stars } from "@/components/stars";
import { formatAed } from "@/lib/format";
import { productPhoto } from "@/lib/images";
import { orderStep, OPEN_STATUSES, requireShop, SHIPMENT_COLS, SHOP_STATUS, timeAgo, type ShipmentRow } from "@/lib/seller";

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
  const { db, shop, plan, commission } = await requireShop("/seller", typeof sp.shop === "string" ? sp.shop : undefined);
  const [{ data: shipments }, { data: products }, { data: reviews }] = await Promise.all([
    db.from("order_shipments").select(SHIPMENT_COLS).eq("seller_id", shop.id).order("updated_at", { ascending: false }).limit(300),
    db.from("products").select("id, name, stock, status, art, images, category_slug").eq("seller_id", shop.id).order("stock"),
    db.from("product_reviews").select("id, author, rating, comment, created_at, products(name)").eq("seller_id", shop.id).eq("status", "visible").order("created_at", { ascending: false }).limit(4),
  ]);
  const latest = (reviews ?? []) as unknown as { id: string; author: string | null; rating: number; comment: string | null; created_at: string; products: { name: string } | null }[];
  const rows = (shipments ?? []) as unknown as ShipmentRow[];
  const s = summarise(rows);
  const open = rows.filter((r) => OPEN_STATUSES.includes(r.status));
  const fresh = open.filter((r) => r.status === "placed");
  const list = products ?? [];
  const low = list.filter((p) => p.stock <= 5);
  const count = (st: string) => list.filter((p) => p.status === st).length;
  const st = SHOP_STATUS[shop.status];
  const welcome = sp.welcome === "1";

  return (
    <main className="page flex flex-col gap-5">
      <PageHead
        title={shop.name}
        sub={<span className="flex items-center gap-2">{shop.emirate} · {plan?.name ?? "No"} plan · {commission}% commission</span>}
        action={<Pill tone={st.tone}>{st.label}</Pill>}
      />

      {(shop.status !== "active" || welcome) && (
        <Card className={`flex flex-col gap-1 p-4 ${shop.status === "pending" ? "border-gold/40 bg-gold-soft" : ""}`}>
          <span className="font-semibold">{welcome ? "Your shop is registered 🎉" : st.label}</span>
          <span className="text-sm text-fg/80">{st.note}</span>
          {shop.status_note && <span className="text-sm"><b>Note from Souq Auto:</b> {shop.status_note}</span>}
        </Card>
      )}

      {fresh.length > 0 && (
        <Link href="/seller/orders" className="tap flex items-center gap-3 rounded-[22px] bg-gold p-4">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-black/15 font-display text-lg font-bold">{fresh.length}</span>
          <span className="flex flex-1 flex-col">
            <b>New order{fresh.length > 1 ? "s" : ""} waiting</b>
            <span className="text-sm opacity-80">Accept or reject so the customer knows what&apos;s happening</span>
          </span>
          <span aria-hidden="true" className="text-xl">→</span>
        </Link>
      )}

      <div className="stagger grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { k: "Today", v: formatAed(s.today), n: `${s.todayOrders} order${s.todayOrders === 1 ? "" : "s"}` },
          { k: "This month", v: formatAed(s.month), n: "before commission" },
          { k: "Open orders", v: String(open.length), n: `${fresh.length} new` },
          { k: "Earned", v: formatAed(Math.round(s.earned)), n: "delivered, after commission" },
        ].map((t) => (
          <Card key={t.k} className="flex flex-col gap-1 p-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{t.k}</span>
            <span className="font-display text-2xl font-semibold tabular-nums">{t.v}</span>
            <span className="text-xs text-muted">{t.n}</span>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="flex flex-col gap-4 p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold">Sales, last 7 days</h2>
            <span className="text-sm font-semibold tabular-nums text-muted">{formatAed(s.weekTotal)}</span>
          </div>
          <SalesChart days={s.days} />
        </Card>

        <Card className="flex flex-col gap-3 p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold">Products</h2>
            <Link href="/seller/products" className="text-xs font-semibold text-gold-text">Manage</Link>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[["Live", count("active")], ["In review", count("pending_review")], ["Drafts", count("draft")]].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-surface-2 py-3">
                <div className="font-display text-xl font-semibold">{v}</div>
                <div className="text-[11px] text-muted">{k}</div>
              </div>
            ))}
          </div>
          <span className="mt-1 text-sm font-semibold">{low.length ? "Running low" : "Stock is healthy"}</span>
          <div className="flex flex-col gap-2">
            {low.slice(0, 4).map((p) => (
              <Link key={p.id} href={`/seller/products/${p.id}`} className="tap flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.images?.[0] ?? productPhoto(p.art ?? undefined, p.category_slug, 120)} alt="" className="h-10 w-10 flex-none rounded-xl bg-surface-2 object-cover" />
                <span className="min-w-0 flex-1 truncate text-sm">{p.name}</span>
                <Pill tone={p.stock === 0 ? "bad" : "wait"}>{p.stock === 0 ? "Out of stock" : `${p.stock} left`}</Pill>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <Card className="flex flex-col gap-3 p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-semibold">Customer reviews</h2>
          {Number(shop.rating) > 0 && <span className="flex items-center gap-1.5 text-sm"><Stars value={Number(shop.rating)} /> <b>{shop.rating}</b></span>}
        </div>
        {latest.length === 0 ? (
          <span className="text-sm text-muted">Reviews from customers appear here after their orders are delivered.</span>
        ) : (
          latest.map((r) => (
            <div key={r.id} className="flex flex-col gap-1 border-t border-line pt-3 first-of-type:border-t-0 first-of-type:pt-0">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold">{r.products?.name}</span>
                <Stars value={r.rating} size={12} />
              </div>
              {r.comment && <p className="text-sm text-fg/80">“{r.comment}”</p>}
              <span className="text-[11px] text-muted">{r.author ?? "Customer"} · {timeAgo(r.created_at)}</span>
            </div>
          ))
        )}
      </Card>

      <Card className="flex flex-col p-5">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="font-display text-lg font-semibold">Orders to handle</h2>
          <Link href="/seller/orders" className="text-xs font-semibold text-gold-text">All orders</Link>
        </div>
        {open.length === 0 ? (
          <Empty title="All caught up" note="New orders show up here the moment a customer buys." />
        ) : (
          open.slice(0, 5).map((r) => {
            const step = orderStep(r.status, r.orders?.delivery_option === "pickup");
            const items = r.order_items.reduce((a, i) => a + i.qty, 0);
            return (
              <Link key={r.id} href={`/seller/orders/${r.id}`} className="tap flex items-center gap-3 border-t border-line py-3 first:border-t-0">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-semibold">#{r.order_id} · {items} item{items > 1 ? "s" : ""}</span>
                  <span className="truncate text-xs text-muted">{r.order_items.map((i) => i.name).join(", ")}</span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <Pill tone={step.tone}>{step.label}</Pill>
                  <span className="text-[11px] text-muted">{timeAgo(r.orders?.created_at ?? r.updated_at)}</span>
                </span>
              </Link>
            );
          })
        )}
      </Card>
    </main>
  );
}
