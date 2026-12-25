import Link from "next/link";
import { IconNext, IconPlus, IconSearch } from "@/components/icons";
import { btn, Card, cell, Empty, Figure, PageHead, Pill, Tabs } from "@/components/seller/bits";
import { formatAed } from "@/lib/format";
import { monthName, monthStart, requireAdmin, todayUae } from "@/lib/admin";
import { SHOP_STATUS, type Shop } from "@/lib/seller";

export const metadata = { title: "Shops — Souq Auto Admin" };

const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Live" },
  { key: "pending", label: "In review" },
  { key: "suspended", label: "Paused" },
  { key: "rejected", label: "Rejected" },
];

export default async function Sellers(props: PageProps<"/admin/sellers">) {
  const sp = await props.searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const f = FILTERS.find((x) => x.key === sp.f)?.key ?? "all";
  const { db } = await requireAdmin("/admin/sellers");
  const month = monthStart();
  const [{ data: sellers }, { data: ships }, { data: invoices }, { data: payouts }] = await Promise.all([
    db.from("sellers").select("id, name, emirate, status, plan_id, commission_pct, rating, initials, created_at, seller_plans(name, commission_pct)").order("name"),
    db.from("order_shipments").select("seller_id, subtotal, status, orders(created_at)").limit(5000),
    db.from("seller_invoices").select("seller_id, amount_aed, status, due_date").eq("period", month),
    db.from("payouts").select("net").neq("status", "paid"),
  ]);
  const list = ((sellers ?? []) as unknown as (Pick<Shop, "id" | "name" | "emirate" | "status" | "plan_id" | "commission_pct" | "rating" | "initials"> & { seller_plans: { name: string; commission_pct: number } | null })[])
    .filter((s) => (f === "all" || s.status === f) && (!q || s.name.toLowerCase().includes(q) || s.emirate.toLowerCase().includes(q)));
  type S = { seller_id: string; subtotal: number; status: string; orders: { created_at: string } | null };
  const counted = ((ships ?? []) as unknown as S[]).filter((r) => !["cancelled", "rejected", "returned"].includes(r.status) && new Date(r.orders?.created_at ?? 0).toLocaleDateString("en-CA", { timeZone: "Asia/Dubai" }) >= month);
  const sales = (id: string) => counted.filter((r) => r.seller_id === id).reduce((a, r) => a + Number(r.subtotal), 0);
  const inv = (invoices ?? []).filter((i) => i.status !== "void");
  const paid = inv.filter((i) => i.status === "paid");
  const unpaid = inv.filter((i) => i.status !== "paid");
  const sum = (l: { amount_aed: number }[]) => l.reduce((a, i) => a + Number(i.amount_aed), 0);
  const today = todayUae();
  const bill = (id: string) => {
    const i = inv.find((x) => x.seller_id === id);
    if (!i) return <span className="text-fg2">Not billed yet</span>;
    if (i.status === "paid") return <Pill tone="ok">Paid</Pill>;
    const due = new Date(i.due_date + "T00:00:00Z").toLocaleDateString("en-AE", { day: "numeric", month: "short", timeZone: "UTC" });
    return i.due_date < today ? <Pill tone="bad">Late since {due}</Pill> : <Pill tone="wait">Due {due}</Pill>;
  };
  const by = (k: string) => (sellers ?? []).filter((s) => s.status === k).length;
  const monthLabel = monthName(month).split(" ")[0];
  const planText = (s: (typeof list)[number]) => `${s.seller_plans?.name ?? "No plan"}, ${s.commission_pct ?? s.seller_plans?.commission_pct ?? "0"}%`;


  return (
    <main className="page flex flex-col gap-3.5 md:gap-[18px]">
      <PageHead title="Shops" sub={`${by("active")} live, ${by("pending")} in review`} action={<Link href="/admin/sellers/new" className={btn.gold}><IconPlus size={18} /> Add shop</Link>} />
      <Card className="flex flex-wrap items-center gap-x-6 gap-y-3.5 p-4 md:p-5">
        <Figure label="Plan fees paid" value={formatAed(sum(paid))} note={inv.length ? `${paid.length} of ${inv.length} invoices` : `no ${monthLabel} invoices yet`} />
        <Figure label="Not paid yet" value={formatAed(sum(unpaid))} note={`${unpaid.length} shop${unpaid.length === 1 ? "" : "s"}`} />
        <Figure label="To pay out" value={formatAed((payouts ?? []).reduce((a, p) => a + Number(p.net), 0))} note={`${payouts?.length ?? 0} payout${payouts?.length === 1 ? "" : "s"}`} />
        <Link href="/admin/billing" className={btn.soft}>Open billing</Link>
      </Card>
      <form className="flex h-12 items-center gap-2.5 rounded-xl border border-ctl bg-surface px-4 focus-within:border-gold-text">
        <IconSearch color="var(--c-muted)" />
        {f !== "all" && <input type="hidden" name="f" value={f} />}
        <input name="q" type="search" defaultValue={q} placeholder="Search shop or emirate" aria-label="Search shops" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" />
      </form>
      <Tabs label="Shops" items={FILTERS.map((x) => ({ href: `/admin/sellers?f=${x.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`, label: x.label, on: x.key === f, count: x.key === "all" ? sellers?.length ?? 0 : by(x.key) }))} />
      {list.length === 0 ? (
        <Empty title="No shops here" note="Try another search or list." />
      ) : (
        <>
          <Card className="px-4 lg:hidden">
            {list.map((s) => {
              const st = SHOP_STATUS[s.status];
              return (
                <Link key={s.id} href={`/admin/sellers/${s.id}`} className="tap flex items-center gap-3 border-t border-line py-3.5 first:border-t-0">
                  <span className="min-w-0 flex-1">
                    <b className="block leading-[22px]">{s.name}</b>
                    <span className="block text-sm text-fg2">{s.emirate}, {planText(s)}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm"><Pill tone={st.tone}>{st.label}</Pill>{bill(s.id)}</span>
                  </span>
                  <span className="text-right"><b className="whitespace-nowrap tabular-nums">{formatAed(sales(s.id))}</b><span className="block text-sm text-fg2">{monthLabel}</span></span>
                  <IconNext color="var(--c-muted)" />
                </Link>
              );
            })}
          </Card>
          <Card className="hidden p-2 lg:block">
            <table className="w-full border-separate border-spacing-0 [&_tbody_tr:last-child>*]:border-b-0">
              <thead><tr>{["Shop", "Emirate", "Plan"].map((x) => <th key={x} scope="col" className={cell.th}>{x}</th>)}<th scope="col" className={`${cell.th} !text-right`}>{monthLabel} sales</th>{["Status", "Invoice"].map((x) => <th key={x} scope="col" className={cell.th}>{x}</th>)}<th scope="col" className={cell.th}><span className="sr-only">Open</span></th></tr></thead>
              <tbody>
                {list.map((s) => {
                  const st = SHOP_STATUS[s.status];
                  return (
                    <tr key={s.id}>
                      <th scope="row" className={`${cell.td} text-left font-bold`}>{s.name}</th>
                      <td className={cell.td}>{s.emirate}</td>
                      <td className={cell.td}>{planText(s)}</td>
                      <td className={`${cell.td} whitespace-nowrap text-right tabular-nums`}>{formatAed(sales(s.id))}</td>
                      <td className={cell.td}><Pill tone={st.tone}>{st.label}</Pill></td>
                      <td className={cell.td}>{bill(s.id)}</td>
                      <td className={`${cell.td} text-right`}><Link href={`/admin/sellers/${s.id}`} aria-label={`Open ${s.name}`} className="tap inline-flex min-h-11 items-center rounded-xl bg-surface-2 px-3.5 font-bold">Open</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </main>
  );
}
