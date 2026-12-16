import Link from "next/link";
import { cookies } from "next/headers";
import { BottomNav } from "@/components/ui";
import { describeVehicle, getVehicle, VEHICLE_COOKIE } from "@/lib/catalog";

export const metadata = { title: "Account — Carvo" };

export default async function AccountPage() {
  const jar = await cookies();
  const vehicle = await getVehicle(jar.get(VEHICLE_COOKIE)?.value);
  const label = vehicle ? await describeVehicle(vehicle) : null;
  const rows: [string, string][] = [
    ["My vehicle", label ? `${label.makeModel} ${label.year}` : "Not added"],
    ["Addresses", "Add a delivery address"],
    ["Language", "English · العربية"],
    ["Help & returns", "Chat with support"],
  ];
  return (
    <main className="page px-5 pb-28 pt-5">
      <h1 className="mb-4 font-display text-2xl font-semibold">Account</h1>
      <div className="stagger flex flex-col gap-3">
        <Link href="/" className="tap flex h-12 items-center justify-center rounded-[14px] bg-ink text-sm font-semibold text-white">Log in with mobile number</Link>
        <div className="rounded-2xl border border-line bg-white">
          {rows.map(([k, v], i) => (
            <Link
              key={k}
              href={k === "My vehicle" ? "/vehicle" : "/account"}
              className={`flex justify-between px-4 py-3.5 text-sm ${i < rows.length - 1 ? "border-b border-gray-100" : ""}`}
            >
              <span className="font-semibold">{k}</span>
              <span className="text-muted">{v}</span>
            </Link>
          ))}
        </div>
      </div>
      <BottomNav />
    </main>
  );
}
