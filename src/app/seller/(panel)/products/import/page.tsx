import { PageHead } from "@/components/seller/bits";
import { ImportProducts } from "@/components/seller/import-products";
import { getCategories } from "@/lib/catalog";
import { requireShop } from "@/lib/seller";

export const metadata = { title: "Import products — Souq Auto Seller" };

export default async function SellerImport() {
  const [{ db, shop }, cats] = await Promise.all([requireShop("/seller/products/import"), getCategories()]);
  const skus: string[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await db.from("products").select("sku").eq("seller_id", shop.id).range(from, from + 999);
    skus.push(...(data ?? []).map((p) => p.sku));
    if (!data || data.length < 1000) break;
  }
  return (
    <main className="page flex flex-col gap-5">
      <PageHead back="/seller/products" title="Import products" sub="Bring your whole stock list in from Excel or CSV" />
      <ImportProducts
        shopId={shop.id}
        shopName={shop.name}
        categories={cats.map((c) => ({ slug: c.slug, name: c.name }))}
        existingSkus={skus}
        admin={false}
        doneHref="/seller/products"
      />
    </main>
  );
}
