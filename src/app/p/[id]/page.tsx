import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { IconCheckCircle, IconHeart } from "@/components/icons";
import { ProductImage } from "@/components/product-card";
import { BackLink } from "@/components/ui";
import { Stars } from "@/components/stars";
import { describeVehicle, fitStatus, formatAed, getCategory, getProduct, getReviews, getSeller, getVehicle, VEHICLE_COOKIE } from "@/lib/catalog";
import { AddToCart } from "./add-to-cart";

export default async function ProductPage(props: PageProps<"/p/[id]">) {
  const { id } = await props.params;
  const jar = await cookies();
  const vehicle = await getVehicle(jar.get(VEHICLE_COOKIE)?.value);
  const product = await getProduct(id, vehicle?.id);
  if (!product) notFound();
  const [seller, category, reviews] = await Promise.all([getSeller(product.sellerId), getCategory(product.categorySlug), getReviews(product.id)]);
  const fit = fitStatus(product, vehicle?.id);
  const label = vehicle ? await describeVehicle(vehicle) : null;

  return (
    <main className="page pb-28">
      <div className="relative">
        <ProductImage product={product} className="h-[380px]" width={1000} />
        <div className="absolute left-4 top-4"><BackLink href={`/c/${product.categorySlug}`} dark /></div>
        <button aria-label="Save to wishlist" className="glass tap absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border">
          <IconHeart />
        </button>
      </div>

      <div className="stagger relative -mt-8 flex flex-col gap-3.5 rounded-t-[30px] bg-ground px-5 pt-6">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted">{category?.name} · {product.subcategory} · SKU {product.sku}</span>
          <h1 className="font-display text-[22px] font-semibold leading-tight">{product.name}</h1>
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-[26px] font-semibold text-gold-text">{formatAed(product.priceAed)}</span>
            {product.compareAtAed && <span className="text-sm text-muted line-through">{formatAed(product.compareAtAed)}</span>}
            {product.reviews > 0 ? (
              <a href="#reviews" className="flex items-center gap-1 text-[13px] text-muted"><Stars value={product.rating} size={13} /> {product.rating} ({product.reviews})</a>
            ) : (
              <span className="text-[13px] text-muted">No reviews yet</span>
            )}
          </div>
        </div>

        {fit === "verified" && label && (
          <div className="flex items-center gap-2.5 rounded-[14px] border border-ok/30 bg-ok/10 px-3.5 py-3">
            <IconCheckCircle color="var(--c-ok)" />
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-ok">Fits your {label.makeModel} {label.year}</span>
              <span className="text-xs text-ok">Fitment verified by seller</span>
            </div>
          </div>
        )}
        {fit === "universal" && (
          <div className="rounded-[14px] border border-line bg-surface px-3.5 py-3 text-sm"><b>Universal fit</b> — works with most cars.</div>
        )}
        {fit === "no-fit" && label && (
          <div className="rounded-[14px] border border-bad/30 bg-bad/10 px-3.5 py-3 text-sm text-bad">
            <b>Not listed for your {label.makeModel} {label.year}.</b> Ask the seller before ordering.
          </div>
        )}
        {fit === "unknown" && (
          <div className="rounded-[14px] border border-gold/30 bg-gold-soft px-3.5 py-3 text-sm text-gold-text">Add your vehicle to check fitment.</div>
        )}

        {seller && (
          <div className="flex flex-col rounded-[14px] border border-line bg-surface">
            <div className="flex items-center gap-2.5 border-b border-line px-3.5 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-ink text-[13px] font-bold text-gold-text">{seller.initials}</span>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">{seller.name}</span>
                <span className="text-xs text-muted">{seller.emirate} · ★ {seller.rating} seller</span>
              </div>
            </div>
            <div className="flex justify-between border-b border-line px-3.5 py-3 text-[13px]">
              <span className="text-muted">Delivery</span>
              <span className="font-semibold">{product.stock > 0 ? "Tomorrow · Free over AED 200" : "Out of stock"}</span>
            </div>
            <div className="flex justify-between px-3.5 py-3 text-[13px]">
              <span className="text-muted">Pickup</span>
              <span className="font-semibold">{product.stock > 0 ? "Ready today at the shop" : "—"}</span>
            </div>
          </div>
        )}

        <p className="text-sm leading-relaxed text-fg/80">{product.description}</p>

        <section id="reviews" className="flex scroll-mt-6 flex-col gap-3 pt-2">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold">Reviews</h2>
            {product.reviews > 0 && (
              <span className="flex items-center gap-1.5 text-sm"><Stars value={product.rating} /> <b>{product.rating}</b> <span className="text-muted">· {product.reviews}</span></span>
            )}
          </div>
          {reviews.length === 0 ? (
            <p className="rounded-[14px] border border-dashed border-line px-4 py-5 text-center text-sm text-muted">
              No written reviews yet. Customers can review after delivery.
            </p>
          ) : (
            reviews.map((r) => (
              <article key={r.id} className="flex flex-col gap-1.5 rounded-[14px] border border-line bg-surface p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-semibold">{r.author ?? "Customer"} <Stars value={r.rating} size={12} /></span>
                  <span className="text-[11px] text-muted">{new Date(r.created_at).toLocaleDateString("en-AE", { day: "numeric", month: "short", year: "numeric" })}</span>
                </div>
                {r.comment && <p className="text-[13px] leading-relaxed text-fg/80">{r.comment}</p>}
                <span className="text-[11px] text-ok">Verified purchase</span>
              </article>
            ))
          )}
        </section>
      </div>

      <AddToCart productId={product.id} price={product.priceAed} installAed={product.installAed} inStock={product.stock > 0} />
    </main>
  );
}
