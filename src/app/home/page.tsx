import Link from "next/link";
import { cookies } from "next/headers";
import { Car, Road } from "@/components/car";
import { CategoryIcon, IconBell, IconSearch, IconWrench } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { BottomNav, CartButton } from "@/components/ui";
import { fitStatus, getCategories, getProducts, getSellers, getVehicle, describeVehicle, VEHICLE_COOKIE } from "@/lib/catalog";

export default async function Home() {
  const jar = await cookies();
  const vehicle = await getVehicle(jar.get(VEHICLE_COOKIE)?.value);
  const [categories, sellers] = await Promise.all([getCategories(), getSellers()]);
  const all = await getProducts({ vehicleId: vehicle?.id });
  const verified = vehicle ? all.filter((p) => fitStatus(p, vehicle.id) === "verified") : [];
  const universal = all.filter((p) => p.fitment.kind === "universal");
  const picks = (vehicle ? [...verified, ...universal] : all).slice(0, 4);
  const label = vehicle ? await describeVehicle(vehicle) : null;

  return (
    <main className="page pb-28">
      <div className="stagger flex flex-col gap-4 px-5 pt-5">
        <header className="flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-muted">Deliver to</span>
            <span className="text-[15px] font-semibold">Sharjah ▾</span>
          </div>
          <div className="flex gap-2">
            <button aria-label="Notifications" className="tap flex h-11 w-11 items-center justify-center rounded-[14px] border border-line bg-white">
              <IconBell />
            </button>
            <CartButton />
          </div>
        </header>

        <form action="/search" className="flex h-12 items-center gap-2.5 rounded-[14px] border border-line bg-white px-3.5">
          <IconSearch color="#5B6472" />
          <input name="q" aria-label="Search" placeholder="Search accessories, brand or part no." className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </form>

        <section className="flex flex-col gap-1.5 overflow-hidden rounded-[20px] bg-ink px-[18px] py-4 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-[#a7b0be]">My vehicle</span>
            <Link href="/vehicle" className="tap flex h-9 items-center rounded-[10px] border border-[#334155] px-3.5 text-[13px] font-semibold">
              {vehicle ? "Change" : "Add"}
            </Link>
          </div>
          <div className="relative -mx-[18px] h-[84px]">
            <Road className="absolute inset-x-0 bottom-1.5" />
            <div className="drive-in absolute bottom-2 left-1/2 -ml-[95px]">
              <Car width={190} label={label ? label.makeModel : "Add your car"} body={vehicle ? "#F59E0B" : "#475569"} />
            </div>
          </div>
          {label ? (
            <div className="flex items-end justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="font-display text-[21px] font-semibold leading-tight">{label.makeModel}</span>
                <span className="truncate text-[13px] text-[#c9d0da]">{label.year} · {label.variant}</span>
              </div>
              <span className="flex flex-none items-center gap-1.5 rounded-lg bg-emerald-900 px-2.5 py-1 text-xs font-semibold text-emerald-200">
                <span className="h-[7px] w-[7px] rounded-full bg-emerald-400" />
                Verified fit on
              </span>
            </div>
          ) : (
            <Link href="/vehicle" className="font-display text-lg font-semibold">
              Add your car to see parts that fit →
            </Link>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold">Shop by category</h2>
          </div>
          <div className="no-scrollbar -mr-5 flex gap-2.5 overflow-x-auto pr-5">
            {categories.map((c) => (
              <Link key={c.slug} href={`/c/${c.slug}`} className="tap flex w-[72px] flex-none flex-col items-center gap-1.5 text-xs font-medium">
                <span className={`flex h-16 w-16 items-center justify-center rounded-[18px] ${c.slug === "electronics" ? "bg-amber-soft" : "border border-line bg-white"}`}>
                  <CategoryIcon icon={c.icon} color={c.slug === "electronics" ? "#92400E" : "#0B1220"} />
                </span>
                {c.name}
              </Link>
            ))}
          </div>
        </section>

        <section className="flex items-center gap-3.5 rounded-[18px] bg-amber-soft px-4 py-3">
          <span className="flex h-12 w-12 flex-none items-center justify-center rounded-[14px] bg-amber"><IconWrench /></span>
          <div className="flex flex-col">
            <span className="text-[15px] font-bold">Buy + get it fitted</span>
            <span className="text-[13px] text-amber-900">Add installation at the seller&apos;s shop</span>
          </div>
        </section>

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
      </div>
      <BottomNav />
    </main>
  );
}
