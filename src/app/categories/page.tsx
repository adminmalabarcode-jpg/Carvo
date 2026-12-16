import Link from "next/link";
import { CategoryIcon, IconSearch } from "@/components/icons";
import { BottomNav } from "@/components/ui";
import { getCategories, getProducts } from "@/lib/catalog";

export const metadata = { title: "Categories — Souq Auto" };

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return (
    <main className="page px-5 pb-28 pt-5">
      <h1 className="mb-4 font-display text-2xl font-semibold">Categories</h1>
      <form action="/search" className="mb-4 flex h-12 items-center gap-2.5 rounded-[14px] border border-line bg-white px-3.5">
        <IconSearch color="#5B6472" />
        <input name="q" aria-label="Search" placeholder="Search accessories, brand or part no." className="min-w-0 flex-1 bg-transparent outline-none" />
      </form>
      <div className="stagger grid grid-cols-2 gap-3">
        {categories.map((c) => {
          const n = products.filter((p) => p.categorySlug === c.slug).length;
          return (
            <Link key={c.slug} href={`/c/${c.slug}`} className="tap flex flex-col gap-3 rounded-2xl border border-line bg-white p-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-amber-soft">
                <CategoryIcon icon={c.icon} color="#92400E" />
              </span>
              <span className="flex flex-col">
                <span className="text-[15px] font-semibold">{c.name}</span>
                <span className="text-xs text-muted">{n ? `${n} product${n > 1 ? "s" : ""}` : "Coming soon"}</span>
              </span>
            </Link>
          );
        })}
      </div>
      <BottomNav />
    </main>
  );
}
