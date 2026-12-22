"use server";

import { refresh } from "next/cache";
import { serverClient } from "@/lib/supabase/server";

/** Saves (or changes) the customer's stars and comment for one delivered item. */
export async function submitReview(orderItemId: string, rating: number, comment: string): Promise<{ error?: string; ok?: string }> {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Choose 1 to 5 stars." };
  const sb = await serverClient();
  if (!sb) return { error: "Reviews need the live app." };
  const { error } = await sb.rpc("submit_review", { p_order_item: orderItemId, p_rating: rating, p_comment: comment.slice(0, 600) });
  if (error) return { error: error.message.replace(/^.*?ERROR:\s*/, "") };
  refresh();
  return { ok: "Thanks for your review!" };
}
