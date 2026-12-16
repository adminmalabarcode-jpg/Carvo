"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart";
import { formatAed } from "@/lib/format";

export function AddToCart({ productId, price, installAed, inStock }: { productId: string; price: number; installAed?: number; inStock: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [install, setInstall] = useState(Boolean(installAed));
  const [added, setAdded] = useState(false);
  const total = qty * price + (install && installAed ? installAed * qty : 0);

  return (
    <>
      {installAed ? (
        <label className="mx-5 mt-3.5 flex items-center gap-3 rounded-[14px] border border-line bg-white px-3.5 py-3">
          <input type="checkbox" checked={install} onChange={(e) => setInstall(e.target.checked)} className="h-5 w-5 accent-ink" />
          <span className="flex flex-1 flex-col">
            <span className="text-sm font-semibold">Add installation</span>
            <span className="text-xs text-muted">Fitted at the seller&apos;s shop</span>
          </span>
          <span className="text-sm font-bold">+{formatAed(installAed)}</span>
        </label>
      ) : null}

      <div className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-[480px] -translate-x-1/2 items-center gap-3 border-t border-line bg-white safe-bottom fill-below px-5 pt-3">
        {added ? (
          <>
            <span className="page flex-1 text-sm font-semibold text-emerald-700">✓ Added to cart</span>
            <Link href="/cart" className="tap page flex h-[52px] flex-1 items-center justify-center rounded-[14px] bg-ink text-[15px] font-bold text-white">
              Go to cart
            </Link>
          </>
        ) : (
          <>
            <div className="flex h-[52px] items-center rounded-[14px] border border-line">
              <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-full w-10 text-lg">−</button>
              <span className="w-5 text-center font-semibold" aria-live="polite">{qty}</span>
              <button aria-label="Increase quantity" onClick={() => setQty((q) => q + 1)} className="h-full w-10 text-lg">+</button>
            </div>
            <button
              disabled={!inStock}
              onClick={() => {
                add(productId, qty, install);
                setAdded(true);
              }}
              className="tap flex h-[52px] flex-1 items-center justify-center rounded-[14px] bg-amber text-[15px] font-bold text-ink disabled:opacity-40"
            >
              {inStock ? `Add to cart · ${formatAed(total)}` : "Out of stock"}
            </button>
          </>
        )}
      </div>
    </>
  );
}
