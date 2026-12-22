import Link from "next/link";
import { IconPlus, IconSearch } from "@/components/icons";
import { Card, Empty, PageHead, Pill } from "@/components/seller/bits";
import { StockInput } from "@/components/seller/stock-input";
import { formatAed } from "@/lib/format";
import { productPhoto } from "@/lib/images";
import { PRODUCT_STATUS, requireShop } from "@/lib/seller";

export const metadata = { title: "Products — Souq Auto Seller" };

const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Live" },
  { key: "pending_review", label: "In review" },
  { key: "draft", label: "Drafts" },
  { key: "low", label: "Low stock" },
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
    <main className="page flex flex-col gap-5">
      <PageHead
        title="Products"
        sub={limit ? `${all.length} of ${limit} on your ${plan?.name} plan` : `${all.length} products`}
        action={
          <span className="flex gap-2">
          <Link href="/seller/products/import" className="tap flex h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold">Import</Link>
          <Link href="/seller/products/new" className="tap flex h-11 items-center gap-1.5 rounded-full bg-gold px-4 text-sm font-bold">
            <IconPlus size={18} /> <span className="hidden sm:inline">Add product</span><span className="sm:hidden">Add</span>
          </Link>
          </span>
        }
      />

      <form className="flex h-12 items-center gap-2.5 rounded-full border border-line bg-surface px-4">
        <IconSearch color="var(--c-muted)" />
        {f !== "all" && <input type="hidden" name="f" value={f} />}
        <input name="q" defaultValue={q} placeholder="Search name or SKU" aria-label="Search products" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" />
      </form>

      <nav aria-label="Filter" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {FILTERS.map((x) => (
          <Link
            key={x.key}
            href={`/seller/products?f=${x.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            aria-current={x.key === f ? "page" : undefined}
            className={`tap flex h-9 flex-none items-center rounded-full border px-3.5 text-sm font-semibold ${x.key === f ? "border-transparent bg-fg text-ground" : "border-line bg-surface text-muted"}`}
          >
            {x.label}
          </Link>
        ))}
      </nav>

      {list.length === 0 ? (
        <Empty
          title={all.length ? "No products match" : "Add your first product"}
          note={all.length ? "Try another search or filter." : "Add photos, price and the cars it fits. We review each product before it goes live."}
          action={!all.length && <Link href="/seller/products/new" className="tap mt-2 rounded-full bg-gold px-5 py-2.5 text-sm font-bold">Add product</Link>}
        />
      ) : (
        <div className="stagger grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => {
            const st = PRODUCT_STATUS[p.status] ?? { label: p.status, tone: "muted" as const };
            return (
              <Card key={p.id} className="flex gap-3 p-3">
                <Link href={`/seller/products/${p.id}`} className="tap flex-none">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.images?.[0] ?? productPhoto(p.art ?? undefined, p.category_slug, 200)} alt="" loading="lazy" className="h-24 w-24 rounded-2xl bg-surface-2 object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Link href={`/seller/products/${p.id}`} className="line-clamp-2 text-sm font-semibold leading-snug">{p.name}</Link>
                  <span className="text-[11px] text-muted">{p.sku}{p.universal_fit ? " · fits all cars" : ""}</span>
                  <span className="flex items-baseline gap-1.5">
                    <b className="text-sm tabular-nums text-gold-text">{formatAed(Number(p.price_aed))}</b>
                    {p.compare_at_aed && <s className="text-[11px] text-muted">{formatAed(Number(p.compare_at_aed))}</s>}
                  </span>
                  <span className="mt-auto flex items-center justify-between gap-2">
                    <Pill tone={p.stock === 0 ? "bad" : st.tone}>{p.stock === 0 && p.status === "active" ? "Out of stock" : st.label}</Pill>
                    <StockInput id={p.id} stock={p.stock} />
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}
