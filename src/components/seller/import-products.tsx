"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useTransition } from "react";
import { importProducts, type ImportResult } from "@/app/seller/actions";
import { IconCheck } from "@/components/icons";
import { Card, cell, Figure, Pill } from "@/components/seller/bits";
import { formatAed } from "@/lib/format";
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

/** Which boxes to show for the problems in a row. */
function fieldsOf(errors: string[]): FieldKey[] {
  const by: [RegExp, FieldKey][] = [[/^name/, "name"], [/SKU/, "sku"], [/^price/, "price"], [/^stock/, "stock"], [/category/, "category"], [/^was price/, "compareAt"], [/^fitting/, "install"]];
  return by.filter(([re]) => errors.some((e) => re.test(e))).map(([, k]) => k);
}

/**
 * Upload → match columns → check every row → import. Rows with problems can be fixed here; any left
 * over are skipped and the rest are saved in batches of 200.
 */
export function ImportProducts({
  shopId, categories, existingSkus, admin, doneHref,
}: {
  shopId: string;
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

  // values typed here for rows with a problem, by row number
  const [fixes, setFixes] = useState<Record<number, Partial<Record<FieldKey, string>>>>({});
  const [showOk, setShowOk] = useState(false);
  const { checks, toFix } = useMemo(() => {
    if (!sheet) return { checks: [], toFix: [] };
    const rows = sheet.rows.map((cells, i) => ({ cells, line: i + 2 })).filter(({ cells }) => cells.some((c) => String(c ?? "").trim() !== ""));
    const read = (typed: boolean) =>
      flagDuplicates(rows.map(({ cells, line }) => {
        const mine = typed ? fixes[line] : undefined;
        if (!mine) return checkRow(cells, line, map, categories);
        const copy = [...cells];
        for (const [k, v] of Object.entries(mine)) if (map[k as FieldKey] !== undefined) copy[map[k as FieldKey]!] = v;
        return checkRow(copy, line, map, categories);
      }));
    const first = read(false);
    const now = Object.keys(fixes).length ? read(true) : first;
    // a row stays on the list after it is fixed, so it doesn't vanish while someone is typing
    return { checks: now, toFix: first.map((f, i) => ({ first: f, now: now[i] })).filter((x) => x.first.errors.length > 0 || x.now.errors.length > 0) };
  }, [sheet, map, categories, fixes]);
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
      setFixes({});
      setShowAll(false);
      setShowOk(false);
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
      <section className="flex flex-col gap-4 rounded-2xl bg-ok-soft p-5">
        <h2 className="font-display text-xl font-bold">Import finished</h2>
        <ul className="flex flex-col gap-1 text-sm">
          <li><b>{result.created}</b> new product{result.created === 1 ? "" : "s"} {admin ? "added and live" : "added — waiting for Souq Auto review"}</li>
          <li><b>{result.updated}</b> existing product{result.updated === 1 ? "" : "s"} updated (price, stock, details)</li>
          {bad.length > 0 && <li><b>{bad.length}</b> row{bad.length === 1 ? "" : "s"} skipped because of problems</li>}
          {!!result.skipped?.length && <li>Also skipped by the server: {result.skipped.join(", ")}</li>}
        </ul>
        {!!result.unknownFits?.length && (
          <div className="text-sm">
            <b>Cars we didn&apos;t recognise</b> (add them on the product page):
            <ul className="mt-1 list-disc pl-5 text-fg2">{result.unknownFits.map((u) => <li key={u}>{u}</li>)}</ul>
          </div>
        )}
        {!admin && <p className="text-sm text-fg2">Add real photos to new products so they pass review faster.</p>}
        <div className="flex flex-wrap gap-2">
          <Link href={doneHref} className="tap flex h-11 items-center rounded-xl bg-gold px-5 text-[15px] font-bold">See products</Link>
          <button onClick={() => { setResult(null); setSheet(null); }} className="tap h-11 rounded-xl border border-ctl px-5 text-[15px] font-semibold">Import another file</button>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-3 rounded-2xl bg-surface p-5">
        <div className="flex flex-col">
          <h2 className="font-display text-lg font-bold">1. Choose the file</h2>
          <span className="text-sm text-fg2">Excel (.xlsx) or CSV with one product per row and column names in the first row.</span>
        </div>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="tap flex flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-line px-4 py-8 text-center"
        >
          <span className="font-semibold">{sheet ? sheet.name : "Tap to choose a file"}</span>
          <span className="text-[13px] text-fg2">{sheet ? `${checks.length} rows found, tap to choose another` : "from your phone, Files or computer"}</span>
        </button>
        <input ref={fileRef} type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden onChange={(e) => pick(e.target.files?.[0])} />
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold text-gold-text">Which columns can the file have?</summary>
          <ul className="mt-2 grid gap-1 text-fg2 sm:grid-cols-2">
            {IMPORT_FIELDS.map((f) => (
              <li key={f.key}><b>{f.label}</b>{f.required ? " (needed)" : ""}</li>
            ))}
          </ul>
          <p className="mt-2 text-fg2">
            Category must be one of: {categories.map((c) => c.name).join(", ")}. “Fits cars” example: <i>Toyota Hilux 2018-2026; Nissan Patrol 2020</i>, or <i>All cars</i>.
            Products are matched by SKU — importing the same SKU again updates its price and stock.
          </p>
        </details>
        {error && <p role="alert" className="text-sm text-bad">{error}</p>}
      </section>

      {sheet && (
        <section className="flex flex-col gap-3 rounded-2xl bg-surface p-5">
          <div className="flex flex-col">
            <h2 className="font-display text-lg font-bold">2. Match the columns</h2>
            <span className="text-sm text-fg2">We guessed from your column names. Fix any that are wrong.</span>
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
                  className={`h-10 min-w-0 flex-1 rounded-xl border bg-surface-2 px-2 outline-none focus:border-gold-text ${f.required && map[f.key] === undefined ? "border-bad/60" : "border-line"}`}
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
        <Card className="p-4 md:p-5">
          <div className="flex flex-wrap gap-x-6 gap-y-3.5">
            <Figure label="New products" value={String(ok.length - updates)} note="will be added" />
            <Figure label="Updates" value={String(updates)} note="new price or stock" />
            <Figure label="Need fixing" value={String(bad.length)} note="left out until fixed" />
          </div>
        </Card>
      )}

      {sheet && missing.length === 0 && toFix.length > 0 && (
        <Card className="flex flex-col gap-1 p-4 md:p-5">
          <h2 className="font-display text-lg font-bold md:text-xl">3. Rows to fix</h2>
          <p className="text-[15px] text-fg2">Type the right value here. No need to open Excel again.</p>
          <ul>
            {(showAll ? toFix : toFix.slice(0, 5)).map(({ first, now }) => (
              <li key={now.row.line} className="flex flex-col gap-2.5 border-t border-line py-3.5 first:border-t-0 md:flex-row md:items-center md:gap-4">
                <span className="min-w-0 flex-1">
                  <b className="line-clamp-2 text-[15px]">Row {now.row.line}{now.row.name ? `, ${now.row.name}` : ""}</b>
                  {now.errors.length ? <span className="text-sm text-bad first-letter:uppercase inline-block">{now.errors.join(", ")}</span> : <span className="flex items-center gap-1 text-sm font-bold text-ok"><IconCheck size={13} /> Fixed</span>}
                </span>
                <span className="grid gap-2 sm:grid-cols-2 md:w-[380px] md:flex-none">
                  {fieldsOf(first.errors).map((k) => {
                    const value = fixes[now.row.line]?.[k] ?? "";
                    const set = (v: string) => setFixes((x) => ({ ...x, [now.row.line]: { ...x[now.row.line], [k]: v } }));
                    const name = IMPORT_FIELDS.find((x) => x.key === k)!.label;
                    const cls = `h-12 w-full min-w-0 rounded-xl border-2 bg-ground px-3 font-semibold outline-none focus:border-gold-text ${now.errors.length ? "border-bad" : "border-ctl"}`;
                    return k === "category" ? (
                      <select key={k} aria-label={`${name}, row ${now.row.line}`} value={value} onChange={(e) => set(e.target.value)} className={cls}>
                        <option value="">Category</option>
                        {categories.map((c) => <option key={c.slug}>{c.name}</option>)}
                      </select>
                    ) : (
                      <input key={k} aria-label={`${name}, row ${now.row.line}`} placeholder={name} value={value} inputMode={k === "price" || k === "compareAt" || k === "install" ? "decimal" : k === "stock" ? "numeric" : "text"} onChange={(e) => set(e.target.value)} className={cls} />
                    );
                  })}
                </span>
              </li>
            ))}
          </ul>
          {toFix.length > 5 && !showAll && <button type="button" onClick={() => setShowAll(true)} className="tap flex min-h-11 items-center self-start text-[15px] font-bold text-gold-text">Show the other {toFix.length - 5}</button>}
        </Card>
      )}

      {sheet && missing.length === 0 && ok.length > 0 && (
        <Card className="px-1 pb-2 pt-4 md:px-2 md:pt-5">
          <h2 className="px-3 pb-1 font-display text-lg font-bold md:text-xl">{toFix.length ? "4" : "3"}. Ready to import</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-separate border-spacing-0 [&_tbody_tr:last-child>*]:border-b-0">
              <thead><tr>{["Row", "Product", "Part no."].map((h) => <th key={h} scope="col" className={cell.th}>{h}</th>)}{["Price", "Stock"].map((h) => <th key={h} scope="col" className={`${cell.th} !text-right`}>{h}</th>)}<th scope="col" className={cell.th}>What happens</th></tr></thead>
              <tbody>
                {ok.slice(0, showOk ? undefined : 8).map((c) => (
                  <tr key={c.row.line}>
                    <td className={`${cell.td} tabular-nums text-fg2`}>{c.row.line}</td>
                    <th scope="row" className={`${cell.td} text-left font-bold`}><span className="line-clamp-2">{c.row.name}</span></th>
                    <td className={cell.td}>{c.row.sku}</td>
                    <td className={`${cell.td} whitespace-nowrap text-right tabular-nums`}>{formatAed(c.row.price)}</td>
                    <td className={`${cell.td} text-right tabular-nums`}>{c.row.stock}</td>
                    <td className={cell.td}>{existing.has(c.row.sku) ? <Pill tone="wait">Updated</Pill> : <Pill tone="new">New</Pill>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {ok.length > 8 && !showOk && <button type="button" onClick={() => setShowOk(true)} className="tap flex min-h-11 items-center px-3 text-[15px] font-bold text-gold-text">Show all {ok.length}</button>}
        </Card>
      )}

      {sheet && (
        <div className="sticky bottom-[calc(72px+env(safe-area-inset-bottom))] z-10 flex flex-col gap-2 rounded-2xl border border-line bg-[var(--c-bar)] p-3 md:bottom-4">
          {progress && (
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full bg-gold transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
            </div>
          )}
          <button
            disabled={pending || missing.length > 0 || ok.length === 0}
            onClick={run}
            className="tap h-12 rounded-xl bg-gold font-bold disabled:opacity-50"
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
