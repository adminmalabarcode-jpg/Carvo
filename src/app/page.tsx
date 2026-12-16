import Link from "next/link";
import { Car, Road } from "@/components/car";
import { Logo } from "@/components/logo";

const BUILDINGS: [number, number][] = [
  [30, 46], [22, 78], [36, 58], [26, 104], [40, 40], [24, 88], [32, 64],
  [20, 120], [38, 52], [28, 72], [24, 96], [34, 44], [26, 66], [30, 84],
];

function Skyline() {
  const row = BUILDINGS.map(([w, h], i) => (
    <span key={i} className="flex-none rounded-t-[3px] bg-[#16213a]" style={{ width: w, height: h }} />
  ));
  return (
    <div aria-hidden="true" className="city absolute bottom-10 left-0 flex w-max items-end gap-1.5">
      {row}
      {row}
    </div>
  );
}

export default function Welcome() {
  return (
    <main className="flex min-h-[calc(100dvh-env(safe-area-inset-top))] flex-col bg-ink text-white">
      <header className="flex items-center gap-2.5 px-6 pt-6">
        <Logo />
      </header>

      <div className="relative mt-3 h-[250px] overflow-hidden">
        <div aria-hidden="true" className="absolute left-1/2 top-[30px] h-[220px] w-[220px] -translate-x-1/2 rounded-full bg-amber opacity-[0.12]" />
        <Skyline />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[42px] bg-[#111a2e]" />
        <Road className="absolute inset-x-0 bottom-5" />
        <div
          aria-hidden="true"
          className="glow absolute bottom-11 left-[calc(50%+130px)] h-[34px] w-[120px] bg-[#fde68a] opacity-25"
          style={{ clipPath: "polygon(0 40%, 100% 0, 100% 100%, 0 60%)" }}
        />
        <div className="drive-in absolute bottom-[22px] left-1/2 -ml-[120px]">
          <Car width={240} label="Souq Auto car driving in" />
        </div>
      </div>

      <section className="stagger flex flex-1 flex-col gap-3.5 p-6">
        <h1 className="font-display text-[30px] font-semibold leading-[1.15]">Accessories that fit your car, delivered across the UAE</h1>
        <p className="text-[15px] leading-relaxed text-[#c9d0da]">Shop verified-fit products from trusted local sellers.</p>
        <form action="/login" className="mt-1 flex flex-col gap-3.5">
          <input type="hidden" name="next" value="/vehicle" />
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] text-[#c9d0da]">Mobile number</span>
            <span className="flex h-[52px] overflow-hidden rounded-[14px] border border-[#334155] bg-ink-2 focus-within:border-amber">
              <span className="flex items-center border-r border-[#334155] px-3.5 font-semibold">+971</span>
              <input
                name="phone"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="50 123 4567"
                className="min-w-0 flex-1 bg-transparent px-3.5 text-white outline-none placeholder:text-[#7c8696]"
              />
            </span>
          </label>
          <button className="tap flex h-[54px] items-center justify-center rounded-[14px] bg-amber text-base font-bold text-ink">Continue</button>
        </form>
        <Link href="/home" className="tap flex h-11 items-center justify-center text-sm font-semibold text-gray-200">
          Continue as guest
        </Link>
        <p className="text-center text-[13px] text-[#a7b0be]">
          Own a shop? <span className="font-bold text-[#fcd34d]">Sell on Souq Auto</span>
        </p>
      </section>
    </main>
  );
}
