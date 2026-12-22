import Link from "next/link";
import { Act } from "@/components/admin/act";
import { Card, Empty, PageHead, Pill } from "@/components/seller/bits";
import { reviewProduct, setReviewStatus, setSellerStatus, verifyFitments } from "@/app/admin/actions";
import { Stars } from "@/components/stars";
import { formatAed } from "@/lib/format";
import { productPhoto } from "@/lib/images";
import { requireAdmin } from "@/lib/admin";
import { timeAgo } from "@/lib/seller";

export const metadata = { title: "Review — Souq Auto Admin" };

type P = {
  id: string; name: string; sku: string; seller_id: string; category_slug: string; subcategory: string; description: string;
  price_aed: number; compare_at_aed: number | null; install_aed: number | null; stock: number; universal_fit: boolean;
  images: string[]; art: string | null; created_at: string; sellers: { name: string; status: string } | null;
};

/** "Toyota Hilux 2018–2026, Nissan Patrol 2020" from fitment rows. */
function fitText(rows: { vehicles: { year: number; vehicle_models: { name: string; vehicle_makes: { name: string } | null } | null } | null }[]) {
  const g = new Map<string, Set<number>>();
  for (const r of rows) {
    const m = r.vehicles?.vehicle_models;
    if (!m) continue;
    const k = `${m.vehicle_makes?.name ?? ""} ${m.name}`.trim();
    if (!g.has(k)) g.set(k, new Set());
    g.get(k)!.add(r.vehicles!.year);
  }
  return [...g.entries()].map(([k, ys]) => {
    const y = [...ys].sort();
    return `${k} ${y.length > 1 ? `${y[0]}–${y[y.length - 1]}` : y[0]}`;
  });
}

const TABS = [
  { key: "products", label: "Products" },
  { key: "shops", label: "New shops" },
  { key: "fits", label: "Car fits" },
  { key: "reviews", label: "Customer reviews" },
];

export default async function Review(props: PageProps<"/admin/review">) {
  const sp = await props.searchParams;
  const { db } = await requireAdmin("/admin/review");
  const [products, shops, fits, reviews] = await Promise.all([
    db.from("products")
      .select("id, name, sku, seller_id, category_slug, subcategory, description, price_aed, compare_at_aed, install_aed, stock, universal_fit, images, art, created_at, sellers(name, status)")
      .eq("status", "pending_review").order("created_at"),
    db.from("sellers").select("id, name, emirate, phone, email, trade_licence_no, licence_expiry, categories, offers_installation, created_at").eq("status", "pending").order("created_at"),
    db.from("product_fitments")
      .select("product_id, vehicles(year, vehicle_models(name, vehicle_makes(name))), products!inner(name, status, sellers(name))")
      .eq("verified", false).eq("products.status", "active").limit(1000),
    db.from("product_reviews").select("id, author, rating, comment, status, created_at, products(name), sellers(name)").order("created_at", { ascending: false }).limit(100),
  ]);
  type Rv = { id: string; author: string | null; rating: number; comment: string | null; status: string; created_at: string; products: { name: string } | null; sellers: { name: string } | null };
  const rlist = (reviews.data ?? []) as unknown as Rv[];
  const plist = (products.data ?? []) as unknown as P[];
  const slist = shops.data ?? [];
  // unverified fits on products that are already live, grouped by product
  const fitRows = (fits.data ?? []) as unknown as ({ product_id: string; products: { name: string; sellers: { name: string } | null } } & Parameters<typeof fitText>[0][number])[];
  const fitGroups = [...new Set(fitRows.map((r) => r.product_id))].map((id) => {
    const rows = fitRows.filter((r) => r.product_id === id);
    return { id, name: rows[0].products.name, seller: rows[0].products.sellers?.name ?? "", cars: fitText(rows) };
  });
  const counts = { products: plist.length, shops: slist.length, fits: fitGroups.length, reviews: rlist.filter((r) => r.rating <= 2 && r.status === "visible").length };
  const tab = TABS.find((t) => t.key === sp.tab)?.key ?? (plist.length ? "products" : slist.length ? "shops" : "fits");

  // car fits for the products under review
  const pFits = plist.length
    ? ((await db.from("product_fitments").select("product_id, vehicles(year, vehicle_models(name, vehicle_makes(name)))").in("product_id", plist.map((p) => p.id)).limit(1000)).data ?? [])
    : [];

  return (
    <main className="page flex flex-col gap-5">
      <PageHead title="Review" sub="Nothing reaches customers until it's approved here" />
      <nav aria-label="Review queues" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {TABS.map((t) => {
          const on = t.key === tab;
          return (
            <Link
              key={t.key}
              href={`/admin/review?tab=${t.key}`}
              aria-current={on ? "page" : undefined}
              className={`tap flex h-10 flex-none items-center gap-2 rounded-full border px-4 text-sm font-semibold ${on ? "border-transparent bg-fg text-ground" : "border-line bg-surface text-muted"}`}
            >
              {t.label}
              <span className={`rounded-full px-1.5 text-[11px] ${on ? "bg-ground/20" : "bg-surface-2"}`}>{counts[t.key as keyof typeof counts]}</span>
            </Link>
          );
        })}
      </nav>

      {tab === "products" &&
        (plist.length === 0 ? (
          <Empty title="No products waiting" note="When a seller sends a product for review it appears here." />
        ) : (
          <div className="stagger grid gap-4 xl:grid-cols-2">
            {plist.map((p) => {
              const cars = fitText((pFits as unknown as ({ product_id: string } & Parameters<typeof fitText>[0][number])[]).filter((f) => f.product_id === p.id));
              const photos = p.images?.length ? p.images : [productPhoto(p.art ?? undefined, p.category_slug, 500)];
              return (
                <Card key={p.id} className="flex flex-col gap-4 p-4">
                  <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
                    {photos.map((u) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={u} src={u} alt="" className="h-36 w-36 flex-none rounded-2xl bg-surface-2 object-cover" />
                    ))}
                  </div>
                  {!p.images?.length && <span className="-mt-2 text-xs text-bad">No photos of its own — sample picture shown</span>}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <b className="leading-snug">{p.name}</b>
                      <span className="whitespace-nowrap font-semibold tabular-nums text-gold-text">{formatAed(Number(p.price_aed))}</span>
                    </div>
                    <span className="text-xs text-muted">
                      {p.sellers?.name}{p.sellers?.status !== "active" ? " (shop not live yet)" : ""} · {p.sku} · {p.category_slug}{p.subcategory ? ` / ${p.subcategory}` : ""} · sent {timeAgo(p.created_at)}
                    </span>
                  </div>
                  <dl className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-xl bg-surface-2 p-2"><dt className="text-muted">Was</dt><dd className="font-semibold">{p.compare_at_aed ? formatAed(Number(p.compare_at_aed)) : "—"}</dd></div>
                    <div className="rounded-xl bg-surface-2 p-2"><dt className="text-muted">Stock</dt><dd className="font-semibold">{p.stock}</dd></div>
                    <div className="rounded-xl bg-surface-2 p-2"><dt className="text-muted">Fitting</dt><dd className="font-semibold">{p.install_aed ? formatAed(Number(p.install_aed)) : "—"}</dd></div>
                  </dl>
                  {p.description && <p className="text-sm leading-relaxed text-fg/80">{p.description}</p>}
                  <div className="flex flex-col gap-1 rounded-2xl border border-line p-3 text-sm">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Fits</span>
                    {p.universal_fit ? <span>All cars</span> : cars.length ? cars.map((c) => <span key={c}>{c}</span>) : <span className="text-bad">No cars listed</span>}
                  </div>
                  <div className="flex flex-wrap items-start gap-2">
                    <Act label="Approve" run={reviewProduct.bind(null, p.id, "approve")} />
                    <Act label="Send back" tone="bad" askNote confirmLabel="Send back to seller" notePlaceholder="What should the seller fix? e.g. add a real photo" run={reviewProduct.bind(null, p.id, "reject")} />
                  </div>
                </Card>
              );
            })}
          </div>
        ))}

      {tab === "shops" &&
        (slist.length === 0 ? (
          <Empty title="No new shops" note="Shops that register at /seller/join appear here." />
        ) : (
          <div className="stagger grid gap-4 lg:grid-cols-2">
            {slist.map((s) => (
              <Card key={s.id} className="flex flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/admin/sellers/${s.id}`} className="flex flex-col">
                    <b>{s.name}</b>
                    <span className="text-xs text-muted">{s.emirate} · applied {timeAgo(s.created_at)}</span>
                  </Link>
                  <Pill tone="wait">In review</Pill>
                </div>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                  <dt className="text-muted">Trade licence</dt><dd className="font-semibold">{s.trade_licence_no ?? "—"}</dd>
                  <dt className="text-muted">Licence expiry</dt><dd>{s.licence_expiry ?? "not given"}</dd>
                  <dt className="text-muted">Phone</dt><dd>{s.phone ? <a href={`tel:${s.phone}`} className="text-gold-text">{s.phone}</a> : "—"}</dd>
                  <dt className="text-muted">Email</dt><dd className="truncate">{s.email ?? "—"}</dd>
                  <dt className="text-muted">Sells</dt><dd>{s.categories?.join(", ") || "—"}</dd>
                  <dt className="text-muted">Fitting</dt><dd>{s.offers_installation ? "Yes" : "No"}</dd>
                </dl>
                <p className="rounded-xl bg-surface-2 px-3 py-2 text-xs text-muted">Check the trade licence with the emirate&apos;s economic department before approving.</p>
                <div className="flex flex-wrap items-start gap-2">
                  <Act label="Approve shop" run={setSellerStatus.bind(null, s.id, "active")} />
                  <Act label="Reject" tone="bad" askNote confirmLabel="Reject application" notePlaceholder="Why? e.g. licence number doesn't match" run={setSellerStatus.bind(null, s.id, "rejected")} />
                </div>
              </Card>
            ))}
          </div>
        ))}

      {tab === "fits" &&
        (fitGroups.length === 0 ? (
          <Empty title="All car fits checked" note="When a seller adds cars to a live product, they show here until you confirm them." />
        ) : (
          <div className="stagger flex flex-col gap-3">
            {fitGroups.map((g) => (
              <Card key={g.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 flex-col">
                  <b className="truncate">{g.name}</b>
                  <span className="text-xs text-muted">{g.seller}</span>
                  <span className="mt-1 text-sm">{g.cars.join(" · ")}</span>
                </div>
                <Act label="Confirm fits" small run={verifyFitments.bind(null, g.id)} />
              </Card>
            ))}
          </div>
        ))}
      {tab === "reviews" &&
        (rlist.length === 0 ? (
          <Empty title="No customer reviews yet" note="Customers can review items after delivery. Low ratings (1–2 stars) are counted on this tab." />
        ) : (
          <div className="stagger grid gap-3 lg:grid-cols-2">
            {rlist.map((r) => (
              <Card key={r.id} className={`flex flex-col gap-2 p-4 ${r.status === "hidden" ? "opacity-60" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <span className="flex min-w-0 flex-col">
                    <b className="truncate text-sm">{r.products?.name ?? "Product"}</b>
                    <span className="text-xs text-muted">{r.sellers?.name} · {r.author ?? "Customer"} · {timeAgo(r.created_at)}</span>
                  </span>
                  <Stars value={r.rating} />
                </div>
                {r.comment ? <p className="text-sm text-fg/80">{r.comment}</p> : <span className="text-xs text-muted">Stars only</span>}
                <div className="flex items-center gap-2">
                  {r.status === "hidden" ? <Pill tone="muted">Hidden</Pill> : null}
                  {r.status === "visible"
                    ? <Act small tone="plain" label="Hide" run={setReviewStatus.bind(null, r.id, "hidden")} />
                    : <Act small tone="plain" label="Show again" run={setReviewStatus.bind(null, r.id, "visible")} />}
                </div>
              </Card>
            ))}
          </div>
        ))}
    </main>
  );
}
