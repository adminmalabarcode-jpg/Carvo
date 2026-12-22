import { notFound, redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { AdminSecurity } from "./admin-security";

export const metadata = { title: "Admin password — Souq Auto", robots: { index: false } };

/** Set the admin password: the first time (signed in another way) or after "Forgot password". */
export default async function AdminSetupPage() {
  const db = await serverClient();
  if (!db) notFound();
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) redirect("/admin/login");
  const { data: me } = await db.from("profiles").select("role").eq("id", auth.user.id).maybeSingle();
  if (me?.role !== "super_admin") notFound();
  return <AdminSecurity email={auth.user.email ?? null} />;
}
