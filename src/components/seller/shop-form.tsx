"use client";

import { useState, useTransition } from "react";
import { registerShop, saveShop } from "@/app/seller/actions";
import { EMIRATES } from "@/lib/orders";

const field = "h-12 w-full rounded-[14px] border border-line bg-surface-2 px-3.5 text-fg outline-none focus:border-gold";
const label = "flex flex-col gap-1.5 text-sm font-semibold";

export type ShopFormData = {
  shopId?: string; name: string; emirate: string; phone: string; email: string; licence: string;
  licenceExpiry: string; vatTrn: string; installation: boolean; categories: string[];
};

/** Registration (no shopId) and the "My shop" settings use the same form. */
export function ShopForm({ initial, categories }: { initial: ShopFormData; categories: { slug: string; name: string }[] }) {
  const joining = !initial.shopId;
  const [f, setF] = useState(initial);
  const set = <K extends keyof ShopFormData>(k: K, v: ShopFormData[K]) => setF((x) => ({ ...x, [k]: v }));
  const [msg, setMsg] = useState<{ error?: string; ok?: string } | null>(null);
  const [pending, start] = useTransition();
  const toggleCat = (slug: string) =>
    set("categories", f.categories.includes(slug) ? f.categories.filter((c) => c !== slug) : [...f.categories, slug]);

  const submit = () =>
    start(async () => {
      setMsg(null);
      const r = joining
        ? await registerShop({ name: f.name, emirate: f.emirate, phone: f.phone, email: f.email, licence: f.licence, installation: f.installation, categories: f.categories })
        : await saveShop({ ...f, shopId: f.shopId! });
      if (r) setMsg(r);
    });

  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex flex-col gap-5">
      <section className="flex flex-col gap-4 rounded-[22px] border border-line bg-surface p-5">
        <h2 className="font-display text-lg font-semibold">Shop</h2>
        <label className={label}>
          Shop name
          <input className={field} value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Al Noor Car Accessories" maxLength={80} required />
        </label>
        <label className={label}>
          Emirate
          <select className={field} value={f.emirate} onChange={(e) => set("emirate", e.target.value)} required>
            <option value="">Choose…</option>
            {EMIRATES.map((e) => <option key={e}>{e}</option>)}
          </select>
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={label}>
            Shop phone
            <input className={field} inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+971 6 555 0142" />
          </label>
          <label className={label}>
            Email
            <input className={field} type="email" inputMode="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="sales@yourshop.ae" />
          </label>
        </div>
        <label className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-3">
          <span className="flex flex-col">
            <span className="text-sm font-semibold">We fit products at our shop</span>
            <span className="text-xs text-muted">Customers can book fitting when they buy</span>
          </span>
          <input type="checkbox" checked={f.installation} onChange={(e) => set("installation", e.target.checked)} className="h-6 w-6 accent-[var(--c-gold)]" />
        </label>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-semibold">What do you sell?</legend>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const on = f.categories.includes(c.slug);
              return (
                <button
                  key={c.slug}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleCat(c.slug)}
                  className={`tap h-10 rounded-full border px-4 text-sm ${on ? "border-transparent bg-gold font-semibold" : "border-line bg-surface-2"}`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </fieldset>
      </section>

      <section className="flex flex-col gap-4 rounded-[22px] border border-line bg-surface p-5">
        <div className="flex flex-col">
          <h2 className="font-display text-lg font-semibold">Licence & tax</h2>
          <span className="text-xs text-muted">Needed to approve your shop and to put on customer invoices.</span>
        </div>
        <label className={label}>
          Trade licence number
          <input className={field} value={f.licence} onChange={(e) => set("licence", e.target.value)} placeholder="e.g. SHJ-784512" maxLength={40} required={joining} />
        </label>
        {!joining && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={label}>
              Licence expiry
              <input className={field} type="date" value={f.licenceExpiry} onChange={(e) => set("licenceExpiry", e.target.value)} />
            </label>
            <label className={label}>
              VAT TRN
              <input className={field} inputMode="numeric" value={f.vatTrn} onChange={(e) => set("vatTrn", e.target.value.replace(/[^\d\s]/g, ""))} placeholder="15 digits" />
            </label>
          </div>
        )}
      </section>

      <div className="flex flex-col gap-2">
        {msg && (msg.error || msg.ok) && (
          <p role={msg.error ? "alert" : "status"} className={`text-sm ${msg.error ? "text-bad" : "text-ok"}`}>{msg.error ?? msg.ok}</p>
        )}
        <button disabled={pending} className="tap h-12 rounded-full bg-gold font-bold disabled:opacity-60">
          {pending ? "Saving…" : joining ? "Register my shop" : "Save shop details"}
        </button>
      </div>
    </form>
  );
}
