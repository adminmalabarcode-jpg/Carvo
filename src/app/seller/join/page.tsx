import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoMark } from "@/components/logo";
import { ShopForm } from "@/components/seller/shop-form";
import { getCategories } from "@/lib/catalog";
import { myShops } from "@/lib/seller";

export const metadata = { title: "Sell on Souq Auto" };

const POINTS = [
  ["Customers find you by their car", "Buyers pick their make, model and year, and see parts that fit."],
  ["Orders on your phone", "Accept, pack and hand over orders from one screen."],
  ["Paid after delivery", "We collect the money and pay you minus a small commission."],
];

export default async function JoinPage() {
  const ctx = await myShops();
  if (ctx?.shops.length) redirect("/seller");
  const cats = await getCategories();
  return (
    <main className="seller-shell page mx-auto flex w-full max-w-xl flex-col gap-6 px-5 pb-16 pt-6">
      <header className="flex items-center justify-between">
        <Link href="/home" className="flex items-center gap-2.5">
          <LogoMark size={34} />
          <span className="font-display text-base font-bold">Souq Auto <span className="text-gold-text">Seller</span></span>
        </Link>
        <Link href="/home" className="text-sm text-muted">Close</Link>
      </header>
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-text">For shops in the UAE</span>
        <h1 className="font-display text-[30px] font-semibold leading-tight">Sell your car accessories on <span className="text-gold-grad">Souq Auto</span></h1>
      </div>
      <ul className="stagger flex flex-col gap-3">
        {POINTS.map(([t, d]) => (
          <li key={t} className="flex gap-3 rounded-[22px] border border-line bg-surface p-4">
            <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-gold text-xs font-bold">✓</span>
            <span className="flex flex-col"><b className="text-sm">{t}</b><span className="text-sm text-muted">{d}</span></span>
          </li>
        ))}
      </ul>
      {ctx ? (
        <ShopForm
          categories={cats.map((c) => ({ slug: c.slug, name: c.name }))}
          initial={{ name: "", emirate: "", phone: "", email: "", licence: "", licenceExpiry: "", vatTrn: "", installation: false, categories: [] }}
        />
      ) : (
        <div className="flex flex-col gap-3 rounded-[22px] border border-line bg-surface p-5">
          <span className="font-semibold">Log in with your mobile number to register your shop.</span>
          <Link href="/login?next=/seller/join" className="tap flex h-12 items-center justify-center rounded-full bg-gold font-bold">Log in to continue</Link>
        </div>
      )}
      <p className="text-center text-xs text-muted">New shops start on the Starter plan (AED 99/month, 12% commission). We check your trade licence before your shop goes live.</p>
    </main>
  );
}
