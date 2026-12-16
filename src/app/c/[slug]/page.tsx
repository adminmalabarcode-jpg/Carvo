import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { IconCheck } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { BackLink, BottomNav, CartButton } from "@/components/ui";
import { getCategories, getCategory, getProducts, getSellers, getVehicle, describeVehicle, VEHICLE_COOKIE } from "@/lib/catalog";

export default async function CategoryPage(props: PageProps<"/c/[slug]">) {
  const { slug } = await props.params;
  const sp = await props.searchParams;
  const category = await getCategory(slug);
  if (!category) notFound();

  const jar = await cookies();
  const vehicle = await getVehicle(jar.get(VEHICLE_COOKIE)?.value);
  const fitOnly = Boolean(vehicle) && sp.fit !== "0";
  const sub = typeof sp.sub === "string" ? sp.sub : "";

  const [all, categories, sellers] = await Promise.all([
    getProducts({ category: slug, vehicleId: vehicle?.id, fitOnly }),
    getCategories(),
    getSellers(),
  ]);
  const subs = [...new Set(all.map((p) => p.subcategory))];
  const list = sub ? all.filter((p) => p.subcategory === sub) : all;
  const label = vehicle ? await describeVehicle(vehicle) : null;
  const q = (o: Record<string, string>) => {
    const s = new URLSearchParams({ ...(sp.fit === "0" ? { fit: "0" } : {}), ...(sub ? { sub } : {}), ...o });
    for (const [k, v] of [...s.entries()]) if (!v) s.delete(k);
    const str = s.toString();
    return `/c/${slug}${str ? `?${str}` : ""}`;
  };

  return (
    <main className="page pb-28">
      <div className="flex flex-col gap-3.5 border-b border-line bg-surface px-5 pb-3.5 pt-4">
        <div className="flex items-center gap-3">
          <BackLink href="/categories" />
          <div className="flex min-w-0 flex-1 flex-col">
            <h1 className="font-display text-xl font-semibold">{category.name}</h1>
            <span className="truncate text-xs text-muted">
              {list.length} products{label && fitOnly ? ` fit ${label.makeModel} ${label.year}` : ""}
            </span>
          </div>
          <CartButton dark={false} />
        </div>
        <div className="no-scrollbar -mr-5 flex gap-2 overflow-x-auto pr-5">
          {vehicle && (
            <Link
              href={q({ fit: fitOnly ? "0" : "" })}
              aria-pressed={fitOnly}
              className={`tap flex h-9 flex-none items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold ${fitOnly ? "bg-gold text-on-gold" : "border border-line bg-surface"}`}
            >
              {fitOnly && <IconCheck color="#0B0B0D" />} Fits my car
            </Link>
          )}
          <Link href={q({ sub: "" })} className={`tap flex h-9 flex-none items-center rounded-full px-3 text-[13px] ${!sub ? "bg-gold-soft font-semibold" : "border border-line bg-surface"}`}>
            All
          </Link>
          {subs.map((s) => (
            <Link key={s} href={q({ sub: s })} className={`tap flex h-9 flex-none items-center rounded-full px-3 text-[13px] ${sub === s ? "bg-gold-soft font-semibold" : "border border-line bg-surface"}`}>
              {s}
            </Link>
          ))}
        </div>
      </div>

      <div className="no-scrollbar flex gap-4 overflow-x-auto px-5 py-3 text-[13px]">
        {categories.map((c) => (
          <Link key={c.slug} href={`/c/${c.slug}`} className={`flex-none ${c.slug === slug ? "font-bold text-fg underline decoration-gold decoration-2 underline-offset-4" : "text-muted"}`}>
            {c.name}
          </Link>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="mx-5 flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface p-8 text-center">
          <span className="font-semibold">Nothing verified for your car here yet</span>
          <Link href={q({ fit: "0" })} className="text-sm font-semibold text-gold-text">Show all {category.name.toLowerCase()} products</Link>
        </div>
      ) : (
        <div className="stagger grid grid-cols-2 gap-3 px-5">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} seller={sellers.find((s) => s.id === p.sellerId)} vehicleId={vehicle?.id} />
          ))}
        </div>
      )}
      <BottomNav />
    </main>
  );
}
