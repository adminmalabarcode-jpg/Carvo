"use client";

import Link from "next/link";
import { useCart } from "@/components/cart";
import { formatAed } from "@/lib/format";
import type { FitStatus, Product } from "@/lib/types";
import { IconCheck, IconPlus, IconX, Star } from "./icons";
import { ProductPicture } from "./product-art";

export type ShopItem = Product & { fit: FitStatus; sellerName: string };

export function ProductImage({ product, className = "" }: { product: Product; className?: string }) {
  return <ProductPicture image={product.image} art={product.art} category={product.categorySlug} className={className} />;
}

/** One line under the name: a warning when it won't fit, otherwise the rating and shop. */
function Line({ item }: { item: ShopItem }) {
  if (item.fit === "no-fit") return <span className="flex items-center gap-1 text-[13px] font-bold text-bad"><IconX size={13} /> Not for your car</span>;
  return (
    <span className="flex min-w-0 items-center gap-1 text-[13px] text-fg2">
      {item.reviews > 0 && <><Star /><span className="flex-none">{item.rating} at</span></>} <span className="truncate">{item.sellerName}</span>
    </span>
  );
}

export function ProductCard({ item }: { item: ShopItem }) {
  const { lines, add, setQty } = useCart();
  const inCart = lines.some((l) => l.productId === item.id);
  return (
    <article className="flex min-w-0 flex-col gap-1.5">
      <Link href={`/p/${item.id}`} className="tap flex flex-col gap-2">
        <ProductImage product={item} className="h-[126px] w-full rounded-[14px] md:h-[176px] md:rounded-2xl" />
        <span className="line-clamp-2 min-h-10 text-[15px] font-semibold leading-5 md:min-h-0 md:text-base">{item.name}</span>
      </Link>
      <Line item={item} />
      <div className="mt-auto flex items-center justify-between gap-2">
        <span className="flex flex-col">
          <span className="font-display text-[17px] font-bold leading-6">{formatAed(item.priceAed)}</span>
          {item.compareAtAed ? <s className="text-[13px] leading-4 text-muted">{formatAed(item.compareAtAed)}</s> : null}
        </span>
        {item.stock < 1 ? (
          <span className="text-[13px] font-semibold text-muted">Sold out</span>
        ) : item.fit === "no-fit" ? null : (
          <button
            type="button"
            aria-label={`${inCart ? "Remove from" : "Add to"} cart: ${item.name}`}
            onClick={() => (inCart ? setQty(item.id, 0) : add(item.id))}
            className={`tap flex h-11 w-11 flex-none items-center justify-center rounded-xl ${inCart ? "bg-ok-soft text-ok" : "bg-surface-2 text-fg"}`}
          >
            {inCart ? <IconCheck size={20} /> : <IconPlus />}
          </button>
        )}
      </div>
    </article>
  );
}
