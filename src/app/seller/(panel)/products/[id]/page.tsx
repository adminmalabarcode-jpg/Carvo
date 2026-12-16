import { notFound } from "next/navigation";
import { PageHead, Pill } from "@/components/seller/bits";
import { ProductForm } from "@/components/seller/product-form";
import { productPhoto } from "@/lib/images";
import { PRODUCT_STATUS, requireShop } from "@/lib/seller";
import { formOptions } from "@/lib/seller-form";

export const metadata = { title: "Edit product — Souq Auto Seller" };

export default async function EditProduct(props: PageProps<"/seller/products/[id]">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const [{ db, shop }, opts] = await Promise.all([requireShop(`/seller/products/${id}`), formOptions()]);
  const { data: p } = await db
    .from("products")
    .select("id, status, name, sku, category_slug, subcategory, description, price_aed, compare_at_aed, install_aed, stock, universal_fit, images, art, review_note")
    .eq("id", id)
    .eq("seller_id", shop.id)
    .maybeSingle();
  if (!p) notFound();
  const fits: { vehicle_id: string; verified: boolean }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await db.from("product_fitments").select("vehicle_id, verified").eq("product_id", id).range(from, from + 999);
    fits.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  const st = PRODUCT_STATUS[p.status] ?? { label: p.status, tone: "muted" as const };
  const saved = sp.saved === "review" ? "Sent for review — we'll check it soon." : sp.saved === "draft" ? "Draft saved." : null;

  return (
    <main className="page flex flex-col gap-5">
      <PageHead back="/seller/products" title={p.name} sub={p.sku} action={<Pill tone={st.tone}>{st.label}</Pill>} />
      {saved && <p role="status" className="rounded-2xl border border-ok/30 bg-ok/10 px-4 py-3 text-sm text-ok">{saved}</p>}
      {p.status === "rejected" && (
        <p className="rounded-2xl border border-bad/30 bg-bad/10 px-4 py-3 text-sm">
          <b>Not approved:</b> {p.review_note ?? "Contact Souq Auto support."} Fix it and send for review again.
        </p>
      )}
      {p.status === "pending_review" && !saved && (
        <p className="rounded-2xl border border-gold/40 bg-gold-soft px-4 py-3 text-sm">Souq Auto is checking this product. It goes live once approved.</p>
      )}
      <ProductForm
        shopId={shop.id}
        {...opts}
        verified={fits.filter((f) => f.verified).map((f) => f.vehicle_id)}
        initial={{
          id: p.id, status: p.status, name: p.name, sku: p.sku, category: p.category_slug, subcategory: p.subcategory ?? "",
          description: p.description ?? "", price: String(p.price_aed), compareAt: p.compare_at_aed ? String(p.compare_at_aed) : "",
          install: p.install_aed ? String(p.install_aed) : "", stock: String(p.stock), universal: p.universal_fit,
          images: p.images ?? [], vehicleIds: fits.map((f) => f.vehicle_id),
          stockPhoto: p.images?.length ? undefined : productPhoto(p.art ?? undefined, p.category_slug, 300),
        }}
      />
    </main>
  );
}
