import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDb, hasDb } from "./db";
import { ProductModel, SettingsModel, type ProductDoc } from "./models";
import { defaultSettings, fallbackProducts } from "./seed";
import type { Product, Settings } from "./types";

/** Turn a Mongo document into a plain, serialisable Product. */
export function toProduct(d: ProductDoc & { createdAt?: Date }): Product {
  return {
    id: String(d._id),
    slug: d.slug,
    name: d.name,
    brand: d.brand,
    category: d.category as Product["category"],
    condition: d.condition as Product["condition"],
    grade: (d.grade ?? undefined) as Product["grade"],
    battery: d.battery ?? undefined,
    price: d.price,
    stock: d.stock,
    tag: d.tag || undefined,
    specs: d.specs || undefined,
    blurb: d.blurb ?? "",
    colours: (d.colours ?? []).map((c) => ({ name: c.name ?? "", hex: c.hex ?? "#cccccc" })),
    options: (d.options ?? []).map((o) => ({ label: o.label ?? "", add: o.add ?? 0 })),
    media: (d.media ?? []).map((m) => ({
      kind: m.kind as "image" | "video",
      url: m.url,
      key: m.key ?? undefined,
      alt: m.alt ?? undefined,
      poster: m.poster ?? undefined,
    })),
    featured: Boolean(d.featured),
    published: d.published !== false,
    sortOrder: d.sortOrder ?? 0,
    createdAt: (d.createdAt ?? new Date(0)).toISOString(),
  };
}

function toSettings(doc: Record<string, unknown> | null): Settings {
  if (!doc) return defaultSettings;
  const merged = { ...defaultSettings };
  for (const key of Object.keys(defaultSettings) as (keyof Settings)[]) {
    const v = doc[key];
    if (v !== undefined && v !== null) (merged as Record<string, unknown>)[key] = v;
  }
  return JSON.parse(JSON.stringify(merged));
}

// ---------- Public, cached reads (invalidated from the dashboard) ----------

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheLife("days");
  cacheTag("settings");
  if (!hasDb) return defaultSettings;
  await connectDb();
  return toSettings(await SettingsModel.findById("shop").lean());
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  if (!hasDb) return fallbackProducts;
  await connectDb();
  const docs = await ProductModel.find({ published: true }).sort({ sortOrder: 1, createdAt: -1 }).lean<ProductDoc[]>();
  return docs.map(toProduct);
}

export async function getProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", `product:${slug}`);
  if (!hasDb) return fallbackProducts.find((p) => p.slug === slug) ?? null;
  await connectDb();
  const doc = await ProductModel.findOne({ slug, published: true }).lean<ProductDoc>();
  return doc ? toProduct(doc) : null;
}

// ---------- Dashboard reads (uncached, always fresh) ----------

export async function adminListProducts(): Promise<Product[]> {
  if (!hasDb) return fallbackProducts;
  await connectDb();
  const docs = await ProductModel.find().sort({ sortOrder: 1, createdAt: -1 }).lean<ProductDoc[]>();
  return docs.map(toProduct);
}

export async function adminGetProduct(id: string): Promise<Product | null> {
  if (!hasDb || !/^[a-f0-9]{24}$/.test(id)) return null;
  await connectDb();
  const doc = await ProductModel.findById(id).lean<ProductDoc>();
  return doc ? toProduct(doc) : null;
}

export async function adminGetSettings(): Promise<Settings> {
  if (!hasDb) return defaultSettings;
  await connectDb();
  return toSettings(await SettingsModel.findById("shop").lean());
}
