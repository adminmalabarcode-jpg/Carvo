import Link from "next/link";
import { notFound } from "next/navigation";
import { InviteForm } from "@/components/admin/invite-form";
import { Act } from "@/components/admin/act";
import { PlanForm } from "@/components/admin/plan-form";
import { Card, PageHead, Pill } from "@/components/seller/bits";
import { setSellerStatus } from "@/app/admin/actions";
import { formatAed } from "@/lib/format";
import { monthName, requireAdmin } from "@/lib/admin";
import { PRODUCT_STATUS, SHOP_COLS, SHOP_STATUS, type Shop } from "@/lib/seller";

export const metadata = { title: "Seller — Souq Auto Admin" };

export default async function SellerDetail(props: PageProps<"/admin/sellers/[id]">) {
  const { id } = await props.params;
  const { db } = await requireAdmin(`/admin/sellers/${id}`);
  const [{ data: s }, { data: plans }, { data: prods }, { data: ships }, { data: invoices }, { data: payouts }, { data: members }] = await Promise.all([
    db.from("sellers").select(`${SHOP_COLS}, approved_at, created_at, invite_phone`).eq("id", id).maybeSingle(),
    db.from("seller_plans").select("id, name, monthly_fee_aed, commission_pct").order("sort"),
    db.from("products").select("id, name, status, stock, price_aed").eq("seller_id", id).order("status"),
    db.from("order_shipments").select("status, subtotal, commission_aed").eq("seller_id", id).limit(5000),
    db.from("seller_invoices").select("id, period, amount_aed, status").eq("seller_id", id).order("period", { ascending: false }).limit(6),
    db.from("payouts").select("id, period_end, net, status").eq("seller_id", id).order("period_end", { ascending: false }).limit(6),
    db.from("seller_members").select("role, user_id").eq("seller_id", id),
  ]);
  if (!s) notFound();
  const shop = s as unknown as Shop & { status_note: string | null; approved_at: string | null; created_at: string };
  const st = SHOP_STATUS[shop.status];
  const counted = (ships ?? []).filter((r) => !["cancelled", "rejected", "returned"].includes(r.status));
  const gross = counted.reduce((a, r) => a + Number(r.subtotal), 0);
  const commission = counted.reduce((a, r) => a + Number(r.commission_aed), 0);
  const { data: profiles } = members?.length
    ? await db.from("profiles").select("id, phone, full_name").in("id", members.map((m) => m.user_id))
    : { data: [] as { id: string; phone: string | null; full_name: string | null }[] };
  const people = (members ?? []).map((m) => ({ role: m.role, profiles: (profiles ?? []).find((p) => p.id === m.user_id) ?? null }));

  return (
    <main className="page flex flex-col gap-5">
      <PageHead back="/admin/sellers" title={shop.name} sub={`${shop.emirate} · joined ${new Date(shop.created_at).toLocaleDateString("en-AE", { month: "short", year: "numeric" })}`} action={<Pill tone={st.tone}>{st.label}</Pill>} />
      {shop.status_note && <p className="rounded-2xl border border-bad/30 bg-bad/10 px-4 py-3 text-sm">Note to seller: {shop.status_note}</p>}

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex min-w-0 flex-col gap-5">
          <div className="grid grid-cols-3 gap-3">
            {[["Sales", formatAed(Math.round(gross))], ["Commission", formatAed(Math.round(commission))], ["Orders", String(counted.length)]].map(([k, v]) => (
              <Card key={k} className="flex min-w-0 flex-col gap-1 p-4">
                <span className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{k}</span>
                <span className="truncate font-display text-lg font-semibold tabular-nums">{v}</span>
              </Card>
            ))}
          </div>

          <Card className="flex flex-col gap-2 p-5 text-sm">
            <h2 className="mb-1 font-display text-lg font-semibold">Details</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
              <dt className="text-muted">Trade licence</dt><dd className="font-semibold">{shop.trade_licence_no ?? "—"}{shop.licence_expiry ? ` · expires ${shop.licence_expiry}` : ""}</dd>
              <dt className="text-muted">VAT TRN</dt><dd>{shop.vat_trn ?? "—"}</dd>
              <dt className="text-muted">Phone</dt><dd>{shop.phone ? <a className="text-gold-text" href={`tel:${shop.phone}`}>{shop.phone}</a> : "—"}</dd>
              <dt className="text-muted">Email</dt><dd className="truncate">{shop.email ?? "—"}</dd>
              <dt className="text-muted">Sells</dt><dd>{shop.categories.join(", ") || "—"}</dd>
              <dt className="text-muted">Fitting</dt><dd>{shop.offers_installation ? "Yes, at the shop" : "No"}</dd>
              <dt className="text-muted">Team</dt>
              <dd>{people.length ? people.map((p, i) => <span key={i} className="block">{p.profiles?.full_name ?? p.profiles?.phone ?? "—"} · {p.role}</span>) : <InviteForm id={id} phone={(shop as unknown as { invite_phone: string | null }).invite_phone ?? ""} />}</dd>
            </dl>
          </Card>

          <Card className="flex flex-col p-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold">Products ({prods?.length ?? 0})</h2>
              <Link href={`/admin/sellers/${id}/import`} className="tap flex h-9 items-center rounded-full border border-gold/50 px-3.5 text-[13px] font-semibold text-gold-text">Import from Excel</Link>
            </div>
            {(prods ?? []).slice(0, 12).map((p) => {
              const ps = PRODUCT_STATUS[p.status] ?? { label: p.status, tone: "muted" as const };
              return (
                <div key={p.id} className="flex items-center gap-3 border-t border-line py-2.5 text-sm first:border-t-0">
                  <span className="min-w-0 flex-1 truncate">{p.name}</span>
                  <span className="tabular-nums text-muted">{p.stock} in stock</span>
                  <Pill tone={ps.tone}>{ps.label}</Pill>
                </div>
              );
            })}
            {(prods?.length ?? 0) > 12 && <span className="pt-2 text-xs text-muted">+ {(prods?.length ?? 0) - 12} more</span>}
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="font-display text-lg font-semibold">Status</h2>
            <span className="text-sm text-muted">{st.note}</span>
            <div className="flex flex-wrap items-start gap-2">
              {shop.status !== "active" && <Act label={shop.status === "pending" ? "Approve shop" : "Make live again"} run={setSellerStatus.bind(null, id, "active")} />}
              {shop.status === "pending" && <Act label="Reject" tone="bad" askNote confirmLabel="Reject application" run={setSellerStatus.bind(null, id, "rejected")} />}
              {shop.status === "active" && <Act label="Pause shop" tone="bad" askNote confirmLabel="Pause — hide from customers" notePlaceholder="Why? e.g. trade licence expired" run={setSellerStatus.bind(null, id, "suspended")} />}
            </div>
          </Card>
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="font-display text-lg font-semibold">Plan & commission</h2>
            <PlanForm id={id} planId={shop.plan_id ?? "starter"} commission={shop.commission_pct != null ? String(shop.commission_pct) : ""} plans={(plans ?? []).map((p) => ({ ...p, monthly_fee_aed: Number(p.monthly_fee_aed), commission_pct: Number(p.commission_pct) }))} />
          </Card>
          <Card className="flex flex-col gap-2 p-5 text-sm">
            <h2 className="mb-1 font-display text-lg font-semibold">Invoices & payouts</h2>
            {(invoices ?? []).map((i) => (
              <div key={i.id} className="flex items-center justify-between gap-2">
                <span>Plan · {monthName(i.period)}</span>
                <span className="flex items-center gap-2"><span className="tabular-nums">{formatAed(Number(i.amount_aed))}</span><Pill tone={i.status === "paid" ? "ok" : i.status === "void" ? "muted" : "wait"}>{i.status}</Pill></span>
              </div>
            ))}
            {(payouts ?? []).map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2">
                <span>Payout to {p.period_end}</span>
                <span className="flex items-center gap-2"><span className="tabular-nums">{formatAed(Number(p.net))}</span><Pill tone={p.status === "paid" ? "ok" : p.status === "on_hold" ? "bad" : "wait"}>{p.status === "scheduled" ? "to pay" : p.status.replace("_", " ")}</Pill></span>
              </div>
            ))}
            {!invoices?.length && !payouts?.length && <span className="text-muted">Nothing yet. Create them in Billing.</span>}
          </Card>
        </div>
      </div>
    </main>
  );
}
