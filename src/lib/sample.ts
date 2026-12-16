// Offline catalogue (used when Supabase isn't configured), built from demo-data.ts.
import { CATEGORIES, MAKES, MODELS, PRODUCTS, SELLERS, YEARS } from "./demo-data";
import type { Category, Make, Model, Product, Seller, Vehicle } from "./types";

export const makes: Make[] = MAKES.map(([id, name]) => ({ id, name }));
export const models: Model[] = MODELS.map(([id, makeId, name]) => ({ id, makeId, name }));
export const vehicles: Vehicle[] = MODELS.flatMap(([modelId, , , variants]) =>
  YEARS.flatMap((year) => variants.map((variant, i) => ({ id: `${modelId}-${year}-${i}`, modelId, year, variant }))),
);
export const categories: Category[] = CATEGORIES.map(([slug, name, icon]) => ({ slug, name, icon: icon as Category["icon"] }));
export const sellers: Seller[] = SELLERS.map(([id, name, emirate, initials, rating]) => ({ id, name, emirate, initials, rating }));

export const products: Product[] = PRODUCTS.map((p) => ({
  id: p.id, sellerId: p.seller, categorySlug: p.cat, subcategory: p.sub, art: p.art, name: p.name, sku: p.sku,
  priceAed: p.price, compareAtAed: p.was, installAed: p.install, stock: p.stock, rating: p.rating, reviews: p.reviews,
  description: p.desc,
  fitment:
    p.fits === "universal"
      ? { kind: "universal" as const }
      : {
          kind: "vehicles" as const,
          verified: true,
          vehicleIds: vehicles
            .filter((v) => (p.fits as { models: string[] }).models.includes(v.modelId) && v.year >= (p.fits as { from: number }).from && v.year <= (p.fits as { to: number }).to)
            .map((v) => v.id),
        },
}));
