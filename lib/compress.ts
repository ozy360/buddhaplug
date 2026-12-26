/** Longest side of a stored photo. Enough for a sharp full-width photo on a phone or laptop. */
const MAX_SIDE = 1600;
/** Aim for this size; quality steps down until the photo fits. */
const TARGET_BYTES = 350 * 1024;
const QUALITY = [0.82, 0.72, 0.6];

/** Shrinks a photo and converts it to WebP in the browser, before it is uploaded. Throws if it can't be read. */
export async function toWebp(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No canvas");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let blob: Blob | undefined;
  for (const quality of QUALITY) {
    blob = await encode(canvas, ctx, quality);
    if (blob.size <= TARGET_BYTES) break;
  }
  canvas.width = canvas.height = 0; // Phones are slow to free canvas memory otherwise.

  // Already a small WebP: keep the original rather than losing quality for nothing.
  if (scale === 1 && file.type === "image/webp" && file.size <= blob!.size) return file;
  return new File([blob!], `${file.name.replace(/\.[^.]+$/, "") || "photo"}.webp`, { type: "image/webp" });
}

async function encode(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, quality: number): Promise<Blob> {
  const native = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", quality));
  if (native?.type === "image/webp") return native;
  // Safari can't write WebP and hands back a PNG, so load an encoder (only there).
  const { default: encodeWebp } = await import("@jsquash/webp/encode");
  const data = await encodeWebp(ctx.getImageData(0, 0, canvas.width, canvas.height), { quality: quality * 100 });
  return new Blob([data], { type: "image/webp" });
}
