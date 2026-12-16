import Link from "next/link";
import { Act } from "@/components/admin/act";
import { Card, Empty, PageHead, Pill } from "@/components/seller/bits";
import { createInvoices, createPayouts, setInvoiceStatus, setPayoutStatus } from "@/app/admin/actions";
import { formatAed } from "@/lib/format";
import { monthName, monthStart, requireAdmin, todayUae } from "@/lib/admin";

export const metadata = { title: "Billing — Souq Auto Admin" };

export default async function Billing(props: PageProps<"/admin/billing">) {
  const sp = await props.searchParams;
  const tab = sp.tab === "payouts" ? "payouts" : "invoices";
  const { db } = await requireAdmin("/admin/billing");
  const month = monthStart();
  const today = todayUae();
  const [{ data: invoices }, { data: payouts }, { data: unpaid }] = await Promise.all([
    db.from("seller_invoices").select("id, seller_id, period, amount_aed, status, due_date, paid_at, sellers(name), seller_plans(name)").order("period", { ascending: false }).order("seller_id").limit(300),
    db.from("payouts").select("id, seller_id, period_start, period_end, gross, commission, net, status, paid_at, sellers(name)").order("period_end", { ascending: false }).limit(300),
    db.from("order_shipments").select("seller_id, subtotal, commission_aed").eq("status", "delivered").is("payout_id", null).limit(5000),
  ]);
  type Inv = { id: string; seller_id: string; period: string; amount_aed: number; status: string; due_date: string; sellers: { name: string } | null; seller_plans: { name: string } | null };
  type Pay = { id: string; seller_id: string; period_start: string; period_end: string; gross: number; commission: number; net: number; status: string; sellers: { name: string } | null };
  const inv = (invoices ?? []) as unknown as Inv[];
  const pay = (payouts ?? []) as unknown as Pay[];
  const dueTotal = inv.filter((i) => i.status === "due" || i.status === "overdue").reduce((a, i) => a + Number(i.amount_aed), 0);
  const toPay = pay.filter((p) => p.status !== "paid").reduce((a, p) => a + Number(p.net), 0);
  const ready = (unpaid ?? []).reduce((a, r) => a + Number(r.subtotal) - Number(r.commission_aed), 0);
  const thisMonth = inv.filter((i) => i.period === month).length;

  return (
    <main className="page flex flex-col gap-5">
      <PageHead title="Billing" sub="Plan fees from shops, and money paid out to shops" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Card className="flex flex-col gap-1 p-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Plan fees due</span>
          <span className="font-display text-2xl font-semibold tabular-nums">{formatAed(dueTotal)}</span>
          <span className="text-xs text-muted">from shops, not yet paid</span>
        </Card>
        <Card className="flex flex-col gap-1 p-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">To pay shops</span>
          <span className="font-display text-2xl font-semibold tabular-nums">{formatAed(Math.round(toPay))}</span>
          <span className="text-xs text-muted">payouts created, not yet paid</span>
        </Card>
        <Card className="col-span-2 flex flex-col gap-1 p-4 lg:col-span-1">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Delivered, not in a payout</span>
          <span className="font-display text-2xl font-semibold tabular-nums">{formatAed(Math.round(ready))}</span>
          <span className="text-xs text-muted">after commission</span>
        </Card>
      </div>

      <nav aria-label="Billing" className="flex gap-2">
        {[["invoices", "Plan invoices"], ["payouts", "Payouts to shops"]].map(([k, l]) => (
          <Link key={k} href={`/admin/billing?tab=${k}`} aria-current={tab === k ? "page" : undefined}
            className={`tap flex h-10 items-center rounded-full border px-4 text-sm font-semibold ${tab === k ? "border-transparent bg-fg text-ground" : "border-line bg-surface text-muted"}`}>{l}</Link>
        ))}
      </nav>

      {tab === "invoices" ? (
        <>
          <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <span className="flex-1 text-sm">
              <b>{monthName(month)}</b> — {thisMonth ? `${thisMonth} invoice${thisMonth === 1 ? "" : "s"} created.` : "no invoices yet."} Creates one plan invoice per live shop, due in 7 days.
            </span>
            <Act label={`Create ${monthName(month)} invoices`} small run={createInvoices.bind(null, month)} />
          </Card>
          {inv.length === 0 ? (
            <Empty title="No invoices yet" />
          ) : (
            <Card className="flex flex-col p-2">
              {inv.map((i) => {
                const late = i.status === "due" && i.due_date < today;
                return (
                  <div key={i.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line px-3 py-3 first:border-t-0">
                    <span className="flex min-w-0 flex-1 flex-col">
                      <Link href={`/admin/sellers/${i.seller_id}`} className="truncate text-sm font-semibold">{i.sellers?.name ?? i.seller_id}</Link>
                      <span className="text-xs text-muted">{i.seller_plans?.name ?? "Plan"} · {monthName(i.period)} · due {i.due_date}</span>
                    </span>
                    <span className="text-sm font-semibold tabular-nums">{formatAed(Number(i.amount_aed))}</span>
                    <Pill tone={i.status === "paid" ? "ok" : i.status === "void" ? "muted" : late ? "bad" : "wait"}>{i.status === "due" && late ? "overdue" : i.status}</Pill>
                    {i.status === "due" || i.status === "overdue" ? (
                      <span className="flex gap-2">
                        <Act label="Mark paid" small run={setInvoiceStatus.bind(null, i.id, "paid")} />
                        <Act label="Void" small tone="plain" run={setInvoiceStatus.bind(null, i.id, "void")} />
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </Card>
          )}
        </>
      ) : (
        <>
          <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <span className="flex-1 text-sm">Groups every delivered order up to today that isn&apos;t paid yet into one payout per shop. Pay the shop by bank transfer, then mark it paid.</span>
            <Act label="Create payouts up to today" small run={createPayouts.bind(null, today)} />
          </Card>
          {pay.length === 0 ? (
            <Empty title="No payouts yet" />
          ) : (
            <Card className="flex flex-col p-2">
              {pay.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line px-3 py-3 first:border-t-0">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <Link href={`/admin/sellers/${p.seller_id}`} className="truncate text-sm font-semibold">{p.sellers?.name ?? p.seller_id}</Link>
                    <span className="text-xs text-muted">{p.period_start} → {p.period_end} · sales {formatAed(Number(p.gross))} − commission {formatAed(Number(p.commission))}</span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums">{formatAed(Number(p.net))}</span>
                  <Pill tone={p.status === "paid" ? "ok" : p.status === "on_hold" ? "bad" : "wait"}>{p.status === "scheduled" ? "to pay" : p.status.replace("_", " ")}</Pill>
                  {p.status !== "paid" && (
                    <span className="flex gap-2">
                      <Act label="Mark paid" small run={setPayoutStatus.bind(null, p.id, "paid")} />
                      {p.status === "scheduled"
                        ? <Act label="Hold" small tone="plain" run={setPayoutStatus.bind(null, p.id, "on_hold")} />
                        : <Act label="Release" small tone="plain" run={setPayoutStatus.bind(null, p.id, "scheduled")} />}
                    </span>
                  )}
                </div>
              ))}
            </Card>
          )}
        </>
      )}
    </main>
  );
}
