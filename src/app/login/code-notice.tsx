import { LogoMark } from "@/components/logo";

/** Looks like a phone notification: slides in from the top with the login code. Tap it to fill the code in. */
export function CodeNotice({ code, use }: { code: string; use: () => void }) {
  return (
    <div role="status" className="notice fixed inset-x-0 top-[calc(env(safe-area-inset-top)+10px)] z-50 mx-auto w-full max-w-[440px] px-3">
      <button type="button" onClick={use} className="tap flex w-full items-center gap-3 rounded-[20px] border border-line bg-surface p-3.5 text-left shadow-[0_12px_32px_var(--c-shadow)]">
        <LogoMark size={42} />
        <span className="min-w-0 flex-1">
          <span className="flex justify-between gap-2 text-[13px] text-fg2"><span className="font-bold">Souq Auto</span><span>now</span></span>
          <span className="block text-[15px] leading-[22px]">Your login code is <b className="whitespace-nowrap text-lg tabular-nums tracking-[0.08em]">{code}</b></span>
          <span className="block text-sm font-bold text-gold-text">Tap to fill it in</span>
        </span>
      </button>
    </div>
  );
}
