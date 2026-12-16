"use client";

import { useState, useTransition } from "react";
import { setStock } from "@/app/seller/actions";

/** Quick stock change from the product list. Saves when you leave the box or press Enter. */
export function StockInput({ id, stock }: { id: string; stock: number }) {
  const [value, setValue] = useState(String(stock));
  const [saved, setSaved] = useState(stock);
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  const save = () => {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 0) {
      setValue(String(saved));
      return;
    }
    if (n === saved) return;
    start(async () => {
      const r = await setStock(id, n);
      if (r.error) {
        setError(true);
        setValue(String(saved));
      } else {
        setError(false);
        setSaved(n);
      }
    });
  };
  return (
    <label className="flex items-center gap-1.5 text-xs text-muted">
      Stock
      <input
        value={value}
        inputMode="numeric"
        aria-label="Stock"
        onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
        onBlur={save}
        onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
        className={`h-9 w-16 rounded-lg border bg-surface-2 text-center font-semibold tabular-nums text-fg outline-none focus:border-gold ${error ? "border-bad" : "border-line"} ${pending ? "opacity-60" : ""}`}
      />
    </label>
  );
}
