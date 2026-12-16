// Orders are kept on the device until the Supabase backend is connected.
import type { CartLine } from "./types";

export type DeliveryOption = "next-day" | "same-day" | "pickup";
export type PaymentOption = "card" | "apple-pay" | "cod" | "instalments";

export type PlacedOrder = {
  id: string;
  placedAt: string;
  lines: (CartLine & { name: string; price: number; installAed?: number; sellerId: string })[];
  delivery: DeliveryOption;
  payment: PaymentOption;
  totalAed: number;
};

const KEY = "carvo_orders_v1";

export const DELIVERY: Record<DeliveryOption, { label: string; fee: number; note: string }> = {
  "next-day": { label: "Next day", fee: 0, note: "Free" },
  "same-day": { label: "Same day", fee: 20, note: "AED 20" },
  pickup: { label: "Pickup", fee: 0, note: "From shop" },
};

export const PAYMENT: Record<PaymentOption, string> = {
  card: "Credit / debit card",
  "apple-pay": "Apple Pay",
  cod: "Cash on delivery",
  instalments: "Pay in 4 instalments",
};

export function readOrders(): PlacedOrder[] {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as PlacedOrder[];
  } catch {
    return [];
  }
}

export function saveOrder(o: PlacedOrder) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify([o, ...readOrders()].slice(0, 20)));
  } catch {
    /* storage unavailable */
  }
}

export function newOrderId() {
  return `CV-${Math.floor(10000 + Math.random() * 89999)}`;
}

/** UAE prices include 5% VAT; this is the VAT part of a VAT-inclusive total. */
export function vatIncluded(total: number) {
  return Math.round((total - total / 1.05) * 100) / 100;
}
