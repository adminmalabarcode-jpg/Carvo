"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CarDrawing } from "@/components/car";
import { saveVehicle } from "@/components/cart";
import { BackLink } from "@/components/ui";
import type { Make, Model, Vehicle } from "@/lib/types";

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`tap h-11 flex-none rounded-xl px-4 text-sm ${on ? "border-2 border-gold bg-gold font-semibold text-on-gold" : "border border-line bg-surface"}`}
    >
      {children}
    </button>
  );
}

function Row({ title, children, scroll = false }: { title: string; children: React.ReactNode; scroll?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-bold">{title}</span>
      <div className={scroll ? "no-scrollbar -mr-5 flex gap-2 overflow-x-auto pr-5" : "flex flex-wrap gap-2"}>{children}</div>
    </div>
  );
}

export function VehiclePicker({ makes, models, vehicles, current }: { makes: Make[]; models: Model[]; vehicles: Vehicle[]; current: Vehicle | null }) {
  const router = useRouter();
  const currentModel = models.find((m) => m.id === current?.modelId);
  const [makeId, setMakeId] = useState(currentModel?.makeId ?? "");
  const [modelId, setModelId] = useState(current?.modelId ?? "");
  const [year, setYear] = useState<number | null>(current?.year ?? null);
  const [vehicleId, setVehicleId] = useState(current?.id ?? "");

  const makeModels = models.filter((m) => m.makeId === makeId);
  const years = useMemo(
    () => [...new Set(vehicles.filter((v) => v.modelId === modelId).map((v) => v.year))].sort((a, b) => b - a),
    [vehicles, modelId],
  );
  const variants = vehicles.filter((v) => v.modelId === modelId && v.year === year);
  const step = !makeId ? 1 : !modelId ? 2 : !year ? 3 : 4;
  const label = [makes.find((m) => m.id === makeId)?.name, models.find((m) => m.id === modelId)?.name, year].filter(Boolean).join(" ");

  const [saving, setSaving] = useState(false);
  async function save() {
    if (!vehicleId) return;
    setSaving(true);
    await saveVehicle(vehicleId);
    router.push("/home");
    router.refresh();
  }

  return (
    <main className="page flex min-h-[calc(100dvh-env(safe-area-inset-top))] flex-col pb-28">
      <header className="flex items-center gap-3 px-5 pt-4">
        <BackLink href="/" />
        <div className="flex flex-col">
          <h1 className="font-display text-xl font-semibold">Add your vehicle</h1>
          <span className="text-xs text-muted">So we only show parts that fit</span>
        </div>
      </header>

      <div className="grid grid-cols-4 gap-1.5 px-5 pt-3.5" aria-label={`Step ${step} of 4`}>
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={`h-1 rounded-sm transition-colors duration-500 ${i < step ? "bg-gold/60" : i === step ? "bg-gold" : "bg-line"}`} />
        ))}
      </div>

      <div className="stagger flex flex-col gap-3.5 px-5 pt-3.5">
        <div className="flex items-center gap-3.5 overflow-hidden rounded-[20px] border border-line bg-surface-2 px-[18px] py-3.5 text-fg">
          <div className="flex-none pt-1">
            {/* re-key so the drawing replays whenever the choice changes */}
            <CarDrawing key={`${modelId}-${year}`} width={150} label={label || "Your vehicle"} />
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-xs text-muted">Your car</span>
            <span className="font-display text-[17px] font-semibold leading-tight">{label || "Pick make, model and year"}</span>
          </div>
        </div>

        <Row title="Make">
          {makes.map((m) => (
            <Chip key={m.id} on={m.id === makeId} onClick={() => { setMakeId(m.id); setModelId(""); setYear(null); setVehicleId(""); }}>
              {m.name}
            </Chip>
          ))}
        </Row>

        {makeId && (
          <Row title="Model" scroll>
            {makeModels.map((m) => (
              <Chip key={m.id} on={m.id === modelId} onClick={() => { setModelId(m.id); setYear(null); setVehicleId(""); }}>
                {m.name}
              </Chip>
            ))}
          </Row>
        )}

        {modelId && (
          <Row title="Year" scroll>
            {years.map((y) => (
              <Chip
                key={y}
                on={y === year}
                onClick={() => {
                  setYear(y);
                  const first = vehicles.find((v) => v.modelId === modelId && v.year === y);
                  setVehicleId(first?.id ?? "");
                }}
              >
                {y}
              </Chip>
            ))}
          </Row>
        )}

        {year && variants.length > 0 && (
          <label className="flex flex-col gap-2">
            <span className="text-[13px] font-bold">
              Engine &amp; trim <span className="font-normal text-muted">(for spare parts later)</span>
            </span>
            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="h-[52px] rounded-[14px] border border-line bg-surface px-3.5 text-[15px]"
            >
              {variants.map((v) => (
                <option key={v.id} value={v.id}>{v.variant}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="fixed bottom-0 left-1/2 w-full max-w-[480px] -translate-x-1/2 border-t border-line bg-surface safe-bottom fill-below px-5 pt-3">
        <button
          type="button"
          disabled={!vehicleId || saving}
          onClick={save}
          className="tap flex h-[52px] w-full items-center justify-center rounded-full bg-gold text-[15px] font-bold text-on-gold disabled:opacity-40"
        >
          {saving ? "Saving…" : "Save vehicle & start shopping"}
        </button>
      </div>
    </main>
  );
}
