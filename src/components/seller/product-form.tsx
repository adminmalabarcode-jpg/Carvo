"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";
import { deleteProduct, saveProduct, type ProductInput } from "@/app/seller/actions";
import { IconCamera, IconX } from "@/components/icons";
import { formatAed } from "@/lib/format";
import { browserClient } from "@/lib/supabase/browser";

type Opt = { id: string; name: string };
type Veh = { id: string; modelId: string; year: number };
export type ProductFormData = {
  id?: string;
  status?: string;
  name: string;
  sku: string;
  category: string;
  subcategory: string;
  description: string;
  price: string;
  compareAt: string;
  install: string;
  stock: string;
  universal: boolean;
  images: string[];
  vehicleIds: string[];
  stockPhoto?: boolean;
};

const field = "h-12 w-full rounded-xl border border-ctl bg-ground px-3.5 text-fg outline-none focus:border-gold-text";
const label = "flex flex-col gap-1.5 text-sm font-semibold";
const hint = "ml-1 text-[13px] font-normal text-fg2";

/** Shrinks a phone photo to at most 1600px wide JPEG before upload (keeps pages fast and under the 5 MB limit). */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Could not read photo"))), "image/jpeg", 0.85));
}

function yearsLabel(years: number[]) {
  const ys = [...years].sort((a, b) => a - b);
  const contiguous = ys.every((y, i) => i === 0 || y === ys[i - 1] + 1);
  if (ys.length === 1) return String(ys[0]);
  return contiguous ? `${ys[0]}–${ys[ys.length - 1]}` : ys.join(", ");
}

export function ProductForm({
  shopId, categories, makes, models, vehicles, initial, verified, commission,
}: {
  shopId: string;
  commission: number;
  categories: { slug: string; name: string }[];
  makes: Opt[];
  models: (Opt & { makeId: string })[];
  vehicles: Veh[];
  initial: ProductFormData;
  verified: string[];
}) {
  const router = useRouter();
  const [f, setF] = useState(initial);
  const set = <K extends keyof ProductFormData>(k: K, v: ProductFormData[K]) => setF((x) => ({ ...x, [k]: v }));
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // ---- fitment picker
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const modelYears = useMemo(
    () => [...new Set(vehicles.filter((v) => v.modelId === model).map((v) => v.year))].sort((a, b) => b - a),
    [vehicles, model],
  );
  const [from, setFrom] = useState<number | "">("");
  const [to, setTo] = useState<number | "">("");
  const groups = useMemo(() => {
    const byId = new Map(vehicles.map((v) => [v.id, v]));
    const g = new Map<string, Set<number>>();
    for (const id of f.vehicleIds) {
      const v = byId.get(id);
      if (!v) continue;
      if (!g.has(v.modelId)) g.set(v.modelId, new Set());
      g.get(v.modelId)!.add(v.year);
    }
    const vset = new Set(verified);
    return [...g.entries()].map(([modelId, years]) => {
      const m = models.find((x) => x.id === modelId);
      const mk = makes.find((x) => x.id === m?.makeId);
      const ids = f.vehicleIds.filter((id) => byId.get(id)?.modelId === modelId);
      return { modelId, name: `${mk?.name ?? ""} ${m?.name ?? ""}`.trim(), years: yearsLabel([...years]), verified: ids.every((id) => vset.has(id)) };
    });
  }, [f.vehicleIds, vehicles, models, makes, verified]);

  const addFit = () => {
    if (!model) return;
    const lo = Math.min(Number(from || modelYears[modelYears.length - 1]), Number(to || modelYears[0]));
    const hi = Math.max(Number(from || modelYears[modelYears.length - 1]), Number(to || modelYears[0]));
    const ids = vehicles.filter((v) => v.modelId === model && v.year >= lo && v.year <= hi).map((v) => v.id);
    set("vehicleIds", [...new Set([...f.vehicleIds, ...ids])]);
    setModel("");
    setFrom("");
    setTo("");
  };
  const removeFit = (modelId: string) => {
    const keep = new Set(vehicles.filter((v) => v.modelId !== modelId).map((v) => v.id));
    set("vehicleIds", f.vehicleIds.filter((id) => keep.has(id)));
  };

  // ---- photos
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    const room = 8 - f.images.length;
    const picked = [...files].slice(0, room);
    setUploading(picked.length);
    const db = browserClient();
    const urls: string[] = [];
    for (const file of picked) {
      try {
        const blob = await shrink(file);
        const path = `${shopId}/${crypto.randomUUID()}.jpg`;
        const { error: e } = await db.storage.from("product-images").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
        if (e) throw e;
        urls.push(db.storage.from("product-images").getPublicUrl(path).data.publicUrl);
      } catch (e) {
        setError(`Photo upload failed: ${(e as Error).message}`);
      }
      setUploading((n) => n - 1);
    }
    setF((x) => ({ ...x, images: [...x.images, ...urls] }));
    if (fileRef.current) fileRef.current.value = "";
  };
  const removePhoto = (url: string) => set("images", f.images.filter((u) => u !== url));
  const makeCover = (url: string) => set("images", [url, ...f.images.filter((u) => u !== url)]);

  // ---- save
  const num = (s: string) => (s.trim() === "" ? null : Number(s));
  const submit = (mode: "draft" | "review") =>
    start(async () => {
      setError(null);
      setNotice(null);
      const input: ProductInput = {
        shopId, id: f.id, name: f.name, sku: f.sku, category: f.category, subcategory: f.subcategory, description: f.description,
        price: Number(f.price), compareAt: num(f.compareAt), install: num(f.install), stock: Number(f.stock || 0),
        universal: f.universal, vehicleIds: f.vehicleIds, images: f.images, submit: mode,
      };
      const r = await saveProduct(input);
      if (r.error) {
        setError(r.error);
        return;
      }
      if (!f.id && r.id) {
        router.replace(`/seller/products/${r.id}?saved=${mode}`);
        return;
      }
      setNotice(r.ok ?? "Saved");
      if (mode === "review" && f.status !== "active") set("status", "pending_review");
      router.refresh();
    });

  const isLive = f.status === "active";
  return (
    <form onSubmit={(e) => e.preventDefault()} className="grid gap-5 pb-24 lg:grid-cols-[1.2fr_1fr] lg:pb-0">
      <div className="flex flex-col gap-5">
        <section className="flex flex-col gap-3 rounded-2xl bg-surface p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-bold">Photos</h2>
            <span className="text-[13px] text-fg2">{f.images.length}/8, first photo is the cover</span>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {f.images.map((u, i) => (
              <div key={u} className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-surface-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                {i === 0 ? (
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-gold px-2 py-0.5 text-xs font-bold">Cover</span>
                ) : (
                  <button type="button" onClick={() => makeCover(u)} className="glass absolute left-1.5 top-1.5 rounded-full px-2 py-0.5 text-xs font-semibold">
                    Make cover
                  </button>
                )}
                <button type="button" aria-label="Remove photo" onClick={() => removePhoto(u)} className="glass absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full">
                  <IconX size={14} />
                </button>
              </div>
            ))}
            {Array.from({ length: uploading }).map((_, i) => (
              <div key={`up${i}`} className="flex aspect-square animate-pulse items-center justify-center rounded-2xl bg-surface-2 text-[13px] text-fg2">Uploading…</div>
            ))}
            {f.images.length + uploading < 8 && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="tap flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-line text-[13px] font-semibold text-fg2"
              >
                <IconCamera />
                Add photo
              </button>
            )}
          </div>
          {!f.images.length && f.stockPhoto && (
            <p className="text-[13px] text-fg2">Customers see a drawing until you add your own photos.</p>
          )}
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
        </section>

        <section className="flex flex-col gap-4 rounded-2xl bg-surface p-5">
          <h2 className="font-display text-lg font-bold">Details</h2>
          <label className={label}>
            Product name
            <input className={field} value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. 4K front & rear dash cam with Wi-Fi" maxLength={120} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={label}>
              Category
              <select className={field} value={f.category} onChange={(e) => set("category", e.target.value)}>
                <option value="">Choose…</option>
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </label>
            <label className={label}>
              <span className="truncate whitespace-nowrap">Type<span className={hint}>optional</span></span>
              <input className={field} value={f.subcategory} onChange={(e) => set("subcategory", e.target.value)} placeholder="Dash cams" maxLength={40} />
            </label>
          </div>
          <label className={label}>
            SKU / part number
            <input className={`${field} uppercase`} value={f.sku} onChange={(e) => set("sku", e.target.value)} placeholder="AN-DC-4K" maxLength={40} />
          </label>
          <label className={label}>
            Description
            <textarea
              className={`${field} h-32 resize-y py-3 leading-relaxed`}
              value={f.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="What's in the box, size, warranty, how it's fitted…"
              maxLength={2000}
            />
          </label>
        </section>
      </div>

      <div className="flex flex-col gap-5">
        <section className="flex flex-col gap-4 rounded-2xl bg-surface p-5">
          <h2 className="font-display text-lg font-bold">Price & stock</h2>
          <div className="grid grid-cols-2 gap-3">
            <label className={label}>
              Price (AED)
              <input className={field} inputMode="decimal" value={f.price} onChange={(e) => set("price", e.target.value.replace(/[^\d.]/g, ""))} placeholder="0" />
            </label>
            <label className={label}>
              <span className="truncate whitespace-nowrap">Was<span className={hint}>for a discount</span></span>
              <input className={field} inputMode="decimal" value={f.compareAt} onChange={(e) => set("compareAt", e.target.value.replace(/[^\d.]/g, ""))} placeholder="optional" />
            </label>
            <label className={label}>
              In stock
              <input className={field} inputMode="numeric" value={f.stock} onChange={(e) => set("stock", e.target.value.replace(/\D/g, ""))} placeholder="0" />
            </label>
            <label className={label}>
              <span className="truncate whitespace-nowrap">Fitting (AED)<span className={hint}>at your shop</span></span>
              <input className={field} inputMode="decimal" value={f.install} onChange={(e) => set("install", e.target.value.replace(/[^\d.]/g, ""))} placeholder="no fitting" />
            </label>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 px-4 py-3 text-[15px]">
            <span className="text-fg2">You receive, after {commission}%</span>
            <b className="text-lg tabular-nums">{formatAed(Math.round((Number(f.price) || 0) * (100 - commission)) / 100)}</b>
          </div>
          <p className="text-[13px] text-fg2">Prices include 5% VAT.</p>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl bg-surface p-5">
          <div className="flex flex-col">
            <h2 className="font-display text-lg font-bold">Which cars does it fit?</h2>
            <span className="text-[13px] text-fg2">Customers only see “Fits your car” after Souq Auto checks it.</span>
          </div>
          <label className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-3">
            <span className="flex flex-col">
              <span className="text-sm font-semibold">Fits all cars</span>
              <span className="text-[13px] text-fg2">Cleaners, phone holders, chargers…</span>
            </span>
            <input type="checkbox" checked={f.universal} onChange={(e) => set("universal", e.target.checked)} className="h-6 w-6 accent-[var(--c-gold-text)]" />
          </label>

          {!f.universal && (
            <>
              {groups.length > 0 && (
                <ul className="flex flex-col gap-2">
                  {groups.map((g) => (
                    <li key={g.modelId} className="flex items-center gap-2 rounded-2xl border border-line px-3 py-2.5">
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-sm font-semibold">{g.name}</span>
                        <span className="text-[13px] text-fg2">{g.years}{g.verified ? ", checked ✓" : ", waiting for check"}</span>
                      </span>
                      <button type="button" aria-label={`Remove ${g.name}`} onClick={() => removeFit(g.modelId)} className="tap flex h-11 w-11 items-center justify-center rounded-xl border border-ctl">
                        <IconX size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="grid grid-cols-2 gap-2">
                <select aria-label="Make" className={field} value={make} onChange={(e) => { setMake(e.target.value); setModel(""); }}>
                  <option value="">Make…</option>
                  {makes.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <select aria-label="Model" className={field} value={model} disabled={!make} onChange={(e) => { setModel(e.target.value); setFrom(""); setTo(""); }}>
                  <option value="">Model…</option>
                  {models.filter((m) => m.makeId === make).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <select aria-label="From year" className={field} value={from} disabled={!model} onChange={(e) => setFrom(Number(e.target.value))}>
                  <option value="">From {modelYears[modelYears.length - 1] ?? "year"}</option>
                  {modelYears.slice().reverse().map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
                <select aria-label="To year" className={field} value={to} disabled={!model} onChange={(e) => setTo(Number(e.target.value))}>
                  <option value="">To {modelYears[0] ?? "year"}</option>
                  {modelYears.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <button type="button" disabled={!model} onClick={addFit} className="tap h-11 rounded-xl border border-ctl text-[15px] font-semibold text-gold-text disabled:opacity-40">
                + Add this car
              </button>
            </>
          )}
        </section>

        {f.id && (
          <section className="rounded-2xl bg-surface p-5">
            {confirmDelete ? (
              <div className="flex flex-col gap-2">
                <span className="text-sm">Delete this product and its photos? This can&apos;t be undone.</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => start(async () => { const r = await deleteProduct(f.id!); if (r?.error) { setError(r.error); setConfirmDelete(false); } })}
                    className="tap h-11 flex-1 rounded-xl bg-bad text-[15px] font-bold text-ground"
                  >
                    Delete
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(false)} className="tap h-11 flex-1 rounded-xl border border-ctl text-[15px] font-semibold">Keep</button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)} className="tap text-[15px] font-semibold text-bad">Delete product</button>
            )}
          </section>
        )}
      </div>

      {/* save bar: fixed above the tab bar on phones, in the flow on computers */}
      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-20 border-t border-line bg-[var(--c-bar)] px-5 py-3 md:bottom-0 md:left-64 lg:static lg:col-span-2 lg:rounded-2xl lg:border">
        <div className="mx-auto flex max-w-5xl flex-col gap-2">
          {(error || notice) && (
            <p role={error ? "alert" : "status"} className={`text-sm ${error ? "text-bad" : "text-ok"}`}>{error ?? notice}</p>
          )}
          <div className="flex gap-2">
            {isLive ? (
              <button type="button" disabled={pending || uploading > 0} onClick={() => submit("review")} className="tap h-12 flex-1 rounded-xl bg-gold font-bold disabled:opacity-60">
                {pending ? "Saving…" : "Save changes"}
              </button>
            ) : (
              <>
                <button type="button" disabled={pending || uploading > 0} onClick={() => submit("draft")} className="tap h-12 rounded-xl border border-ctl px-5 font-semibold disabled:opacity-60">
                  Save draft
                </button>
                <button type="button" disabled={pending || uploading > 0} onClick={() => submit("review")} className="tap h-12 flex-1 rounded-xl bg-gold font-bold disabled:opacity-60">
                  {pending ? "Saving…" : f.status === "pending_review" ? "Save" : "Send for approval"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
