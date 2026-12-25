"use client";

import { useState, useTransition } from "react";
import { setSellerPlan } from "@/app/admin/actions";

export function PlanForm({ id, planId, commission, plans }: { id: string; planId: string; commission: string; plans: { id: string; name: string; monthly_fee_aed: number; commission_pct: number }[] }) {
  const [plan, setPlan] = useState(planId);
  const [pct, setPct] = useState(commission);
  const [msg, setMsg] = useState<{ error?: string; ok?: string } | null>(null);
  const [pending, start] = useTransition();
  const chosen = plans.find((p) => p.id === plan);
  const field = "h-12 w-full rounded-xl border border-ctl bg-ground px-3 outline-none focus:border-gold-text";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => setMsg(await setSellerPlan(id, plan, pct)));
      }}
      className="flex flex-col gap-3"
    >
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Plan
        <select className={field} value={plan} onChange={(e) => setPlan(e.target.value)}>
          {plans.map((p) => <option key={p.id} value={p.id}>{p.name} — AED {p.monthly_fee_aed}/month, {p.commission_pct}%</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Special commission %
        <input className={field} inputMode="decimal" value={pct} onChange={(e) => setPct(e.target.value.replace(/[^\d.]/g, ""))} placeholder={`plan rate ${chosen?.commission_pct ?? ""}%`} />
        <span className="text-[13px] font-normal text-fg2">Leave empty to use the plan rate.</span>
      </label>
      {msg && <p role={msg.error ? "alert" : "status"} className={`text-sm ${msg.error ? "text-bad" : "text-ok"}`}>{msg.error ?? msg.ok}</p>}
      <button disabled={pending} className="tap h-11 rounded-xl bg-gold text-[15px] font-bold disabled:opacity-60">{pending ? "Saving…" : "Save plan"}</button>
    </form>
  );
}
