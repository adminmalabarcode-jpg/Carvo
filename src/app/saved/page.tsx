import { cookies } from "next/headers";
import { BackLink, BottomNav, SiteFooter, SiteHeader } from "@/components/ui";
import { WRAP } from "@/lib/ui";
import { describeVehicle, getProducts, getSellers, getVehicle, toItems, VEHICLE_COOKIE } from "@/lib/catalog";
import { SavedList } from "./saved-list";

export const metadata = { title: "Saved parts — Souq Auto" };

export default async function SavedPage() {
  const jar = await cookies();
  const vehicle = await getVehicle(jar.get(VEHICLE_COOKIE)?.value);
  const [products, sellers, label] = await Promise.all([getProducts({ vehicleId: vehicle?.id }), getSellers(), vehicle ? describeVehicle(vehicle) : null]);
  return (
    <main className="page pb-28 md:pb-0">
      <SiteHeader car={label ? `${label.model} ${label.year}` : null} />
      <div className={`${WRAP} pt-3 md:pt-8`}>
        <div className="-ml-3 mb-4 flex items-center gap-1"><BackLink href="/account" /><h1 className="font-display text-[22px] font-bold tracking-tight">Saved parts</h1></div>
        <SavedList items={toItems(products, sellers, vehicle?.id)} />
      </div>
      <SiteFooter />
      <BottomNav />
    </main>
  );
}
