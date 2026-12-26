"use client";

import { useRef, useState } from "react";
import { stockPhoto } from "@/lib/stock-photos";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MediaPlaceholder, MediaView } from "./product-media";
import { Tag } from "./section";

const FRAME = "relative aspect-square overflow-hidden bg-muted after:pointer-events-none after:absolute after:inset-0 after:shadow-(--shadow-edge) lg:rounded-lg lg:after:rounded-lg";
/** The first photo fits the window on wide screens, whatever its height. */
const LEAD = "lg:aspect-[4/5] lg:max-h-[calc(100svh-7.5rem)] lg:w-full";

/**
 * Phones: photos edge to edge, swiped sideways, with a counter.
 * Wide screens: every photo on the page, one large then two across. No arrows
 * or thumbnails to work through.
 */
export function Gallery({ product, colour }: { product: Product; colour?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const media = product.media;

  if (!media.length) {
    return (
      <div className={cn(FRAME, LEAD, "-mx-4 lg:mx-0")}>
        <MediaPlaceholder product={product} colour={colour} sizes="(min-width: 1024px) 65vw, 100vw" priority className="p-[14%] [&_svg]:transition-all [&_svg]:duration-300" />
        {/* Honest about it: the phone they'd get may be another colour or show wear. */}
        {stockPhoto(product) && <Tag className="absolute bottom-3 left-3 bg-card text-foreground">Example photo</Tag>}
      </div>
    );
  }

  return (
    <div className="relative -mx-4 lg:mx-0">
      <ul
        ref={ref}
        onScroll={() => {
          const el = ref.current;
          if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
        // Focusable so the arrow keys can scroll it.
        tabIndex={media.length > 1 ? 0 : undefined}
        aria-label={`${product.name} photos`}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto lg:grid lg:grid-cols-2 lg:gap-3 lg:overflow-visible"
      >
        {media.map((m, i) => (
          <li key={m.url} className={cn(FRAME, "w-full shrink-0 snap-center", (i === 0 || (i === media.length - 1 && i % 2 === 1)) && "lg:col-span-2", i === 0 && LEAD)}>
            <MediaView
              media={m}
              alt={`${product.name}, photo ${i + 1} of ${media.length}`}
              sizes={i === 0 ? "(min-width: 1024px) 65vw, 100vw" : "(min-width: 1024px) 50vw, 100vw"}
              priority={i === 0}
              controls
            />
          </li>
        ))}
      </ul>
      {media.length > 1 && (
        <Tag aria-hidden className="absolute right-3 bottom-3 bg-card text-foreground tabular-nums lg:hidden">
          {index + 1} / {media.length}
        </Tag>
      )}
    </div>
  );
}
