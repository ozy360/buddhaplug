import { ImageIcon } from "lucide-react";
import Image from "next/image";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Small cover photo for lists. The icon means none has been added yet. */
export function ProductPhoto({ media, className, sizes = "52px" }: { media: Product["media"]; className?: string; sizes?: string }) {
  const src = media.find((m) => m.kind === "image")?.url ?? media[0]?.poster;
  return (
    <span className={cn("relative grid size-13 shrink-0 place-items-center overflow-hidden rounded-md bg-muted text-muted-foreground", className)}>
      {src ? <Image src={src} alt="" fill sizes={sizes} className="object-cover" /> : <ImageIcon className="size-4" role="img" aria-label="No photo" />}
    </span>
  );
}
