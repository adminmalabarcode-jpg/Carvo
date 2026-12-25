// Seller panel: who is signed in, which shop they run, and the labels the panel shows.
import { redirect } from "next/navigation";
import { cache } from "react";
import { serverClient } from "./supabase/server";

export type Shop = {
  id: string; name: string; emirate: string; phone: string | null; email: string | null;
  trade_licence_no: string | null; licence_expiry: string | null; vat_trn: string | null; initials: string | null;
  status: "pending" | "active" | "suspended" | "rejected"; plan_id: string | null; commission_pct: number | null;
  offers_installation: boolean; categories: string[]; rating: number; status_note: string | null;
};
export type Plan = { id: string; name: string; monthly_fee_aed: number; commission_pct: number; product_limit: number | null; features: string[] };

export const SHOP_COLS =
  "id, name, emirate, phone, email, trade_licence_no, licence_expiry, vat_trn, initials, status, plan_id, commission_pct, offers_installation, categories, rating, status_note";

/** Shops the signed-in user belongs to. null when nobody is signed in or Supabase isn't set up. */
export const myShops = cache(async function myShops() {
  const db = await serverClient();
  if (!db) return null;
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) return null;
  // a shop the admin set up for this mobile number becomes theirs on first login
  await db.rpc("claim_invited_shops").then(() => null, () => null);
  const { data: members } = await db.from("seller_members").select("seller_id, role").eq("user_id", auth.user.id);
  const ids = (members ?? []).map((m) => m.seller_id);
  if (!ids.length) return { db, user: auth.user, shops: [] as (Shop & { role: string })[] };
  const { data: shops } = await db.from("sellers").select(SHOP_COLS).in("id", ids).order("name");
  return {
    db,
    user: auth.user,
    shops: (shops ?? []).map((s) => ({ ...(s as Shop), role: members!.find((m) => m.seller_id === s.id)?.role ?? "staff" })),
  };
});

/**
 * The shop the panel is working on. Sends visitors to log in, and signed-in people without a shop to registration.
 * With several shops the `shop` query value picks one; otherwise the first.
 */
export async function requireShop(next: string, pick?: string) {
  const ctx = await myShops();
  if (!ctx) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!ctx.shops.length) redirect("/seller/join");
  const shop = ctx.shops.find((s) => s.id === pick) ?? ctx.shops[0];
  const { data: plan } = shop.plan_id
    ? await ctx.db.from("seller_plans").select("id, name, monthly_fee_aed, commission_pct, product_limit, features").eq("id", shop.plan_id).maybeSingle()
    : { data: null };
  return { ...ctx, shop, plan: plan as Plan | null, commission: Number(shop.commission_pct ?? plan?.commission_pct ?? 12) };
}

export const SHOP_STATUS: Record<Shop["status"], { label: string; note: string; tone: "ok" | "wait" | "bad" }> = {
  active: { label: "Live", note: "Customers can see and buy your products.", tone: "ok" },
  pending: { label: "In review", note: "We're checking your trade licence. You can add products now; they go live once your shop is approved.", tone: "wait" },
  suspended: { label: "Paused", note: "Your shop is hidden from customers. Contact Souq Auto support.", tone: "bad" },
  rejected: { label: "Not approved", note: "Your application wasn't approved. Contact Souq Auto support.", tone: "bad" },
};

export const PRODUCT_STATUS: Record<string, { label: string; tone: "ok" | "wait" | "bad" | "muted" }> = {
  active: { label: "Live", tone: "ok" },
  pending_review: { label: "In review", tone: "wait" },
  draft: { label: "Draft", tone: "muted" },
  rejected: { label: "Rejected", tone: "bad" },
};

/** What the shop sees for each order step, and the button that moves it on. */
export function orderStep(status: string, pickup: boolean, fit = false) {
  const map: Record<string, { label: string; tone: "ok" | "wait" | "bad" | "muted" | "new"; next?: { to: string; label: string }; alt?: { to: string; label: string } }> = {
    placed: { label: "New", tone: "new", next: { to: "accepted", label: "Accept order" }, alt: { to: "rejected", label: "Reject" } },
    accepted: { label: "Accepted", tone: "wait", next: { to: "packed", label: fit ? "Ready to fit" : pickup ? "Ready for pickup" : "Mark as packed" }, alt: { to: "cancelled", label: "Cancel" } },
    packed: pickup
      ? { label: fit ? "Ready to fit" : "Ready for pickup", tone: "wait", next: { to: "delivered", label: fit ? "Mark as fitted" : "Customer collected" }, alt: { to: "cancelled", label: "Cancel" } }
      : { label: "Packed", tone: "wait", next: { to: "out_for_delivery", label: "Hand to courier" }, alt: { to: "cancelled", label: "Cancel" } },
    out_for_delivery: { label: "Out for delivery", tone: "wait", next: { to: "delivered", label: "Mark delivered" }, alt: { to: "returned", label: "Returned" } },
    delivered: { label: fit ? "Fitted" : pickup ? "Collected" : "Delivered", tone: "ok" },
    cancelled: { label: "Cancelled", tone: "bad" },
    rejected: { label: "Rejected", tone: "bad" },
    returned: { label: "Returned", tone: "bad" },
  };
  return map[status] ?? { label: status, tone: "muted" as const };
}

/** How the customer gets the order, in the shop's words. */
export function howText(r: ShipmentRow) {
  const fit = r.order_items.some((i) => i.install);
  const pickup = r.orders?.delivery_option === "pickup";
  if (fit) return r.order_items.every((i) => i.install) ? "Fit it at your shop" : pickup ? "Fit at your shop, rest is picked up" : "Fit at your shop, rest by courier";
  return pickup ? "Customer picks it up" : r.orders?.delivery_option === "same-day" ? "Courier, today" : "Courier, next day";
}
/** Every part is fitted at the shop, so nothing is sent. */
export const allFit = (r: ShipmentRow) => r.orders?.delivery_option === "pickup" && r.order_items.length > 0 && r.order_items.every((i) => i.install);
export const itemNames = (r: ShipmentRow) => r.order_items.map((i) => (i.qty > 1 ? `${i.qty} × ${i.name}` : i.name)).join(", ");
export const receives = (r: ShipmentRow) => Number(r.subtotal) - Number(r.commission_aed);

export const OPEN_STATUSES = ["placed", "accepted", "packed", "out_for_delivery"];
export const DONE_STATUSES = ["delivered", "cancelled", "rejected", "returned"];

export type ShipmentRow = {
  id: string; order_id: string; status: string; subtotal: number; commission_aed: number; courier: string | null; updated_at: string;
  orders: { created_at: string; delivery_option: string; payment_method: string; payment_status: string; address_id: string | null } | null;
  order_items: { id: string; product_id: string | null; name: string; unit_price: number; qty: number; install: boolean; install_price: number; products: { art: string | null; images: string[] | null; category_slug: string } | null }[];
};
export const SHIPMENT_COLS =
  "id, order_id, status, subtotal, commission_aed, courier, updated_at, orders(created_at, delivery_option, payment_method, payment_status, address_id), order_items(id, product_id, name, unit_price, qty, install, install_price, products(art, images, category_slug))";

export function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}
