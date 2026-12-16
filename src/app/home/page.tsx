import Link from "next/link";
import { cookies } from "next/headers";
import { Car, Road } from "@/components/car";
import { IconBell, IconSearch } from "@/components/icons";
import { LogoMark } from "@/components/logo";
import { ProductCard } from "@/components/product-card";
import { BottomNav, CartButton } from "@/components/ui";
import { describeVehicle, fitStatus, getCategories, getProducts, getSellers, getVehicle, VEHICLE_COOKIE } from "@/lib/catalog";
import { CATEGORY_PHOTO, photo } from "@/lib/images";

export default async function Home() {
  const jar = await cookies();
  const vehicle = await getVehicle(jar.get(VEHICLE_COOKIE)?.value);
  const [categories, sellers] = await Promise.all([getCategories(), getSellers()]);
  const all = await getProducts({ vehicleId: vehicle?.id });
  const verified = vehicle ? all.filter((p) => fitStatus(p, vehicle.id) === "verified") : [];
  const universal = all.filter((p) => p.fitment.kind === "universal");
  const picks = (vehicle ? [...verified, ...universal] : all).slice(0, 6);
  const label = vehicle ? await describeVehicle(vehicle) : null;

  return (
    <main className="page pb-28">
      {/* ---------- hero */}
      <section className="scheme-dark relative h-[430px] overflow-hidden bg-ground text-fg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo("heroDesert", 1200)} alt="" className="absolute inset-0 h-full w-full scale-105 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/25 to-ground" />
        <div className="relative flex h-full flex-col px-5 pt-4">
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <LogoMark size={34} />
              <div className="flex flex-col leading-tight">
                <span className="text-[10px] uppercase tracking-[0.2em] text-fg/70">Deliver to</span>
                <span className="text-sm font-semibold">Sharjah ▾</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button aria-label="Notifications" className="glass tap flex h-11 w-11 items-center justify-center rounded-full border">
                <IconBell />
              </button>
              <CartButton />
            </div>
          </header>

          <div className="stagger mt-auto flex flex-col gap-4 pb-24">
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-text">Premium car accessories</span>
            <h1 className="font-display text-[32px] font-semibold leading-[1.1]">
              {label ? (
                <>Made for your <span className="text-gold-grad">{label.model}</span></>
              ) : (
                <>Accessories that <span className="text-gold-grad">fit your car</span></>
              )}
            </h1>
            <form action="/search" className="glass flex h-[52px] items-center gap-2.5 rounded-full border px-4">
              <IconSearch color="var(--c-muted)" />
              <input name="q" aria-label="Search" placeholder="Search accessories, brand or part no." className="min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-fg/50" />
            </form>
          </div>
        </div>
      </section>

      <div className="relative -mt-16 flex flex-col gap-7 px-5">
        {/* ---------- garage */}
        <section className="glass flex flex-col gap-1 overflow-hidden rounded-[28px] border px-5 pb-4 pt-4 shadow-[0_20px_60px_-20px_var(--c-shadow)]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">My garage</span>
            <Link href="/vehicle" className="tap rounded-full border border-[var(--c-glass-line)] px-3.5 py-1.5 text-xs font-semibold">
              {vehicle ? "Change" : "Add car"}
            </Link>
          </div>
          <div className="relative -mx-5 h-[76px]">
            <Road className="absolute inset-x-0 bottom-1 opacity-50" />
            <div className="drive-in absolute bottom-1.5 left-1/2 -ml-[85px]">
              <Car width={170} label={label ? label.makeModel : "Add your car"} body={vehicle ? "#D6B36A" : "var(--c-muted)"} />
            </div>
          </div>
          {label ? (
            <div className="flex items-end justify-between gap-2">
              <div className="flex min-w-0 flex-col">
                <span className="font-display text-xl font-semibold leading-tight">{label.makeModel}</span>
                <span className="truncate text-xs text-muted">{label.year} · {label.variant}</span>
              </div>
              <span className="flex flex-none items-center gap-1.5 rounded-full border border-ok/30 bg-ok/10 px-2.5 py-1 text-[11px] font-semibold text-ok">
                <span className="h-1.5 w-1.5 rounded-full bg-ok" />
                {verified.length} verified fits
              </span>
            </div>
          ) : (
            <Link href="/vehicle" className="font-display text-lg font-semibold">Add your car to see what fits →</Link>
          )}
        </section>

        {/* ---------- categories */}
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold">Shop by category</h2>
            <Link href="/categories" className="text-xs font-semibold text-gold-text">View all</Link>
          </div>
          <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5">
            {categories.map((c) => (
              <Link key={c.slug} href={`/c/${c.slug}`} className="scheme-dark tap relative h-[150px] w-[118px] flex-none overflow-hidden rounded-3xl border border-line bg-surface text-fg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo(CATEGORY_PHOTO[c.slug] ?? "heroStudio", 300)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <span className="absolute inset-x-3 bottom-3 text-[13px] font-semibold">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* ---------- install banner */}
        <Link href="/c/electronics" className="scheme-dark tap relative flex h-[150px] overflow-hidden rounded-[28px] border border-line bg-surface text-fg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo("polishing", 900)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
          <div className="relative flex flex-col justify-center gap-1.5 px-5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-text">Buy + get it fitted</span>
            <span className="max-w-[60%] font-display text-xl font-semibold leading-tight">Installation at the seller&apos;s shop</span>
            <span className="text-xs text-fg/70">Dash cams, screens, lights & more →</span>
          </div>
        </Link>

        {/* ---------- picks */}
        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-display text-lg font-semibold">{label ? `Fits your ${label.model}` : "Popular right now"}</h2>
            {label && verified.length === 0 && (
              <span className="text-[13px] text-muted">No accessories verified for your {label.model} yet — these fit most cars.</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {picks.map((p) => (
              <ProductCard key={p.id} product={p} seller={sellers.find((s) => s.id === p.sellerId)} vehicleId={vehicle?.id} />
            ))}
          </div>
        </section>

        {/* ---------- sellers */}
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-lg font-semibold">Trusted sellers</h2>
          <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5">
            {sellers.map((s) => (
              <div key={s.id} className="flex w-[150px] flex-none flex-col gap-2 rounded-3xl border border-line bg-surface p-3.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold font-display text-sm font-bold text-on-gold">{s.initials}</span>
                <span className="line-clamp-2 text-[13px] font-semibold leading-snug">{s.name}</span>
                <span className="text-[11px] text-muted">{s.emirate} · ★ {s.rating}</span>
              </div>
            ))}
          </div>
        </section>

        <p className="pb-2 text-center text-[10px] text-muted/70">Photos: Unsplash (free licence), for illustration.</p>
      </div>
      <BottomNav />
    </main>
  );
}
