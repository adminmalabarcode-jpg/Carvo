// Sample catalogue used until the Supabase project is connected.
// Shapes match the database tables in supabase/migrations.
import type { Category, Make, Model, Product, Seller, Vehicle } from "./types";

export const makes: Make[] = [
  { id: "toyota", name: "Toyota" },
  { id: "nissan", name: "Nissan" },
  { id: "lexus", name: "Lexus" },
  { id: "mitsubishi", name: "Mitsubishi" },
  { id: "hyundai", name: "Hyundai" },
  { id: "kia", name: "Kia" },
];

export const models: Model[] = [
  { id: "toyota-land-cruiser", makeId: "toyota", name: "Land Cruiser" },
  { id: "toyota-prado", makeId: "toyota", name: "Prado" },
  { id: "toyota-hilux", makeId: "toyota", name: "Hilux" },
  { id: "toyota-camry", makeId: "toyota", name: "Camry" },
  { id: "nissan-patrol", makeId: "nissan", name: "Patrol" },
  { id: "nissan-sunny", makeId: "nissan", name: "Sunny" },
  { id: "lexus-lx", makeId: "lexus", name: "LX" },
  { id: "mitsubishi-pajero", makeId: "mitsubishi", name: "Pajero" },
  { id: "hyundai-tucson", makeId: "hyundai", name: "Tucson" },
  { id: "kia-sportage", makeId: "kia", name: "Sportage" },
];

const variantsByModel: Record<string, string[]> = {
  "toyota-land-cruiser": ["3.5L V6 twin-turbo · GXR", "3.3L V6 diesel · VX"],
  "toyota-prado": ["4.0L V6 · VXR", "2.7L · TXL"],
  "toyota-hilux": ["2.7L · GLX", "4.0L V6 · Adventure"],
  "toyota-camry": ["2.5L · SE", "3.5L V6 · Grande"],
  "nissan-patrol": ["4.0L V6 · SE", "5.6L V8 · LE Platinum"],
  "nissan-sunny": ["1.6L · SV"],
  "lexus-lx": ["3.5L V6 twin-turbo · LX600"],
  "mitsubishi-pajero": ["3.8L V6 · GLS"],
  "hyundai-tucson": ["2.5L · GL"],
  "kia-sportage": ["2.5L · EX"],
};

export const vehicles: Vehicle[] = Object.entries(variantsByModel).flatMap(([modelId, variants]) =>
  [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018].flatMap((year) =>
    variants.map((variant, i) => ({ id: `${modelId}-${year}-${i}`, modelId, year, variant })),
  ),
);

export const categories: Category[] = [
  { slug: "interior", name: "Interior", icon: "interior" },
  { slug: "electronics", name: "Electronics", icon: "electronics" },
  { slug: "lighting", name: "Lighting", icon: "lighting" },
  { slug: "car-care", name: "Car care", icon: "care" },
  { slug: "exterior", name: "Exterior", icon: "exterior" },
  { slug: "maintenance", name: "Maintenance", icon: "maintenance" },
];

export const sellers: Seller[] = [
  { id: "al-noor", name: "Al Noor Car Accessories", emirate: "Sharjah", rating: 4.8, initials: "AN" },
  { id: "ajman-hub", name: "Ajman Car Hub", emirate: "Ajman", rating: 4.5, initials: "AH" },
  { id: "desert-tech", name: "Desert Auto Tech", emirate: "Dubai", rating: 4.6, initials: "DT" },
];

const fits = (modelIds: string[], from: number, to: number) => ({
  kind: "vehicles" as const,
  verified: true,
  vehicleIds: vehicles.filter((v) => modelIds.includes(v.modelId) && v.year >= from && v.year <= to).map((v) => v.id),
});

export const products: Product[] = [
  {
    id: "dash-cam-4k", sellerId: "al-noor", categorySlug: "electronics", subcategory: "Dash cams",
    name: "4K front & rear dash cam with Wi‑Fi and GPS", sku: "DC-4K-210", priceAed: 459, compareAtAed: 549,
    rating: 4.8, reviews: 126, stock: 24, installAed: 75,
    fitment: fits(["toyota-land-cruiser", "toyota-prado", "nissan-patrol", "lexus-lx"], 2016, 2026),
    description: "Records front and rear in 4K + 1080p, parking mode, phone app over Wi‑Fi. Hidden wiring available with installation.",
  },
  {
    id: "android-screen-123", sellerId: "desert-tech", categorySlug: "electronics", subcategory: "Screens",
    name: "12.3\" Android screen with wireless CarPlay", sku: "AS-123-PR", priceAed: 1250,
    rating: 4.6, reviews: 58, stock: 5, installAed: 150,
    fitment: fits(["toyota-land-cruiser", "toyota-prado"], 2018, 2024),
    description: "Factory-look frame, keeps steering controls and the reversing camera. Fitting takes about 2 hours.",
  },
  {
    id: "parking-sensors", sellerId: "al-noor", categorySlug: "electronics", subcategory: "Sensors",
    name: "Rear parking sensors, 4 pcs", sku: "PS-4-BLK", priceAed: 189,
    rating: 4.7, reviews: 89, stock: 31, installAed: 60,
    fitment: { kind: "universal" },
    description: "Colour-matched sensors with beeper and LED distance display.",
  },
  {
    id: "usb-c-charger", sellerId: "ajman-hub", categorySlug: "electronics", subcategory: "Chargers",
    name: "65W dual USB‑C car charger", sku: "CH-65-DUO", priceAed: 79,
    rating: 4.5, reviews: 212, stock: 80,
    fitment: { kind: "universal" },
    description: "Fast-charges a laptop and phone together from the 12V socket.",
  },
  {
    id: "floor-mats-7d", sellerId: "ajman-hub", categorySlug: "interior", subcategory: "Floor mats",
    name: "7D custom floor mats, black", sku: "FM-7D-LC22", priceAed: 349,
    rating: 4.7, reviews: 64, stock: 11,
    fitment: fits(["toyota-land-cruiser"], 2022, 2026),
    description: "Laser-measured, raised edges, waterproof. Full set for 3 rows.",
  },
  {
    id: "seat-covers-beige", sellerId: "al-noor", categorySlug: "interior", subcategory: "Seat covers",
    name: "Leather seat covers, beige", sku: "SC-LTH-BG", priceAed: 420,
    rating: 4.6, reviews: 37, stock: 9, installAed: 50,
    fitment: fits(["toyota-land-cruiser", "nissan-patrol"], 2019, 2026),
    description: "Airbag-safe stitching, heat-resistant leather for UAE summers.",
  },
  {
    id: "sunshade-front", sellerId: "al-noor", categorySlug: "interior", subcategory: "Sunshades",
    name: "Front windscreen sunshade", sku: "SS-LC-01", priceAed: 69,
    rating: 4.4, reviews: 140, stock: 0,
    fitment: fits(["toyota-land-cruiser"], 2008, 2026),
    description: "Reflective, folds into a pouch. Cuts dashboard heat in parked cars.",
  },
  {
    id: "led-fog", sellerId: "al-noor", categorySlug: "lighting", subcategory: "Fog lights",
    name: "LED fog lights, pair", sku: "LT-FOG-H11", priceAed: 130,
    rating: 4.5, reviews: 51, stock: 18, installAed: 40,
    fitment: fits(["toyota-land-cruiser", "toyota-prado", "toyota-camry", "nissan-patrol"], 2018, 2026),
    description: "H11 fitting, 6000K white, plug and play.",
  },
  {
    id: "ceramic-kit", sellerId: "al-noor", categorySlug: "car-care", subcategory: "Coatings",
    name: "Ceramic coating kit 50 ml", sku: "CC-CER-50", priceAed: 189,
    rating: 4.8, reviews: 96, stock: 42,
    fitment: { kind: "universal" },
    description: "9H ceramic coating with applicator and microfiber cloths. Lasts up to 2 years.",
  },
  {
    id: "microfiber-pack", sellerId: "ajman-hub", categorySlug: "car-care", subcategory: "Cloths",
    name: "Microfiber towel pack, 10 pcs", sku: "MF-10", priceAed: 45,
    rating: 4.6, reviews: 301, stock: 3,
    fitment: { kind: "universal" },
    description: "400 GSM, scratch-free drying and polishing.",
  },
];
