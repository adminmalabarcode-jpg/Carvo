import Link from "next/link";
import { IconBack } from "@/components/icons";

const TONES = {
  ok: "border-ok/30 bg-ok/10 text-ok",
  wait: "border-gold/40 bg-gold-soft text-gold-text",
  bad: "border-bad/30 bg-bad/10 text-bad",
  muted: "border-line bg-surface-2 text-muted",
  new: "border-transparent bg-gold text-on-gold",
} as const;
export type Tone = keyof typeof TONES;

export function Pill({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`inline-flex flex-none items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${TONES[tone]}`}>{children}</span>;
}

/** Page heading with an optional back link and an action on the right. */
export function PageHead({ title, sub, back, action }: { title: string; sub?: React.ReactNode; back?: string; action?: React.ReactNode }) {
  return (
    <header className="flex items-center gap-3">
      {back && (
        <Link href={back} aria-label="Back" className="tap flex h-11 w-11 flex-none items-center justify-center rounded-full border border-line bg-surface">
          <IconBack />
        </Link>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="truncate font-display text-2xl font-semibold">{title}</h1>
        {sub && <span className="text-[13px] text-muted">{sub}</span>}
      </div>
      {action}
    </header>
  );
}

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <section className={`rounded-[22px] border border-line bg-surface ${className}`}>{children}</section>;
}

export function Empty({ title, note, action }: { title: string; note?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-[22px] border border-dashed border-line px-6 py-10 text-center">
      <span className="font-semibold">{title}</span>
      {note && <span className="max-w-sm text-sm text-muted">{note}</span>}
      {action}
    </div>
  );
}
