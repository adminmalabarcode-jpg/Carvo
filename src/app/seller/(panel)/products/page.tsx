import Link from "next/link";
import { IconFile, IconPlus, IconSearch } from "@/components/icons";
import { ProductPicture } from "@/components/product-art";
import { btn, Card, Empty, PageHead, Pill, Tabs } from "@/components/seller/bits";
import { StockInput } from "@/components/seller/stock-input";
import { formatAed } from "@/lib/format";
import { PRODUCT_STATUS, requireShop } from "@/lib/seller";

export const metadata = { title: "Products — Souq Auto Seller" };

const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Live" },
  { key: "pending_review", label: "In review" },
  { key: "draft", label: "Drafts" },
  { key: "low", label: "Running low" },
];

export default async function SellerProducts(props: PageProps<"/seller/products">) {
  const sp = await props.searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const f = FILTERS.find((x) => x.key === sp.f)?.key ?? "all";
  const { db, shop, plan } = await requireShop("/seller/products");
  const { data } = await db
    .from("products")
    .select("id, name, sku, price_aed, compare_at_aed, stock, status, art, images, category_slug, universal_fit")
    .eq("seller_id", shop.id)
    .order("updated_at", { ascending: false });
  const all = data ?? [];
  const list = all.filter(
    (p) =>
      (f === "all" || (f === "low" ? p.stock <= 5 : p.status === f)) &&
      (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)),
  );
  const limit = plan?.product_limit;

  return (
    <main className="page flex flex-col gap-3.5">
      <PageHead
        title="Products"
        sub={limit ? `${all.length} of ${limit} on the ${plan?.name} plan` : `${all.length} products`}
        action={
          <span className="flex gap-2.5">
            <Link href="/seller/products/import" className={btn.soft}><IconFile size={18} /> Import</Link>
            <Link href="/seller/products/new" className={btn.gold}><IconPlus size={18} /> Add</Link>
          </span>
        }
      />
      <form className="flex h-12 items-center gap-2.5 rounded-xl border border-ctl bg-surface px-4 focus-within:border-gold-text">
        <IconSearch color="var(--c-muted)" />
        {f !== "all" && <input type="hidden" name="f" value={f} />}
        <input name="q" type="search" defaultValue={q} placeholder="Search name or part number" aria-label="Search products" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" />
      </form>
      <Tabs
        label="Products"
        items={FILTERS.map((x) => ({
          href: `/seller/products?f=${x.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`, label: x.label, on: x.key === f,
          count: x.key === "all" ? all.length : x.key === "low" ? all.filter((p) => p.stock <= 5).length : all.filter((p) => p.status === x.key).length,
        }))}
      />
      {list.length === 0 ? (
        <Empty
          title={all.length ? "No products here" : "Add your first product"}
          note={all.length ? "Try another search or list." : "Add photos, the price and the cars it fits. We check each product before customers see it."}
          action={!all.length && <Link href="/seller/products/new" className={`${btn.gold} mt-3`}>Add product</Link>}
        />
      ) : (
        <>
          <p className="text-sm text-fg2">Change stock here. Customers see it straight away.</p>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {list.map((p) => {
              const st = PRODUCT_STATUS[p.status] ?? { label: p.status, tone: "muted" as const };
              return (
                <Card key={p.id} className="flex flex-col justify-between gap-2.5 p-4">
                  <Link href={`/seller/products/${p.id}`} className="tap flex items-center gap-3">
                    <ProductPicture image={p.images?.[0]} art={p.art} category={p.category_slug} className="h-14 w-16 flex-none rounded-xl" />
                    <span className="min-w-0 flex-1">
                      <b className="line-clamp-2 leading-[21px]">{p.name}</b>
                      <span className="text-[15px] text-fg2">{formatAed(Number(p.price_aed))}{p.compare_at_aed ? <s className="ml-1.5 text-sm text-muted">{formatAed(Number(p.compare_at_aed))}</s> : null}</span>
                    </span>
                    {p.status !== "active" && <Pill tone={st.tone}>{st.label}</Pill>}
                  </Link>
                  <StockInput id={p.id} name={p.name} stock={p.stock} />
                </Card>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
