import { Car, Road } from "@/components/car";

/** Shown while a page loads: a small car driving on the road. */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="flex min-h-[calc(100dvh-env(safe-area-inset-top))] flex-col items-center justify-center gap-2">
      <div className="relative h-16 w-48 overflow-hidden">
        <Road className="absolute inset-x-0 bottom-1" />
        <div className="absolute bottom-1.5 left-1/2 -ml-[50px]">
          <Car width={100} label="Loading" />
        </div>
      </div>
    </div>
  );
}
