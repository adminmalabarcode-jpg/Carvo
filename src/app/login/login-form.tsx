"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Car, Desert } from "@/components/car";
import { Logo } from "@/components/logo";
import { BackLink } from "@/components/ui";
import { BTN } from "@/lib/ui";
import { checkCode, sendCode } from "@/lib/screen-login";
import { syncVehicleToAccount } from "@/lib/vehicle-sync";
import { CodeNotice } from "./code-notice";

/** "050 123 4567", "501234567", "971501234567" → "+971501234567" */
function toE164(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00971")) d = d.slice(5);
  else if (d.startsWith("971")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return d.length >= 8 && d.length <= 9 ? `+971${d}` : null;
}

const RESEND_SECONDS = 30;

export function LoginForm({ next, initialPhone, seller = false, welcome = false }: { next: string; initialPhone: string; seller?: boolean; welcome?: boolean }) {
  const router = useRouter();
  const [phone, setPhone] = useState(initialPhone);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [via, setVia] = useState<"screen" | "sms">("sms");
  // the code to show as a notification while there is no SMS
  const [shown, setShown] = useState<string | null>(null);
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
    if (!e164) return setError("That number looks wrong. Type it like 50 123 4567.");
    setBusy(true);
    setError(null);
    setShown(null);
    const sent = await sendCode(e164).catch(() => ({ error: "No connection. Check your internet and try again." }));
    setBusy(false);
    if ("error" in sent) return setError(sent.error);
    setVia(sent.via);
    if (sent.via === "screen") setShown(sent.code);
    setSentTo(e164);
    setCode("");
    setWait(RESEND_SECONDS);
    setTimeout(() => codeRef.current?.focus(), 50);
  }

  async function verify(token: string) {
    if (!sentTo || token.length !== 6) return;
    setBusy(true);
    setError(null);
    const wrong = await checkCode(sentTo, token, via).catch(() => "No connection. Check your internet and try again.");
    if (wrong) {
      setBusy(false);
      setCode("");
      return setError(wrong);
    }
    setShown(null);
    await syncVehicleToAccount().catch(() => {});
    // someone who already chose a car goes straight to the shop
    router.replace(next === "/vehicle" && document.cookie.includes("souqauto_vehicle=") ? "/home" : next);
    router.refresh();
  }

  const field = "flex min-h-[54px] items-center gap-2.5 rounded-[14px] border border-ctl bg-surface px-4 text-lg focus-within:border-gold-text";
  return (
    <>
    {shown && <CodeNotice key={shown} code={shown} use={() => { setCode(shown); verify(shown); }} />}
    <main className="page flex min-h-[calc(100dvh-env(safe-area-inset-top))] flex-col">
      <section className={`relative flex-none overflow-hidden text-st ${welcome ? "h-[46dvh] max-h-[420px] min-h-[330px]" : "h-[290px]"}`}>
        <Desert road={56} />
        <div className="relative mx-auto max-w-[520px] px-5 pt-4">
          <div className="flex min-h-11 items-center">{welcome ? <Logo size={44} /> : <span className="-ml-3"><BackLink href={seller ? "/" : "/home"} /></span>}</div>
          <h1 className={`font-display font-bold tracking-tight ${welcome ? "mt-5 text-[32px] leading-[38px]" : "mt-1 text-[26px] leading-8"}`}>
            {welcome ? "Parts that fit your car, at your door" : seller ? "Log in to your shop" : "Log in"}
          </h1>
        </div>
        <div className="arrive absolute inset-x-0 bottom-3.5 mx-auto w-[min(310px,80%)]"><Car width="100%" label="" moving={false} /></div>
      </section>

      <div className="mx-auto flex w-full max-w-[520px] flex-1 flex-col px-5 pb-7 pt-6">
        {!sentTo ? (
          <form onSubmit={send} className="flex flex-col">
            <label htmlFor="phone" className="font-bold">{seller ? "The shop owner's mobile number" : "Your UAE mobile number"}</label>
            <span className={`mt-2.5 ${field}`}>
              <b>+971</b>
              <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel-national" autoFocus={!welcome} placeholder="50 123 4567" aria-invalid={Boolean(error)} aria-describedby="phone-help" className="min-w-0 flex-1 bg-transparent font-semibold outline-none placeholder:text-muted" />
            </span>
            <p id="phone-help" role={error ? "alert" : undefined} className={`mt-2 text-sm ${error ? "font-semibold text-bad" : "text-fg2"}`}>{error ?? "We give you a 6-digit code."}</p>
            <button disabled={busy} className={`${BTN} mt-4 bg-gold text-on-gold disabled:opacity-60`}>{busy ? "Sending…" : "Send me a code"}</button>
            {welcome && <Link href="/home" className="tap mt-2 flex min-h-12 items-center justify-center font-bold">Look around first</Link>}
          </form>
        ) : (
          <div className="flex flex-col">
            <label htmlFor="code" className="font-bold">Type the 6-digit code</label>
            <p className="mt-0.5 text-sm text-fg2">{via === "sms" ? "Sent by SMS to" : "Your code is at the top of the screen, for"} {sentTo.replace(/^\+971(\d{2})(\d{3})(\d+)$/, "+971 $1 $2 $3")}</p>
            <input
              id="code" ref={codeRef} value={code} inputMode="numeric" autoComplete="one-time-code" maxLength={6} disabled={busy} placeholder="000000" aria-invalid={Boolean(error)}
              onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 6); setCode(v); if (v.length === 6) verify(v); }}
              className="mt-2.5 h-[58px] rounded-[14px] border border-ctl bg-surface text-center !text-2xl font-bold tracking-[0.4em] outline-none placeholder:text-muted/60 focus:border-gold-text"
            />
            <p role={error ? "alert" : "status"} className={`mt-2 min-h-5 text-sm ${error ? "font-semibold text-bad" : "text-fg2"}`}>{error ?? (busy ? "Checking…" : "")}</p>
            <button type="button" disabled={wait > 0 || busy} onClick={() => send()} className={`${BTN} mt-2 bg-surface-2 disabled:text-muted`}>{wait > 0 ? `Send again in ${wait} s` : "Send a new code"}</button>
            <button type="button" onClick={() => { setSentTo(null); setShown(null); setError(null); }} className="mt-2 min-h-12 font-bold underline underline-offset-4">Use another number</button>
          </div>
        )}
        <div className="mt-auto pt-6">
          <div className="flex items-center justify-between border-t border-line pt-1.5 text-[15px] text-fg2">
            {seller ? <>Shopping for your car?<Link href="/login" className="flex min-h-11 items-center font-bold text-gold-text">Customer login</Link></> : <>Do you run a shop?<Link href="/login?as=seller&next=/seller" className="flex min-h-11 items-center font-bold text-gold-text">Seller login</Link></>}
          </div>
        </div>
      </div>
    </main>
    </>
  );
}
