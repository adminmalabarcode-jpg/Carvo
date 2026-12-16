import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { IconCheckCircle, IconHeart } from "@/components/icons";
import { ProductImage } from "@/components/product-card";
import { BackLink } from "@/components/ui";
import { describeVehicle, fitStatus, formatAed, getCategory, getProduct, getSeller, getVehicle, VEHICLE_COOKIE } from "@/lib/catalog";
import { AddToCart } from "./add-to-cart";

export default async function ProductPage(props: PageProps<"/p/[id]">) {
  const { id } = await props.params;
  const jar = await cookies();
  const vehicle = await getVehicle(jar.get(VEHICLE_COOKIE)?.value);
  const product = await getProduct(id, vehicle?.id);
  if (!product) notFound();
  const [seller, category] = await Promise.all([getSeller(product.sellerId), getCategory(product.categorySlug)]);
  const fit = fitStatus(product, vehicle?.id);
  const label = vehicle ? await describeVehicle(vehicle) : null;

  return (
    <main className="page pb-28">
      <div className="relative">
        <ProductImage product={product} className="h-[300px] rounded-none" size={150} />
        <div className="absolute left-4 top-4"><BackLink href={`/c/${product.categorySlug}`} /></div>
        <button aria-label="Save to wishlist" className="tap absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-[14px] bg-white">
          <IconHeart />
        </button>
      </div>

      <div className="stagger relative -mt-5 flex flex-col gap-3.5 rounded-t-[22px] bg-ground px-5 pt-5">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted">{category?.name} · {product.subcategory} · SKU {product.sku}</span>
          <h1 className="font-display text-[22px] font-semibold leading-tight">{product.name}</h1>
          <div className="flex items-baseline gap-2.5">
            <span className="text-2xl font-bold">{formatAed(product.priceAed)}</span>
            {product.compareAtAed && <span className="text-sm text-muted line-through">{formatAed(product.compareAtAed)}</span>}
            <span className="text-[13px] text-muted">★ {product.rating} ({product.reviews})</span>
          </div>
        </div>

        {fit === "verified" && label && (
          <div className="flex items-center gap-2.5 rounded-[14px] border border-emerald-200 bg-emerald-50 px-3.5 py-3">
            <IconCheckCircle color="#047857" />
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-emerald-800">Fits your {label.makeModel} {label.year}</span>
              <span className="text-xs text-emerald-700">Fitment verified by seller</span>
            </div>
          </div>
        )}
        {fit === "universal" && (
          <div className="rounded-[14px] border border-line bg-white px-3.5 py-3 text-sm"><b>Universal fit</b> — works with most cars.</div>
        )}
        {fit === "no-fit" && label && (
          <div className="rounded-[14px] border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800">
            <b>Not listed for your {label.makeModel} {label.year}.</b> Ask the seller before ordering.
          </div>
        )}
        {fit === "unknown" && (
          <div className="rounded-[14px] border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">Add your vehicle to check fitment.</div>
        )}

        {seller && (
          <div className="flex flex-col rounded-[14px] border border-line bg-white">
            <div className="flex items-center gap-2.5 border-b border-gray-100 px-3.5 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-ink text-[13px] font-bold text-amber">{seller.initials}</span>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">{seller.name}</span>
                <span className="text-xs text-muted">{seller.emirate} · ★ {seller.rating} seller</span>
              </div>
            </div>
            <div className="flex justify-between border-b border-gray-100 px-3.5 py-3 text-[13px]">
              <span className="text-muted">Delivery</span>
              <span className="font-semibold">{product.stock > 0 ? "Tomorrow · Free over AED 200" : "Out of stock"}</span>
            </div>
            <div className="flex justify-between px-3.5 py-3 text-[13px]">
              <span className="text-muted">Pickup</span>
              <span className="font-semibold">{product.stock > 0 ? "Ready today at the shop" : "—"}</span>
            </div>
          </div>
        )}

        <p className="text-sm leading-relaxed text-[#374151]">{product.description}</p>
      </div>

      <AddToCart productId={product.id} price={product.priceAed} installAed={product.installAed} inStock={product.stock > 0} />
    </main>
  );
}
