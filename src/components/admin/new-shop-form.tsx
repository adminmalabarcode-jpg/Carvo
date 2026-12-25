"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createShop, type NewShopInput } from "@/app/admin/actions";
import { formatAed } from "@/lib/format";
import { EMIRATES } from "@/lib/orders";

const field = "h-12 w-full rounded-xl border border-ctl bg-ground px-3.5 text-fg outline-none focus:border-gold-text";
const label = "flex flex-col gap-1.5 text-sm font-semibold";
const hint = "text-[13px] font-normal text-fg2";

export function NewShopForm({ plans, categories }: { plans: { id: string; name: string; monthly_fee_aed: number; commission_pct: number; product_limit: number | null }[]; categories: { slug: string; name: string }[] }) {
  const router = useRouter();
  const [f, setF] = useState<NewShopInput>({
    name: "", emirate: "", phone: "", email: "", licence: "", licenceExpiry: "", vatTrn: "",
    planId: plans[0]?.id ?? "starter", commission: "", live: true, ownerPhone: "", installation: false, categories: [],
  });
  const set = <K extends keyof NewShopInput>(k: K, v: NewShopInput[K]) => setF((x) => ({ ...x, [k]: v }));
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const plan = plans.find((p) => p.id === f.planId);

  const pct = Number(f.commission) || plan?.commission_pct || 0;
  const box = "flex flex-col gap-4 rounded-2xl bg-surface p-4 md:p-5";
  const title = "font-display text-lg font-bold md:text-xl";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          setError(null);
          const r = await createShop(f);
          if (r.error || !r.id) setError(r.error ?? "Could not create the shop.");
          else router.push(`/admin/sellers/${r.id}/import?new=1`);
        });
      }}
      className="grid items-start gap-3.5 md:gap-[18px] lg:grid-cols-[2fr_1fr]"
    >
      <div className="flex min-w-0 flex-col gap-3.5 md:gap-[18px]">
        <section className={box}>
          <h2 className={title}>1. The business</h2>
        <label className={label}>Shop name<input className={field} value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Al Noor Car Accessories" required /></label>
        <label className={label}>
          Emirate
          <select className={field} value={f.emirate} onChange={(e) => set("emirate", e.target.value)} required>
            <option value="">Choose…</option>
            {EMIRATES.map((e) => <option key={e}>{e}</option>)}
          </select>
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={label}>Shop phone<input className={field} inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+971 6 555 0142" /></label>
          <label className={label}>Email<input className={field} type="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="sales@shop.ae" /></label>
          <label className={label}>Trade licence no.<input className={field} value={f.licence} onChange={(e) => set("licence", e.target.value)} required /></label>
          <label className={label}>Licence expiry<input className={field} type="date" value={f.licenceExpiry} onChange={(e) => set("licenceExpiry", e.target.value)} /></label>
        </div>
        <label className={label}>VAT TRN <input className={field} inputMode="numeric" value={f.vatTrn} onChange={(e) => set("vatTrn", e.target.value.replace(/[^\d\s]/g, ""))} placeholder="15 digits, optional" /></label>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-semibold">Sells</legend>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const on = f.categories.includes(c.slug);
              return (
                <button key={c.slug} type="button" aria-pressed={on}
                  onClick={() => set("categories", on ? f.categories.filter((x) => x !== c.slug) : [...f.categories, c.slug])}
                  className={`tap h-11 rounded-xl border px-4 text-sm ${on ? "border-transparent bg-gold font-semibold" : "border-line bg-surface-2"}`}>
                  {c.name}
                </button>
              );
            })}
          </div>
        </fieldset>
        <label className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-3">
          <span className="text-sm font-semibold">Fits products at the shop</span>
          <input type="checkbox" checked={f.installation} onChange={(e) => set("installation", e.target.checked)} className="h-6 w-6 accent-[var(--c-gold-text)]" />
        </label>
        </section>
        <section className={box}>
          <h2 className={title}>2. The owner</h2>
          <label className={label}>Mobile number<input className={field} inputMode="tel" value={f.ownerPhone} onChange={(e) => set("ownerPhone", e.target.value)} placeholder="050 123 4567" /><span className={hint}>The owner logs in with this number and gets the seller panel.</span></label>
        </section>
        <section className={box}>
          <h2 className={title}>3. The plan</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {plans.map((p) => (
              <label key={p.id} className={`tap cursor-pointer rounded-[14px] border-2 p-3.5 ${p.id === f.planId ? "border-gold-text" : "border-line"}`}>
                <span className="flex items-center justify-between font-bold">{p.name}<input type="radio" name="plan" checked={p.id === f.planId} onChange={() => set("planId", p.id)} className="h-5 w-5" /></span>
                <span className="mt-1.5 block font-display text-xl font-bold">AED {p.monthly_fee_aed}<span className="font-sans text-sm font-medium text-fg2"> a month</span></span>
                <span className="mt-1 block text-sm text-fg2">{p.commission_pct}% of each sale. {p.product_limit ? `Up to ${p.product_limit.toLocaleString("en-AE")} products` : "No product limit"}</span>
              </label>
            ))}
          </div>
          <label className={label}>
            <span>Special commission %<span className={`ml-1 ${hint}`}>empty = plan rate {plan?.commission_pct}%</span></span>
            <input className={field} inputMode="decimal" value={f.commission} onChange={(e) => set("commission", e.target.value.replace(/[^\d.]/g, ""))} />
          </label>
          <label className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-3">
            <span className="flex flex-col">
              <span className="text-sm font-semibold">Live straight away</span>
              <span className="text-[13px] text-fg2">Off = stays “In review” until you approve it</span>
            </span>
            <input type="checkbox" checked={f.live} onChange={(e) => set("live", e.target.checked)} className="h-6 w-6 accent-[var(--c-gold-text)]" />
          </label>
        </section>
      </div>

      <aside className="flex flex-col rounded-2xl bg-surface p-4 md:p-5 lg:sticky lg:top-7">
        <h2 className={title}>{f.name.trim() || "New shop"}</h2>
        <dl className="mb-4 mt-2">
          {[["Plan", plan?.name ?? "None"], ["Every month", `AED ${plan?.monthly_fee_aed ?? 0}`], ["Your share of a sale", `${pct}%`], ["On an AED 459 dash cam", formatAed(Math.round(459 * pct) / 100)]].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 border-t border-line py-2.5"><dt className="text-fg2">{k}</dt><dd className="text-right font-bold">{v}</dd></div>
          ))}
        </dl>
        {error && <p role="alert" className="mb-3 rounded-xl bg-bad-soft px-3.5 py-3 text-[15px] font-semibold text-bad">{error}</p>}
        <button disabled={pending} className="tap min-h-[54px] rounded-[14px] bg-gold font-bold disabled:opacity-60">{pending ? "Creating…" : "Create shop"}</button>
        <p className="mt-2.5 text-sm text-fg2">Next you can bring in its products from Excel.</p>
      </aside>
    </form>
  );
}
