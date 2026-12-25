"use client";

import { useState, useTransition } from "react";
import { setInvitePhone } from "@/app/admin/actions";

/** Owner's mobile number for a shop nobody has logged in to yet. */
export function InviteForm({ id, phone }: { id: string; phone: string }) {
  const [v, setV] = useState(phone.startsWith("971") ? `0${phone.slice(3)}` : phone);
  const [msg, setMsg] = useState<{ error?: string; ok?: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <form onSubmit={(e) => { e.preventDefault(); start(async () => setMsg(await setInvitePhone(id, v))); }} className="flex flex-col gap-1.5">
      <span className="text-fg2">No login linked yet. Owner mobile:</span>
      <span className="flex gap-2">
        <input value={v} onChange={(e) => setV(e.target.value)} inputMode="tel" placeholder="050 123 4567" aria-label="Owner mobile"
          className="h-9 min-w-0 flex-1 rounded-lg border border-ctl bg-ground px-2.5 outline-none focus:border-gold-text" />
        <button disabled={pending} className="tap h-11 rounded-xl bg-gold px-3.5 text-[15px] font-bold disabled:opacity-60">Save</button>
      </span>
      {msg && <span className={`text-[13px] ${msg.error ? "text-bad" : "text-ok"}`}>{msg.error ?? msg.ok}</span>}
    </form>
  );
}
