"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { EMIRATES } from "@/lib/orders";

type Result = { error?: string; ok?: string };

async function db() {
  const c = await serverClient();
  if (!c) throw new Error("The database isn't connected.");
  const { data } = await c.auth.getUser();
  if (!data.user) throw new Error("Please log in again.");
  return c;
}

/** Turns database errors into sentences a shop owner understands. */
function say(message: string) {
  if (/row-level security|permission denied/i.test(message)) return "You don't have permission to change this.";
  if (/duplicate key.*sku/i.test(message) || /products_seller_id_sku_key/.test(message)) return "You already have a product with this SKU.";
  return message.replace(/^.*?ERROR:\s*/, "");
}

// ---------- orders

export async function setShipmentStatus(shipmentId: string, to: string, courier?: string): Promise<Result> {
  try {
    const c = await db();
    const patch: Record<string, string> = { status: to };
    if (courier?.trim()) patch.courier = courier.trim().slice(0, 60);
    const { data, error } = await c.from("order_shipments").update(patch).eq("id", shipmentId).select("id");
    if (error) return { error: say(error.message) };
    if (!data?.length) return { error: "This order isn't yours, or it was already updated." };
    refresh();
    return { ok: "Order updated" };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

// ---------- products

export type ProductInput = {
  shopId: string;
  id?: string;
  name: string;
  sku: string;
  category: string;
  subcategory: string;
  description: string;
  price: number;
  compareAt: number | null;
  install: number | null;
  stock: number;
  universal: boolean;
  vehicleIds: string[];
  images: string[];
  submit: "draft" | "review";
};

export async function saveProduct(input: ProductInput): Promise<Result & { id?: string }> {
  const name = input.name.trim();
  const sku = input.sku.trim().toUpperCase();
  if (name.length < 3) return { error: "Give the product a name (at least 3 letters)." };
  if (!sku) return { error: "Add a SKU or part number." };
  if (!input.category) return { error: "Choose a category." };
  if (!(input.price > 0)) return { error: "Price must be more than 0." };
  if (input.compareAt != null && input.compareAt <= input.price) return { error: "The 'was' price must be higher than the price." };
  if (!Number.isInteger(input.stock) || input.stock < 0) return { error: "Stock must be 0 or more." };
  if (input.submit === "review" && !input.universal && input.vehicleIds.length === 0)
    return { error: "Add at least one car it fits, or mark it as fitting all cars." };
  if (input.submit === "review" && input.images.length === 0) return { error: "Add at least one photo before sending for review." };

  try {
    const c = await db();
    const row = {
      seller_id: input.shopId,
      name,
      sku,
      category_slug: input.category,
      subcategory: input.subcategory.trim(),
      description: input.description.trim(),
      price_aed: input.price,
      compare_at_aed: input.compareAt,
      install_aed: input.install,
      stock: input.stock,
      universal_fit: input.universal,
      images: input.images.slice(0, 8),
    };

    let id = input.id;
    if (id) {
      const { data: current } = await c.from("products").select("status").eq("id", id).maybeSingle();
      if (!current) return { error: "Product not found." };
      // live products stay live when edited; drafts move to review when sent
      const status = current.status === "active" ? "active" : input.submit === "review" ? "pending_review" : "draft";
      const { error } = await c.from("products").update({ ...row, status: current.status === "active" ? undefined : status }).eq("id", id);
      if (error) return { error: say(error.message) };
    } else {
      const { data, error } = await c
        .from("products")
        .insert({ ...row, status: input.submit === "review" ? "pending_review" : "draft" })
        .select("id")
        .single();
      if (error) return { error: say(error.message) };
      id = data.id;
    }

    // fitment: keep verified rows the seller still lists, add new claims, drop removed ones
    const want = new Set(input.universal ? [] : input.vehicleIds);
    const { data: have, error: fe } = await c.from("product_fitments").select("vehicle_id").eq("product_id", id!);
    if (fe) return { error: say(fe.message) };
    const haveIds = new Set((have ?? []).map((f) => f.vehicle_id));
    const remove = [...haveIds].filter((v) => !want.has(v));
    const add = [...want].filter((v) => !haveIds.has(v)).map((vehicle_id) => ({ product_id: id!, vehicle_id }));
    for (let i = 0; i < remove.length; i += 200) {
      const { error } = await c.from("product_fitments").delete().eq("product_id", id!).in("vehicle_id", remove.slice(i, i + 200));
      if (error) return { error: say(error.message) };
    }
    for (let i = 0; i < add.length; i += 500) {
      const { error } = await c.from("product_fitments").insert(add.slice(i, i + 500));
      if (error) return { error: say(error.message) };
    }

    revalidatePath("/seller/products");
    return { ok: input.submit === "review" ? "Sent for review" : "Saved", id };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function setStock(productId: string, stock: number): Promise<Result> {
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000) return { error: "Enter a stock number from 0." };
  try {
    const c = await db();
    const { data, error } = await c.from("products").update({ stock }).eq("id", productId).select("id");
    if (error) return { error: say(error.message) };
    if (!data?.length) return { error: "Product not found." };
    refresh();
    return { ok: "Stock updated" };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function deleteProduct(productId: string): Promise<Result> {
  try {
    const c = await db();
    const { data: p } = await c.from("products").select("seller_id, images").eq("id", productId).maybeSingle();
    const { error } = await c.from("products").delete().eq("id", productId);
    if (error) {
      if (/foreign key/i.test(error.message)) return { error: "This product has orders, so it can't be deleted. Set stock to 0 instead." };
      return { error: say(error.message) };
    }
    // remove the shop's own uploaded photos
    const mine = (p?.images ?? [])
      .map((u: string) => u.split("/product-images/")[1])
      .filter((path: string | undefined): path is string => !!path && path.startsWith(`${p?.seller_id}/`));
    if (mine.length) await c.storage.from("product-images").remove(mine);
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/seller/products");
  redirect("/seller/products");
}

// ---------- shop

export type ShopInput = {
  shopId: string;
  name: string;
  emirate: string;
  phone: string;
  email: string;
  licence: string;
  licenceExpiry: string;
  vatTrn: string;
  installation: boolean;
  categories: string[];
};

function checkShop(i: Omit<ShopInput, "shopId">): string | null {
  if (i.name.trim().length < 3) return "Enter your shop name.";
  if (!EMIRATES.includes(i.emirate)) return "Choose your emirate.";
  if (i.phone && !/^[+\d][\d\s-]{6,}$/.test(i.phone.trim())) return "Check the phone number.";
  if (i.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.email.trim())) return "Check the email address.";
  if (i.vatTrn && !/^\d{15}$/.test(i.vatTrn.replace(/\s/g, ""))) return "A UAE VAT TRN has 15 digits.";
  return null;
}

export async function saveShop(input: ShopInput): Promise<Result> {
  const problem = checkShop(input);
  if (problem) return { error: problem };
  try {
    const c = await db();
    const { data, error } = await c
      .from("sellers")
      .update({
        name: input.name.trim(),
        emirate: input.emirate,
        phone: input.phone.trim() || null,
        email: input.email.trim() || null,
        trade_licence_no: input.licence.trim() || null,
        licence_expiry: input.licenceExpiry || null,
        vat_trn: input.vatTrn.replace(/\s/g, "") || null,
        offers_installation: input.installation,
        categories: input.categories,
      })
      .eq("id", input.shopId)
      .select("id");
    if (error) return { error: say(error.message) };
    if (!data?.length) return { error: "Shop not found." };
    refresh();
    return { ok: "Shop details saved" };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function registerShop(input: Omit<ShopInput, "shopId" | "licenceExpiry" | "vatTrn">): Promise<Result> {
  const problem = checkShop({ ...input, licenceExpiry: "", vatTrn: "" });
  if (problem) return { error: problem };
  if (!input.licence.trim()) return { error: "Enter your trade licence number." };
  try {
    const c = await db();
    const { error } = await c.rpc("register_seller", {
      p_name: input.name,
      p_emirate: input.emirate,
      p_phone: input.phone,
      p_email: input.email,
      p_licence: input.licence,
      p_offers_installation: input.installation,
      p_categories: input.categories,
    });
    if (error) return { error: say(error.message) };
  } catch (e) {
    return { error: (e as Error).message };
  }
  redirect("/seller?welcome=1");
}
