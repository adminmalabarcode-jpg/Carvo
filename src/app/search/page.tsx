import { cookies } from "next/headers";
import { IconSearch } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { BackLink, BottomNav } from "@/components/ui";
import { getSellers, getVehicle, searchProducts, VEHICLE_COOKIE } from "@/lib/catalog";

export default async function SearchPage(props: PageProps<"/search">) {
  const sp = await props.searchParams;
  const q = (typeof sp.q === "string" ? sp.q : "").trim();
  const jar = await cookies();
  const vehicle = await getVehicle(jar.get(VEHICLE_COOKIE)?.value);
  const [list, sellers] = await Promise.all([searchProducts(q, vehicle?.id), getSellers()]);

  return (
    <main className="page pb-28">
      <div className="flex items-center gap-3 border-b border-line bg-surface px-5 pb-3.5 pt-4">
        <BackLink href="/home" />
        <form action="/search" className="flex h-11 flex-1 items-center gap-2 rounded-[14px] border border-line px-3">
          <IconSearch color="var(--c-muted)" />
          <input name="q" defaultValue={q} aria-label="Search" autoFocus placeholder="Search accessories" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </form>
      </div>
      <p className="px-5 py-3 text-[13px] text-muted">{q ? `${list.length} results for “${q}”` : "Type a product name, brand or part number."}</p>
      <div className="stagger grid grid-cols-2 gap-3 px-5">
        {list.map((p) => (
          <ProductCard key={p.id} product={p} seller={sellers.find((s) => s.id === p.sellerId)} vehicleId={vehicle?.id} />
        ))}
      </div>
      <BottomNav />
    </main>
  );
}
