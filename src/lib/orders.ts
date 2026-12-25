// Shared order labels and money helpers.
export type DeliveryOption = "next-day" | "same-day" | "pickup";
export type PaymentOption = "card" | "apple-pay" | "cod" | "instalments";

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

/** Shipment statuses in the order they happen */
export const SHIPMENT_STEPS = [
  { status: "placed", label: "Order placed" },
  { status: "accepted", label: "Seller accepted" },
  { status: "packed", label: "Packed" },
  { status: "out_for_delivery", label: "Out for delivery" },
  { status: "delivered", label: "Delivered" },
] as const;

export function stepIndex(status: string) {
  const i = SHIPMENT_STEPS.findIndex((s) => s.status === status);
  return i < 0 ? 0 : i;
}

/** UAE prices include 5% VAT; this is the VAT part of a VAT-inclusive total. */
export function vatIncluded(total: number) {
  return Math.round((total - total / 1.05) * 100) / 100;
}

/** Label of the saved row that only holds a number, for orders the customer collects or has fitted at the shop. */
export const CONTACT = "Number for the shop";
export type Address = { id: string; label: string; emirate: string; area: string; line: string; phone: string };
export const EMIRATES = ["Sharjah", "Dubai", "Ajman", "Abu Dhabi", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"];
