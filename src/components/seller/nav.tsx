"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBox, IconHome, IconStore, IconTag } from "@/components/icons";
import { LogoMark } from "@/components/logo";

const NAV = [
  { href: "/seller", label: "Dashboard", short: "Home", Icon: IconHome, exact: true },
  { href: "/seller/orders", label: "Orders", short: "Orders", Icon: IconBox },
  { href: "/seller/products", label: "Products", short: "Products", Icon: IconTag },
  { href: "/seller/shop", label: "My shop", short: "Shop", Icon: IconStore },
];

function useActive() {
  const path = usePathname();
  return (href: string, exact?: boolean) => (exact ? path === href : path === href || path.startsWith(href + "/"));
}

/** Side menu on tablets and computers. */
export function SellerSidebar() {
  const active = useActive();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col gap-6 border-r border-line bg-surface px-4 pb-6 pt-[calc(env(safe-area-inset-top)+1.5rem)] md:flex">
      <Link href="/seller" className="flex items-center gap-2.5 px-2">
        <LogoMark size={34} />
        <span className="flex flex-col leading-tight">
          <span className="font-display text-base font-bold">Souq Auto</span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-text">Seller</span>
        </span>
      </Link>
      <nav aria-label="Seller" className="flex flex-col gap-1">
        {NAV.map(({ href, label, Icon, exact }) => {
          const on = active(href, exact);
          return (
            <Link
              key={href}
              href={href}
              aria-current={on ? "page" : undefined}
              className={`tap flex h-11 items-center gap-3 rounded-xl px-3 text-sm ${on ? "bg-gold-soft font-semibold text-gold-text" : "text-muted hover:bg-surface-2 hover:text-fg"}`}
            >
              <Icon size={20} />
              {label}
            </Link>
          );
        })}
      </nav>
      <Link href="/home" className="mt-auto rounded-xl px-3 py-2 text-sm text-muted hover:text-fg">← Back to shopping</Link>
    </aside>
  );
}

/** Tab bar on phones. */
export function SellerTabs() {
  const active = useActive();
  return (
    <nav
      aria-label="Seller"
      className="safe-bottom fill-below fixed bottom-0 left-0 z-30 grid w-full grid-cols-4 border-t border-line bg-[var(--c-bar)] pt-1.5 backdrop-blur-xl md:hidden"
    >
      {NAV.map(({ href, short, Icon, exact }) => {
        const on = active(href, exact);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            className={`tap flex flex-col items-center gap-0.5 py-1 text-[11px] ${on ? "font-semibold text-gold-text" : "text-muted"}`}
          >
            <span className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-300 ${on ? "bg-gold-soft" : ""}`}>
              <Icon size={22} />
            </span>
            {short}
          </Link>
        );
      })}
    </nav>
  );
}
