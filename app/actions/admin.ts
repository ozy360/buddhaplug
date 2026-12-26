"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { ProductModel, SettingsModel } from "@/lib/models";
import { requireStaff } from "@/lib/session";
import { deleteUploads } from "@/lib/uploads";
import type { Media } from "@/lib/types";
import { productSchema, settingsSchema } from "@/lib/validation";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string; fieldErrors?: Record<string, string> };

function fieldErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".");
    out[key] ??= issue.message;
  }
  return out;
}

function mediaKeys(media: Pick<Media, "key">[] | undefined) {
  return new Set((media ?? []).map((m) => m.key).filter((k): k is string => Boolean(k)));
}

async function removeFiles(keys: Iterable<string>) {
  await deleteUploads(keys);
}

export async function saveProduct(id: string | null, values: unknown): Promise<ActionResult> {
  await requireStaff();
  const parsed = productSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Some fields need fixing.", fieldErrors: fieldErrors(parsed.error) };
  }
  await connectDb();
  const data = parsed.data;

  // Two products with the same name: the second gets -2 on its web address, and so on.
  if (!id) {
    const base = data.slug.slice(0, 95);
    for (let n = 2; await ProductModel.exists({ slug: data.slug }); n++) data.slug = `${base}-${n}`;
  }

  const clash = await ProductModel.findOne({ slug: data.slug, ...(id ? { _id: { $ne: id } } : {}) }).lean();
  if (clash) return { ok: false, error: "That web address is taken.", fieldErrors: { slug: "Another product already uses this." } };

  const unset = { grade: data.grade ? undefined : 1, battery: data.battery ? undefined : 1, tag: data.tag ? undefined : 1, specs: data.specs ? undefined : 1 };
  const $unset = Object.fromEntries(Object.entries(unset).filter(([, v]) => v));

  let savedId = id;
  let oldSlug: string | undefined;
  if (id) {
    const before = await ProductModel.findById(id).lean();
    if (!before) return { ok: false, error: "This product no longer exists." };
    oldSlug = before.slug;
    await ProductModel.updateOne({ _id: id }, { $set: data, ...(Object.keys($unset).length ? { $unset } : {}) });
    const kept = mediaKeys(data.media as Media[]);
    await removeFiles([...mediaKeys(before.media as Media[])].filter((k) => !kept.has(k)));
  } else {
    const created = await ProductModel.create(data);
    savedId = String(created._id);
  }

  updateTag("products");
  updateTag(`product:${data.slug}`);
  if (oldSlug && oldSlug !== data.slug) updateTag(`product:${oldSlug}`);
  return { ok: true, id: savedId ?? undefined };
}

export async function updateStock(id: string, stock: number): Promise<ActionResult> {
  await requireStaff();
  const parsed = z.number().int().min(0).max(100000).safeParse(stock);
  if (!parsed.success) return { ok: false, error: "Stock must be 0 or more." };
  await connectDb();
  const doc = await ProductModel.findByIdAndUpdate(id, { $set: { stock: parsed.data } }).lean();
  if (!doc) return { ok: false, error: "This product no longer exists." };
  updateTag("products");
  updateTag(`product:${doc.slug}`);
  return { ok: true };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  await requireStaff();
  await connectDb();
  const doc = await ProductModel.findByIdAndDelete(id).lean();
  if (!doc) return { ok: false, error: "This product no longer exists." };
  await removeFiles(mediaKeys(doc.media as Media[]));
  updateTag("products");
  updateTag(`product:${doc.slug}`);
  return { ok: true };
}

export async function saveSettings(values: unknown): Promise<ActionResult> {
  await requireStaff();
  const parsed = settingsSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Some fields need fixing.", fieldErrors: fieldErrors(parsed.error) };
  }
  await connectDb();
  await SettingsModel.updateOne({ _id: "shop" }, { $set: parsed.data }, { upsert: true });
  updateTag("settings");
  return { ok: true };
}
