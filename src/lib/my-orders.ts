import { serverClient } from "./supabase/server";

export type OrderSummary = { id: string; created_at: string; total: number; delivery_option: string; payment_method: string; payment_status: string };
export type ShipmentDetail = {
  id: string; seller_id: string; status: string; subtotal: number; updated_at: string;
  order_items: { id: string; product_id: string | null; name: string; qty: number; install: boolean }[];
};
export type MyReview = { order_item_id: string; rating: number; comment: string | null };
export type OrderDetail = OrderSummary & { items_total: number; delivery_fee: number; order_shipments: ShipmentDetail[]; reviews: MyReview[] };

/** The signed-in customer's orders, newest first (row level security limits this to their own). */
export async function myOrders(): Promise<OrderSummary[] | null> {
  const sb = await serverClient();
  if (!sb) return null;
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return null;
  const { data, error } = await sb
    .from("orders")
    .select("id, created_at, total, delivery_option, payment_method, payment_status")
    .eq("customer_id", u.user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return data;
}

export async function myOrder(id: string): Promise<OrderDetail | null> {
  const sb = await serverClient();
  if (!sb) return null;
  const { data, error } = await sb
    .from("orders")
    .select("id, created_at, total, items_total, delivery_fee, delivery_option, payment_method, payment_status, order_shipments(id, seller_id, status, subtotal, updated_at, order_items(id, product_id, name, qty, install))")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const itemIds = (data.order_shipments ?? []).flatMap((s: { order_items: { id: string }[] }) => s.order_items.map((i) => i.id));
  const { data: reviews } = itemIds.length
    ? await sb.from("product_reviews").select("order_item_id, rating, comment").in("order_item_id", itemIds)
    : { data: [] };
  return { ...(data as Omit<OrderDetail, "reviews">), reviews: (reviews ?? []) as MyReview[] };
}
