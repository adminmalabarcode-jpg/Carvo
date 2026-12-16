import Link from "next/link";
import { cookies } from "next/headers";
import { IconUser } from "@/components/icons";
import { BottomNav } from "@/components/ui";
import { describeVehicle, getVehicle, VEHICLE_COOKIE } from "@/lib/catalog";
import { myShops } from "@/lib/seller";
import { LogoutButton } from "./logout-button";
import { ThemePicker } from "@/components/theme";

export const metadata = { title: "Account — Souq Auto" };

function prettyPhone(p?: string) {
  if (!p) return "";
  const d = p.replace(/^\+?971/, "");
  return `+971 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}`;
}

export default async function AccountPage() {
  const jar = await cookies();
  const [vehicle, ctx] = await Promise.all([getVehicle(jar.get(VEHICLE_COOKIE)?.value), myShops()]);
  const user = ctx?.user ?? null;
  const shop = ctx?.shops[0];
  const isAdmin = ctx ? (await ctx.db.from("profiles").select("role").eq("id", ctx.user.id).maybeSingle()).data?.role === "super_admin" : false;
  const label = vehicle ? await describeVehicle(vehicle) : null;
  const rows: [string, string, string][] = [
    ["My vehicle", label ? `${label.makeModel} ${label.year}` : "Not added", "/vehicle"],
    ["My orders", "Track and reorder", "/orders"],
    ["Language", "English · العربية", "/account"],
    ["Help & returns", "Chat with support", "/account"],
  ];
  return (
    <main className="page px-5 pb-28 pt-5">
      <h1 className="mb-4 font-display text-2xl font-semibold">Account</h1>
      <div className="stagger flex flex-col gap-3">
        {user ? (
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2 px-4 py-4 text-fg">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-2"><IconUser color="var(--c-gold-text)" /></span>
            <div className="flex flex-col">
              <span className="text-xs text-muted">Logged in as</span>
              <span className="font-semibold">{prettyPhone(user.phone)}</span>
            </div>
          </div>
        ) : (
          <Link href="/login?next=/account" className="tap flex h-12 items-center justify-center rounded-full bg-fg text-sm font-semibold text-ground">
            Log in with mobile number
          </Link>
        )}
        {isAdmin && (
          <Link href="/admin" className="tap flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3.5">
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-semibold">Admin panel</span>
              <span className="truncate text-xs text-muted">Approve shops & products, orders, billing</span>
            </span>
            <span aria-hidden="true" className="text-gold-text">→</span>
          </Link>
        )}
        <Link href={shop ? "/seller" : "/seller/join"} className="tap flex items-center gap-3 rounded-2xl border border-gold/40 bg-gold-soft px-4 py-3.5">
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm font-semibold">{shop ? "Seller panel" : "Sell on Souq Auto"}</span>
            <span className="truncate text-xs text-fg/70">{shop ? `${shop.name} · orders, products, sales` : "Register your shop and reach car owners across the UAE"}</span>
          </span>
          <span aria-hidden="true" className="text-gold-text">→</span>
        </Link>
        <div className="rounded-2xl border border-line bg-surface">
          {rows.map(([k, v, href], i) => (
            <Link key={k} href={href} className={`flex justify-between px-4 py-3.5 text-sm ${i < rows.length - 1 ? "border-b border-line" : ""}`}>
              <span className="font-semibold">{k}</span>
              <span className="text-muted">{v}</span>
            </Link>
          ))}
        </div>
        <section className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface p-4">
          <div className="flex flex-col">
            <span className="text-sm font-semibold">Appearance</span>
            <span className="text-xs text-muted">Auto follows your phone&apos;s light or dark setting</span>
          </div>
          <ThemePicker />
        </section>
        {user && <LogoutButton />}
      </div>
      <BottomNav />
    </main>
  );
}
