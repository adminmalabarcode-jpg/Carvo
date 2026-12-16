import Link from "next/link";
import { Logo } from "@/components/logo";
import { photo } from "@/lib/images";

export default function Welcome() {
  return (
    <main className="relative flex min-h-[calc(100dvh-env(safe-area-inset-top))] flex-col overflow-hidden bg-ink text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo("heroNight", 1200)} alt="" className="kenburns absolute inset-0 h-[70%] w-full object-cover" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[70%] bg-gradient-to-b from-black/60 via-black/30 to-ink" />
      <header className="relative flex items-center gap-2.5 px-6 pt-6">
        <Logo />
      </header>
      <div className="relative min-h-[200px] flex-1" />

      <section className="stagger relative flex flex-col gap-3.5 p-6 pb-8">
        <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-text">Premium car accessories · UAE</span>
        <h1 className="font-display text-[32px] font-semibold leading-[1.1]">Accessories that <span className="text-gold-grad">fit your car</span>, delivered to your door</h1>
        <p className="text-[15px] leading-relaxed text-[#c9c4b8]">Shop verified-fit products from trusted local sellers.</p>
        <form action="/login" className="mt-1 flex flex-col gap-3.5">
          <input type="hidden" name="next" value="/vehicle" />
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] text-[#c9c4b8]">Mobile number</span>
            <span className="flex h-[52px] overflow-hidden rounded-full border border-white/10 bg-white/5 backdrop-blur focus-within:border-gold">
              <span className="flex items-center border-r border-white/10 pl-5 pr-3.5 font-semibold">+971</span>
              <input
                name="phone"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="50 123 4567"
                className="min-w-0 flex-1 bg-transparent px-3.5 text-white outline-none placeholder:text-[#6f6c65]"
              />
            </span>
          </label>
          <button className="tap flex h-[54px] items-center justify-center rounded-full bg-gold text-base font-bold text-ink">Continue</button>
        </form>
        <Link href="/home" className="tap flex h-11 items-center justify-center text-sm font-semibold text-gray-200">
          Continue as guest
        </Link>
        <p className="text-center text-[13px] text-[#9c988e]">
          Own a shop? <span className="font-bold text-[#e5c886]">Sell on Souq Auto</span>
        </p>
      </section>
    </main>
  );
}
