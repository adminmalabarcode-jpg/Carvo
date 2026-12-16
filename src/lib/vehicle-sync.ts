"use client";

import { browserClient } from "./supabase/browser";

const COOKIE = "souqauto_vehicle";

function readCookie(): string | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export function writeVehicleCookie(vehicleId: string) {
  document.cookie = `${COOKIE}=${encodeURIComponent(vehicleId)}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

/**
 * After login or a vehicle change: keep the account and this device in step.
 * The device's choice wins; with none on the device, the account's saved car is used.
 */
export async function syncVehicleToAccount() {
  const sb = browserClient();
  const { data } = await sb.auth.getUser();
  const user = data.user;
  if (!user) return;
  const local = readCookie();
  if (local) {
    await sb.from("customer_vehicles").update({ is_default: false }).eq("user_id", user.id).neq("vehicle_id", local);
    await sb.from("customer_vehicles").upsert({ user_id: user.id, vehicle_id: local, is_default: true });
  } else {
    const { data: saved } = await sb.from("customer_vehicles").select("vehicle_id").eq("is_default", true).limit(1).maybeSingle();
    if (saved) writeVehicleCookie(saved.vehicle_id);
  }
}
