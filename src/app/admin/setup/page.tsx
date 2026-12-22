import { notFound, redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { AdminSecurity } from "./admin-security";

export const metadata = { title: "Admin security — Souq Auto", robots: { index: false } };

/** Second step of the admin login: verify the authenticator code, or set it up (and a password) the first time. */
export default async function AdminSetupPage(props: PageProps<"/admin/setup">) {
  const sp = await props.searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/admin") ? sp.next : "/admin";
  const db = await serverClient();
  if (!db) notFound();
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  const { data: me } = await db.from("profiles").select("role").eq("id", auth.user.id).maybeSingle();
  if (me?.role !== "super_admin") notFound();
  const { data: aal } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel === "aal2" && sp.reset !== "1" && sp.password !== "1") redirect(next);
  const { data: factors } = await db.auth.mfa.listFactors();
  const totp = (factors?.totp ?? []).find((f) => f.status === "verified");
  return (
    <AdminSecurity
      next={next}
      email={auth.user.email ?? null}
      factorId={totp?.id ?? null}
      // first time (no authenticator yet) always sets a password too
      askPassword={sp.reset === "1" || sp.password === "1" || !totp}
      verified={aal?.currentLevel === "aal2"}
    />
  );
}
