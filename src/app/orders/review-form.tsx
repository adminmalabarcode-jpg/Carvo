"use client";

import { useState, useTransition } from "react";
import { submitReview } from "./actions";

const WORDS = ["", "Poor", "Not great", "OK", "Good", "Excellent"];

/** Tap stars, optionally write a line, send. Shows what they gave once saved, with a way to change it. */
export function ReviewForm({ itemId, name, initial }: { itemId: string; name: string; initial?: { rating: number; comment: string | null } }) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [comment, setComment] = useState(initial?.comment ?? "");
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ error?: string; ok?: string } | null>(null);
  const [pending, start] = useTransition();
  const saved = !!initial && !open;

  return (
    <div className="flex flex-col gap-2 rounded-xl bg-surface-2 p-3">
      <span className="line-clamp-1 text-[15px] font-semibold">{name}</span>
      <div role="radiogroup" aria-label={`Rate ${name}`} className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            disabled={saved}
            onClick={() => { setRating(n); setOpen(true); }}
            className="tap flex h-11 w-10 items-center justify-center"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" className={n <= rating ? "text-gold" : "text-ctl/50"}>
              <path fill="currentColor" d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8z" />
            </svg>
          </button>
        ))}
        {rating > 0 && <span className="ml-1 text-xs text-muted">{WORDS[rating]}</span>}
        {saved && <button onClick={() => setOpen(true)} className="ml-auto min-h-11 text-sm font-semibold text-gold-text">Edit</button>}
      </div>
      {saved && initial?.comment && <p className="text-[13px] text-fg/80">“{initial.comment}”</p>}
      {open && (
        <>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={600}
            placeholder="How was the product and the fit? (optional)"
            className="h-20 resize-none rounded-xl border border-ctl bg-surface p-3 outline-none focus:border-gold"
          />
          <button
            disabled={pending || rating === 0}
            onClick={() => start(async () => {
              const r = await submitReview(itemId, rating, comment);
              setMsg(r);
              if (!r.error) setOpen(false);
            })}
            className="tap h-12 rounded-xl bg-gold font-bold text-on-gold disabled:opacity-60"
          >
            {pending ? "Sending…" : initial ? "Update review" : "Send review"}
          </button>
        </>
      )}
      {msg && <span role={msg.error ? "alert" : "status"} className={`text-xs ${msg.error ? "text-bad" : "text-ok"}`}>{msg.error ?? msg.ok}</span>}
    </div>
  );
}
