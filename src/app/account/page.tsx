import Link from "next/link";
import { Car, carKind } from "@/components/car";
import { IconBox, IconHeart, IconNext, IconOut } from "@/components/icons";
import { SavedCount } from "@/components/saved";
import { ThemePicker } from "@/components/theme";
import { BottomNav, SiteFooter, SiteHeader } from "@/components/ui";
import { BTN } from "@/lib/ui";
import { myCar } from "@/lib/my-car";
import { myOrders } from "@/lib/my-orders";
import { currentUser } from "@/lib/supabase/server";
import { LogoutButton } from "./logout-button";

export const metadata = { title: "Account — Souq Auto" };

function prettyPhone(p?: string) {
  if (!p) return "";
  const d = p.replace(/^\+?971/, "");
  return `+971 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}`;
}

const row = "flex min-h-[58px] items-center gap-3.5";

export default async function AccountPage() {
  const [car, user, orders] = await Promise.all([myCar(), currentUser(), myOrders()]);
  return (
    <main className="page pb-28 md:pb-0">
      <SiteHeader car={car?.short} />
      <div className="mx-auto flex max-w-[640px] flex-col gap-[18px] px-5 pt-5 md:pt-9">
        <div>
          <h1 className="font-display text-[28px] font-bold tracking-tight">Account</h1>
          {user && <p className="text-[15px] text-fg2">{prettyPhone(user.phone)}</p>}
        </div>
        {!user && <Link href="/login?next=/account" className={`${BTN} bg-gold text-on-gold`}>Log in with your mobile</Link>}
        <Link href="/vehicle" className="tap flex items-center gap-3.5 rounded-2xl bg-surface px-4 py-3.5">
          <span className="w-32 flex-none"><Car width="100%" kind={carKind(car?.vehicle.modelId ?? "toyota-hilux")} moving={false} label="" /></span>
          <span className="min-w-0 flex-1"><b className="block">{car ? car.label.makeModel : "Choose your car"}</b><span className="text-sm text-fg2">{car ? `${car.label.year}, change car` : "See only parts that fit"}</span></span>
          <IconNext color="var(--c-muted)" />
        </Link>
        <div className="rounded-2xl bg-surface px-4">
          <Link href="/orders" className={`${row} border-b border-line`}><IconBox /><b className="flex-1 font-semibold">Orders</b><span className="text-sm text-fg2">{orders?.length ? orders.length : ""}</span><IconNext color="var(--c-muted)" /></Link>
          <Link href="/saved" className={row}><IconHeart size={22} /><b className="flex-1 font-semibold">Saved parts</b><span className="text-sm text-fg2"><SavedCount /></span><IconNext color="var(--c-muted)" /></Link>
        </div>
        <section><h2 className="mb-2 font-bold">Appearance</h2><ThemePicker /><p className="mt-2 text-sm text-fg2">Auto follows your phone.</p></section>
        {user && <LogoutButton icon={<IconOut />} className={`${BTN} border border-ctl disabled:opacity-60`} />}
      </div>
      <SiteFooter />
      <BottomNav />
    </main>
  );
}
