import { SellerSidebar, SellerTabs } from "@/components/seller/nav";

export const metadata = { title: "Seller — Souq Auto" };

export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="seller-shell min-h-dvh">
      <SellerSidebar />
      <div className="md:pl-64">
        <div className="mx-auto w-full max-w-5xl px-5 pb-32 pt-5 md:px-8 md:pb-12 md:pt-8">{children}</div>
      </div>
      <SellerTabs />
    </div>
  );
}
