import { notFound } from "next/navigation";
import { PageHead } from "@/components/seller/bits";
import { ImportProducts } from "@/components/seller/import-products";
import { getCategories } from "@/lib/catalog";
import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "Import products — Souq Auto Admin" };

export default async function AdminImport(props: PageProps<"/admin/sellers/[id]/import">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const [{ db }, cats] = await Promise.all([requireAdmin(`/admin/sellers/${id}/import`), getCategories()]);
  const { data: shop } = await db.from("sellers").select("id, name").eq("id", id).maybeSingle();
  if (!shop) notFound();
  const skus: string[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await db.from("products").select("sku").eq("seller_id", id).range(from, from + 999);
    skus.push(...(data ?? []).map((p) => p.sku));
    if (!data || data.length < 1000) break;
  }
  return (
    <main className="page flex flex-col gap-5">
      <PageHead back={`/admin/sellers/${id}`} title="Import products" sub={`Into ${shop.name} · products go live straight away`} />
      {sp.new === "1" && (
        <p role="status" className="rounded-2xl border border-ok/30 bg-ok/10 px-4 py-3 text-sm text-ok">Shop created. Now bring in its products — or skip and do it later from the shop page.</p>
      )}
      <ImportProducts
        shopId={id}
        shopName={shop.name}
        categories={cats.map((c) => ({ slug: c.slug, name: c.name }))}
        existingSkus={skus}
        admin
        doneHref={`/admin/sellers/${id}`}
      />
    </main>
  );
}
