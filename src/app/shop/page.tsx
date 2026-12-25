import { cookies } from "next/headers";
import { SiteFooter, SiteHeader, BottomNav } from "@/components/ui";
import { describeVehicle, getCategories, getProducts, getSellers, getVehicle, toItems, VEHICLE_COOKIE } from "@/lib/catalog";
import { ShopList } from "./shop-list";

export const metadata = { title: "Shop — Souq Auto" };

export default async function ShopPage(props: PageProps<"/shop">) {
  const sp = await props.searchParams;
  const c = typeof sp.c === "string" ? sp.c : "";
  const q = (typeof sp.q === "string" ? sp.q : "").slice(0, 80);
  const jar = await cookies();
  const vehicle = await getVehicle(jar.get(VEHICLE_COOKIE)?.value);
  const [categories, sellers, products, label] = await Promise.all([
    getCategories(), getSellers(), getProducts({ vehicleId: vehicle?.id }), vehicle ? describeVehicle(vehicle) : null,
  ]);
  return (
    <main className="page pb-28 md:pb-0">
      <SiteHeader car={label ? `${label.model} ${label.year}` : null} />
      <ShopList key={`${c}|${q}`} items={toItems(products, sellers, vehicle?.id)} categories={categories} model={label?.model ?? null} initialCategory={c} initialQuery={q} />
      <SiteFooter />
      <BottomNav />
    </main>
  );
}
