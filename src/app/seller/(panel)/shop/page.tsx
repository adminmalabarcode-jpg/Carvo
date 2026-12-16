import { Card, PageHead, Pill } from "@/components/seller/bits";
import { ShopForm } from "@/components/seller/shop-form";
import { ThemePicker } from "@/components/theme";
import { getCategories } from "@/lib/catalog";
import { formatAed } from "@/lib/format";
import { requireShop, SHOP_STATUS } from "@/lib/seller";
import { LogoutButton } from "@/app/account/logout-button";

export const metadata = { title: "My shop — Souq Auto Seller" };

export default async function MyShop() {
  const [{ shop, plan, commission }, cats] = await Promise.all([requireShop("/seller/shop"), getCategories()]);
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
              <h2 className="font-display text-lg font-semibold">Plan</h2>
              <span className="font-display text-lg font-semibold text-gold-text">{plan?.name ?? "—"}</span>
            </div>
            {plan && (
              <dl className="flex flex-col gap-1.5 text-sm">
                <div className="flex justify-between"><dt className="text-muted">Monthly fee</dt><dd>{formatAed(Number(plan.monthly_fee_aed))}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Commission per sale</dt><dd>{commission}%</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Products</dt><dd>{plan.product_limit ? `up to ${plan.product_limit}` : "unlimited"}</dd></div>
              </dl>
            )}
            {plan?.features?.length ? (
              <ul className="flex flex-wrap gap-1.5">
                {plan.features.map((x) => <li key={x} className="rounded-full bg-surface-2 px-2.5 py-1 text-xs">{x}</li>)}
              </ul>
            ) : null}
            <p className="text-xs text-muted">To change plan, contact Souq Auto support.</p>
          </Card>
          <Card className="flex flex-col gap-2.5 p-5">
            <span className="text-sm font-semibold">Appearance</span>
            <ThemePicker />
          </Card>
          <Card className="flex flex-col gap-1 p-5 text-sm">
            <span className="font-semibold">Status: {st.label}</span>
            <span className="text-muted">{st.note}</span>
          </Card>
          <LogoutButton />
        </div>
      </div>
    </main>
  );
}
