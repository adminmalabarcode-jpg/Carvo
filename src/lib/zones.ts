import type { CarKind } from "@/components/car";

/** Where each product category sits on the car drawing (viewBox 360 x 146). */
export const ZONES = [
  { slug: "exterior", label: "Outside" },
  { slug: "electronics", label: "Electronics" },
  { slug: "lighting", label: "Lights" },
  { slug: "interior", label: "Inside" },
  { slug: "car-care", label: "Care" },
  { slug: "maintenance", label: "Service" },
] as const;
export type ZoneSlug = (typeof ZONES)[number]["slug"];

export const SPOTS: Record<CarKind, Record<ZoneSlug, [number, number]>> = {
  pickup: { exterior: [150, 10], electronics: [236, 40], lighting: [331, 100], interior: [192, 84], "car-care": [60, 78], maintenance: [284, 62] },
  suv: { exterior: [128, 10], electronics: [232, 40], lighting: [331, 100], interior: [160, 84], "car-care": [46, 78], maintenance: [284, 62] },
  sedan: { exterior: [150, 20], electronics: [222, 48], lighting: [331, 100], interior: [170, 86], "car-care": [46, 80], maintenance: [284, 66] },
};
export const ROOF: Record<CarKind, [number, number, number]> = { pickup: [140, 222, 9], suv: [52, 206, 8], sedan: [118, 190, 18] };
