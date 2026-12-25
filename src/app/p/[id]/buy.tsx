"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart";
import { IconCheck } from "@/components/icons";
import { BTN } from "@/lib/ui";
import { formatAed } from "@/lib/format";

function Choice({ on, pick, title, sub, price }: { on: boolean; pick: () => void; title: string; sub: string; price: string }) {
  return (
    <label className={`flex min-h-[68px] cursor-pointer items-center gap-3 rounded-[14px] border-2 bg-surface px-3.5 py-2.5 ${on ? "border-gold-text" : "border-line"}`}>
      <input type="radio" name="how" checked={on} onChange={pick} className="h-[22px] w-[22px] flex-none" />
      <span className="min-w-0 flex-1"><b className="block leading-[22px]">{title}</b><span className="block text-sm leading-5 text-fg2">{sub}</span></span>
      <b className="whitespace-nowrap text-[15px]">{price}</b>
    </label>
  );
}

type Props = { productId: string; price: number; installAed?: number; inStock: boolean; shop: string };

export function Buy({ productId, price, installAed, inStock, shop }: Props) {
  const { add } = useCart();
  const [install, setInstall] = useState(false);
  const [added, setAdded] = useState(false);
  return (
    <>
      {inStock && (
        <fieldset className="mt-5 flex min-w-0 flex-col gap-2.5">
          <legend className="pb-2.5 font-bold">How do you want it?</legend>
          <Choice on={!install} pick={() => setInstall(false)} title="Delivered to me" sub={installAed ? "You fit it yourself" : "Choose the day when you order"} price="Free" />
          {installAed ? <Choice on={install} pick={() => setInstall(true)} title="Fitted at the shop" sub={`${shop}. They call you to agree a time`} price={`+ ${formatAed(installAed)}`} /> : null}
        </fieldset>
      )}
      <div className="safe-bottom fill-below fixed bottom-0 left-1/2 z-20 flex w-full max-w-[480px] -translate-x-1/2 items-center gap-4 border-t border-line bg-surface px-5 pt-3 md:static md:mt-5 md:max-w-none md:translate-x-0 md:border-0 md:bg-transparent md:p-0">
        <div aria-live="polite" className="flex-none">
          <span className="block text-[13px] text-fg2">Total</span>
          <span className="block whitespace-nowrap font-display text-xl font-bold md:text-2xl">{formatAed(price + (install && installAed ? installAed : 0))}</span>
        </div>
        {added ? (
          <Link href="/cart" className={`${BTN} pop flex-1 bg-ok-soft text-ok`}><IconCheck size={18} />Added. Go to cart</Link>
        ) : (
          <button type="button" disabled={!inStock} onClick={() => { add(productId, 1, install); setAdded(true); }} className={`${BTN} flex-1 bg-gold text-on-gold disabled:bg-surface-2 disabled:text-muted`}>{inStock ? "Add to cart" : "Sold out"}</button>
        )}
      </div>
    </>
  );
}
