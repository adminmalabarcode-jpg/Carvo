// Product import from Excel/CSV: which columns we understand, how a sheet's headers map to them,
// and how each row is checked. Used in the browser for the preview and on the server before saving.

export const IMPORT_FIELDS = [
  { key: "name", label: "Product name", required: true, aliases: ["name", "product", "product name", "item", "item name", "title", "description name"] },
  { key: "sku", label: "SKU / part no.", required: true, aliases: ["sku", "code", "item code", "part no", "part number", "barcode", "ref", "reference"] },
  { key: "price", label: "Price (AED)", required: true, aliases: ["price", "selling price", "sale price", "rate", "mrp", "price aed", "unit price"] },
  { key: "stock", label: "Stock", required: true, aliases: ["stock", "qty", "quantity", "on hand", "available", "inventory"] },
  { key: "category", label: "Category", required: true, aliases: ["category", "cat", "department", "group"] },
  { key: "compareAt", label: "Was price", required: false, aliases: ["was", "was price", "old price", "compare at", "regular price", "list price"] },
  { key: "install", label: "Fitting price", required: false, aliases: ["fitting", "fitting price", "installation", "install", "install price"] },
  { key: "subcategory", label: "Type", required: false, aliases: ["type", "subcategory", "sub category", "sub-category"] },
  { key: "description", label: "Description", required: false, aliases: ["description", "details", "notes", "long description"] },
  { key: "fits", label: "Fits cars", required: false, aliases: ["fits", "fitment", "compatible", "vehicles", "cars", "fits cars"] },
  { key: "images", label: "Photo links", required: false, aliases: ["image", "images", "photo", "photos", "image url", "picture"] },
] as const;

export type FieldKey = (typeof IMPORT_FIELDS)[number]["key"];
export type Mapping = Partial<Record<FieldKey, number>>; // field -> column index

export type ImportRow = {
  line: number; // row number in the sheet, for messages
  name: string;
  sku: string;
  price: number;
  stock: number;
  category: string; // slug
  compareAt: number | null;
  install: number | null;
  subcategory: string;
  description: string;
  fits: string; // raw text, e.g. "Toyota Hilux 2018-2026; Nissan Patrol"
  universal: boolean;
  images: string[];
};
export type RowCheck = { row: ImportRow; errors: string[] };

const norm = (s: unknown) => String(s ?? "").trim().toLowerCase().replace(/[_\-.]+/g, " ").replace(/\s+/g, " ");

/** Guess which column holds which field from the header row. */
export function guessMapping(headers: unknown[]): Mapping {
  const m: Mapping = {};
  const used = new Set<number>();
  for (const f of IMPORT_FIELDS) {
    const idx = headers.findIndex((h, i) => !used.has(i) && (f.aliases as readonly string[]).includes(norm(h)));
    if (idx >= 0) {
      m[f.key] = idx;
      used.add(idx);
    }
  }
  return m;
}

function money(v: unknown): number | null {
  if (v === null || v === undefined || String(v).trim() === "") return null;
  const n = Number(String(v).replace(/aed|,|\s/gi, ""));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
}

/** Turns one sheet row into a product and lists anything wrong with it. */
export function checkRow(
  cells: unknown[],
  line: number,
  map: Mapping,
  categories: { slug: string; name: string }[],
): RowCheck {
  const get = (k: FieldKey) => (map[k] === undefined ? "" : cells[map[k]!]);
  const text = (k: FieldKey) => String(get(k) ?? "").trim();
  const errors: string[] = [];

  const name = text("name").slice(0, 120);
  const sku = text("sku").toUpperCase().slice(0, 40);
  const price = money(get("price"));
  const stockRaw = money(get("stock"));
  const compareAt = money(get("compareAt"));
  const install = money(get("install"));
  const catText = norm(get("category"));
  const cat = categories.find((c) => c.slug === catText.replace(/ /g, "-") || norm(c.name) === catText || norm(c.name).startsWith(catText));
  const fits = text("fits");
  const universal = /^(all|all cars|universal|any|any car)$/i.test(fits);

  if (name.length < 3) errors.push("name missing");
  if (!sku) errors.push("SKU missing");
  if (price === null || Number.isNaN(price) || price <= 0) errors.push("price must be more than 0");
  if (stockRaw === null || Number.isNaN(stockRaw) || stockRaw < 0 || !Number.isInteger(stockRaw)) errors.push("stock must be a whole number");
  if (!cat) errors.push(catText ? `unknown category "${text("category")}"` : "category missing");
  if (compareAt !== null && (Number.isNaN(compareAt) || (price && compareAt <= price))) errors.push("was price must be higher than price");
  if (install !== null && (Number.isNaN(install) || install < 0)) errors.push("fitting price is not a number");

  const images = text("images")
    .split(/[\s,;|]+/)
    .filter((u) => /^https:\/\/\S+$/i.test(u))
    .slice(0, 8);

  return {
    row: {
      line, name, sku, price: price && !Number.isNaN(price) ? price : 0, stock: stockRaw && !Number.isNaN(stockRaw) ? stockRaw : 0,
      category: cat?.slug ?? "", compareAt: compareAt && !Number.isNaN(compareAt) ? compareAt : null,
      install: install && !Number.isNaN(install) ? install : null, subcategory: text("subcategory").slice(0, 40),
      description: text("description").slice(0, 2000), fits: universal ? "" : fits, universal, images,
    },
    errors,
  };
}

/** Same SKU twice in one file: the later row wins; earlier ones are flagged. */
export function flagDuplicates(checks: RowCheck[]) {
  const last = new Map<string, number>();
  checks.forEach((c, i) => c.row.sku && last.set(c.row.sku, i));
  checks.forEach((c, i) => {
    if (c.row.sku && last.get(c.row.sku) !== i) c.errors.push("same SKU appears again further down");
  });
  return checks;
}

/**
 * Reads "Toyota Hilux 2018-2026; Nissan Patrol 2020; Land Cruiser" into vehicle ids.
 * Each part names a model (make optional) and optionally a year or year range; no years means every year.
 */
export function parseFits(
  text: string,
  makes: { id: string; name: string }[],
  models: { id: string; name: string; makeId: string }[],
  vehicles: { id: string; modelId: string; year: number }[],
): { ids: string[]; unknown: string[] } {
  const ids = new Set<string>();
  const unknown: string[] = [];
  for (const part of text.split(/[;\n]+/).map((p) => p.trim()).filter(Boolean)) {
    const years = [...part.matchAll(/\b(19|20)\d{2}\b/g)].map((m) => Number(m[0]));
    const words = norm(part.replace(/\b(19|20)\d{2}\b/g, "").replace(/[–—-]/g, " "));
    const model = models
      .filter((m) => {
        const mk = makes.find((x) => x.id === m.makeId);
        return words.includes(norm(m.name)) && (!mk || !makes.some((x) => words.includes(norm(x.name))) || words.includes(norm(mk.name)));
      })
      .sort((a, b) => b.name.length - a.name.length)[0];
    if (!model) {
      unknown.push(part);
      continue;
    }
    const lo = years.length ? Math.min(...years) : -Infinity;
    const hi = years.length ? Math.max(...years) : Infinity;
    for (const v of vehicles) if (v.modelId === model.id && v.year >= lo && v.year <= hi) ids.add(v.id);
  }
  return { ids: [...ids], unknown };
}
