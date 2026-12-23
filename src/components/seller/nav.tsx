"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBox, IconCheckCircle, IconHome, IconStore, IconTag, IconWallet } from "@/components/icons";
import { LogoMark } from "@/components/logo";
import { LogoutButton } from "@/app/account/logout-button";

export type PanelKind = "seller" | "admin";
const NAVS = {
  seller: [
    { href: "/seller", label: "Dashboard", short: "Home", Icon: IconHome, exact: true },
    { href: "/seller/orders", label: "Orders", short: "Orders", Icon: IconBox },
    { href: "/seller/products", label: "Products", short: "Products", Icon: IconTag },
    { href: "/seller/shop", label: "My shop", short: "Shop", Icon: IconStore },
  ],
  admin: [
    { href: "/admin", label: "Overview", short: "Home", Icon: IconHome, exact: true },
    { href: "/admin/review", label: "Review", short: "Review", Icon: IconCheckCircle },
    { href: "/admin/sellers", label: "Sellers", short: "Sellers", Icon: IconStore },
    { href: "/admin/orders", label: "Orders", short: "Orders", Icon: IconBox },
    { href: "/admin/billing", label: "Billing", short: "Billing", Icon: IconWallet },
  ],
};

function useActive() {
  const path = usePathname();
  return (href: string, exact?: boolean) => (exact ? path === href : path === href || path.startsWith(href + "/"));
}

/** Side menu on tablets and computers. */
export function SellerSidebar({ kind = "seller" }: { kind?: PanelKind }) {
  const active = useActive();
  const NAV = NAVS[kind];
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col gap-6 border-r border-line bg-surface px-4 pb-6 pt-[calc(env(safe-area-inset-top)+1.5rem)] md:flex">
      <Link href={kind === "admin" ? "/admin" : "/seller"} className="flex items-center gap-2.5 px-2">
        <LogoMark size={34} />
        <span className="flex flex-col leading-tight">
          <span className="font-display text-base font-bold">Souq Auto</span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-text">{kind === "admin" ? "Admin" : "Seller"}</span>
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
      <div className="mt-auto flex flex-col gap-1">
        {kind === "seller" && <Link href="/home" className="rounded-xl px-3 py-2 text-sm text-muted hover:text-fg">← Back to shopping</Link>}
        <LogoutButton
          to={kind === "admin" ? "/admin/login" : "/login?as=seller&next=/seller"}
          className="tap h-11 rounded-xl border border-line px-3 text-left text-sm font-semibold text-bad disabled:opacity-60"
        />
      </div>
    </aside>
  );
}

/** Tab bar on phones. */
export function SellerTabs({ kind = "seller" }: { kind?: PanelKind }) {
  const active = useActive();
  const NAV = NAVS[kind];
  return (
    <nav
      aria-label="Seller"
      style={{ gridTemplateColumns: `repeat(${NAV.length}, minmax(0, 1fr))` }}
      className="safe-bottom fill-below fixed bottom-0 left-0 z-30 grid w-full border-t border-line bg-[var(--c-bar)] pt-1.5 backdrop-blur-xl md:hidden"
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
