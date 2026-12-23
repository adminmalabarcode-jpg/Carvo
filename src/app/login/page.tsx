import { redirect } from "next/navigation";
import { currentUser } from "@/lib/supabase/server";
import { LoginForm } from "./login-form";

export const metadata = { title: "Log in — Souq Auto" };

export default async function LoginPage(props: PageProps<"/login">) {
  const sp = await props.searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/home";
  const phone = typeof sp.phone === "string" ? sp.phone.replace(/[^\d]/g, "").slice(0, 12) : "";
  const seller = sp.as === "seller" || next.startsWith("/seller");
  // already logged in on this phone: go straight there (the seller panel checks which shops this number owns)
  if (await currentUser()) redirect(seller && next === "/home" ? "/seller" : next);
  return <LoginForm next={seller && next === "/home" ? "/seller" : next} initialPhone={phone} seller={seller} />;
}
