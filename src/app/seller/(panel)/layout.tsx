import { Suspense } from "react";
import { SellerSidebar, SellerTabs } from "@/components/seller/nav";
import { myShops } from "@/lib/seller";

export const metadata = { title: "Seller — Souq Auto" };

/** How many new orders wait for an answer. Nothing is shown when there are none. */
async function NewOrders() {
  const ctx = await myShops();
  if (!ctx?.shops.length) return null;
  const { count } = await ctx.db.from("order_shipments").select("id", { count: "exact", head: true }).eq("seller_id", ctx.shops[0].id).eq("status", "placed");
  return count ? <>{count}</> : null;
}
async function ShopName() {
  const shop = (await myShops())?.shops[0];
  return shop ? <>{shop.name}, {shop.emirate}</> : null;
}

export default function SellerLayout({ children }: { children: React.ReactNode }) {
  const badge = <Suspense fallback={null}><NewOrders /></Suspense>;
  return (
    <div className="seller-shell min-h-dvh">
      <SellerSidebar badge={badge} who={<Suspense fallback={null}><ShopName /></Suspense>} />
      <div className="md:pl-60">
        <div className="mx-auto w-full max-w-[1200px] px-5 pb-32 pt-5 md:px-8 md:pb-12 md:pt-7">{children}</div>
      </div>
      <SellerTabs badge={badge} />
    </div>
  );
}
