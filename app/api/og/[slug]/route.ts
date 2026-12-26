import sharp from "sharp";
import { getProduct } from "@/lib/data";
import { PREVIEW, SITE_URL } from "@/lib/site";
import { stockPhoto } from "@/lib/stock-photos";

/**
 * A product's picture for link previews. WhatsApp wants a small JPEG and product
 * photos are stored as WebP, so this converts the cover photo: whole phone in
 * frame, on the shop's grey. Falls back to the general preview.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProduct(slug).catch(() => null);
  const src = p && (p.media.find((m) => m.kind === "image")?.url ?? p.media[0]?.poster ?? stockPhoto(p));
  if (src) {
    try {
      const res = await fetch(new URL(src, SITE_URL), { signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const jpeg = await sharp(Buffer.from(await res.arrayBuffer()))
          .rotate()
          .resize(PREVIEW.width, PREVIEW.height, { fit: "contain", background: "#ffffff" })
          .flatten({ background: "#ffffff" })
          .jpeg({ quality: 80 })
          .toBuffer();
        return new Response(new Uint8Array(jpeg), {
          headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
        });
      }
    } catch (err) {
      console.error(`Couldn't make the preview picture for ${slug}:`, err);
    }
  }
  return Response.redirect(new URL(PREVIEW.url, SITE_URL), 302);
}
