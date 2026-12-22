"use client";

import Link from "next/link";
import { Fragment, useMemo, useRef, useState, useTransition } from "react";
import { importProducts, type ImportResult } from "@/app/seller/actions";
import { checkRow, flagDuplicates, guessMapping, IMPORT_FIELDS, type FieldKey, type Mapping } from "@/lib/import";

type Sheet = { name: string; headers: string[]; rows: unknown[][] };

async function readFile(file: File): Promise<Sheet> {
  if (/\.csv$/i.test(file.name) || file.type === "text/csv") {
    const Papa = (await import("papaparse")).default;
    const text = await file.text();
    const out = Papa.parse<string[]>(text, { skipEmptyLines: "greedy" });
    const [headers = [], ...rows] = out.data;
    return { name: file.name, headers: headers.map(String), rows };
  }
  if (/\.xlsx$/i.test(file.name)) {
    const { readSheet } = await import("read-excel-file/browser");
    const data = await readSheet(file);
    const [headers = [], ...rows] = data;
    return { name: file.name, headers: headers.map((h) => String(h ?? "")), rows: rows as unknown[][] };
  }
  throw new Error("Use an Excel file (.xlsx) or a CSV file. Old .xls files: open in Excel and “Save as .xlsx”.");
}

/**
 * Upload → match columns → check every row → import. Rows with problems are shown in red and skipped;
 * the rest are saved in batches of 200.
 */
export function ImportProducts({
  shopId, shopName, categories, existingSkus, admin, doneHref,
}: {
  shopId: string;
  shopName: string;
  categories: { slug: string; name: string }[];
  existingSkus: string[];
  admin: boolean;
  doneHref: string;
}) {
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [map, setMap] = useState<Mapping>({});
  const [error, setError] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const existing = useMemo(() => new Set(existingSkus.map((s) => s.toUpperCase())), [existingSkus]);

  const checks = useMemo(() => {
    if (!sheet) return [];
    const list = sheet.rows
      .map((cells, i) => ({ cells, line: i + 2 }))
      .filter(({ cells }) => cells.some((c) => String(c ?? "").trim() !== ""))
      .map(({ cells, line }) => checkRow(cells, line, map, categories));
    return flagDuplicates(list);
  }, [sheet, map, categories]);
  const ok = checks.filter((c) => c.errors.length === 0);
  const bad = checks.filter((c) => c.errors.length > 0);
  const updates = ok.filter((c) => existing.has(c.row.sku)).length;
  const missing = IMPORT_FIELDS.filter((f) => f.required && map[f.key] === undefined);

  const pick = async (file?: File) => {
    if (!file) return;
    setError(null);
    setResult(null);
    try {
      const s = await readFile(file);
      if (!s.rows.length) throw new Error("The file has a header row but no products under it.");
      if (s.rows.length > 5000) throw new Error("Up to 5,000 products per file. Split the file and import in parts.");
      setSheet(s);
      setMap(guessMapping(s.headers));
    } catch (e) {
      setSheet(null);
      setError((e as Error).message);
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const run = () =>
    start(async () => {
      setError(null);
      const rows = ok.map((c) => c.row);
      const total = { created: 0, updated: 0, skipped: [] as string[], unknownFits: [] as string[] };
      setProgress({ done: 0, total: rows.length });
      for (let i = 0; i < rows.length; i += 200) {
        const r = await importProducts(shopId, rows.slice(i, i + 200));
        if (r.error) {
          setError(`${r.error} (stopped after ${i} rows; the rows before were saved)`);
          break;
        }
        total.created += r.created ?? 0;
        total.updated += r.updated ?? 0;
        total.skipped.push(...(r.skipped ?? []));
        total.unknownFits.push(...(r.unknownFits ?? []));
        setProgress({ done: Math.min(i + 200, rows.length), total: rows.length });
      }
      setResult({ ok: "done", ...total });
      setProgress(null);
    });

  if (result) {
    return (
      <section className="flex flex-col gap-4 rounded-[22px] border border-ok/30 bg-ok/10 p-5">
        <h2 className="font-display text-xl font-semibold">Import finished</h2>
        <ul className="flex flex-col gap-1 text-sm">
          <li><b>{result.created}</b> new product{result.created === 1 ? "" : "s"} {admin ? "added and live" : "added — waiting for Souq Auto review"}</li>
          <li><b>{result.updated}</b> existing product{result.updated === 1 ? "" : "s"} updated (price, stock, details)</li>
          {bad.length > 0 && <li><b>{bad.length}</b> row{bad.length === 1 ? "" : "s"} skipped because of problems</li>}
          {!!result.skipped?.length && <li>Also skipped by the server: {result.skipped.join(", ")}</li>}
        </ul>
        {!!result.unknownFits?.length && (
          <div className="text-sm">
            <b>Cars we didn&apos;t recognise</b> (add them on the product page):
            <ul className="mt-1 list-disc pl-5 text-fg/80">{result.unknownFits.map((u) => <li key={u}>{u}</li>)}</ul>
          </div>
        )}
        {!admin && <p className="text-sm text-fg/80">Add real photos to new products so they pass review faster.</p>}
        <div className="flex flex-wrap gap-2">
          <Link href={doneHref} className="tap flex h-11 items-center rounded-full bg-gold px-5 text-sm font-bold">See products</Link>
          <button onClick={() => { setResult(null); setSheet(null); }} className="tap h-11 rounded-full border border-line px-5 text-sm font-semibold">Import another file</button>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-3 rounded-[22px] border border-line bg-surface p-5">
        <div className="flex flex-col">
          <h2 className="font-display text-lg font-semibold">1. Choose the file</h2>
          <span className="text-sm text-muted">Excel (.xlsx) or CSV with one product per row and column names in the first row.</span>
        </div>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="tap flex flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-line px-4 py-8 text-center"
        >
          <span className="font-semibold">{sheet ? sheet.name : "Tap to choose a file"}</span>
          <span className="text-xs text-muted">{sheet ? `${checks.length} rows found · tap to choose another` : "from your phone, Files or computer"}</span>
        </button>
        <input ref={fileRef} type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden onChange={(e) => pick(e.target.files?.[0])} />
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold text-gold-text">Which columns can the file have?</summary>
          <ul className="mt-2 grid gap-1 text-fg/80 sm:grid-cols-2">
            {IMPORT_FIELDS.map((f) => (
              <li key={f.key}><b>{f.label}</b>{f.required ? " (needed)" : ""}</li>
            ))}
          </ul>
          <p className="mt-2 text-muted">
            Category must be one of: {categories.map((c) => c.name).join(", ")}. “Fits cars” example: <i>Toyota Hilux 2018-2026; Nissan Patrol 2020</i>, or <i>All cars</i>.
            Products are matched by SKU — importing the same SKU again updates its price and stock.
          </p>
        </details>
        {error && <p role="alert" className="text-sm text-bad">{error}</p>}
      </section>

      {sheet && (
        <section className="flex flex-col gap-3 rounded-[22px] border border-line bg-surface p-5">
          <div className="flex flex-col">
            <h2 className="font-display text-lg font-semibold">2. Match the columns</h2>
            <span className="text-sm text-muted">We guessed from your column names. Fix any that are wrong.</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {IMPORT_FIELDS.map((f) => (
              <label key={f.key} className="flex items-center gap-2 text-sm">
                <span className="w-32 flex-none font-semibold">
                  {f.label}
                  {f.required && <span className="text-bad"> *</span>}
                </span>
                <select
                  value={map[f.key] ?? ""}
                  onChange={(e) => setMap((m) => ({ ...m, [f.key as FieldKey]: e.target.value === "" ? undefined : Number(e.target.value) }))}
                  className={`h-10 min-w-0 flex-1 rounded-xl border bg-surface-2 px-2 outline-none focus:border-gold ${f.required && map[f.key] === undefined ? "border-bad/60" : "border-line"}`}
                >
                  <option value="">— not in file —</option>
                  {sheet.headers.map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}
                </select>
              </label>
            ))}
          </div>
        </section>
      )}

      {sheet && missing.length === 0 && (
        <section className="flex flex-col gap-3 rounded-[22px] border border-line bg-surface p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold">3. Check</h2>
            <span className="flex gap-2 text-xs">
              <span className="rounded-full bg-ok/10 px-2.5 py-1 font-semibold text-ok">{ok.length} ready</span>
              {bad.length > 0 && <span className="rounded-full bg-bad/10 px-2.5 py-1 font-semibold text-bad">{bad.length} with problems</span>}
            </span>
          </div>
          <span className="text-sm text-muted">
            {ok.length - updates} new · {updates} already in {shopName} (will be updated)
          </span>
          <div className="-mx-5 overflow-x-auto px-5">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs text-muted">
                <tr className="border-b border-line">
                  <th className="py-2 pr-3 font-semibold">Row</th>
                  <th className="py-2 pr-3 font-semibold"></th>
                  <th className="py-2 pr-3 font-semibold">Product</th>
                  <th className="py-2 pr-3 font-semibold">SKU</th>
                  <th className="py-2 pr-3 text-right font-semibold">Price</th>
                  <th className="py-2 pr-3 text-right font-semibold">Stock</th>
                  <th className="py-2 pr-3 font-semibold">Category</th>
                </tr>
              </thead>
              <tbody>
                {[...bad, ...ok].slice(0, showAll ? undefined : 50).map((c) => (
                  <Fragment key={c.row.line}>
                  {c.errors.length > 0 && (
                    <tr className="bg-bad/5">
                      <td colSpan={7} className="pt-2 text-[13px] font-semibold text-bad"><span className="sticky left-0 block max-w-[calc(100vw-5rem)]">Row {c.row.line}: {c.errors.join("; ")}</span></td>
                    </tr>
                  )}
                  <tr className={`border-b border-line align-top ${c.errors.length ? "bg-bad/5" : ""}`}>
                    <td className="py-2 pr-3 tabular-nums text-muted">{c.row.line}</td>
                    <td className="py-2 pr-3 text-xs font-semibold">
                      {c.errors.length ? (
                        <span className="text-bad">skip</span>
                      ) : existing.has(c.row.sku) ? (
                        <span className="text-gold-text">update</span>
                      ) : (
                        <span className="text-ok">new</span>
                      )}
                    </td>
                    <td className="max-w-[220px] py-2 pr-3"><span className="line-clamp-2">{c.row.name || "—"}</span></td>
                    <td className="py-2 pr-3">{c.row.sku || "—"}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{c.row.price || "—"}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{c.row.stock}</td>
                    <td className="py-2 pr-3">{categories.find((x) => x.slug === c.row.category)?.name ?? "—"}</td>
                  </tr>
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          {checks.length > 50 && !showAll && (
            <button onClick={() => setShowAll(true)} className="tap self-start text-sm font-semibold text-gold-text">Show all {checks.length} rows</button>
          )}
        </section>
      )}

      {sheet && (
        <div className="sticky bottom-[calc(72px+env(safe-area-inset-bottom))] z-10 flex flex-col gap-2 rounded-[22px] border border-line bg-[var(--c-bar)] p-3 backdrop-blur-xl md:bottom-4">
          {progress && (
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full bg-gold transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
            </div>
          )}
          <button
            disabled={pending || missing.length > 0 || ok.length === 0}
            onClick={run}
            className="tap h-12 rounded-full bg-gold font-bold disabled:opacity-50"
          >
            {pending
              ? `Importing ${progress?.done ?? 0} of ${progress?.total ?? ok.length}…`
              : missing.length
                ? `Match: ${missing.map((m) => m.label).join(", ")}`
                : `Import ${ok.length} product${ok.length === 1 ? "" : "s"}${bad.length ? ` (skip ${bad.length})` : ""}`}
          </button>
        </div>
      )}
    </div>
  );
}
