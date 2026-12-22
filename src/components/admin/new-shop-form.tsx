"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createShop, type NewShopInput } from "@/app/admin/actions";
import { EMIRATES } from "@/lib/orders";

const field = "h-12 w-full rounded-[14px] border border-line bg-surface-2 px-3.5 text-fg outline-none focus:border-gold";
const label = "flex flex-col gap-1.5 text-sm font-semibold";
const hint = "text-xs font-normal text-muted";

export function NewShopForm({ plans, categories }: { plans: { id: string; name: string; monthly_fee_aed: number; commission_pct: number }[]; categories: { slug: string; name: string }[] }) {
  const router = useRouter();
  const [f, setF] = useState<NewShopInput>({
    name: "", emirate: "", phone: "", email: "", licence: "", licenceExpiry: "", vatTrn: "",
    planId: plans[0]?.id ?? "starter", commission: "", live: true, ownerPhone: "", installation: false, categories: [],
  });
  const set = <K extends keyof NewShopInput>(k: K, v: NewShopInput[K]) => setF((x) => ({ ...x, [k]: v }));
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const plan = plans.find((p) => p.id === f.planId);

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
      className="grid gap-5 lg:grid-cols-2"
    >
      <section className="flex flex-col gap-4 rounded-[22px] border border-line bg-surface p-5">
        <h2 className="font-display text-lg font-semibold">Business</h2>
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
                  className={`tap h-10 rounded-full border px-4 text-sm ${on ? "border-transparent bg-gold font-semibold" : "border-line bg-surface-2"}`}>
                  {c.name}
                </button>
              );
            })}
          </div>
        </fieldset>
        <label className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-3">
          <span className="text-sm font-semibold">Fits products at the shop</span>
          <input type="checkbox" checked={f.installation} onChange={(e) => set("installation", e.target.checked)} className="h-6 w-6 accent-[var(--c-gold)]" />
        </label>
      </section>

      <div className="flex flex-col gap-5">
        <section className="flex flex-col gap-4 rounded-[22px] border border-line bg-surface p-5">
          <h2 className="font-display text-lg font-semibold">Plan & billing</h2>
          <label className={label}>
            Plan
            <select className={field} value={f.planId} onChange={(e) => set("planId", e.target.value)}>
              {plans.map((p) => <option key={p.id} value={p.id}>{p.name} — AED {p.monthly_fee_aed}/month, {p.commission_pct}%</option>)}
            </select>
          </label>
          <label className={label}>
            <span>Special commission %<span className={`ml-1 ${hint}`}>empty = plan rate {plan?.commission_pct}%</span></span>
            <input className={field} inputMode="decimal" value={f.commission} onChange={(e) => set("commission", e.target.value.replace(/[^\d.]/g, ""))} />
          </label>
          <label className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-3">
            <span className="flex flex-col">
              <span className="text-sm font-semibold">Live straight away</span>
              <span className="text-xs text-muted">Off = stays “In review” until you approve it</span>
            </span>
            <input type="checkbox" checked={f.live} onChange={(e) => set("live", e.target.checked)} className="h-6 w-6 accent-[var(--c-gold)]" />
          </label>
        </section>

        <section className="flex flex-col gap-4 rounded-[22px] border border-line bg-surface p-5">
          <div className="flex flex-col">
            <h2 className="font-display text-lg font-semibold">Owner login</h2>
            <span className="text-xs text-muted">When the owner logs in to Souq Auto with this mobile number, they get this shop&apos;s seller panel.</span>
          </div>
          <label className={label}>Owner mobile<input className={field} inputMode="tel" value={f.ownerPhone} onChange={(e) => set("ownerPhone", e.target.value)} placeholder="050 123 4567" /></label>
        </section>

        {error && <p role="alert" className="text-sm text-bad">{error}</p>}
        <button disabled={pending} className="tap h-12 rounded-full bg-gold font-bold disabled:opacity-60">
          {pending ? "Creating…" : "Create shop and import products →"}
        </button>
      </div>
    </form>
  );
}
