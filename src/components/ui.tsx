"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./cart";
import { IconBack, IconBox, IconCart, IconGrid, IconHome, IconUser } from "./icons";

export function CartButton({ dark = true }: { dark?: boolean }) {
  const { count } = useCart();
  return (
    <Link
      href="/cart"
      aria-label={`Cart, ${count} items`}
      className={`tap relative flex h-11 w-11 items-center justify-center rounded-[14px] ${dark ? "bg-ink text-white" : "border border-line bg-white"}`}
    >
      <IconCart />
      {count > 0 && (
        <span key={count} className="page absolute -right-1 -top-1 rounded-[10px] bg-amber px-1.5 text-[11px] font-bold text-ink">
          {count}
        </span>
      )}
    </Link>
  );
}

export function BackLink({ href, label = "Back", dark = false }: { href: string; label?: string; dark?: boolean }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={`tap flex h-11 w-11 flex-none items-center justify-center rounded-[14px] border ${dark ? "border-ink-2 text-white" : "border-line bg-white text-ink"}`}
    >
      <IconBack />
    </Link>
  );
}

const NAV = [
  { href: "/home", label: "Home", Icon: IconHome },
  { href: "/c/electronics", label: "Categories", Icon: IconGrid, match: "/c/" },
  { href: "/orders", label: "Orders", Icon: IconBox },
  { href: "/account", label: "Account", Icon: IconUser },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed bottom-0 left-1/2 z-20 grid h-[76px] w-full max-w-[480px] -translate-x-1/2 grid-cols-4 border-t border-line bg-white/95 pb-2 backdrop-blur">
      {NAV.map(({ href, label, Icon, match }) => {
        const active = path === href || (match ? path.startsWith(match) : false);
        return (
          <Link
            key={href}
            href={href}
            className={`tap flex flex-col items-center justify-center gap-1 text-[11px] ${active ? "font-semibold text-ink" : "text-muted"}`}
          >
            <Icon />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
