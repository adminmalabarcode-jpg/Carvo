import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { IconBack, IconCheck, IconX, Star } from "@/components/icons";
import { ProductCard, ProductImage } from "@/components/product-card";
import { SaveButton } from "@/components/saved";
import { SiteFooter, SiteHeader } from "@/components/ui";
import { WRAP } from "@/lib/ui";
import { Stars } from "@/components/stars";
import { describeVehicle, fitStatus, formatAed, getProduct, getProducts, getReviews, getSellers, getVehicle, toItems, VEHICLE_COOKIE } from "@/lib/catalog";
import { Buy } from "./buy";

export default async function ProductPage(props: PageProps<"/p/[id]">) {
  const { id } = await props.params;
  const jar = await cookies();
  const vehicle = await getVehicle(jar.get(VEHICLE_COOKIE)?.value);
  const product = await getProduct(id, vehicle?.id);
  if (!product) notFound();
  const [sellers, reviews, label, all] = await Promise.all([
    getSellers(), getReviews(product.id), vehicle ? describeVehicle(vehicle) : null, getProducts({ vehicleId: vehicle?.id, fitOnly: true }),
  ]);
  const seller = sellers.find((s) => s.id === product.sellerId);
  const fit = fitStatus(product, vehicle?.id);
  const more = toItems(all, sellers, vehicle?.id).filter((p) => p.id !== product.id && p.stock > 0 && p.subcategory !== product.subcategory).slice(0, 4);
  const bar = "flex items-center gap-2.5 px-5 py-3 text-[15px] font-bold leading-5 md:w-max md:max-w-full md:rounded-[10px] md:px-3.5 md:py-2";

  return (
    <main className="page pb-32 md:pb-0">
      <SiteHeader car={label ? `${label.model} ${label.year}` : null} />
      <div className="md:mx-auto md:max-w-[1240px] md:px-6 md:pt-5">
        <Link href={`/shop?c=${product.categorySlug}`} className="hidden min-h-11 w-max items-center gap-1.5 text-[15px] font-bold text-fg2 md:flex"><IconBack size={18} />Back to the shop</Link>
        <div className="md:mt-2 md:flex md:gap-14">
          <div className="relative md:min-w-0 md:flex-[1.2] md:self-start">
            <ProductImage product={product} className="h-[300px] w-full md:h-[440px] md:rounded-[20px]" />
            <Link href={`/shop?c=${product.categorySlug}`} aria-label="Back" className="tap absolute left-4 top-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#181a1f] text-white md:hidden"><IconBack size={24} /></Link>
            <div className="absolute right-4 top-3"><SaveButton id={product.id} /></div>
          </div>
          <div className="md:min-w-0 md:flex-1">
            {fit === "verified" && label && <div className={`${bar} bg-ok-soft text-ok`}><IconCheck size={18} />Fits your {label.year} {label.makeModel}</div>}
            {fit === "universal" && <div className={`${bar} bg-ok-soft text-ok`}><IconCheck size={18} />Fits most cars</div>}
            {fit === "no-fit" && label && <div className={`${bar} bg-bad-soft text-bad`}><IconX size={18} />Not for your {label.year} {label.makeModel}</div>}
            {fit === "unknown" && <Link href="/vehicle" className={`${bar} bg-gold-soft text-gold-text underline underline-offset-4`}>{vehicle ? "Ask the shop if this fits your car" : "Choose your car to check the fit"}</Link>}
            <div className="px-5 pt-[18px] md:px-0">
              <h1 className="font-display text-[22px] font-bold leading-7 tracking-tight md:text-[32px] md:leading-[38px]">{product.name}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-sm text-fg2 md:text-base">
                {product.reviews > 0 && <><Star /><a href="#reviews" className="underline underline-offset-2">{product.rating} from {product.reviews} {product.reviews === 1 ? "review" : "reviews"}</a></>}
                <span>{product.reviews > 0 ? "Sold" : "New. Sold"} by {seller?.name ?? "Souq Auto"}</span>
              </p>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-2.5">
                <span className="font-display text-[28px] font-bold tracking-tight md:text-[34px]">{formatAed(product.priceAed)}</span>
                {product.compareAtAed && <s className="text-[15px] text-muted">{formatAed(product.compareAtAed)}</s>}
                <span className="text-sm text-fg2">VAT included</span>
              </p>
              <Buy productId={product.id} price={product.priceAed} installAed={product.installAed} inStock={product.stock > 0} shop={seller ? `${seller.name}, ${seller.emirate}` : "At the shop"} />
            </div>
          </div>
        </div>
        <div className="mt-7 grid gap-8 px-5 md:mt-12 md:grid-cols-2 md:gap-14 md:px-0">
          <section>
            <h2 className="font-display text-[19px] font-bold tracking-tight md:text-[22px]">Details</h2>
            <p className="mt-2 leading-6 text-fg2">{product.description}</p>
            <dl className="mt-3">
              {[["Kind", product.subcategory], ["Part number", product.sku], ["Shop", seller ? `${seller.name}, ${seller.emirate}` : ""], ["In stock", product.stock > 5 ? "Yes" : product.stock > 0 ? `Only ${product.stock} left` : "Sold out"]].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line py-3"><dt className="text-fg2">{k}</dt><dd className="text-right font-bold">{v}</dd></div>
              ))}
            </dl>
          </section>
          <section id="reviews" className="scroll-mt-6">
            <h2 className="font-display text-[19px] font-bold tracking-tight md:text-[22px]">Reviews</h2>
            {reviews.length === 0 ? (
              <p className="mt-2 text-fg2">No written reviews yet. Customers can review a part after it is delivered.</p>
            ) : (
              reviews.map((r) => (
                <article key={r.id} className="border-b border-line py-3">
                  <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 font-bold">{r.author ?? "Customer"} <Stars value={r.rating} /></span><span className="text-[13px] text-fg2">{new Date(r.created_at).toLocaleDateString("en-AE", { day: "numeric", month: "short", year: "numeric" })}</span></div>
                  {r.comment && <p className="mt-1 leading-6 text-fg2">{r.comment}</p>}
                </article>
              ))
            )}
          </section>
        </div>
      </div>
      {more.length > 0 && (
        <section className={`${WRAP} pt-9 md:pt-12`}>
          <h2 className="mb-3.5 font-display text-[19px] font-bold tracking-tight md:text-[22px]">{label ? `More for your ${label.model}` : "More parts"}</h2>
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 md:grid-cols-4 md:gap-x-6">{more.map((p) => <ProductCard key={p.id} item={p} />)}</div>
        </section>
      )}
      <SiteFooter />
    </main>
  );
}
