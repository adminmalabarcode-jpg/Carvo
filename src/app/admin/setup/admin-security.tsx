"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogoMark } from "@/components/logo";
import { browserClient } from "@/lib/supabase/browser";

const field = "h-[52px] w-full rounded-[14px] border border-line bg-surface px-4 text-fg outline-none focus:border-gold";

/**
 * Steps, in order, only those still needed:
 * 1. code — the 6-digit authenticator code for an existing factor (every login)
 * 2. password — set a password (first time, or after "Forgot password")
 * 3. enroll — add the authenticator app (first time): scan the QR, type the code
 */
export function AdminSecurity({
  next, email, factorId, askPassword, verified,
}: { next: string; email: string | null; factorId: string | null; askPassword: boolean; verified: boolean }) {
  const router = useRouter();
  const [step, setStep] = useState<"code" | "password" | "enroll">(factorId && !verified ? "code" : askPassword ? "password" : "enroll");
  const [code, setCode] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [qr, setQr] = useState<{ id: string; svg: string; secret: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const db = browserClient();

  const done = () => {
    router.replace(next);
    router.refresh();
  };

  async function verifyExisting(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await db.auth.mfa.challengeAndVerify({ factorId: factorId!, code });
    setBusy(false);
    if (err) return setError("That code didn't work. Use the newest code in the app.");
    if (askPassword) setStep("password");
    else done();
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (pw.length < 12) return setError("Use at least 12 characters.");
    if (pw !== pw2) return setError("The two passwords are different.");
    setBusy(true);
    const { error: err } = await db.auth.updateUser({ password: pw });
    setBusy(false);
    if (err) return setError(err.message);
    if (factorId) done();
    else startEnroll();
  }

  async function startEnroll() {
    setStep("enroll");
    setError(null);
    // remove half-finished set-ups from earlier tries, then start a new one
    const { data } = await db.auth.mfa.listFactors();
    for (const f of data?.all ?? []) if (f.status === "unverified") await db.auth.mfa.unenroll({ factorId: f.id });
    const { data: en, error: err } = await db.auth.mfa.enroll({ factorType: "totp", friendlyName: `Souq Auto admin ${Date.now()}` });
    if (err || !en) return setError(err?.message ?? "Could not start. Try again.");
    setQr({ id: en.id, svg: en.totp.qr_code, secret: en.totp.secret });
  }

  async function confirmEnroll(e: React.FormEvent) {
    e.preventDefault();
    if (!qr) return;
    setBusy(true);
    setError(null);
    const { error: err } = await db.auth.mfa.challengeAndVerify({ factorId: qr.id, code });
    setBusy(false);
    if (err) return setError("That code didn't work. Check the time on your phone and try the newest code.");
    done();
  }

  const codeInput = (
    <label className="flex flex-col gap-1.5 text-sm font-semibold">
      6-digit code
      <input
        className={`${field} text-center font-display text-2xl tracking-[0.4em]`}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        required
        autoFocus
      />
    </label>
  );

  return (
    <main className="seller-shell page mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-6 py-10">
      <div className="flex items-center gap-3">
        <LogoMark size={44} />
        <span className="flex flex-col leading-tight">
          <span className="font-display text-lg font-bold">Souq Auto</span>
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-text">Super admin</span>
        </span>
      </div>

      {step === "code" && (
        <form onSubmit={verifyExisting} className="flex flex-col gap-4">
          <h1 className="font-display text-[26px] font-semibold">Enter your code</h1>
          <p className="text-sm text-muted">Open your authenticator app and type the 6-digit code for Souq Auto.</p>
          {codeInput}
          {error && <p role="alert" className="text-sm text-bad">{error}</p>}
          <button disabled={busy || code.length < 6} className="tap h-[54px] rounded-full bg-gold font-bold disabled:opacity-60">{busy ? "Checking…" : "Open admin panel"}</button>
        </form>
      )}

      {step === "password" && (
        <form onSubmit={savePassword} className="flex flex-col gap-4">
          <h1 className="font-display text-[26px] font-semibold">Set your admin password</h1>
          <p className="text-sm text-muted">{email ? <>You&apos;ll log in with <b className="text-fg">{email}</b> and this password.</> : "Your account has no email yet. Ask for one to be added first."}</p>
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
          <button disabled={busy || !email} className="tap h-[54px] rounded-full bg-gold font-bold disabled:opacity-60">{busy ? "Saving…" : "Save password"}</button>
        </form>
      )}

      {step === "enroll" && (
        <form onSubmit={confirmEnroll} className="flex flex-col gap-4">
          <h1 className="font-display text-[26px] font-semibold">Protect the admin panel</h1>
          <p className="text-sm text-muted">
            Install an authenticator app (Google Authenticator or Microsoft Authenticator), add an account, and scan this code.
            On the same phone? Copy the key below into the app instead.
          </p>
          {!qr ? (
            <button type="button" onClick={startEnroll} className="tap h-[54px] rounded-full bg-gold font-bold">Show QR code</button>
          ) : (
            <>
              <div className="flex justify-center rounded-[22px] bg-white p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr.svg} alt="QR code to add Souq Auto to your authenticator app" width={200} height={200} />
              </div>
              <div className="flex flex-col gap-1 rounded-[14px] bg-surface-2 p-3 text-xs">
                <span className="text-muted">Setup key</span>
                <code className="break-all font-mono text-sm text-fg">{qr.secret}</code>
                <button type="button" onClick={() => navigator.clipboard?.writeText(qr.secret)} className="tap self-start font-bold text-gold-text">Copy key</button>
              </div>
              {codeInput}
              <button disabled={busy || code.length < 6} className="tap h-[54px] rounded-full bg-gold font-bold disabled:opacity-60">{busy ? "Checking…" : "Confirm and open admin"}</button>
            </>
          )}
          {error && <p role="alert" className="text-sm text-bad">{error}</p>}
        </form>
      )}
    </main>
  );
}
