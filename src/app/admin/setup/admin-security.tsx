"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogoMark } from "@/components/logo";
import { browserClient } from "@/lib/supabase/browser";

const field = "h-[52px] w-full rounded-[14px] border border-line bg-surface px-4 text-fg outline-none focus:border-gold";

/** Sets the password the admin logs in with at /admin/login. */
export function AdminSecurity({ email }: { email: string | null }) {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (pw.length < 12) return setError("Use at least 12 characters.");
    if (pw !== pw2) return setError("The two passwords are different.");
    setBusy(true);
    const { error: err } = await browserClient().auth.updateUser({ password: pw });
    setBusy(false);
    if (err) return setError(err.message);
    router.replace("/admin");
    router.refresh();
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
      <form onSubmit={save} className="flex flex-col gap-4">
        <h1 className="font-display text-[26px] font-semibold">Set your admin password</h1>
        <p className="text-sm text-muted">
          {email ? <>You&apos;ll log in at /admin/login with <b className="text-fg">{email}</b> and this password.</> : "Your account has no email yet. Ask for one to be added first."}
        </p>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          New password
          <input className={field} type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={12} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Type it again
          <input className={field} type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} required minLength={12} />
        </label>
        <p className="text-xs text-muted">At least 12 characters. Don&apos;t reuse a password from another site.</p>
        {error && <p role="alert" className="text-sm text-bad">{error}</p>}
        <button disabled={busy || !email} className="tap h-[54px] rounded-full bg-gold font-bold disabled:opacity-60">{busy ? "Saving…" : "Save and open admin"}</button>
      </form>
    </main>
  );
}
