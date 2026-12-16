import Link from "next/link";
import { fitStatus, formatAed } from "@/lib/catalog";
import type { Product, Seller } from "@/lib/types";
import { IconCheck } from "./icons";
import { ProductArt } from "./product-art";

export function FitBadge({ product, vehicleId }: { product: Product; vehicleId?: string | null }) {
  const s = fitStatus(product, vehicleId);
  if (s === "verified")
    return (
      <span className="inline-flex items-center gap-1 self-start rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
        <IconCheck size={11} /> Verified fit
      </span>
    );
  if (s === "universal")
    return <span className="self-start rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-muted">Universal fit</span>;
  if (s === "no-fit")
    return <span className="self-start rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">Doesn&apos;t fit your car</span>;
  return <span className="self-start rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-text">Check fit</span>;
}

/** Product picture: the illustration for its type until sellers upload photos. */
export function ProductImage({ product, className = "", size = 64 }: { product: Product; className?: string; size?: number }) {
  return <ProductArt art={product.art} category={product.categorySlug} size={size} className={className} />;
}

export function ProductCard({ product, seller, vehicleId }: { product: Product; seller?: Seller | null; vehicleId?: string | null }) {
  return (
    <Link href={`/p/${product.id}`} className="tap flex flex-col gap-1.5 rounded-2xl border border-line bg-white p-2.5">
      <ProductImage product={product} className="h-[120px]" size={72} />
      <FitBadge product={product} vehicleId={vehicleId} />
      <span className="line-clamp-2 text-[13px] font-semibold leading-snug">{product.name}</span>
      {seller && (
        <span className="truncate text-xs text-muted">
          {seller.name} · ★ {product.rating}
        </span>
      )}
      <span className="text-[15px] font-bold">{formatAed(product.priceAed)}</span>
    </Link>
  );
}
