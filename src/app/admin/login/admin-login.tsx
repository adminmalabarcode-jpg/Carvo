"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogoMark } from "@/components/logo";
import { browserClient } from "@/lib/supabase/browser";

const field = "h-[52px] w-full rounded-[14px] border border-line bg-surface px-4 text-fg outline-none focus:border-gold";

/** Super admin sign-in: email + password, then the 6-digit code from the authenticator app (handled on /admin/setup). */
export function AdminLogin({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const db = browserClient();
    const { error: err } = await db.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (err) {
      setBusy(false);
      // same message for a wrong email or a wrong password, so nobody can test which emails exist
      return setError("Email or password is not right.");
    }
    router.replace(`/admin/setup?next=${encodeURIComponent(next)}`);
  }

  async function forgot() {
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Type your email first.");
    const db = browserClient();
    await db.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}/admin/setup?reset=1` });
    setNote("If this email has admin access, a link to set a new password is on its way.");
  }

  return (
    <main className="seller-shell page mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-6 py-10">
      <div className="flex items-center gap-3">
        <LogoMark size={44} />
        <span className="flex flex-col leading-tight">
          <span className="font-display text-lg font-bold">Souq Auto</span>
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-text">Super admin</span>
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[28px] font-semibold">Admin login</h1>
        <p className="text-sm text-muted">Email and password, then the code from your authenticator app.</p>
      </div>
      <form onSubmit={signIn} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Email
          <input className={field} type="email" autoComplete="username" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Password
          <input className={field} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        </label>
        {error && <p role="alert" className="text-sm text-bad">{error}</p>}
        {note && <p role="status" className="text-sm text-ok">{note}</p>}
        <button disabled={busy} className="tap h-[54px] rounded-full bg-gold font-bold disabled:opacity-60">{busy ? "Checking…" : "Continue"}</button>
        <button type="button" onClick={forgot} className="tap self-start text-sm font-semibold text-gold-text">Forgot password?</button>
      </form>
    </main>
  );
}
