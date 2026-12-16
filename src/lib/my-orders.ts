import { serverClient } from "./supabase/server";

export type OrderSummary = { id: string; created_at: string; total: number; delivery_option: string; payment_method: string; payment_status: string };
export type ShipmentDetail = {
  id: string; seller_id: string; status: string; subtotal: number; updated_at: string;
  order_items: { id: string; name: string; qty: number; install: boolean }[];
};
export type OrderDetail = OrderSummary & { items_total: number; delivery_fee: number; order_shipments: ShipmentDetail[] };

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
    .select("id, created_at, total, items_total, delivery_fee, delivery_option, payment_method, payment_status, order_shipments(id, seller_id, status, subtotal, updated_at, order_items(id, name, qty, install))")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as OrderDetail | null;
}
