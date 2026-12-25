"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBox, IconCheckCircle, IconFile, IconHome, IconOut, IconPlus, IconStore, IconTag, IconWallet } from "@/components/icons";
import { Logo } from "@/components/logo";
import { LogoutButton } from "@/app/account/logout-button";

export type PanelKind = "seller" | "admin";
type Item = { href: string; label: string; short?: string; Icon: typeof IconHome; exact?: boolean; badge?: boolean; not?: string };
const NAVS: Record<PanelKind, Item[]> = {
  seller: [
    { href: "/seller", label: "Dashboard", short: "Home", Icon: IconHome, exact: true },
    { href: "/seller/orders", label: "Orders", short: "Orders", Icon: IconBox, badge: true },
    { href: "/seller/products", label: "Products", short: "Products", Icon: IconTag, not: "/seller/products/import" },
    { href: "/seller/products/import", label: "Import from Excel", Icon: IconFile },
    { href: "/seller/shop", label: "My shop", short: "My shop", Icon: IconStore },
  ],
  admin: [
    { href: "/admin", label: "Overview", short: "Overview", Icon: IconHome, exact: true },
    { href: "/admin/review", label: "Review", short: "Review", Icon: IconCheckCircle, badge: true },
    { href: "/admin/sellers", label: "Shops", short: "Shops", Icon: IconStore, not: "/admin/sellers/new" },
    { href: "/admin/sellers/new", label: "Add shop", Icon: IconPlus },
    { href: "/admin/orders", label: "Orders", short: "Orders", Icon: IconBox },
    { href: "/admin/billing", label: "Billing", short: "Billing", Icon: IconWallet },
  ],
};

function useActive(wide: boolean) {
  const path = usePathname();
  return ({ href, exact, not }: Item) => (exact ? path === href : (path === href || path.startsWith(href + "/")) && !(wide && not && path.startsWith(not)));
}

/** Side menu on tablets and computers. `badge` is the number waiting, `who` names the shop. */
export function SellerSidebar({ kind = "seller", badge, who }: { kind?: PanelKind; badge?: React.ReactNode; who?: React.ReactNode }) {
  const active = useActive(true);
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col gap-5 overflow-y-auto border-r border-line bg-surface px-3.5 pb-5 pt-[calc(env(safe-area-inset-top)+1.25rem)] md:flex">
      <Link href={kind === "admin" ? "/admin" : "/seller"} className="px-1.5"><Logo sub={kind === "admin" ? "Admin" : "Seller"} /></Link>
      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {NAVS[kind].map((n) => {
          const on = active(n);
          return (
            <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined}
              className={`tap flex min-h-[46px] items-center gap-3 rounded-xl px-3 text-[15px] ${on ? "bg-surface-2 font-bold" : "font-semibold text-fg2 hover:text-fg"}`}>
              <n.Icon size={20} />
              <span className="flex-1">{n.label}</span>
              {n.badge && <b className="text-sm tabular-nums text-fg">{badge}</b>}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex flex-col border-t border-line px-1.5 pt-3">
        {who && <b className="text-[15px]">{who}</b>}
        {kind === "seller" && <Link href="/home" className="flex min-h-11 items-center gap-2 text-[15px] font-semibold text-fg2"><IconStore size={18} /> Go to the shop</Link>}
        <LogoutButton
          to={kind === "admin" ? "/admin/login" : "/login?as=seller&next=/seller"}
          icon={<IconOut size={18} />}
          className="tap flex min-h-11 items-center gap-2 text-left text-[15px] font-semibold text-fg2 disabled:opacity-60"
        />
      </div>
    </aside>
  );
}

/** Tab bar on phones. */
export function SellerTabs({ kind = "seller", badge }: { kind?: PanelKind; badge?: React.ReactNode }) {
  const active = useActive(false);
  const items = NAVS[kind].filter((n) => n.short);
  return (
    <nav aria-label="Main" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      className="safe-bottom fill-below fixed bottom-0 left-0 z-30 grid w-full border-t border-line bg-surface pt-1.5 md:hidden">
      {items.map((n) => {
        const on = active(n);
        return (
          <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined}
            className={`tap flex min-h-[50px] flex-col items-center justify-center gap-1 text-xs ${on ? "font-bold text-fg" : "font-medium text-muted"}`}>
            <span className="relative">
              <n.Icon size={23} />
              {n.badge && <span className="absolute -top-1.5 left-3.5 min-w-[18px] rounded-[9px] bg-fg px-1 text-center text-xs font-bold leading-[18px] text-ground empty:hidden">{badge}</span>}
            </span>
            {n.short}
          </Link>
        );
      })}
    </nav>
  );
}
