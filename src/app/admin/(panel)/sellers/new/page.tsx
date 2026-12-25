import { NewShopForm } from "@/components/admin/new-shop-form";
import { PageHead } from "@/components/seller/bits";
import { getCategories } from "@/lib/catalog";
import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "Add shop — Souq Auto Admin" };

export default async function NewShop() {
  const [{ db }, cats] = await Promise.all([requireAdmin("/admin/sellers/new"), getCategories()]);
  const { data: plans } = await db.from("seller_plans").select("id, name, monthly_fee_aed, commission_pct, product_limit").order("sort");
  return (
    <main className="page flex flex-col gap-5">
      <PageHead back="/admin/sellers" title="Add a shop" sub="The owner logs in with their number and starts the same day" />
      <NewShopForm
        plans={(plans ?? []).map((p) => ({ ...p, monthly_fee_aed: Number(p.monthly_fee_aed), commission_pct: Number(p.commission_pct) }))}
        categories={cats.map((c) => ({ slug: c.slug, name: c.name }))}
      />
    </main>
  );
}
