"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { IconSearch } from "@/components/icons";
import { ProductCard, type ShopItem } from "@/components/product-card";
import { WRAP } from "@/lib/ui";
import { formatAed } from "@/lib/format";
import type { Category } from "@/lib/types";

type Sort = "best" | "low" | "high" | "rate";
type Props = { items: ShopItem[]; categories: Category[]; model: string | null; initialCategory: string; initialQuery: string };

export function ShopList({ items, categories, model, initialCategory, initialQuery }: Props) {
  const [cat, setCat] = useState(initialCategory);
  const [q, setQ] = useState(initialQuery);
  const [fitOnly, setFitOnly] = useState(Boolean(model));
  const [canFit, setCanFit] = useState(false);
  const [sort, setSort] = useState<Sort>("best");
  const top = Math.ceil(Math.max(100, ...items.map((p) => p.priceAed)) / 50) * 50;
  const [max, setMax] = useState(top);

  // keep the address in step, so going back from a product returns to the same list
  const sync = (nc: string, nq: string) => {
    const s = new URLSearchParams();
    if (nc) s.set("c", nc);
    if (nq.trim()) s.set("q", nq.trim());
    window.history.replaceState(null, "", `/shop${s.size ? `?${s}` : ""}`);
  };
  const pickCat = (c: string) => { setCat(c); sync(c, q); };
  const type = (v: string) => { setQ(v); sync(cat, v); };
  const clear = () => { setCat(""); setQ(""); setMax(top); setCanFit(false); sync("", ""); };

  const pool = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((p) => {
      if (fitOnly && model && p.fit !== "verified" && p.fit !== "universal") return false;
      if (p.priceAed > max || (canFit && !p.installAed)) return false;
      const text = `${p.name} ${p.sellerName} ${p.subcategory} ${p.categorySlug} ${p.sku}`.toLowerCase();
      return words.every((x) => text.includes(x));
    });
  }, [items, q, fitOnly, model, max, canFit]);
  const list = pool.filter((p) => !cat || p.categorySlug === cat);
  if (sort === "low") list.sort((a, b) => a.priceAed - b.priceAed);
  else if (sort === "high") list.sort((a, b) => b.priceAed - a.priceAed);
  else if (sort === "rate") list.sort((a, b) => b.rating - a.rating);
  else list.sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || Number(b.fit === "verified") - Number(a.fit === "verified"));

  const fitToggle = model ? (
    <label className="flex min-h-[50px] cursor-pointer items-center gap-3 rounded-[14px] bg-ok-soft px-3.5 text-[15px] font-bold text-ok">
      <span className="flex-1">Only parts that fit my {model}</span>
      <input type="checkbox" checked={fitOnly} onChange={(e) => setFitOnly(e.target.checked)} className="h-6 w-6" style={{ accentColor: "var(--c-ok)" }} />
    </label>
  ) : (
    <Link href="/vehicle" className="tap flex min-h-[50px] items-center rounded-[14px] bg-gold-soft px-3.5 text-[15px] font-bold text-gold-text">Choose your car to see what fits</Link>
  );
  const cats = [{ slug: "", name: "All" }, ...categories];
  const count = (slug: string) => (slug ? pool.filter((p) => p.categorySlug === slug).length : pool.length);

  return (
    <div className={`${WRAP} pt-3 md:flex md:gap-10 md:pt-7`}>
      <h1 className="sr-only md:hidden">Shop</h1>
      <div className="flex flex-col gap-2.5 md:hidden">
        <label className="flex min-h-[50px] items-center gap-2.5 rounded-[14px] border border-ctl bg-surface px-3.5 text-muted">
          <IconSearch size={20} />
          <input type="search" value={q} onChange={(e) => type(e.target.value)} aria-label="Search parts" placeholder="Search parts or shops" className="min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-muted" />
        </label>
        {fitToggle}
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
          {cats.map((c) => {
            const on = cat === c.slug;
            return <button key={c.slug} type="button" aria-pressed={on} onClick={() => pickCat(c.slug)} className={`tap h-11 flex-none rounded-xl border px-3.5 text-sm font-semibold ${on ? "border-fg bg-fg text-ground" : "border-line bg-surface text-fg2"}`}>{c.name} {count(c.slug)}</button>;
          })}
        </div>
      </div>

      <aside aria-label="Filters" className="hidden w-[232px] flex-none md:block">
        {fitToggle}
        <fieldset className="mt-6">
          <legend className="mb-1 font-bold">Kind of part</legend>
          {cats.map((c) => (
            <label key={c.slug} className="flex min-h-11 cursor-pointer items-center gap-2.5">
              <input type="radio" name="cat" checked={cat === c.slug} onChange={() => pickCat(c.slug)} className="h-5 w-5" />
              <span className="flex-1">{c.name}</span><span className="text-fg2">{count(c.slug)}</span>
            </label>
          ))}
        </fieldset>
        <label className="mt-5 block font-bold"><span className="flex justify-between">Highest price<span>{formatAed(max)}</span></span>
          <input type="range" min={50} max={top} step={50} value={max} onChange={(e) => setMax(Number(e.target.value))} className="h-11 w-full" />
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5"><input type="checkbox" checked={canFit} onChange={(e) => setCanFit(e.target.checked)} className="h-5 w-5" />Shop can fit it</label>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="mb-3 mt-2 flex items-center justify-between gap-3 md:mb-6 md:mt-0">
          <div>
            <h1 className="hidden font-display text-[30px] font-bold tracking-tight md:block">{model && fitOnly ? `Parts for your ${model}` : "All parts"}</h1>
            <p role="status" className="text-sm text-fg2 md:text-base">{list.length} {list.length === 1 ? "part" : "parts"}{q.trim() ? ` for “${q.trim()}”` : ""}</p>
          </div>
          <label className="flex items-center gap-2 text-sm text-fg2"><span className="hidden md:inline">Sort by</span>
            <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-11 rounded-xl border border-ctl bg-surface px-2.5 font-bold text-fg">
              <option value="best">Best match</option><option value="low">Lowest price</option><option value="high">Highest price</option><option value="rate">Highest rating</option>
            </select>
          </label>
        </div>
        {list.length ? (
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 md:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] md:gap-x-5 md:gap-y-8">{list.map((p) => <ProductCard key={p.id} item={p} />)}</div>
        ) : (
          <div className="flex flex-col items-center gap-4 py-14 text-center">
            <div><h2 className="font-display text-lg font-bold">Nothing found</h2><p className="mt-1 text-[15px] text-fg2">{model && fitOnly ? `Try another word, or show parts that don't fit your ${model}.` : "Try a shorter word or another kind of part."}</p></div>
            <button type="button" onClick={clear} className="tap h-12 rounded-xl bg-surface-2 px-5 font-bold">Clear search</button>
          </div>
        )}
      </div>
    </div>
  );
}
