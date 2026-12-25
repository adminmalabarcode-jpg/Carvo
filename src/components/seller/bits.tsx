import Link from "next/link";
import { IconBack, IconCheck, IconMinus, IconNext, IconPlus, IconX } from "@/components/icons";

const TONES = {
  ok: ["bg-ok-soft text-ok", IconCheck],
  wait: ["bg-gold-soft text-gold-text", IconNext],
  bad: ["bg-bad-soft text-bad", IconX],
  muted: ["bg-surface-2 text-fg2", IconMinus],
  new: ["bg-gold-soft text-gold-text", IconPlus],
} as const;
export type Tone = keyof typeof TONES;

/** A state, shown by colour, a small sign and a word. */
export function Pill({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  const [cls, Icon] = TONES[tone];
  return (
    <span className={`inline-flex flex-none items-center gap-1 whitespace-nowrap rounded-lg py-[3px] pl-1.5 pr-2 text-[13px] font-bold leading-5 ${cls}`}>
      <Icon size={13} />
      <span className="inline-block first-letter:uppercase">{children}</span>
    </span>
  );
}

/** Page heading with an optional back link and actions on the right. */
export function PageHead({ title, sub, back, action }: { title: string; sub?: React.ReactNode; back?: string; action?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-center gap-x-3 gap-y-3">
      <div className="flex min-w-0 flex-1 items-center gap-1">
        {back && (
          <Link href={back} aria-label="Back" className="tap -ml-3 flex h-11 w-11 flex-none items-center justify-center">
            <IconBack size={22} />
          </Link>
        )}
        <div className="min-w-0">
          <h1 className="font-display text-[26px] font-bold leading-8 tracking-tight md:text-[30px] md:leading-9">{title}</h1>
          {sub && <div className="text-[15px] leading-[22px] text-fg2">{sub}</div>}
        </div>
      </div>
      {action}
    </header>
  );
}

export function Card({ className = "", id, children }: { className?: string; id?: string; children: React.ReactNode }) {
  return <section id={id} className={`rounded-2xl bg-surface ${className}`}>{children}</section>;
}

export function Empty({ title, note, action }: { title: string; note?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1.5 px-6 py-14 text-center">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {note && <span className="max-w-sm text-[15px] text-fg2">{note}</span>}
      {action}
    </div>
  );
}

/** A figure with its name above and what it covers below. */
export function Figure({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="min-w-0 flex-1 basis-[130px]">
      <div className="text-[15px] text-fg2">{label}</div>
      <div className="whitespace-nowrap font-display text-2xl font-bold tabular-nums tracking-tight md:text-[28px] md:leading-9">{value}</div>
      {note && <div className="text-sm text-fg2">{note}</div>}
    </div>
  );
}

/** Underlined tabs or filters that are links. */
export function Tabs({ label, items }: { label: string; items: { href: string; label: string; count?: number; on: boolean }[] }) {
  return (
    <nav aria-label={label} className="no-scrollbar -mx-5 flex gap-5 overflow-x-auto border-b border-line px-5 md:mx-0 md:px-0">
      {items.map((t) => (
        <Link key={t.href} href={t.href} aria-current={t.on ? "page" : undefined}
          className={`tap -mb-px flex min-h-11 flex-none items-center gap-1.5 border-b-[3px] text-[15px] font-bold ${t.on ? "border-gold text-fg" : "border-transparent text-fg2"}`}>
          {t.label}{t.count !== undefined && <span className="tabular-nums">{t.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

export const btn = {
  gold: "tap inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gold px-[18px] text-[15px] font-bold disabled:opacity-60",
  soft: "tap inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-surface-2 px-[18px] text-[15px] font-bold disabled:opacity-60",
  line: "tap inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-ctl px-[18px] text-[15px] font-bold disabled:opacity-60",
};
/** Table cells used by the wide-screen lists. */
export const cell = { th: "border-b border-line px-3 py-2.5 text-left text-sm font-semibold text-fg2", td: "border-b border-line px-3 py-3 text-[15px]" };
