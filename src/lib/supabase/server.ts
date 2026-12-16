import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Supabase client that acts as the signed-in user (reads the session cookie). */
export async function serverClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const jar = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) jar.set(name, value, options);
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  });
}

/** The signed-in user, or null. */
export async function currentUser() {
  const c = await serverClient();
  if (!c) return null;
  const { data } = await c.auth.getUser();
  return data.user ?? null;
}
