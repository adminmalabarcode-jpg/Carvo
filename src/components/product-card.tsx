import Link from "next/link";
import { fitStatus, formatAed } from "@/lib/catalog";
import type { Product, Seller } from "@/lib/types";
import { IconCheck } from "./icons";
import { productPhoto } from "@/lib/images";

export function FitBadge({ product, vehicleId }: { product: Product; vehicleId?: string | null }) {
  const s = fitStatus(product, vehicleId);
  if (s === "verified")
    return (
      <span className="glass inline-flex items-center gap-1 self-start rounded-full px-2 py-0.5 text-[10px] font-semibold text-ok">
        <IconCheck size={11} /> Verified fit
      </span>
    );
  if (s === "universal")
    return <span className="glass self-start rounded-full px-2 py-0.5 text-[10px] font-semibold text-fg/80">Universal fit</span>;
  if (s === "no-fit")
    return <span className="glass self-start rounded-full px-2 py-0.5 text-[10px] font-semibold text-bad">Doesn&apos;t fit your car</span>;
  return <span className="glass self-start rounded-full px-2 py-0.5 text-[10px] font-semibold text-gold-text">Check fit</span>;
}

/** Product picture: a free-licence photo for its type until the seller uploads one. */
export function ProductImage({ product, className = "", width = 600 }: { product: Product; className?: string; size?: number; width?: number }) {
  return (
    <div className={`relative overflow-hidden bg-surface-2 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={productPhoto(product.art, product.categorySlug, width, product.image)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
    </div>
  );
}

export function ProductCard({ product, seller, vehicleId }: { product: Product; seller?: Seller | null; vehicleId?: string | null }) {
  return (
    <Link href={`/p/${product.id}`} className="tap group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface">
      <div className="relative">
        <ProductImage product={product} className="aspect-square" width={500} />
        <div className="absolute left-2.5 top-2.5"><FitBadge product={product} vehicleId={vehicleId} /></div>
        {product.compareAtAed && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-on-gold">
            −{Math.round((1 - product.priceAed / product.compareAtAed) * 100)}%
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <span className="line-clamp-2 text-[13px] font-semibold leading-snug text-fg">{product.name}</span>
        {seller && <span className="truncate text-[11px] text-muted">{seller.name} · ★ {product.rating}</span>}
        <span className="mt-auto pt-1 font-display text-[15px] font-semibold text-gold-text">{formatAed(product.priceAed)}</span>
      </div>
    </Link>
  );
}
