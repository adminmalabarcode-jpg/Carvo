// Catalogue access. Reads from Supabase when it's configured, otherwise from the sample data.
import * as sample from "./sample";
import { publicClient } from "./supabase/public";
import type { Category, FitStatus, Make, Model, Product, Seller, Vehicle } from "./types";

export const VEHICLE_COOKIE = "souqauto_vehicle";

type ProductRow = {
  id: string; seller_id: string; category_slug: string; subcategory: string; name: string; sku: string;
  description: string; price_aed: number; compare_at_aed: number | null; install_aed: number | null; stock: number;
  universal_fit: boolean; rating: number; review_count: number; art: string | null; images: string[] | null;
};
const PRODUCT_COLS =
  "id, seller_id, category_slug, subcategory, name, sku, description, price_aed, compare_at_aed, install_aed, stock, universal_fit, rating, review_count, art, images";

function db() {
  return publicClient();
}

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`Could not load ${what}: ${error?.message ?? "unknown error"}`);
}

/**
 * Builds the Product shape. For a non-universal product, `vehicleIds` holds only the chosen
 * vehicle when the fit is verified; `verified` is false when the product has no verified fitment at all.
 */
function toProduct(r: ProductRow, fitsVehicle: Set<string>, hasVerified: Set<string>, vehicleId?: string | null): Product {
  return {
    id: r.id, sellerId: r.seller_id, categorySlug: r.category_slug, subcategory: r.subcategory, art: r.art ?? undefined, image: r.images?.[0], name: r.name, sku: r.sku,
    description: r.description, priceAed: Number(r.price_aed), compareAtAed: r.compare_at_aed ?? undefined,
    installAed: r.install_aed ?? undefined, stock: r.stock, rating: Number(r.rating), reviews: r.review_count,
    fitment: r.universal_fit
      ? { kind: "universal" }
      : { kind: "vehicles", verified: hasVerified.has(r.id), vehicleIds: vehicleId && fitsVehicle.has(r.id) ? [vehicleId] : [] },
  };
}

async function attachFitment(rows: ProductRow[], vehicleId?: string | null): Promise<Product[]> {
  const c = db()!;
  const ids = rows.filter((r) => !r.universal_fit).map((r) => r.id);
  const fits = new Set<string>();
  const verified = new Set<string>();
  if (ids.length) {
    const [counts, mine] = await Promise.all([
      c.from("product_fit_counts").select("product_id, verified_count").in("product_id", ids),
      vehicleId
        ? c.from("product_fitments").select("product_id").eq("verified", true).eq("vehicle_id", vehicleId).in("product_id", ids)
        : Promise.resolve({ data: [] as { product_id: string }[], error: null }),
    ]);
    if (counts.error) fail("fitment", counts.error);
    if (mine.error) fail("fitment", mine.error);
    for (const r of counts.data ?? []) if (Number(r.verified_count) > 0) verified.add(r.product_id);
    for (const r of mine.data ?? []) fits.add(r.product_id);
  }
  return rows.map((r) => toProduct(r, fits, verified, vehicleId));
}

export async function getCategories(): Promise<Category[]> {
  const c = db();
  if (!c) return sample.categories;
  const { data, error } = await c.from("categories").select("slug, name, icon").order("sort");
  if (error) fail("categories", error);
  return data as Category[];
}

export async function getCategory(slug: string) {
  return (await getCategories()).find((c) => c.slug === slug) ?? null;
}

export async function getMakes(): Promise<Make[]> {
  const c = db();
  if (!c) return sample.makes;
  const { data, error } = await c.from("vehicle_makes").select("id, name").order("sort");
  if (error) fail("makes", error);
  return data;
}

export async function getModels(): Promise<Model[]> {
  const c = db();
  if (!c) return sample.models;
  const { data, error } = await c.from("vehicle_models").select("id, make_id, name").order("name");
  if (error) fail("models", error);
  return data.map((m) => ({ id: m.id, makeId: m.make_id, name: m.name }));
}

export async function getVehicles(): Promise<Vehicle[]> {
  const c = db();
  if (!c) return sample.vehicles;
  const { data, error } = await c.from("vehicles").select("id, model_id, year, variant").order("year", { ascending: false }).limit(5000);
  if (error) fail("vehicles", error);
  return data.map((v) => ({ id: v.id, modelId: v.model_id, year: v.year, variant: v.variant }));
}

export async function getVehicle(id: string | undefined | null): Promise<Vehicle | null> {
  if (!id) return null;
  const c = db();
  if (!c) return sample.vehicles.find((v) => v.id === id) ?? null;
  const { data, error } = await c.from("vehicles").select("id, model_id, year, variant").eq("id", id).maybeSingle();
  if (error) fail("vehicle", error);
  return data ? { id: data.id, modelId: data.model_id, year: data.year, variant: data.variant } : null;
}

/** Make + model names for a vehicle (loads names from the catalogue). */
export async function describeVehicle(v: Vehicle) {
  const [makes, models] = await Promise.all([getMakes(), getModels()]);
  const model = models.find((m) => m.id === v.modelId);
  const make = makes.find((m) => m.id === model?.makeId);
  return { makeModel: `${make?.name ?? ""} ${model?.name ?? ""}`.trim(), model: model?.name ?? "", year: v.year, variant: v.variant };
}

export function fitStatus(p: Product, vehicleId?: string | null): FitStatus {
  if (p.fitment.kind === "universal") return "universal";
  if (!vehicleId || !p.fitment.verified) return "unknown";
  return p.fitment.vehicleIds.includes(vehicleId) ? "verified" : "no-fit";
}

export async function getProducts(opts: { category?: string; vehicleId?: string | null; fitOnly?: boolean } = {}): Promise<Product[]> {
  const c = db();
  let list: Product[];
  if (!c) {
    list = sample.products.filter((p) => !opts.category || p.categorySlug === opts.category);
  } else {
    let q = c.from("products").select(PRODUCT_COLS).eq("status", "active").order("review_count", { ascending: false });
    if (opts.category) q = q.eq("category_slug", opts.category);
    const { data, error } = await q;
    if (error) fail("products", error);
    list = await attachFitment(data as ProductRow[], opts.vehicleId);
  }
  if (opts.fitOnly && opts.vehicleId) {
    list = list.filter((p) => ["verified", "universal"].includes(fitStatus(p, opts.vehicleId)));
  }
  return list;
}

export async function searchProducts(text: string, vehicleId?: string | null): Promise<Product[]> {
  const needle = text.trim().toLowerCase();
  if (!needle) return [];
  const c = db();
  if (!c) {
    return sample.products.filter((p) => [p.name, p.sku, p.subcategory, p.categorySlug].some((f) => f.toLowerCase().includes(needle)));
  }
  const like = `%${needle.replace(/[%_,()]/g, " ")}%`;
  const { data, error } = await c
    .from("products")
    .select(PRODUCT_COLS)
    .eq("status", "active")
    .or(`name.ilike.${like},sku.ilike.${like},subcategory.ilike.${like}`)
    .limit(60);
  if (error) fail("search", error);
  return attachFitment(data as ProductRow[], vehicleId);
}

/** Products verified for this exact vehicle (not universal ones) */
export async function getFitsVehicle(vehicleId: string, limit = 6) {
  const all = await getProducts({ vehicleId });
  return all.filter((p) => fitStatus(p, vehicleId) === "verified").slice(0, limit);
}

export async function getProduct(id: string, vehicleId?: string | null): Promise<Product | null> {
  const c = db();
  if (!c) return sample.products.find((p) => p.id === id) ?? null;
  const { data, error } = await c.from("products").select(PRODUCT_COLS).eq("id", id).eq("status", "active").maybeSingle();
  if (error) fail("product", error);
  if (!data) return null;
  return (await attachFitment([data as ProductRow], vehicleId))[0];
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (!ids.length) return [];
  const c = db();
  if (!c) return sample.products.filter((p) => ids.includes(p.id));
  const { data, error } = await c.from("products").select(PRODUCT_COLS).in("id", ids);
  if (error) fail("products", error);
  return attachFitment(data as ProductRow[]);
}

export async function getSellers(): Promise<Seller[]> {
  const c = db();
  if (!c) return sample.sellers;
  const { data, error } = await c.from("sellers").select("id, name, emirate, rating, initials").eq("status", "active");
  if (error) fail("sellers", error);
  return data.map((s) => ({ ...s, rating: Number(s.rating), initials: s.initials ?? s.name.slice(0, 2).toUpperCase() }));
}

export async function getSeller(id: string) {
  return (await getSellers()).find((s) => s.id === id) ?? null;
}

export { formatAed } from "./format";

export type Review = { id: string; author: string | null; rating: number; comment: string | null; created_at: string };

/** Latest visible customer reviews for a product (none in offline sample mode). */
export async function getReviews(productId: string, limit = 10): Promise<Review[]> {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db
    .from("product_reviews")
    .select("id, author, rating, comment, created_at")
    .eq("product_id", productId)
    .eq("status", "visible")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as Review[];
}

/** Adds what a product card needs: whether it fits the chosen car, and the shop's name. */
export function toItems(products: Product[], sellers: Seller[], vehicleId?: string | null) {
  return products.map((p) => ({ ...p, fit: fitStatus(p, vehicleId), sellerName: sellers.find((s) => s.id === p.sellerId)?.name ?? "Souq Auto" }));
}
