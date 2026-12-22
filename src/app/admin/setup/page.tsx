import { notFound, redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { AdminSecurity } from "./admin-security";

export const metadata = { title: "Admin password — Souq Auto", robots: { index: false } };

/** Set or change the admin password (first time, or from the "Forgot password" email link). */
export default async function AdminSetupPage(props: PageProps<"/admin/setup">) {
  const sp = await props.searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/admin") ? sp.next : "/admin";
  const db = await serverClient();
  if (!db) notFound();
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  const { data: me } = await db.from("profiles").select("role").eq("id", auth.user.id).maybeSingle();
  if (me?.role !== "super_admin") notFound();
  return <AdminSecurity next={next} email={auth.user.email ?? null} />;
}
