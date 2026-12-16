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
      className="safe-bottom fixed bottom-0 left-1/2 z-30 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-5 border-t border-line bg-white/95 pt-1.5 backdrop-blur-md"
    >
      {NAV.map(({ href, label, Icon, match }) => {
        const active = match.some((m) => (m.endsWith("/") ? path.startsWith(m) : path === m));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`tap relative flex flex-col items-center gap-0.5 py-1 text-[11px] ${active ? "font-semibold text-ink" : "text-muted"}`}
          >
            <span className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-300 ${active ? "bg-amber-soft" : ""}`}>
              <Icon size={22} color={active ? "#0B1220" : "#5B6472"} />
            </span>
            {label}
            {href === "/cart" && count > 0 && (
              <span key={count} className="page absolute right-[calc(50%-22px)] top-0 min-w-[18px] rounded-full bg-amber px-1 text-center text-[10px] font-bold leading-[18px] text-ink">
                {count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
