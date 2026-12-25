import Link from "next/link";
import { reviewProduct, setSellerStatus } from "@/app/admin/actions";
import { LogoutButton } from "@/app/account/logout-button";
import { Act } from "@/components/admin/act";
import { IconPlus, IconStore } from "@/components/icons";
import { ProductPicture } from "@/components/product-art";
import { btn, Card, Figure, PageHead } from "@/components/seller/bits";
import { SalesChart } from "@/components/seller/sales-chart";
import { formatAed } from "@/lib/format";
import { monthStart, requireAdmin } from "@/lib/admin";

export const metadata = { title: "Overview — Souq Auto Admin" };

const DUBAI = "Asia/Dubai";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: DUBAI });
type Ship = { seller_id: string; status: string; subtotal: number; commission_aed: number; orders: { created_at: string } | null };

/** Marketplace sales in UAE time; cancelled, rejected and returned orders don't count. */
function summarise(rows: Ship[], month: string) {
  const now = new Date();
  const counted = rows.filter((r) => !["cancelled", "rejected", "returned"].includes(r.status));
  const at = (r: Ship) => dayKey(new Date(r.orders?.created_at ?? 0));
  const inMonth = counted.filter((r) => at(r) >= month);
  const days = Array.from({ length: 7 }, (_, k) => {
    const d = new Date(now.getTime() - (6 - k) * 86400000);
    const list = counted.filter((r) => at(r) === dayKey(d));
    return {
      date: d.toLocaleDateString("en-AE", { timeZone: DUBAI, weekday: "short", day: "numeric", month: "short" }),
      label: k === 6 ? "Today" : d.toLocaleDateString("en-AE", { timeZone: DUBAI, weekday: "short" }),
      total: list.reduce((a, r) => a + Number(r.subtotal), 0),
      orders: list.length,
    };
  });
  const bySeller = new Map<string, number>();
  for (const r of inMonth) bySeller.set(r.seller_id, (bySeller.get(r.seller_id) ?? 0) + Number(r.subtotal));
  const today = counted.filter((r) => at(r) === dayKey(now));
  return {
    today: today.reduce((a, r) => a + Number(r.subtotal), 0),
    todayOrders: today.length,
    sellers: bySeller.size,
    gmv: inMonth.reduce((a, r) => a + Number(r.subtotal), 0),
    commission: inMonth.reduce((a, r) => a + Number(r.commission_aed), 0),
    orders: inMonth.length,
    days,
    top: [...bySeller.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5),
  };
}

type Waiting = { id: string; name: string; note: string; href: string; run: () => Promise<{ error?: string; ok?: string }>; picture?: { art: string | null; images: string[] | null; category_slug: string } };

export default async function AdminHome() {
  const { db } = await requireAdmin("/admin");
  const month = monthStart();
  const [ships, sellers, products, unverified, invoices, payouts] = await Promise.all([
    db.from("order_shipments").select("seller_id, status, subtotal, commission_aed, orders(created_at)").limit(5000),
    db.from("sellers").select("id, name, status, emirate, trade_licence_no, created_at"),
    db.from("products").select("id, name, price_aed, art, images, category_slug, sellers(name)", { count: "exact" }).eq("status", "pending_review").order("created_at").limit(5),
    db.from("product_fitments").select("product_id, products!inner(status)", { count: "exact", head: true }).eq("verified", false).eq("products.status", "active"),
    db.from("seller_invoices").select("amount_aed, status").eq("period", month),
    db.from("payouts").select("net, status, sellers(name)").neq("status", "paid"),
  ]);
  const s = summarise((ships.data ?? []) as unknown as Ship[], month);
  const shops = sellers.data ?? [];
  const pending = shops.filter((x) => x.status === "pending");
  const pendingProducts = (products.data ?? []) as unknown as { id: string; name: string; price_aed: number; art: string | null; images: string[] | null; category_slug: string; sellers: { name: string } | null }[];
  const wait = pending.length + (products.count ?? 0);
  const list: Waiting[] = [
    ...pending.map((x) => ({ id: x.id, name: x.name, note: `New shop in ${x.emirate}. Licence ${x.trade_licence_no ?? "not given"}`, href: `/admin/sellers/${x.id}`, run: setSellerStatus.bind(null, x.id, "active") })),
    ...pendingProducts.map((p) => ({ id: p.id, name: p.name, note: `From ${p.sellers?.name ?? "a shop"}. ${formatAed(Number(p.price_aed))}`, href: "/admin/review?tab=products", run: reviewProduct.bind(null, p.id, "approve"), picture: p })),
  ].slice(0, 5);
  const inv = (invoices.data ?? []).filter((i) => i.status !== "void");
  const paid = inv.filter((i) => i.status === "paid");
  const sum = (l: { amount_aed: number }[]) => l.reduce((a, i) => a + Number(i.amount_aed), 0);
  const owedTo = (payouts.data ?? []) as unknown as { net: number; sellers: { name: string } | null }[];
  const name = (id: string) => shops.find((x) => x.id === id)?.name ?? id;
  const now = new Date();
  const monthLabel = now.toLocaleDateString("en-AE", { timeZone: DUBAI, month: "long" });
  const money = [
    { k: "Commission", n: s.sellers ? `from ${s.sellers} shop${s.sellers === 1 ? "" : "s"}` : "no sales yet", v: s.commission },
    { k: "Plan fees paid", n: inv.length ? `${paid.length} of ${inv.length} invoices` : "no invoices yet", v: sum(paid) },
    { k: "Plan fees not paid", n: `${inv.length - paid.length} invoice${inv.length - paid.length === 1 ? "" : "s"}`, v: sum(inv.filter((i) => i.status !== "paid")) },
    { k: "To pay out", n: owedTo.length === 1 ? owedTo[0].sellers?.name ?? "1 shop" : `${owedTo.length} payouts`, v: owedTo.reduce((a, p) => a + Number(p.net), 0) },
  ];

  return (
    <main className="page flex flex-col gap-3.5 md:gap-[18px]">
      <PageHead
        title="Marketplace"
        sub={now.toLocaleDateString("en-AE", { timeZone: DUBAI, weekday: "long", day: "numeric", month: "long" })}
        action={<Link href="/admin/sellers/new" className={btn.soft}><IconPlus size={18} /> Add shop</Link>}
      />

      <div className="grid gap-3.5 md:gap-[18px] lg:grid-cols-[1.7fr_1fr]">
        <Card className="order-2 p-4 md:p-5 lg:order-1">
          <div className="mb-5 flex flex-wrap gap-x-6 gap-y-3.5">
            <Figure label="Sales today" value={formatAed(s.today)} note={`${s.todayOrders} order${s.todayOrders === 1 ? "" : "s"}`} />
            <Figure label="Last 7 days" value={formatAed(s.days.reduce((a, d) => a + d.total, 0))} note="with today" />
            <Figure label={monthLabel} value={formatAed(s.gmv)} note={`${s.orders} order${s.orders === 1 ? "" : "s"}, all shops`} />
          </div>
          <SalesChart days={s.days} />
        </Card>
        <Card className="order-3 p-4 md:p-5 lg:order-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold md:text-xl">Your money, {monthLabel}</h2>
            <Link href="/admin/billing" className="tap flex min-h-11 items-center text-[15px] font-bold text-gold-text">Billing</Link>
          </div>
          <dl>
            {money.map((m) => (
              <div key={m.k} className="flex justify-between gap-3 border-t border-line py-2.5 first:border-t-0">
                <dt>{m.k}<span className="block text-sm text-fg2">{m.n}</span></dt>
                <dd className="whitespace-nowrap font-bold tabular-nums">{formatAed(m.v)}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card className="order-1 p-4 md:p-5 lg:order-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold md:text-xl">{wait === 0 ? "Nothing is waiting" : wait === 1 ? "1 thing waits for you" : `${wait} things wait for you`}</h2>
            {(wait > 0 || !!unverified.count) && <Link href="/admin/review" className="tap flex min-h-11 flex-none items-center text-[15px] font-bold text-gold-text">Review all</Link>}
          </div>
          <p className="text-[15px] text-fg2">Nothing goes live until you approve it.{unverified.count ? ` ${unverified.count} car fits to check too.` : ""}</p>
          {list.length > 0 && (
            <ul className="mt-3">
              {list.map((x) => (
                <li key={x.id} className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5 border-t border-line py-3">
                  {x.picture
                    ? <ProductPicture image={x.picture.images?.[0]} art={x.picture.art} category={x.picture.category_slug} className="h-[54px] w-[60px] flex-none rounded-xl" />
                    : <span className="flex h-[54px] w-[60px] flex-none items-center justify-center rounded-xl bg-tile text-[#17130a]"><IconStore size={28} /></span>}
                  <span className="min-w-0 flex-1 basis-[180px]"><b className="block leading-[22px]">{x.name}</b><span className="text-sm text-fg2">{x.note}</span></span>
                  <span className="flex items-start gap-2">
                    <Act label="Approve" tone="soft" run={x.run} />
                    <Link href={x.href} aria-label={`Open ${x.name}`} className={btn.line}>Open</Link>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="order-4 self-start p-4 md:p-5">
          <h2 className="mb-1.5 font-display text-lg font-bold md:text-xl">Top shops this month</h2>
          {s.top.length === 0 && <p className="text-[15px] text-fg2">No sales yet this month.</p>}
          {s.top.map(([id, total]) => (
            <Link key={id} href={`/admin/sellers/${id}`} className="tap flex min-h-11 items-center justify-between gap-3 border-t border-line text-[15px] first-of-type:border-t-0">
              <b className="min-w-0 truncate">{name(id)}</b>
              <span className="whitespace-nowrap tabular-nums">{formatAed(total)}</span>
            </Link>
          ))}
        </Card>
      </div>
      <LogoutButton to="/admin/login" className="tap min-h-12 rounded-xl border border-ctl text-[15px] font-bold disabled:opacity-60 md:hidden" />
    </main>
  );
}
