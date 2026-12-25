"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { setStock } from "@/app/seller/actions";
import { IconMinus, IconPlus } from "@/components/icons";

/** Stock on the product list: tap minus or plus, or type a number. It saves by itself. */
export function StockInput({ id, name, stock }: { id: string; name: string; stock: number }) {
  const [value, setValue] = useState(String(stock));
  const [saved, setSaved] = useState(stock);
  const [, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const save = (n: number) => {
    clearTimeout(timer.current);
    if (n === saved) return;
    start(async () => {
      const r = await setStock(id, n);
      setError(r.error ?? null);
      if (r.error) setValue(String(saved));
      else setSaved(n);
    });
  };
  const step = (d: number) => {
    const n = Math.max(0, (Number(value) || 0) + d);
    setValue(String(n));
    clearTimeout(timer.current);
    // several quick taps become one save
    timer.current = setTimeout(() => save(n), 500);
  };
  const n = Number(value) || 0;
  const b = "tap flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-surface-2 disabled:opacity-40";
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[15px] font-bold ${n <= 5 ? "text-bad" : "text-ok"}`}>{n === 0 ? "None left" : n <= 5 ? "Running low" : "In stock"}</span>
        <span className="flex items-center gap-1">
          <button type="button" aria-label={`One less, ${name}`} disabled={n === 0} onClick={() => step(-1)} className={b}><IconMinus /></button>
          <input
            value={value}
            inputMode="numeric"
            aria-label={`Stock, ${name}`}
            onFocus={(e) => e.target.select()}
            onChange={(e) => { clearTimeout(timer.current); setValue(e.target.value.replace(/\D/g, "").slice(0, 6)); }}
            onBlur={() => { if (value === "") setValue(String(saved)); else save(n); }}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            className="h-11 w-14 rounded-xl bg-transparent text-center text-[17px] font-bold tabular-nums"
          />
          <button type="button" aria-label={`One more, ${name}`} onClick={() => step(1)} className={b}><IconPlus /></button>
        </span>
      </div>
      {error && <p role="alert" className="text-sm text-bad">Not saved. {error}</p>}
    </div>
  );
}
