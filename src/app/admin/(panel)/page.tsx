import Link from "next/link";
import { Card, PageHead, Pill } from "@/components/seller/bits";
import { SalesChart } from "@/components/seller/sales-chart";
import { formatAed } from "@/lib/format";
import { monthStart, requireAdmin } from "@/lib/admin";
import { LogoutButton } from "@/app/account/logout-button";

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
  return {
    gmv: inMonth.reduce((a, r) => a + Number(r.subtotal), 0),
    commission: inMonth.reduce((a, r) => a + Number(r.commission_aed), 0),
    orders: inMonth.length,
    days,
    top: [...bySeller.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5),
  };
}

export default async function AdminHome() {
  const { db } = await requireAdmin("/admin");
  const month = monthStart();
  const [ships, sellers, pendingProducts, unverified, invoices, payouts] = await Promise.all([
    db.from("order_shipments").select("seller_id, status, subtotal, commission_aed, orders(created_at)").limit(5000),
    db.from("sellers").select("id, name, status, plan_id, seller_plans(monthly_fee_aed)"),
    db.from("products").select("id", { count: "exact", head: true }).eq("status", "pending_review"),
    db.from("product_fitments").select("product_id", { count: "exact", head: true }).eq("verified", false),
    db.from("seller_invoices").select("amount_aed, status").eq("period", month),
    db.from("payouts").select("net, status").neq("status", "paid"),
  ]);
  const s = summarise((ships.data ?? []) as unknown as Ship[], month);
  const shops = (sellers.data ?? []) as unknown as { id: string; name: string; status: string; seller_plans: { monthly_fee_aed: number } | null }[];
  const live = shops.filter((x) => x.status === "active");
  const waitingShops = shops.filter((x) => x.status === "pending");
  const subs = live.reduce((a, x) => a + Number(x.seller_plans?.monthly_fee_aed ?? 0), 0);
  const billed = (invoices.data ?? []).filter((i) => i.status !== "void");
  const owed = (payouts.data ?? []).reduce((a, p) => a + Number(p.net), 0);
  const name = (id: string) => shops.find((x) => x.id === id)?.name ?? id;

  return (
    <main className="page flex flex-col gap-5">
      <PageHead
        action={<LogoutButton to="/admin/login" className="tap h-10 rounded-full border border-line px-4 text-sm font-semibold text-bad disabled:opacity-60 md:hidden" />}
        title="Marketplace" sub={new Date(month + "T00:00:00Z").toLocaleDateString("en-AE", { month: "long", year: "numeric", timeZone: "UTC" })} />

      {(waitingShops.length > 0 || (pendingProducts.count ?? 0) > 0) && (
        <Link href="/admin/review" className="tap flex items-center gap-3 rounded-[22px] bg-gold p-4">
          <span className="flex flex-1 flex-col">
            <b>Waiting for your review</b>
            <span className="text-sm opacity-80">
              {waitingShops.length} new shop{waitingShops.length === 1 ? "" : "s"} · {pendingProducts.count ?? 0} product{pendingProducts.count === 1 ? "" : "s"}
              {unverified.count ? ` · ${unverified.count} car fits to check` : ""}
            </span>
          </span>
          <span aria-hidden="true" className="text-xl">→</span>
        </Link>
      )}

      <div className="stagger grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { k: "Sales this month", v: formatAed(Math.round(s.gmv)), n: `${s.orders} shop order${s.orders === 1 ? "" : "s"}` },
          { k: "Commission", v: formatAed(Math.round(s.commission)), n: "earned this month" },
          { k: "Plan fees", v: formatAed(subs), n: `${live.length} live shop${live.length === 1 ? "" : "s"} · ${billed.length} invoiced` },
          { k: "Owed to shops", v: formatAed(Math.round(owed)), n: "payouts not yet paid" },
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
            <span className="text-sm font-semibold tabular-nums text-muted">{formatAed(s.days.reduce((a, d) => a + d.total, 0))}</span>
          </div>
          <SalesChart days={s.days} />
        </Card>
        <Card className="flex flex-col gap-3 p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold">Top shops this month</h2>
            <Link href="/admin/sellers" className="text-xs font-semibold text-gold-text">All sellers</Link>
          </div>
          {s.top.length === 0 && <span className="text-sm text-muted">No sales yet this month.</span>}
          {s.top.map(([id, total], i) => (
            <Link key={id} href={`/admin/sellers/${id}`} className="tap flex items-center gap-3">
              <span className="w-5 text-sm font-semibold text-muted">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{name(id)}</span>
              <span className="text-sm tabular-nums">{formatAed(Math.round(total))}</span>
            </Link>
          ))}
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            {[["Live", live.length, "ok"], ["In review", waitingShops.length, "wait"], ["Paused", shops.filter((x) => x.status === "suspended").length, "bad"]].map(([k, v, t]) => (
              <div key={k as string} className="flex flex-col items-center gap-1 rounded-2xl bg-surface-2 py-3">
                <span className="font-display text-xl font-semibold">{v}</span>
                <Pill tone={t as "ok" | "wait" | "bad"}>{k}</Pill>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </main>
  );
}
