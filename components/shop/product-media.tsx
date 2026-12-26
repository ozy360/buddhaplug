import Image from "next/image";
import { cn } from "@/lib/utils";
import { stockPhoto } from "@/lib/stock-photos";
import type { Media, Product } from "@/lib/types";
import { DeviceArt } from "./device-art";

/**
 * Shown until the product's own photos are uploaded: a real photo of that exact
 * iPhone model if there is one, else a drawing. Needs a positioned parent.
 */
export function MediaPlaceholder({
  product,
  colour,
  className,
  sizes = "(min-width: 768px) 33vw, 50vw",
  priority,
}: {
  product: Pick<Product, "name" | "brand" | "category" | "colours">;
  colour?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const photo = stockPhoto(product);
  if (photo) {
    return <Image src={photo} alt={product.name} fill sizes={sizes} priority={priority} className={cn("object-cover saturate-[.85]", className, "p-0")} />;
  }
  return (
    <div className={cn("flex h-full w-full items-center justify-center p-[12%]", className)}>
      <DeviceArt product={product} colour={colour} className="h-full w-full" />
    </div>
  );
}

type MediaProps = {
  media: Media;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Show video controls (product page) or play as a silent loop (cards). */
  controls?: boolean;
};

export function MediaView({ media, alt, sizes, priority, className, controls }: MediaProps) {
  if (media.kind === "video") {
    return (
      <video
        className={cn("h-full w-full object-cover", className)}
        src={media.url}
        poster={media.poster}
        muted
        loop={!controls}
        playsInline
        controls={controls}
        autoPlay={!controls}
        // Don't download the video on slow connections until it's needed.
        preload={controls ? "metadata" : "none"}
        aria-label={media.alt || alt}
      />
    );
  }
  return <Image src={media.url} alt={media.alt || alt} fill sizes={sizes} priority={priority} className={cn("object-cover", className)} />;
}

/** The parts of a product needed to picture it. */
export type ThumbProduct = Pick<Product, "name" | "brand" | "category" | "colours" | "media">;

/** First image (or video poster) for cards; drawn stand-in, in `colour`, if there is none. */
export function ProductThumb({ product, colour, sizes, priority, className }: { product: ThumbProduct; colour?: string; sizes: string; priority?: boolean; className?: string }) {
  const first = product.media[0];
  if (!first) return <MediaPlaceholder product={product} colour={colour} className={className} sizes={sizes} priority={priority} />;
  if (first.kind === "video" && first.poster) {
    return <Image src={first.poster} alt={product.name} fill sizes={sizes} priority={priority} className={cn("object-cover", className)} />;
  }
  return <MediaView media={first} alt={product.name} sizes={sizes} priority={priority} className={className} />;
}
