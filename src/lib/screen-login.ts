"use client";

// TEMPORARY: login codes appear as a notification on the screen, because no SMS provider is connected yet.
// Going live with SMS: set ON to false, and delete the "screen-login" Supabase function with its database parts
// (supabase/migrations/0011_on_screen_login_codes.sql).
import { browserClient } from "./supabase/browser";

const ON = true;
type Sent = { via: "screen"; code: string } | { via: "sms" } | { error: string };

const SAY: Record<string, string> = {
  number: "That number looks wrong. Type it like 50 123 4567.",
  wait: "Too many codes. Wait a few minutes and try again.",
  expired: "That code has expired. Send a new one.",
  wrong: "Wrong code. Try again.",
  server: "Something went wrong on our side. Try again.",
};

async function ask(body: Record<string, string>) {
  const { data, error } = await browserClient().functions.invoke("screen-login", { body });
  return error ? { error: "server" } : (data as Record<string, string>);
}

/** Admin and shop numbers never get an on-screen code; they still go through SMS (or the test number). */
export async function sendCode(phone: string): Promise<Sent> {
  if (ON) {
    const r = await ask({ phone });
    if (r.code) return { via: "screen", code: r.code };
    if (r.error !== "protected") return { error: SAY[r.error] ?? SAY.server };
  }
  const { error } = await browserClient().auth.signInWithOtp({ phone });
  if (!error) return { via: "sms" };
  return { error: ON ? "This is a shop or office number. It can log in once SMS codes are switched on." : error.message };
}

/** Returns what went wrong, or null once logged in. */
export async function checkCode(phone: string, code: string, via: "screen" | "sms"): Promise<string | null> {
  const auth = browserClient().auth;
  if (via === "screen") {
    const r = await ask({ phone, code });
    if (!r.access_token) return SAY[r.error] ?? SAY.server;
    const { error } = await auth.setSession({ access_token: r.access_token, refresh_token: r.refresh_token });
    return error ? SAY.server : null;
  }
  const { error } = await auth.verifyOtp({ phone, token: code, type: "sms" });
  return error ? (error.message.includes("expired") ? SAY.expired : SAY.wrong) : null;
}
