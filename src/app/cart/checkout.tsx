"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/cart";
import { ProductImage } from "@/components/product-card";
import { BackLink } from "@/components/ui";
import { formatAed } from "@/lib/format";
import { DELIVERY, EMIRATES, PAYMENT, vatIncluded, type Address, type DeliveryOption, type PaymentOption } from "@/lib/orders";
import { browserClient } from "@/lib/supabase/browser";
import type { Product, Seller } from "@/lib/types";

type Props = { products: Product[]; sellers: Seller[]; loggedIn: boolean; userPhone: string; addresses: Address[] };

export function Checkout({ products, sellers, loggedIn, userPhone, addresses }: Props) {
  const router = useRouter();
  const { lines, setQty, toggleInstall, clear, ready } = useCart();
  const [delivery, setDelivery] = useState<DeliveryOption>("next-day");
  const [payment, setPayment] = useState<PaymentOption>("card");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addressId, setAddressId] = useState(addresses[0]?.id ?? "");
  const [newAddr, setNewAddr] = useState({ emirate: "Sharjah", area: "", line: "" });
  const needsAddress = delivery !== "pickup";

  const rows = lines
    .map((l) => ({ line: l, product: products.find((p) => p.id === l.productId) }))
    .filter((r): r is { line: typeof r.line; product: Product } => Boolean(r.product));
  const items = rows.reduce((s, { line, product }) => s + line.qty * (product.priceAed + (line.install && product.installAed ? product.installAed : 0)), 0);
  const sellerCount = new Set(rows.map((r) => r.product.sellerId)).size;
  const fee = DELIVERY[delivery].fee;
  const total = items + fee;

  async function place() {
    setPlacing(true);
    setError(null);
    const sb = browserClient();
    let address: string | null = needsAddress ? addressId || null : null;
    if (needsAddress && !address) {
      if (!newAddr.area.trim() || !newAddr.line.trim()) {
        setPlacing(false);
        return setError("Add your area and building / street.");
      }
      const { data: u } = await sb.auth.getUser();
      const { data, error } = await sb
        .from("addresses")
        .insert({ user_id: u.user!.id, label: "Home", emirate: newAddr.emirate, area: newAddr.area.trim(), line: newAddr.line.trim(), phone: userPhone || "-" })
        .select("id")
        .single();
      if (error) {
        setPlacing(false);
        return setError(error.message);
      }
      address = data.id;
    }
    const { data: orderId, error } = await sb.rpc("place_order", {
      p_items: rows.map(({ line }) => ({ product_id: line.productId, qty: line.qty, install: line.install })),
      p_delivery: delivery,
      p_payment: payment,
      p_address: address,
    });
    if (error) {
      setPlacing(false);
      return setError(error.message);
    }
    clear();
    router.push(`/orders/${orderId}`);
  }

  return (
    <main className="page pb-32">
      <header className="flex items-center gap-3 border-b border-line bg-surface px-5 pb-3 pt-4">
        <BackLink href="/home" />
        <h1 className="font-display text-xl font-semibold">Checkout</h1>
      </header>

      {ready && rows.length === 0 ? (
        <div className="m-5 flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface p-8 text-center">
          <span className="font-semibold">Your cart is empty</span>
          <Link href="/home" className="tap rounded-xl bg-gold px-5 py-3 text-sm font-bold">Start shopping</Link>
        </div>
      ) : (
        <div className="stagger flex flex-col gap-3 px-5 pt-3.5">
          <div className="rounded-2xl border border-line bg-surface px-3.5 py-1">
            {rows.map(({ line, product }, i) => (
              <div key={product.id} className={`flex flex-col gap-2 py-2.5 ${i < rows.length - 1 ? "border-b border-line" : ""}`}>
                <div className="flex items-center gap-3">
                  <ProductImage product={product} className="h-[52px] w-[52px] flex-none" size={34} />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="line-clamp-2 text-[13px] font-semibold">{product.name}</span>
                    <span className="text-xs text-muted">{sellers.find((s) => s.id === product.sellerId)?.name}</span>
                  </div>
                  <span className="text-sm font-bold">{formatAed(product.priceAed * line.qty)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex h-9 items-center rounded-[10px] border border-line text-sm">
                    <button aria-label="Decrease quantity" onClick={() => setQty(product.id, line.qty - 1)} className="h-full w-9">−</button>
                    <span className="w-5 text-center font-semibold">{line.qty}</span>
                    <button aria-label="Increase quantity" onClick={() => setQty(product.id, line.qty + 1)} className="h-full w-9">+</button>
                  </div>
                  {product.installAed ? (
                    <label className="flex items-center gap-2 text-xs">
                      <input type="checkbox" checked={line.install} onChange={() => toggleInstall(product.id)} className="h-4 w-4 accent-gold" />
                      Installation +{formatAed(product.installAed)}
                    </label>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          <h2 className="mt-1 text-sm font-bold">Delivery</h2>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Delivery">
            {(Object.keys(DELIVERY) as DeliveryOption[]).map((k) => (
              <button
                key={k}
                role="radio"
                aria-checked={delivery === k}
                onClick={() => setDelivery(k)}
                className={`tap flex flex-col gap-0.5 rounded-[14px] bg-surface px-2 py-2.5 text-left ${delivery === k ? "border-2 border-gold" : "border border-line"}`}
              >
                <span className="text-[13px] font-bold">{DELIVERY[k].label}</span>
                <span className="text-xs text-muted">{DELIVERY[k].note}</span>
              </button>
            ))}
          </div>

          {needsAddress && loggedIn && (
            <>
              <h2 className="mt-1 text-sm font-bold">Deliver to</h2>
              {addresses.length > 0 && (
                <div className="flex flex-col gap-2" role="radiogroup" aria-label="Address">
                  {addresses.map((a) => (
                    <button
                      key={a.id}
                      role="radio"
                      aria-checked={addressId === a.id}
                      onClick={() => setAddressId(a.id)}
                      className={`tap flex flex-col rounded-[14px] bg-surface px-3.5 py-3 text-left ${addressId === a.id ? "border-2 border-gold" : "border border-line"}`}
                    >
                      <span className="text-[13px] font-semibold">{a.label} · {a.line}</span>
                      <span className="text-xs text-muted">{a.area}, {a.emirate}</span>
                    </button>
                  ))}
                  <button onClick={() => setAddressId("")} className={`tap rounded-[14px] px-3.5 py-3 text-left text-[13px] font-semibold ${addressId === "" ? "border-2 border-gold bg-surface" : "border border-dashed border-line"}`}>
                    + New address
                  </button>
                </div>
              )}
              {addressId === "" && (
                <div className="flex flex-col gap-2 rounded-[14px] border border-line bg-surface p-3.5">
                  <label className="flex flex-col gap-1 text-xs font-semibold">
                    Emirate
                    <select value={newAddr.emirate} onChange={(e) => setNewAddr({ ...newAddr, emirate: e.target.value })} className="h-11 rounded-[10px] border border-line bg-surface px-2.5 font-normal">
                      {EMIRATES.map((e) => <option key={e}>{e}</option>)}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold">
                    Area
                    <input value={newAddr.area} onChange={(e) => setNewAddr({ ...newAddr, area: e.target.value })} placeholder="e.g. Al Majaz 2" className="h-11 rounded-[10px] border border-line px-2.5 font-normal" />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold">
                    Building / villa, street
                    <input value={newAddr.line} onChange={(e) => setNewAddr({ ...newAddr, line: e.target.value })} placeholder="e.g. Villa 14, Street 21" className="h-11 rounded-[10px] border border-line px-2.5 font-normal" />
                  </label>
                </div>
              )}
            </>
          )}

          <h2 className="mt-1 text-sm font-bold">Payment</h2>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Payment">
            {(Object.keys(PAYMENT) as PaymentOption[]).map((k) => (
              <button
                key={k}
                role="radio"
                aria-checked={payment === k}
                onClick={() => setPayment(k)}
                className={`tap h-12 rounded-xl bg-surface text-[13px] ${payment === k ? "border-2 border-gold font-bold" : "border border-line font-semibold"}`}
              >
                {PAYMENT[k]}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-1.5 px-0.5 pt-1 text-[13px]">
            <div className="flex justify-between"><span className="text-muted">Items ({sellerCount} seller{sellerCount === 1 ? "" : "s"})</span><span>{formatAed(items)}</span></div>
            <div className="flex justify-between"><span className="text-muted">Delivery</span><span>{fee ? formatAed(fee) : "Free"}</span></div>
            <div className="flex justify-between"><span className="text-muted">Includes VAT 5%</span><span>{formatAed(vatIncluded(total))}</span></div>
          </div>
          {payment !== "cod" && (
            <p className="rounded-xl bg-gold-soft px-3 py-2.5 text-xs text-gold-text">Online payment is being set up — your order is saved and the seller will confirm payment with you.</p>
          )}
          {error && <p role="alert" className="rounded-xl bg-red-500/10 px-3 py-2.5 text-sm text-red-300">{error}</p>}
        </div>
      )}

      {rows.length > 0 && (
        <div className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-[480px] -translate-x-1/2 items-center gap-3.5 border-t border-line bg-surface safe-bottom fill-below px-5 pt-3">
          <div className="flex flex-col">
            <span className="text-xs text-muted">Total</span>
            <span className="text-xl font-bold">{formatAed(total)}</span>
          </div>
          {loggedIn ? (
            <button onClick={place} disabled={placing} className="tap flex h-[52px] flex-1 items-center justify-center rounded-full bg-gold text-[15px] font-bold text-ink disabled:opacity-60">
              {placing ? "Placing…" : "Place order"}
            </button>
          ) : (
            <Link href="/login?next=/cart" className="tap flex h-[52px] flex-1 items-center justify-center rounded-full bg-fg text-[15px] font-bold text-ink">
              Log in to place order
            </Link>
          )}
        </div>
      )}
    </main>
  );
}
