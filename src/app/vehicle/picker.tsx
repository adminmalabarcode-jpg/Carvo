"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Car, carKind, Desert } from "@/components/car";
import { saveVehicle } from "@/components/cart";
import { BackLink } from "@/components/ui";
import { BTN } from "@/lib/ui";
import type { Make, Model, Vehicle } from "@/lib/types";

function Group({ title, options, value, pick, cols }: { title: string; options: { id: string; name: string }[]; value: string; pick: (id: string) => void; cols: string }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-bold text-fg2">{title}</h2>
      <div className={`grid gap-2 ${cols}`}>
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button key={o.id} type="button" aria-pressed={on} onClick={() => pick(o.id)} className={`tap min-h-[46px] rounded-xl border-2 px-1.5 text-[15px] font-semibold ${on ? "border-gold-text bg-gold-soft" : "border-line bg-surface"}`}>{o.name}</button>
          );
        })}
      </div>
    </section>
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
  const label = [makes.find((m) => m.id === makeId)?.name, models.find((m) => m.id === modelId)?.name, year].filter(Boolean).join(" ");

  const [saving, setSaving] = useState(false);
  async function save() {
    if (!vehicleId) return;
    setSaving(true);
    await saveVehicle(vehicleId);
    router.push("/home");
    router.refresh();
  }

  const model = models.find((m) => m.id === modelId)?.name;
  return (
    <main className="page pb-32">
      <section className="relative h-[290px] overflow-hidden text-st">
        <Desert road={56} />
        <div className="relative mx-auto flex max-w-[640px] gap-1 px-2 pt-3">
          <BackLink href="/home" />
          <div className="pt-1.5">
            <h1 className="font-display text-[26px] font-bold leading-8 tracking-tight">{label || "Which car do you drive?"}</h1>
            <p className="mt-0.5 text-[15px] font-semibold text-st2">You only see parts that fit it</p>
          </div>
        </div>
        <div key={carKind(modelId || "toyota-hilux")} className="pop absolute inset-x-0 bottom-3.5 mx-auto w-[min(320px,80%)]"><Car width="100%" kind={carKind(modelId || "toyota-hilux")} moving={false} label={label || "Pickup"} /></div>
      </section>
      <div className="mx-auto flex max-w-[640px] flex-col gap-4 px-5 pt-4">
        <Group title="Make" cols="grid-cols-3" value={makeId} options={makes} pick={(id) => { setMakeId(id); setModelId(""); setYear(null); setVehicleId(""); }} />
        {makeId && <Group title="Model" cols="grid-cols-2 sm:grid-cols-3" value={modelId} options={makeModels} pick={(id) => { setModelId(id); setYear(null); setVehicleId(""); }} />}
        {modelId && (
          <Group title="Year" cols="grid-cols-4" value={String(year ?? "")} options={years.map((y) => ({ id: String(y), name: String(y) }))} pick={(id) => {
            const y = Number(id);
            setYear(y);
            setVehicleId(vehicles.find((v) => v.modelId === modelId && v.year === y)?.id ?? "");
          }} />
        )}
        {year && variants.length > 1 && <Group title="Engine and trim" cols="grid-cols-1 sm:grid-cols-2" value={vehicleId} options={variants.map((v) => ({ id: v.id, name: v.variant }))} pick={setVehicleId} />}
      </div>
      <div className="safe-bottom fill-below fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-line bg-surface px-5 pt-3 md:max-w-[640px] md:rounded-t-2xl md:border-x">
        <button type="button" disabled={!vehicleId || saving} onClick={save} className={`${BTN} w-full bg-gold text-on-gold disabled:bg-surface-2 disabled:text-muted`}>
          {saving ? "Saving…" : vehicleId ? `Save my ${model}` : !makeId ? "Choose a make" : !modelId ? "Choose a model" : "Choose a year"}
        </button>
      </div>
    </main>
  );
}
