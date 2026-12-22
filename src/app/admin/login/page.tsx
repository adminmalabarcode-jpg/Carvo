import { AdminLogin } from "./admin-login";

export const metadata = { title: "Admin login — Souq Auto", robots: { index: false } };

export default async function AdminLoginPage(props: PageProps<"/admin/login">) {
  const sp = await props.searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/admin") ? sp.next : "/admin";
  return <AdminLogin next={next} />;
}
