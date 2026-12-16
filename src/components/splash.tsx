import { Car } from "./car";
import { LogoMark } from "./logo";

/**
 * Launch screen shown on a fresh open (the root layout persists across page changes,
 * so this only appears on a full load). Pure CSS: it fades away on its own.
 */
export function Splash() {
  return (
    <div aria-hidden="true" className="splash fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-ink">
      <div className="splash-logo"><LogoMark size={96} /></div>
      <div className="splash-logo font-display text-[32px] font-bold tracking-tight text-white">
        Souq <span className="text-amber">Auto</span>
      </div>
      <div className="relative mt-4 h-12 w-56 overflow-hidden">
        <div className="road absolute inset-x-0 bottom-1 h-[3px]" />
        <div className="splash-car absolute bottom-1.5 left-0">
          <Car width={90} label="" />
        </div>
      </div>
    </div>
  );
}
