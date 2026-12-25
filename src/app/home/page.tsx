import Link from "next/link";
import { cookies } from "next/headers";
import { carKind, Desert } from "@/components/car";
import { ZoneCar, ZonePanel, ZoneProvider, type ZoneInfo } from "@/components/car-zones";
import { IconPin, IconSearch, Star } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { ProductPicture } from "@/components/product-art";
import { BottomNav, SiteFooter, SiteHeader } from "@/components/ui";
import { WRAP } from "@/lib/ui";
import { describeVehicle, formatAed, getCategories, getProducts, getSellers, getVehicle, toItems, VEHICLE_COOKIE } from "@/lib/catalog";
import { ZONES } from "@/lib/zones";

export default async function Home() {
  const jar = await cookies();
  const vehicle = await getVehicle(jar.get(VEHICLE_COOKIE)?.value);
  const [categories, sellers, all, label] = await Promise.all([
    getCategories(), getSellers(), getProducts({ vehicleId: vehicle?.id }), vehicle ? describeVehicle(vehicle) : null,
  ]);
  const items = toItems(all, sellers, vehicle?.id).filter((p) => (vehicle ? p.fit === "verified" || p.fit === "universal" : true));
  const inStock = items.filter((p) => p.stock > 0);
  const zones: ZoneInfo[] = ZONES.map((z) => {
    const list = items.filter((p) => p.categorySlug === z.slug);
    return { slug: z.slug, name: categories.find((c) => c.slug === z.slug)?.name ?? z.label, count: list.length, from: Math.min(...list.map((p) => p.priceAed)), art: list[0]?.art, image: list[0]?.image };
  });
  const lower = inStock.filter((p) => p.compareAtAed).slice(0, 4);
  // parts made for this exact car first, then the ones that fit everything
  const popular = [...inStock.filter((p) => p.fit === "verified"), ...inStock.filter((p) => p.fit !== "verified")].filter((p) => !lower.includes(p)).slice(0, 8);
  const fitted = inStock.filter((p) => p.installAed).filter((p, i, l) => l.findIndex((x) => x.subcategory === p.subcategory) === i).slice(0, 4);
  const model = label?.model;

  return (
    <main className="page pb-28 md:pb-0">
      <SiteHeader car={label ? `${label.model} ${label.year}` : null} />
      <ZoneProvider>
        <section className="relative overflow-hidden text-st">
          <Desert road={78} />
          <div className={`relative md:flex md:items-end md:gap-10 ${WRAP}`}>
            <div className="pt-3 md:w-[42%] md:flex-none md:self-center md:pb-10 md:pt-14">
              <div className="flex min-h-11 items-center gap-1.5 text-sm font-semibold md:hidden"><IconPin size={18} />Delivery across the UAE</div>
              <Link href="/shop" className="tap flex h-12 items-center gap-2.5 rounded-[14px] bg-surface px-4 text-base font-medium text-muted md:hidden">
                <IconSearch size={20} />{model ? `Search parts for your ${model}` : "Search parts or shops"}
              </Link>
              <div className="flex items-end gap-3 pt-5 md:block md:pt-0">
                <div className="min-w-0 flex-1">
                  <h1 className="font-display text-[29px] font-bold leading-[1.15] tracking-tight md:hidden">{label ? label.makeModel : "Which car do you drive?"}</h1>
                  <h1 className="hidden font-display text-[44px] font-bold leading-[1.13] tracking-tight md:block">{model ? `What does your ${model} need?` : "Parts that fit your car"}</h1>
                  <p className="mt-1 text-[15px] font-semibold text-st2 md:mt-3 md:text-lg">
                    <span className="md:hidden">{label ? `${label.year}, ${items.length} parts fit` : "Choose it once and see what fits"}</span>
                    <span className="hidden md:inline">{label ? `Tap a spot on the car. Every part you see fits a ${label.year} ${label.makeModel}.` : "Choose your car once. Then you only see parts that fit."}</span>
                  </p>
                </div>
                <Link href="/vehicle" className={label ? "flex min-h-11 flex-none items-center text-[15px] font-bold underline underline-offset-4 md:w-max" : "tap flex min-h-11 flex-none items-center rounded-xl bg-gold px-4 text-[15px] font-bold text-on-gold md:mt-4 md:w-max"}>
                  {label ? "Change car" : "Choose car"}
                </Link>
              </div>
              <div className="mt-5 hidden rounded-[18px] bg-surface p-4 pt-2 text-fg md:block"><ZonePanel zones={zones} fits={Boolean(vehicle)} /></div>
            </div>
            <div className="-mx-1.5 pb-3 pt-9 md:mx-0 md:min-w-0 md:flex-1 md:pb-6"><ZoneCar kind={carKind(vehicle?.modelId ?? "toyota-hilux")} label={label?.makeModel ?? "White pickup"} /></div>
          </div>
        </section>
        <section aria-label="Parts by place on the car" className="bg-surface px-3.5 pb-4 pt-1 md:hidden"><ZonePanel zones={zones} fits={Boolean(vehicle)} /></section>
      </ZoneProvider>

      <div className={`${WRAP} flex flex-col gap-9 pt-6 md:gap-14 md:pt-12`}>
        {lower.length > 0 && (
          <section>
            <h2 className="mb-3.5 font-display text-[19px] font-bold tracking-tight md:mb-5 md:text-[26px]">Lower prices now</h2>
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 md:grid-cols-4 md:gap-x-6">{lower.map((p) => <ProductCard key={p.id} item={p} />)}</div>
          </section>
        )}
        <section>
          <div className="mb-3.5 flex items-center justify-between gap-3 md:mb-5">
            <h2 className="font-display text-[19px] font-bold tracking-tight md:text-[26px]">{model ? `Popular for your ${model}` : "Popular now"}</h2>
            <Link href="/shop" className="flex min-h-11 flex-none items-center font-bold text-gold-text">See all {items.length}</Link>
          </div>
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 md:grid-cols-4 md:gap-x-6 md:gap-y-8">{popular.map((p) => <ProductCard key={p.id} item={p} />)}</div>
        </section>
        {fitted.length > 0 && (
          <section className="rounded-[20px] bg-surface p-5 md:flex md:gap-14 md:p-8">
            <div className="md:flex-1">
              <h2 className="font-display text-[19px] font-bold tracking-tight md:text-[26px]">No tools? The shop fits it</h2>
              <p className="mt-1.5 max-w-[420px] text-[15px] leading-6 text-fg2 md:text-base">Choose fitting when you buy. The shop calls you to agree a time, and fits it while you wait.</p>
            </div>
            <ul className="mt-3 md:mt-0 md:flex-[1.3]">
              {fitted.map((p, i) => (
                <li key={p.id} className={i ? "border-t border-line" : ""}>
                  <Link href={`/p/${p.id}`} className="flex items-center gap-3.5 py-2.5">
                    <ProductPicture image={p.image} art={p.art} category={p.categorySlug} className="h-[54px] w-[60px] flex-none rounded-xl" />
                    <span className="min-w-0 flex-1 font-bold">{p.subcategory}<span className="block truncate text-sm font-medium text-fg2">{p.sellerName}</span></span>
                    <span className="text-right text-[15px] font-bold">{formatAed(p.installAed!)}<span className="block text-[13px] font-medium text-fg2">for fitting</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section>
          <h2 className="mb-1.5 font-display text-[19px] font-bold tracking-tight md:mb-3 md:text-[26px]">Our shops</h2>
          <div className="grid md:grid-cols-4 md:gap-x-8">
            {sellers.slice(0, 8).map((s) => (
              <Link key={s.id} href={`/shop?q=${encodeURIComponent(s.name)}`} className="flex min-h-[60px] items-center gap-3 border-t border-line py-3">
                <span className="min-w-0 flex-1"><b className="block truncate">{s.name}</b><span className="text-sm text-fg2">{s.emirate}</span></span>
                {s.rating > 0 && <span className="flex items-center gap-1 text-[15px] font-bold"><Star />{s.rating}</span>}
              </Link>
            ))}
          </div>
        </section>
      </div>
      <SiteFooter />
      <BottomNav />
    </main>
  );
}
