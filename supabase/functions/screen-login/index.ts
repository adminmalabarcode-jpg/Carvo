// TEMPORARY login without SMS: the code is returned to the screen that asked for it.
// It is open to visitors by design (they are not logged in yet); limits and the block on
// admin and shop numbers live in the database functions. Delete this function when SMS goes live.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
  "access-control-allow-methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json", "cache-control": "no-store" } });

const url = Deno.env.get("SUPABASE_URL")!;
const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const opts = { auth: { persistSession: false, autoRefreshToken: false } };

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return reply({ error: "method" }, 405);
  try {
    const { phone: raw, code } = await req.json();
    const phone = String(raw ?? "").replace(/\D/g, "").slice(0, 15);
    const admin = createClient(url, key, opts);

    if (code === undefined) {
      const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
      const { data, error } = await admin.rpc("login_code_send", { p_phone: phone, p_ip: ip });
      if (error) throw error;
      return reply(data);
    }

    const { data, error } = await admin.rpc("login_code_check", { p_phone: phone, p_code: String(code).slice(0, 6) });
    if (error) throw error;
    if (!data.ok) return reply({ error: data.error });

    // a one-off password nobody sees turns the checked code into a normal login session
    const password = `Aa1!${crypto.randomUUID()}`;
    const made = data.user_id
      ? await admin.auth.admin.updateUserById(data.user_id, { password, phone_confirm: true })
      : await admin.auth.admin.createUser({ phone, password, phone_confirm: true });
    if (made.error) throw made.error;
    const { data: login, error: e } = await createClient(url, key, opts).auth.signInWithPassword({ phone, password });
    if (e) throw e;
    return reply({ access_token: login.session!.access_token, refresh_token: login.session!.refresh_token });
  } catch (e) {
    console.error("screen-login", (e as Error).message);
    return reply({ error: "server" }, 500);
  }
});
