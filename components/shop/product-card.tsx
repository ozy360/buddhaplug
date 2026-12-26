import Link from "next/link";
import { formatMoney, lowestPrice, stockLabel } from "@/lib/format";
import type { Product, Settings } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductThumb } from "./product-media";
import { QuickBuy } from "./quick-buy";
import { Tag } from "./section";

/**
 * Comparison details live on the card (condition, grade, battery, storage,
 * price, stock) so shoppers don't have to open every product to compare.
 * `brief` drops the specs line, for the home page.
 */
export function ProductCard({
  product: p,
  currency,
  priority,
  brief = false,
  sizes = "(min-width: 1280px) 25vw, (min-width: 768px) 25vw, (min-width: 640px) 50vw, 100vw",
}: {
  product: Product;
  currency: Settings["currency"];
  priority?: boolean;
  brief?: boolean;
  sizes?: string;
}) {
  const soldOut = p.stock <= 0;
  const hasRange = p.options.length > 1 && p.options.some((o) => o.add !== 0);
  const variants = p.specs ?? (p.options.length > 1 ? p.options.map((o) => o.label).join(", ") : p.options[0]?.label);
  const condition = p.condition === "new" ? "New" : ["Pre-owned", p.grade && `grade ${p.grade}`].filter(Boolean).join(", ");
  const specs = [p.battery && `${p.battery}% battery`, variants].filter(Boolean).join(" · ");
  // One label at most, so the photo stays clear: whatever would change the decision first.
  const label = soldOut ? "Sold out" : p.stock <= 2 ? stockLabel(p.stock) : p.tag;

  return (
    <div className="relative h-full">
      <Link href={`/p/${p.slug}`} className="group flex h-full flex-col">
        <div className={"relative aspect-square overflow-hidden rounded-lg bg-muted after:pointer-events-none after:absolute after:inset-0 after:rounded-lg after:shadow-(--shadow-edge)"}>
          <ProductThumb
            product={p}
            sizes={sizes}
            priority={priority}
            className={cn("transition-transform duration-500 ease-out group-hover:scale-[1.03]", soldOut && "opacity-40 grayscale")}
          />
          {label && <Tag className="absolute top-2.5 left-2.5 bg-card text-foreground">{label}</Tag>}
        </div>
        <div className="flex flex-1 flex-col gap-0.5 pt-3 text-sm leading-snug">
          <h3 className="line-clamp-2 font-normal">{p.name}</h3>
          <div className="flex items-center justify-between gap-2">
            <p className="text-base font-bold whitespace-nowrap tabular-nums sm:text-lg">
              {hasRange && <span className="text-xs font-normal text-muted-foreground sm:text-sm">from </span>}
              {formatMoney(lowestPrice(p), currency)}
            </p>
            {p.colours.length > 1 && (
              <span className="flex gap-1 max-[359px]:hidden" role="img" aria-label={`${p.colours.length} colours`}>
                {p.colours.slice(0, 3).map((c) => (
                  <span key={c.name} className="size-2.5 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.15)]" style={{ background: c.hex }} />
                ))}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{condition}</p>
          {specs && !brief && <p className="line-clamp-1 text-xs text-muted-foreground sm:text-sm">{specs}</p>}
        </div>
      </Link>
      {/* Beside the link, not inside it, but laid over the photo. */}
      <div className={"pointer-events-none absolute inset-x-0 top-0 aspect-square"}>
        <QuickBuy product={p} />
      </div>
    </div>
  );
}
