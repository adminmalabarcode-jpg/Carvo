"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/cart";
import { ProductImage } from "@/components/product-card";
import { IconMinus, IconPlus, IconStore, IconTruck, IconWrench } from "@/components/icons";
import { BackLink, BottomNav, SiteFooter, SiteHeader } from "@/components/ui";
import { BTN, WRAP } from "@/lib/ui";
import { formatAed } from "@/lib/format";
import { CONTACT, DELIVERY, EMIRATES, vatIncluded, type Address, type DeliveryOption, type PaymentOption } from "@/lib/orders";
import { browserClient } from "@/lib/supabase/browser";
import type { Product, Seller } from "@/lib/types";

type Props = { products: Product[]; sellers: Seller[]; loggedIn: boolean; userPhone: string; addresses: Address[]; car: string | null };

const card = "rounded-2xl bg-surface px-4 py-3.5";
const input = "h-12 w-full rounded-xl border border-ctl bg-ground px-3.5 font-medium";
const stepBtn = "tap flex h-11 w-11 items-center justify-center rounded-xl bg-surface-2";

function Pick({ name, on, pick, children, right }: { name: string; on: boolean; pick: () => void; children: React.ReactNode; right?: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px]">
      <input type="radio" name={name} checked={on} onChange={pick} className="h-5 w-5 flex-none" />
      <span className="min-w-0 flex-1">{children}</span>{right && <b>{right}</b>}
    </label>
  );
}

export function Checkout({ products, sellers, loggedIn, userPhone, addresses: saved, car }: Props) {
  const router = useRouter();
  const { lines, add, setQty, toggleInstall, clear, ready } = useCart();
  const [removed, setRemoved] = useState<{ id: string; name: string; qty: number; install: boolean } | null>(null);
  const [delivery, setDelivery] = useState<DeliveryOption>("next-day");
  const [payment, setPayment] = useState<PaymentOption>("cod");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const addresses = saved.filter((a) => a.label !== CONTACT);
  const [addressId, setAddressId] = useState(addresses[0]?.id ?? "");
  const [phone, setPhone] = useState(userPhone ? `+${userPhone.replace(/\D/g, "")}` : "");
  const [newAddr, setNewAddr] = useState({ emirate: "Sharjah", area: "", line: "" });

  const rows = lines
    .map((l) => ({ line: l, product: products.find((p) => p.id === l.productId) }))
    .filter((r): r is { line: typeof r.line; product: Product } => Boolean(r.product));
  const items = rows.reduce((s, { line, product }) => s + line.qty * (product.priceAed + (line.install && product.installAed ? product.installAed : 0)), 0);
  // parts fitted at the shop stay there, so an order with only fitted parts needs no delivery or address
  const allFitted = rows.length > 0 && rows.every(({ line, product }) => line.install && product.installAed);
  const how: DeliveryOption = allFitted ? "pickup" : delivery;
  const needsAddress = how !== "pickup";
  const fee = DELIVERY[how].fee;
  const groups = rows.reduce<{ key: string; seller?: Seller; fitted: boolean; rows: typeof rows }[]>((g, r) => {
    const fitted = Boolean(r.line.install && r.product.installAed);
    const key = `${r.product.sellerId}-${fitted}`;
    const found = g.find((x) => x.key === key);
    if (found) found.rows.push(r);
    else g.push({ key, seller: sellers.find((s) => s.id === r.product.sellerId), fitted, rows: [r] });
    return g;
  }, []);
  const total = items + fee;

  function remove(line: { productId: string; qty: number; install: boolean }, name: string) {
    setRemoved({ id: line.productId, name, qty: line.qty, install: line.install });
    setQty(line.productId, 0);
  }

  async function place() {
    setPlacing(true);
    setError(null);
    const sb = browserClient();
    let address: string | null = needsAddress ? addressId || null : null;
    if (needsAddress && !address) {
      if (!newAddr.area.trim() || !newAddr.line.trim()) {
        setPlacing(false);
        return setError("Type your area and your building or villa.");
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
    if (!needsAddress) {
      // the shop calls to agree a time, so the order carries the number the customer chose
      const digits = phone.replace(/\D/g, "");
      if (digits.length < 9 || digits.length > 15) {
        setPlacing(false);
        return setError("Type the number the shop should call, like 050 123 4567.");
      }
      address = saved.find((a) => a.label === CONTACT && a.phone.replace(/\D/g, "") === digits)?.id ?? null;
      if (!address) {
        const { data: u } = await sb.auth.getUser();
        const { data, error } = await sb
          .from("addresses")
          .insert({ user_id: u.user!.id, label: CONTACT, emirate: groups[0]?.seller?.emirate ?? "Sharjah", area: "At the shop", line: "No delivery", phone: phone.trim() })
          .select("id")
          .single();
        if (error) {
          setPlacing(false);
          return setError(error.message);
        }
        address = data.id;
      }
    }
    const { data: orderId, error } = await sb.rpc("place_order", {
      p_items: rows.map(({ line }) => ({ product_id: line.productId, qty: line.qty, install: line.install })),
      p_delivery: how,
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

  if (ready && rows.length === 0)
    return (
      <main className="page pb-28 md:pb-0">
        <SiteHeader car={car} />
        <div className={`${WRAP} max-w-[640px] pt-4`}>
          <h1 className="font-display text-[28px] font-bold tracking-tight">Cart</h1>
          {removed && <Undo name={removed.name} undo={() => { add(removed.id, removed.qty, removed.install); setRemoved(null); }} />}
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <p className="text-fg2">Your cart is empty.</p>
            <Link href="/shop" className={`${BTN} bg-gold text-on-gold`}>Go to the shop</Link>
          </div>
        </div>
        <SiteFooter />
        <BottomNav />
      </main>
    );

  return (
    <main className="page pb-36 md:pb-10">
      <SiteHeader car={car} />
      <div className="mx-auto max-w-[640px] px-4">
        <header className="-ml-2 flex items-center gap-1 pb-2 pt-3 md:pt-7"><BackLink href="/shop" label="Back to the shop" /><h1 className="font-display text-[22px] font-bold tracking-tight">Your order</h1></header>
        <div className="flex flex-col gap-3">
          {groups.map((g) => (
            <section key={g.key} className={card}>
              <div className="flex gap-2.5">
                {g.fitted ? <IconWrench /> : how === "pickup" ? <IconStore /> : <IconTruck />}
                <div className="min-w-0">
                  <h2 className="font-bold leading-[22px]">{g.fitted ? `Fitted at ${g.seller?.name}, ${g.seller?.emirate}` : how === "pickup" ? `Pick up at ${g.seller?.name}, ${g.seller?.emirate}` : `Delivered by ${g.seller?.name}`}</h2>
                  <p className="text-sm text-fg2">{g.fitted ? "The shop calls you to agree a time" : how === "same-day" ? "Today" : how === "pickup" ? "The shop tells you when it is ready" : "Tomorrow"}</p>
                </div>
              </div>
              {g.rows.map(({ line, product }) => {
                const each = product.priceAed + (g.fitted ? product.installAed! : 0);
                return (
                  <div key={product.id} className="mt-3 border-t border-line pt-3">
                    <div className="flex items-center gap-3">
                      <ProductImage product={product} className="h-[60px] w-[68px] flex-none rounded-xl" />
                      <div className="min-w-0 flex-1">
                        <Link href={`/p/${product.id}`} className="line-clamp-2 text-[15px] font-bold leading-5">{product.name}</Link>
                        {g.fitted && <span className="text-sm text-fg2">{formatAed(product.priceAed)} + {formatAed(product.installAed!)} fitting</span>}
                      </div>
                      <b className="whitespace-nowrap text-[15px]">{formatAed(each * line.qty)}</b>
                    </div>
                    <div className="mt-2 flex items-center gap-1">
                      <button type="button" aria-label={`One less ${product.name}`} onClick={() => (line.qty > 1 ? setQty(product.id, line.qty - 1) : remove(line, product.name))} className={stepBtn}><IconMinus /></button>
                      <b className="min-w-8 text-center" aria-live="polite">{line.qty}</b>
                      <button type="button" aria-label={`One more ${product.name}`} disabled={line.qty >= product.stock} onClick={() => setQty(product.id, line.qty + 1)} className={`${stepBtn} disabled:opacity-40`}><IconPlus /></button>
                      <span className="flex-1" />
                      {product.installAed ? <button type="button" onClick={() => toggleInstall(product.id)} className="min-h-11 px-2 text-sm font-semibold text-gold-text underline underline-offset-4">{g.fitted ? "Deliver instead" : "Add fitting"}</button> : null}
                      <button type="button" aria-label={`Remove ${product.name}`} onClick={() => remove(line, product.name)} className="min-h-11 pl-2 text-sm font-semibold text-fg2 underline underline-offset-4">Remove</button>
                    </div>
                  </div>
                );
              })}
            </section>
          ))}
          {removed && <Undo name={removed.name} undo={() => { add(removed.id, removed.qty, removed.install); setRemoved(null); }} />}

          {!allFitted && (
            <fieldset className={card}>
              <legend className="float-left mb-1 w-full font-bold">When do you want it?</legend>
              <div className="clear-both">
                <Pick name="when" on={delivery === "next-day"} pick={() => setDelivery("next-day")} right="Free">Delivered tomorrow</Pick>
                <Pick name="when" on={delivery === "same-day"} pick={() => setDelivery("same-day")} right={formatAed(DELIVERY["same-day"].fee)}>Delivered today</Pick>
                <Pick name="when" on={delivery === "pickup"} pick={() => setDelivery("pickup")} right="Free">I pick it up at the shop</Pick>
              </div>
            </fieldset>
          )}
          {!needsAddress && loggedIn && (
            <section className={card}>
              <label className="flex flex-col gap-1.5 font-bold">
                {allFitted ? "Which number should the shop call?" : "Your number, for the shop"}
                <input type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="050 123 4567" className={input} />
              </label>
              <p className="mt-1.5 text-sm text-fg2">{allFitted ? "They call to agree a day and time." : "So the shop can reach you about this order."}</p>
            </section>
          )}
          {needsAddress && loggedIn && (
            <fieldset className={card}>
              <legend className="float-left mb-1 w-full font-bold">Where to?</legend>
              <div className="clear-both">
                {addresses.map((a) => <Pick key={a.id} name="address" on={addressId === a.id} pick={() => setAddressId(a.id)}>{a.line}, {a.area}, {a.emirate}</Pick>)}
                {addresses.length > 0 && <Pick name="address" on={addressId === ""} pick={() => setAddressId("")}>Another address</Pick>}
                {addressId === "" && (
                  <div className="mt-2 flex flex-col gap-3 text-sm font-bold">
                    <label className="flex flex-col gap-1.5">Emirate<select value={newAddr.emirate} onChange={(e) => setNewAddr({ ...newAddr, emirate: e.target.value })} className={input}>{EMIRATES.map((e) => <option key={e}>{e}</option>)}</select></label>
                    <label className="flex flex-col gap-1.5">Area<input value={newAddr.area} onChange={(e) => setNewAddr({ ...newAddr, area: e.target.value })} autoComplete="address-level2" placeholder="Al Majaz 2" className={input} /></label>
                    <label className="flex flex-col gap-1.5">Building or villa, and street<input value={newAddr.line} onChange={(e) => setNewAddr({ ...newAddr, line: e.target.value })} autoComplete="street-address" placeholder="Villa 14, Street 21" className={input} /></label>
                  </div>
                )}
              </div>
            </fieldset>
          )}
          <fieldset className={card}>
            <legend className="float-left mb-1 w-full font-bold">Pay with</legend>
            <div className="clear-both">
              <Pick name="pay" on={payment === "cod"} pick={() => setPayment("cod")}>{allFitted || how === "pickup" ? "Cash at the shop" : "Cash when you get it"}</Pick>
              <p className="text-sm text-fg2">Card and Apple Pay are coming soon.</p>
            </div>
          </fieldset>
          <dl className="px-0.5 text-[15px] leading-[26px] text-fg2">
            <div className="flex justify-between"><dt>Items and fitting</dt><dd>{formatAed(items)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd>{fee ? formatAed(fee) : "Free"}</dd></div>
            <div className="flex justify-between"><dt>VAT 5%, already in the price</dt><dd>{formatAed(vatIncluded(total))}</dd></div>
          </dl>
          {error && <p role="alert" className="rounded-xl bg-bad-soft px-3.5 py-3 text-[15px] font-semibold text-bad">{error}</p>}
        </div>
        <div className="safe-bottom fill-below fixed bottom-0 left-1/2 z-20 flex w-full max-w-[480px] -translate-x-1/2 items-center gap-4 border-t border-line bg-surface px-5 pt-3 md:static md:mt-5 md:max-w-none md:translate-x-0 md:rounded-2xl md:border-0 md:pb-3">
          <div aria-live="polite" className="flex-none"><span className="block text-[13px] text-fg2">Total</span><span className="block whitespace-nowrap font-display text-xl font-bold">{formatAed(total)}</span></div>
          {loggedIn ? (
            <button type="button" onClick={place} disabled={placing || !ready} className={`${BTN} flex-1 bg-gold text-on-gold disabled:opacity-60`}>{placing ? "Placing…" : "Place order"}</button>
          ) : (
            <Link href="/login?next=/cart" className={`${BTN} flex-1 bg-gold text-on-gold`}>Log in to order</Link>
          )}
        </div>
      </div>
    </main>
  );
}

function Undo({ name, undo }: { name: string; undo: () => void }) {
  return (
    <div role="status" className="pop mt-1 flex min-h-[52px] items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 text-[15px]">
      <span className="line-clamp-1">{name} removed</span>
      <button type="button" onClick={undo} className="min-h-11 flex-none font-bold text-gold-text">Undo</button>
    </div>
  );
}
