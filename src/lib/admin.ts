// Super admin panel: only people whose profile role is super_admin get in.
import { notFound, redirect } from "next/navigation";
import { serverClient } from "./supabase/server";

export async function requireAdmin(next: string) {
  const db = await serverClient();
  if (!db) notFound();
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  const { data: me } = await db.from("profiles").select("role, full_name").eq("id", auth.user.id).maybeSingle();
  // pretend the admin area doesn't exist for everyone else
  if (me?.role !== "super_admin") notFound();
  // the admin area needs the second step (authenticator app code) on every login
  const { data: aal } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel !== "aal2") redirect(`/admin/setup?next=${encodeURIComponent(next)}`);
  return { db, user: auth.user, name: me.full_name as string | null };
}

/** First day of this month and of the previous ones, in UAE time (YYYY-MM-01). */
export function monthStart(offset = 0) {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dubai" }));
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth() - offset, 1));
  return d.toISOString().slice(0, 10);
}

export function monthName(isoDate: string) {
  return new Date(isoDate + "T00:00:00Z").toLocaleDateString("en-AE", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function todayUae() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dubai" });
}
