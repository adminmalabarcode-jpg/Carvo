import { Suspense } from "react";
import { SellerSidebar, SellerTabs } from "@/components/seller/nav";
import { serverClient } from "@/lib/supabase/server";

export const metadata = { title: "Admin — Souq Auto" };

/** New shops and products waiting for a decision. Row rules mean only the admin can count them. */
async function Waiting() {
  const db = await serverClient();
  if (!db) return null;
  const [shops, products] = await Promise.all([
    db.from("sellers").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("products").select("id", { count: "exact", head: true }).eq("status", "pending_review"),
  ]);
  const n = (shops.count ?? 0) + (products.count ?? 0);
  return n ? <>{n}</> : null;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const badge = <Suspense fallback={null}><Waiting /></Suspense>;
  return (
    <div className="seller-shell min-h-dvh">
      <SellerSidebar kind="admin" badge={badge} who="Souq Auto office" />
      <div className="md:pl-60">
        <div className="mx-auto w-full max-w-[1200px] px-5 pb-32 pt-5 md:px-8 md:pb-12 md:pt-7">{children}</div>
      </div>
      <SellerTabs kind="admin" badge={badge} />
    </div>
  );
}
