"use client";

import { useState, useTransition } from "react";

type Result = { error?: string; ok?: string };

/**
 * A button that runs a server action. With `askNote`, it first opens a box for a reason
 * (shown to the seller) and a confirm button.
 */
export function Act({
  label, run, tone = "gold", askNote, notePlaceholder, confirmLabel, small,
}: {
  label: string;
  run: (note?: string) => Promise<Result>;
  tone?: "gold" | "soft" | "plain" | "bad";
  askNote?: boolean;
  notePlaceholder?: string;
  confirmLabel?: string;
  small?: boolean;
}) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<Result | null>(null);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const go = (n?: string) =>
    start(async () => {
      const r = await run(n);
      setMsg(r);
      if (!r.error) setOpen(false);
    });
  const cls = {
    gold: "bg-gold font-bold",
    soft: "bg-surface-2 font-bold",
    plain: "border border-ctl font-bold",
    bad: "border border-ctl font-bold text-bad",
  }[tone];
  const h = small ? "min-h-11 px-3.5 text-[15px]" : "min-h-12 px-[18px] text-[15px]";

  if (open) {
    return (
      <div className="flex w-full flex-col gap-2">
        <textarea
          autoFocus
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={notePlaceholder ?? "Reason (the seller will see this)"}
          maxLength={300}
          className="h-20 resize-none rounded-xl border border-ctl bg-ground p-3 text-sm outline-none focus:border-gold-text"
        />
        <div className="flex gap-2">
          <button disabled={pending} onClick={() => go(note)} className={`tap flex-1 rounded-xl ${h} ${tone === "bad" ? "bg-bad font-bold text-ground" : cls} disabled:opacity-60`}>
            {pending ? "Saving…" : confirmLabel ?? label}
          </button>
          <button disabled={pending} onClick={() => setOpen(false)} className={`tap rounded-xl border border-ctl ${h} font-semibold`}>Cancel</button>
        </div>
        {msg?.error && <p role="alert" className="text-sm text-bad">{msg.error}</p>}
      </div>
    );
  }
  return (
    <span className="inline-flex flex-col gap-1">
      <button disabled={pending} onClick={() => (askNote ? setOpen(true) : go())} className={`tap rounded-xl ${h} ${cls} disabled:opacity-60`}>
        {pending ? "Saving…" : label}
      </button>
      {msg && (msg.error || msg.ok) && (
        <span role={msg.error ? "alert" : "status"} className={`text-[13px] ${msg.error ? "text-bad" : "text-ok"}`}>{msg.error ?? msg.ok}</span>
      )}
    </span>
  );
}
