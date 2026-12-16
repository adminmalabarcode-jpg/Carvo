import { getSellers } from "@/lib/catalog";
import { Tracking } from "./tracking";

export default async function OrderPage(props: PageProps<"/orders/[id]">) {
  const { id } = await props.params;
  const sellers = await getSellers();
  return <Tracking id={id} sellers={sellers} />;
}
