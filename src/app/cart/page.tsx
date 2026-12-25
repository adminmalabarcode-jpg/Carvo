import { myCar } from "@/lib/my-car";
import { getProducts, getSellers } from "@/lib/catalog";
import type { Address } from "@/lib/orders";
import { currentUser, serverClient } from "@/lib/supabase/server";
import { Checkout } from "./checkout";

export const metadata = { title: "Checkout — Souq Auto" };

export default async function CartPage() {
  const [products, sellers, user, car] = await Promise.all([getProducts(), getSellers(), currentUser(), myCar()]);
  let addresses: Address[] = [];
  if (user) {
    const sb = await serverClient();
    const { data } = await sb!.from("addresses").select("id, label, emirate, area, line, phone").order("created_at", { ascending: false });
    addresses = data ?? [];
  }
  return <Checkout products={products} sellers={sellers} loggedIn={Boolean(user)} userPhone={user?.phone ?? ""} addresses={addresses} car={car?.short ?? null} />;
}
