"use client";

import Link from "next/link";
import { ProductCard, type ShopItem } from "@/components/product-card";
import { useSaved } from "@/components/saved";
import { BTN } from "@/lib/ui";

export function SavedList({ items }: { items: ShopItem[] }) {
  const { ids } = useSaved();
  const list = ids.map((id) => items.find((p) => p.id === id)).filter((p): p is ShopItem => Boolean(p));
  if (!list.length)
    return (
      <div className="flex flex-col items-center gap-4 py-14 text-center">
        <p className="text-fg2">Tap the heart on a part to keep it here.</p>
        <Link href="/shop" className={`${BTN} bg-gold text-on-gold`}>Go to the shop</Link>
      </div>
    );
  return <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 md:grid-cols-4 md:gap-x-6">{list.map((p) => <ProductCard key={p.id} item={p} />)}</div>;
}
