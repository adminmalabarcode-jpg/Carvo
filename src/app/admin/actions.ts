"use server";

import { refresh } from "next/cache";
import { serverClient } from "@/lib/supabase/server";

type Result = { error?: string; ok?: string };

async function adminDb() {
  const c = await serverClient();
  if (!c) throw new Error("The database isn't connected.");
  const { data } = await c.auth.getUser();
  if (!data.user) throw new Error("Please log in again.");
  const { data: me } = await c.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (me?.role !== "super_admin") throw new Error("Admins only.");
  return c;
}

async function run(fn: (c: Awaited<ReturnType<typeof adminDb>>) => Promise<Result>): Promise<Result> {
  try {
    const r = await fn(await adminDb());
    if (!r.error) refresh();
    return r;
  } catch (e) {
    return { error: (e as Error).message };
  }
}

const cleanNote = (n?: string) => (n?.trim() ? n.trim().slice(0, 300) : null);

// ---------- products

export async function reviewProduct(id: string, decision: "approve" | "reject", note?: string): Promise<Result> {
  if (decision === "reject" && !note?.trim()) return { error: "Tell the seller why, so they can fix it." };
  return run(async (c) => {
    const { data, error } = await c
      .from("products")
      .update({ status: decision === "approve" ? "active" : "rejected", review_note: decision === "approve" ? null : cleanNote(note) })
      .eq("id", id)
      .select("id");
    if (error) return { error: error.message };
    if (!data?.length) return { error: "Product not found." };
    if (decision === "approve") {
      // approving a product also confirms the cars the seller said it fits
      const { error: fe } = await c.from("product_fitments").update({ verified: true }).eq("product_id", id).eq("verified", false);
      if (fe) return { error: fe.message };
    }
    return { ok: decision === "approve" ? "Approved — it's live" : "Sent back to the seller" };
  });
}

export async function verifyFitments(productId: string): Promise<Result> {
  return run(async (c) => {
    const { error } = await c.from("product_fitments").update({ verified: true }).eq("product_id", productId).eq("verified", false);
    if (error) return { error: error.message };
    return { ok: "Fitment confirmed" };
  });
}

// ---------- sellers

export async function setSellerStatus(id: string, status: "active" | "rejected" | "suspended", note?: string): Promise<Result> {
  if (status !== "active" && !note?.trim()) return { error: "Add a short reason for the seller." };
  return run(async (c) => {
    const { data: s } = await c.from("sellers").select("approved_at").eq("id", id).maybeSingle();
    const { data, error } = await c
      .from("sellers")
      .update({
        status,
        status_note: status === "active" ? null : cleanNote(note),
        approved_at: status === "active" ? (s?.approved_at ?? new Date().toISOString()) : s?.approved_at ?? null,
      })
      .eq("id", id)
      .select("id");
    if (error) return { error: error.message };
    if (!data?.length) return { error: "Seller not found." };
    return { ok: status === "active" ? "Shop is live" : status === "suspended" ? "Shop paused" : "Application rejected" };
  });
}

export async function setSellerPlan(id: string, planId: string, commission: string): Promise<Result> {
  const pct = commission.trim() === "" ? null : Number(commission);
  if (pct !== null && (!(pct >= 0) || pct > 50)) return { error: "Commission must be between 0 and 50%." };
  return run(async (c) => {
    const { data, error } = await c.from("sellers").update({ plan_id: planId, commission_pct: pct }).eq("id", id).select("id");
    if (error) return { error: error.message };
    if (!data?.length) return { error: "Seller not found." };
    return { ok: "Plan saved. New commission applies to new orders." };
  });
}

// ---------- billing

export async function createInvoices(month: string): Promise<Result> {
  return run(async (c) => {
    const { data, error } = await c.rpc("admin_create_invoices", { p_month: month });
    if (error) return { error: error.message };
    return { ok: data ? `${data} invoice${data === 1 ? "" : "s"} created` : "Every live shop already has an invoice for this month" };
  });
}

export async function setInvoiceStatus(id: string, status: "paid" | "void" | "due"): Promise<Result> {
  return run(async (c) => {
    const { error } = await c.from("seller_invoices").update({ status, paid_at: status === "paid" ? new Date().toISOString() : null }).eq("id", id);
    if (error) return { error: error.message };
    return { ok: "Invoice updated" };
  });
}

export async function createPayouts(until: string): Promise<Result> {
  return run(async (c) => {
    const { data, error } = await c.rpc("admin_create_payouts", { p_until: until });
    if (error) return { error: error.message };
    return { ok: data ? `${data} payout${data === 1 ? "" : "s"} ready to pay` : "Nothing new to pay out" };
  });
}

export async function setPayoutStatus(id: string, status: "paid" | "on_hold" | "scheduled"): Promise<Result> {
  return run(async (c) => {
    const { error } = await c.from("payouts").update({ status, paid_at: status === "paid" ? new Date().toISOString() : null }).eq("id", id);
    if (error) return { error: error.message };
    return { ok: "Payout updated" };
  });
}

// ---------- create a shop

export type NewShopInput = {
  name: string; emirate: string; phone: string; email: string; licence: string; licenceExpiry: string; vatTrn: string;
  planId: string; commission: string; live: boolean; ownerPhone: string; installation: boolean; categories: string[];
};

/** The super admin opens a shop for a business. The owner's mobile number links their login to it. */
export async function createShop(i: NewShopInput): Promise<Result & { id?: string }> {
  const { EMIRATES } = await import("@/lib/orders");
  if (i.name.trim().length < 3) return { error: "Enter the shop name." };
  if (!EMIRATES.includes(i.emirate)) return { error: "Choose the emirate." };
  if (!i.licence.trim()) return { error: "Enter the trade licence number." };
  const owner = i.ownerPhone.replace(/\D/g, "");
  const ownerE164 = owner.startsWith("971") ? owner : owner.startsWith("0") ? `971${owner.slice(1)}` : owner ? `971${owner}` : "";
  if (ownerE164 && !/^9715\d{8}$/.test(ownerE164)) return { error: "Owner mobile should be a UAE mobile, e.g. 050 123 4567." };
  if (i.vatTrn && !/^\d{15}$/.test(i.vatTrn.replace(/\s/g, ""))) return { error: "A UAE VAT TRN has 15 digits." };
  const pct = i.commission.trim() === "" ? null : Number(i.commission);
  if (pct !== null && (!(pct >= 0) || pct > 50)) return { error: "Commission must be between 0 and 50%." };

  let id: string | undefined;
  const r = await run(async (c) => {
    const base = i.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "shop";
    let candidate = base;
    for (let n = 1; ; n++) {
      const { data } = await c.from("sellers").select("id").eq("id", candidate).maybeSingle();
      if (!data) break;
      candidate = `${base.slice(0, 36)}-${n}`;
    }
    const initials = i.name.trim().split(/\s+/).map((w) => w[0]).join("").replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase();
    const { error } = await c.from("sellers").insert({
      id: candidate,
      name: i.name.trim(),
      emirate: i.emirate,
      phone: i.phone.trim() || null,
      email: i.email.trim() || null,
      trade_licence_no: i.licence.trim(),
      licence_expiry: i.licenceExpiry || null,
      vat_trn: i.vatTrn.replace(/\s/g, "") || null,
      initials: initials || null,
      status: i.live ? "active" : "pending",
      approved_at: i.live ? new Date().toISOString() : null,
      plan_id: i.planId,
      commission_pct: pct,
      offers_installation: i.installation,
      categories: i.categories,
      invite_phone: ownerE164 || null,
    });
    if (error) return { error: error.message };
    id = candidate;
    return { ok: "Shop created" };
  });
  return { ...r, id };
}

export async function setInvitePhone(shopId: string, phone: string): Promise<Result> {
  const d = phone.replace(/\D/g, "");
  const e164 = d.startsWith("971") ? d : d.startsWith("0") ? `971${d.slice(1)}` : d ? `971${d}` : "";
  if (e164 && !/^9715\d{8}$/.test(e164)) return { error: "Use a UAE mobile, e.g. 050 123 4567." };
  return run(async (c) => {
    const { error } = await c.from("sellers").update({ invite_phone: e164 || null }).eq("id", shopId);
    if (error) return { error: error.message };
    return { ok: e164 ? "Owner number saved. They get access when they log in with it." : "Invite removed" };
  });
}

// ---------- customer reviews

export async function setReviewStatus(id: string, status: "visible" | "hidden"): Promise<Result> {
  return run(async (c) => {
    const { error } = await c.from("product_reviews").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) return { error: error.message };
    return { ok: status === "hidden" ? "Hidden from customers" : "Visible again" };
  });
}
