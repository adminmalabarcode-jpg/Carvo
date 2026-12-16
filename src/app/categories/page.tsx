import Link from "next/link";
import { IconSearch } from "@/components/icons";
import { BottomNav } from "@/components/ui";
import { getCategories, getProducts } from "@/lib/catalog";
import { CATEGORY_PHOTO, photo } from "@/lib/images";

export const metadata = { title: "Categories — Souq Auto" };

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return (
    <main className="page px-5 pb-28 pt-5">
      <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-text">Browse</span>
      <h1 className="mb-4 font-display text-[28px] font-semibold">Categories</h1>
      <form action="/search" className="mb-5 flex h-[52px] items-center gap-2.5 rounded-full border border-line bg-surface px-4">
        <IconSearch color="var(--c-muted)" />
        <input name="q" aria-label="Search" placeholder="Search accessories, brand or part no." className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" />
      </form>
      <div className="stagger grid grid-cols-2 gap-3">
        {categories.map((c, i) => {
          const n = products.filter((p) => p.categorySlug === c.slug).length;
          return (
            <Link
              key={c.slug}
              href={`/c/${c.slug}`}
              className={`scheme-dark tap relative overflow-hidden rounded-[28px] border border-line bg-surface text-fg ${i === 0 ? "col-span-2 h-[180px]" : "h-[200px]"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo(CATEGORY_PHOTO[c.slug] ?? "heroStudio", i === 0 ? 900 : 500)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <span className="absolute inset-x-4 bottom-4 flex flex-col">
                <span className="font-display text-lg font-semibold">{c.name}</span>
                <span className="text-xs text-fg/70">{n ? `${n} product${n > 1 ? "s" : ""}` : "Coming soon"}</span>
              </span>
            </Link>
          );
        })}
      </div>
      <BottomNav />
    </main>
  );
}
