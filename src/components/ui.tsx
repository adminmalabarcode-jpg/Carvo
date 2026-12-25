"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./cart";
import { IconBack, IconBag, IconBox, IconGrid, IconHome, IconSearch, IconTruck, IconUser } from "./icons";
import { Logo } from "./logo";
import { WRAP } from "@/lib/ui";


export function BackLink({ href, label = "Back" }: { href: string; label?: string; dark?: boolean }) {
  return (
    <Link href={href} aria-label={label} className="tap flex h-11 w-11 flex-none items-center justify-center rounded-xl">
      <IconBack size={24} />
    </Link>
  );
}

function CountDot({ n }: { n: number }) {
  if (n < 1) return null;
  return <span key={n} className="pop absolute -top-1.5 left-3.5 min-w-[18px] rounded-full bg-fg px-1 text-center text-[12px] font-bold leading-[18px] text-ground">{n}</span>;
}

const NAV = [
  { href: "/home", label: "Home", Icon: IconHome, match: ["/home"] },
  { href: "/shop", label: "Shop", Icon: IconGrid, match: ["/shop", "/p/"] },
  { href: "/cart", label: "Cart", Icon: IconBag, match: ["/cart"] },
  { href: "/orders", label: "Orders", Icon: IconBox, match: ["/orders"] },
  { href: "/account", label: "Account", Icon: IconUser, match: ["/account", "/saved"] },
];
const isOn = (path: string, match: string[]) => match.some((m) => (m.endsWith("/") ? path.startsWith(m) : path === m));

/** App-style tab bar on phones: fixed to the bottom, clears the iPhone home indicator. */
export function BottomNav() {
  const path = usePathname();
  const { count } = useCart();
  return (
    <nav aria-label="Main" className="safe-bottom fill-below fixed bottom-0 left-1/2 z-30 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-5 border-t border-line bg-surface pt-1.5 md:hidden">
      {NAV.map(({ href, label, Icon, match }) => {
        const on = isOn(path, match);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`tap flex min-h-[50px] flex-col items-center justify-center gap-1 text-[12px] ${on ? "font-bold text-fg" : "font-medium text-muted"}`}>
            <span className="relative">
              <Icon size={23} />
              {href === "/cart" && <CountDot n={count} />}
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Website header, shown on tablets and computers. */
export function SiteHeader({ car }: { car?: string | null }) {
  const path = usePathname();
  const { count } = useCart();
  return (
    <header className="hidden border-b border-line bg-surface md:block">
      <div className={`${WRAP} flex items-center gap-6 py-3`}>
        <Link href="/home" aria-label="Souq Auto home"><Logo /></Link>
        <nav aria-label="Main" className="flex gap-5">
          {[NAV[1], NAV[3]].map((n) => {
            const on = isOn(path, n.match);
            return <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center border-b-[3px] font-bold ${on ? "border-gold" : "border-transparent text-fg2"}`}>{n.label}</Link>;
          })}
        </nav>
        <form action="/shop" className="flex h-[46px] min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-ctl bg-ground px-4 text-muted">
          <IconSearch size={20} />
          <input name="q" type="search" aria-label="Search parts" placeholder="Search parts or shops" className="min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-muted" />
        </form>
        <Link href="/vehicle" className="flex min-h-11 items-center gap-2 whitespace-nowrap text-[15px] font-bold"><IconTruck size={20} />{car ?? "Choose your car"}</Link>
        <Link href="/cart" className="flex min-h-11 items-center gap-2 whitespace-nowrap text-[15px] font-bold"><IconBag size={22} />Cart{count > 0 ? `, ${count}` : ""}</Link>
        <Link href="/account" aria-label="Account" className="flex h-11 w-11 items-center justify-center"><IconUser /></Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-14 hidden border-t border-line bg-surface md:block">
      <div className={`${WRAP} flex items-center gap-7 py-6 text-[15px]`}>
        <Logo size={34} />
        <span className="flex-1 text-fg2">Prices include 5% VAT. Delivery across the UAE.</span>
        <Link href="/orders" className="flex min-h-11 items-center font-semibold">Orders</Link>
        <Link href="/login?as=seller&next=/seller" className="flex min-h-11 items-center font-semibold">Seller login</Link>
      </div>
    </footer>
  );
}
