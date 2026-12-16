import { SellerSidebar, SellerTabs } from "@/components/seller/nav";

export const metadata = { title: "Admin — Souq Auto" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="seller-shell min-h-dvh">
      <SellerSidebar kind="admin" />
      <div className="md:pl-64">
        <div className="mx-auto w-full max-w-6xl px-5 pb-32 pt-5 md:px-8 md:pb-12 md:pt-8">{children}</div>
      </div>
      <SellerTabs kind="admin" />
    </div>
  );
}
