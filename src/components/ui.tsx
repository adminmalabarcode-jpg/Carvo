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
      className={`tap relative flex h-11 w-11 items-center justify-center rounded-full ${dark ? "bg-gold text-on-gold" : "border border-line bg-surface"}`}
    >
      <IconCart />
      {count > 0 && (
        <span key={count} className="page absolute -right-1 -top-1 rounded-[10px] bg-gold px-1.5 text-[11px] font-bold text-on-gold">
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
      className={`tap flex h-11 w-11 flex-none items-center justify-center rounded-full border ${dark ? "glass text-fg" : "border-line bg-surface text-fg"}`}
    >
      <IconBack />
    </Link>
  );
}

const NAV = [
  { href: "/home", label: "Home", Icon: IconHome, match: ["/home"] },
  { href: "/categories", label: "Categories", Icon: IconGrid, match: ["/categories", "/c/", "/p/", "/search"] },
  { href: "/cart", label: "Cart", Icon: IconCart, match: ["/cart"] },
  { href: "/orders", label: "Orders", Icon: IconBox, match: ["/orders"] },
  { href: "/account", label: "Account", Icon: IconUser, match: ["/account"] },
];

/** App-style tab bar: fixed to the bottom, clears the iPhone home indicator. */
export function BottomNav() {
  const path = usePathname();
  const { count } = useCart();
  return (
    <nav
      aria-label="Main"
      className="safe-bottom fill-below fixed bottom-0 left-1/2 z-30 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-5 border-t border-line bg-[var(--c-bar)] pt-1.5 backdrop-blur-xl"
    >
      {NAV.map(({ href, label, Icon, match }) => {
        const active = match.some((m) => (m.endsWith("/") ? path.startsWith(m) : path === m));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`tap relative flex flex-col items-center gap-0.5 py-1 text-[11px] ${active ? "font-semibold text-gold-text" : "text-muted"}`}
          >
            <span className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-300 ${active ? "bg-gold-soft" : ""}`}>
              <Icon size={22} color={active ? "var(--c-gold-text)" : "var(--c-muted)"} />
            </span>
            {label}
            {href === "/cart" && count > 0 && (
              <span key={count} className="page absolute right-[calc(50%-22px)] top-0 min-w-[18px] rounded-full bg-gold px-1 text-center text-[10px] font-bold leading-[18px] text-on-gold">
                {count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
