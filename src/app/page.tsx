import Link from "next/link";
import { Logo } from "@/components/logo";
import { photo } from "@/lib/images";

export default function Welcome() {
  return (
    <main className="relative flex min-h-[calc(100dvh-env(safe-area-inset-top))] flex-col overflow-hidden bg-ground text-fg">
      {/* photo fills the top and fades into the page colour, so the text below reads in light and dark */}
      <div className="relative min-h-[240px] flex-1 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo("heroNight", 1200)} alt="" className="kenburns absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-ground" />
        <header className="scheme-dark relative flex items-center gap-2.5 bg-transparent px-6 pt-6">
          <Logo dark />
        </header>
      </div>

      <section className="stagger relative -mt-6 flex flex-col gap-3.5 p-6 pb-8">
        <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-text">Premium car accessories · UAE</span>
        <h1 className="font-display text-[32px] font-semibold leading-[1.1]">Accessories that <span className="text-gold-grad">fit your car</span>, delivered to your door</h1>
        <p className="text-[15px] leading-relaxed text-fg/75">Shop verified-fit products from trusted local sellers.</p>
        <form action="/login" className="mt-1 flex flex-col gap-3.5">
          <input type="hidden" name="next" value="/vehicle" />
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] text-fg/75">Mobile number</span>
            <span className="flex h-[52px] overflow-hidden rounded-full border border-line bg-surface focus-within:border-gold">
              <span className="flex items-center border-r border-line pl-5 pr-3.5 font-semibold">+971</span>
              <input
                name="phone"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="50 123 4567"
                className="min-w-0 flex-1 bg-transparent px-3.5 text-fg outline-none placeholder:text-muted/70"
              />
            </span>
          </label>
          <button className="tap flex h-[54px] items-center justify-center rounded-full bg-gold text-base font-bold text-on-gold">Continue</button>
        </form>
        <Link href="/home" className="tap flex h-11 items-center justify-center text-sm font-semibold text-fg/80">
          Continue as guest
        </Link>
        <p className="text-center text-[13px] text-muted">
          Own a shop? <Link href="/login?as=seller&next=/seller" className="font-bold text-gold-text">Seller login</Link> · <Link href="/seller/join" className="font-bold text-gold-text">Sell on Souq Auto</Link>
        </p>
      </section>
    </main>
  );
}
