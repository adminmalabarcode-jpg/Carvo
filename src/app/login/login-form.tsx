"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Car, Road } from "@/components/car";
import { BackLink } from "@/components/ui";
import { browserClient } from "@/lib/supabase/browser";
import { syncVehicleToAccount } from "@/lib/vehicle-sync";

/** "050 123 4567", "501234567", "971501234567" → "+971501234567" */
function toE164(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00971")) d = d.slice(5);
  else if (d.startsWith("971")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return d.length >= 8 && d.length <= 9 ? `+971${d}` : null;
}

const RESEND_SECONDS = 30;

export function LoginForm({ next, initialPhone, seller = false }: { next: string; initialPhone: string; seller?: boolean }) {
  const router = useRouter();
  const [phone, setPhone] = useState(initialPhone);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const e164 = toE164(phone);
    if (!e164) return setError("Enter a UAE mobile number, e.g. 50 123 4567");
    setBusy(true);
    setError(null);
    const { error } = await browserClient().auth.signInWithOtp({ phone: e164 });
    setBusy(false);
    if (error) return setError(error.message);
    setSentTo(e164);
    setCode("");
    setWait(RESEND_SECONDS);
    setTimeout(() => codeRef.current?.focus(), 50);
  }

  async function verify(token: string) {
    if (!sentTo || token.length !== 6) return;
    setBusy(true);
    setError(null);
    const { error } = await browserClient().auth.verifyOtp({ phone: sentTo, token, type: "sms" });
    if (error) {
      setBusy(false);
      setCode("");
      return setError(error.message.includes("expired") ? "That code has expired. Send a new one." : "Wrong code. Try again.");
    }
    await syncVehicleToAccount();
    router.replace(next);
    router.refresh();
  }

  return (
    <main className="page flex min-h-[calc(100dvh-env(safe-area-inset-top))] flex-col bg-ground text-fg">
      <header className="flex items-center gap-3 px-5 pt-4">
        <BackLink href="/" dark />
      </header>

      <div className="relative mx-5 mt-6 h-20 overflow-hidden">
        <Road className="absolute inset-x-0 bottom-2" />
        <div className="drive-in absolute bottom-3 left-1/2 -ml-[70px]">
          <Car width={140} label="" />
        </div>
      </div>

      {!sentTo ? (
        <form onSubmit={send} className="stagger flex flex-col gap-4 px-6 pt-6">
          {seller && <span className="self-start rounded-full bg-gold-soft px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-gold-text">Seller login</span>}
          <h1 className="font-display text-[28px] font-semibold leading-tight">{seller ? "Log in to your shop" : "Log in with your mobile"}</h1>
          <p className="text-[15px] text-fg/75">
            {seller ? "Use the shop owner's mobile number. We'll send a 6-digit code by SMS." : "We'll send a 6-digit code by SMS."}
          </p>
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] text-fg/75">Mobile number</span>
            <span className="flex h-[54px] overflow-hidden rounded-[14px] border border-line bg-surface focus-within:border-gold">
              <span className="flex items-center border-r border-line px-3.5 font-semibold">+971</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="tel"
                autoComplete="tel-national"
                autoFocus
                placeholder="50 123 4567"
                aria-invalid={Boolean(error)}
                className="min-w-0 flex-1 bg-transparent px-3.5 text-fg outline-none placeholder:text-muted/70"
              />
            </span>
          </label>
          {error && <p role="alert" className="text-sm text-bad">{error}</p>}
          <button disabled={busy} className="tap flex h-[54px] items-center justify-center rounded-full bg-gold text-base font-bold text-on-gold disabled:opacity-60">
            {busy ? "Sending…" : "Send code"}
          </button>
          <div className="mt-4 flex flex-col items-center gap-1 border-t border-line pt-5 text-center text-sm text-fg/75">
            {seller ? (
              <>
                <span>Shopping for your car?</span>
                <Link href="/login" className="tap font-bold text-gold-text">Customer login</Link>
              </>
            ) : (
              <>
                <span>Do you run a shop on Souq Auto?</span>
                <Link href="/login?as=seller&next=/seller" className="tap font-bold text-gold-text">Seller login →</Link>
              </>
            )}
          </div>
        </form>
      ) : (
        <div className="stagger flex flex-col gap-4 px-6 pt-6">
          <h1 className="font-display text-[28px] font-semibold leading-tight">Enter the code</h1>
          <p className="text-[15px] text-fg/75">
            Sent to <b className="text-fg">{sentTo.replace(/^\+971(\d{2})(\d{3})(\d+)$/, "+971 $1 $2 $3")}</b>
          </p>
          <label className="relative block">
            <span className="sr-only">6-digit code</span>
            <input
              ref={codeRef}
              value={code}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 6);
                setCode(v);
                if (v.length === 6) verify(v);
              }}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              disabled={busy}
              className="absolute inset-0 h-full w-full opacity-0"
            />
            <span aria-hidden="true" className="grid grid-cols-6 gap-2">
              {Array.from({ length: 6 }, (_, i) => (
                <span
                  key={i}
                  className={`flex h-14 items-center justify-center rounded-xl border bg-surface font-display text-2xl font-semibold transition-colors ${
                    i === code.length && !busy ? "border-gold" : code[i] ? "border-muted/50" : "border-line"
                  }`}
                >
                  {code[i] ?? ""}
                </span>
              ))}
            </span>
          </label>
          {error && <p role="alert" className="text-sm text-bad">{error}</p>}
          {busy && <p className="text-sm text-fg/75">Checking…</p>}
          <button
            type="button"
            disabled={wait > 0 || busy}
            onClick={() => send()}
            className="tap h-11 self-start text-sm font-semibold text-gold-text disabled:text-muted/60"
          >
            {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
          </button>
          <button type="button" onClick={() => { setSentTo(null); setError(null); }} className="tap h-11 self-start text-sm text-fg/75">
            Change number
          </button>
        </div>
      )}
    </main>
  );
}
