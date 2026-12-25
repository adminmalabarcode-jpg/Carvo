import { Card, PageHead, Pill } from "@/components/seller/bits";
import { ShopForm } from "@/components/seller/shop-form";
import { ThemePicker } from "@/components/theme";
import { getCategories } from "@/lib/catalog";
import { formatAed, shortDate } from "@/lib/format";
import { requireShop, SHOP_STATUS } from "@/lib/seller";
import { LogoutButton } from "@/app/account/logout-button";

export const metadata = { title: "My shop — Souq Auto Seller" };

export default async function MyShop() {
  const [{ db, shop, plan, commission }, cats] = await Promise.all([requireShop("/seller/shop"), getCategories()]);
  const [{ data: payouts }, { data: invoices }] = await Promise.all([
    db.from("payouts").select("id, period_end, net, status, paid_at").eq("seller_id", shop.id).order("period_end", { ascending: false }).limit(6),
    db.from("seller_invoices").select("id, period, amount_aed, status, due_date").eq("seller_id", shop.id).order("period", { ascending: false }).limit(6),
  ]);
  const st = SHOP_STATUS[shop.status];
  return (
    <main className="page flex flex-col gap-5">
      <PageHead title="My shop" sub={shop.emirate} action={<Pill tone={st.tone}>{st.label}</Pill>} />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <ShopForm
          categories={cats.map((c) => ({ slug: c.slug, name: c.name }))}
          initial={{
            shopId: shop.id, name: shop.name, emirate: shop.emirate, phone: shop.phone ?? "", email: shop.email ?? "",
            licence: shop.trade_licence_no ?? "", licenceExpiry: shop.licence_expiry ?? "", vatTrn: shop.vat_trn ?? "",
            installation: shop.offers_installation, categories: shop.categories,
          }}
        />
        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-3 p-5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-lg font-bold">Plan</h2>
              <span className="font-display text-lg font-bold text-gold-text">{plan?.name ?? "—"}</span>
            </div>
            {plan && (
              <dl className="flex flex-col gap-1.5 text-sm">
                <div className="flex justify-between"><dt className="text-fg2">Monthly fee</dt><dd>{formatAed(Number(plan.monthly_fee_aed))}</dd></div>
                <div className="flex justify-between"><dt className="text-fg2">Commission per sale</dt><dd>{commission}%</dd></div>
                <div className="flex justify-between"><dt className="text-fg2">Products</dt><dd>{plan.product_limit ? `up to ${plan.product_limit}` : "unlimited"}</dd></div>
              </dl>
            )}
            {plan?.features?.length ? (
              <ul className="flex flex-wrap gap-1.5">
                {plan.features.map((x) => <li key={x} className="rounded-full bg-surface-2 px-2.5 py-1 text-[13px]">{x}</li>)}
              </ul>
            ) : null}
            <p className="text-[13px] text-fg2">To change plan, contact Souq Auto support.</p>
          </Card>
          <Card className="flex flex-col gap-2 p-5 text-sm">
            <h2 className="mb-1 font-display text-lg font-bold">Money</h2>
            {(payouts ?? []).map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2">
                <span>Payout, orders up to {shortDate(p.period_end)}</span>
                <span className="flex items-center gap-2"><b className="tabular-nums">{formatAed(Number(p.net))}</b><Pill tone={p.status === "paid" ? "ok" : p.status === "on_hold" ? "bad" : "wait"}>{p.status === "paid" ? "paid" : p.status === "on_hold" ? "on hold" : "coming"}</Pill></span>
              </div>
            ))}
            {(invoices ?? []).map((i) => (
              <div key={i.id} className="flex items-center justify-between gap-2">
                <span>Plan fee, {new Date(i.period + "T00:00:00Z").toLocaleDateString("en-AE", { month: "short", year: "numeric", timeZone: "UTC" })}</span>
                <span className="flex items-center gap-2"><span className="tabular-nums">{formatAed(Number(i.amount_aed))}</span><Pill tone={i.status === "paid" ? "ok" : i.status === "void" ? "muted" : "wait"}>{i.status === "due" ? `due ${shortDate(i.due_date)}` : i.status}</Pill></span>
              </div>
            ))}
            {!payouts?.length && !invoices?.length && <span className="text-fg2">Payouts for delivered orders and your monthly plan invoices show here.</span>}
          </Card>
          <Card className="flex flex-col gap-2.5 p-5">
            <span className="text-sm font-semibold">Appearance</span>
            <ThemePicker />
          </Card>
          <Card className="flex flex-col gap-1 p-5 text-sm">
            <span className="font-semibold">Status: {st.label}</span>
            <span className="text-fg2">{st.note}</span>
            {shop.status_note && <span><b>Note from Souq Auto:</b> {shop.status_note}</span>}
          </Card>
          <LogoutButton />
        </div>
      </div>
    </main>
  );
}
