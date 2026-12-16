import { getProducts, getSellers } from "@/lib/catalog";
import { Checkout } from "./checkout";

export const metadata = { title: "Checkout — Carvo" };

export default async function CartPage() {
  const [products, sellers] = await Promise.all([getProducts(), getSellers()]);
  return <Checkout products={products} sellers={sellers} />;
}
