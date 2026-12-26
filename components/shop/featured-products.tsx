import Link from "next/link";
import { formatMoney, lowestPrice, stockLabel } from "@/lib/format";
import type { Product, Settings } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductThumb } from "./product-media";
import { QuickBuy } from "./quick-buy";
import { Caption, Container, PillLink, SECTION } from "./section";

type Props = { products: Product[]; currency: Settings["currency"]; all: string };

/**
 * Up to four products. Phones swipe through them. On wide screens four are placed unevenly,
 * two large and two small, with the shop button filling the gap under the first; with fewer than
 * four they sit in a plain row.
 */
export function FeaturedProducts({ products, currency, all }: Props) {
  const uneven = products.length === 4;
  const [a, b, c, d] = products;
  const card = (p: Product, photo: string, sizes: string) => <Card key={p.id} product={p} currency={currency} photo={photo} sizes={sizes} />;
  return (
    <Container className={SECTION}>
      <h2 data-reveal className="mb-5 text-2xl sm:mb-6 sm:text-3xl">Latest products</h2>
      <ul className={cn("no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto overscroll-x-contain px-4", uneven ? "lg:hidden" : "lg:mx-0 lg:grid lg:grid-cols-3 lg:px-0")}>
        {products.map((p) => (
          <li key={p.id} data-reveal className="w-[80vw] max-w-96 shrink-0 snap-start lg:w-auto lg:max-w-none">
            {card(p, "aspect-square", "(min-width: 1024px) 33vw, 80vw")}
          </li>
        ))}
      </ul>

      {uneven && (
        <div className="hidden grid-cols-12 gap-x-2 lg:grid">
          <div className="col-span-5 flex flex-col justify-between gap-24">
            <div data-reveal>{card(a, "aspect-square", "42vw")}</div>
            <div data-reveal>
              <PillLink href="/shop">{all}</PillLink>
            </div>
          </div>
          <div className="col-span-6 col-start-7 space-y-16">
            <div data-reveal className="pl-[16.7%]">{card(b, "aspect-[4/3]", "42vw")}</div>
            <div data-reveal className="grid grid-cols-2 gap-x-2">
              {card(c, "aspect-square", "25vw")}
              {card(d, "aspect-square", "25vw")}
            </div>
          </div>
        </div>
      )}

      <div data-reveal className={cn("mt-8 sm:mt-12", uneven && "lg:hidden")}>
        <PillLink href="/shop">{all}</PillLink>
      </div>
    </Container>
  );
}

function Card({ product: p, currency, photo, sizes }: { product: Product; currency: Settings["currency"]; photo: string; sizes: string }) {
  const from = p.options.length > 1 && p.options.some((o) => o.add !== 0);
  const facts = [p.condition === "new" ? "New" : "Pre-owned", p.grade && `Grade ${p.grade}`, p.stock <= 2 && stockLabel(p.stock)].filter(Boolean).join(" · ");
  return (
    <div className="relative">
      <Link href={`/p/${p.slug}`} className="group block">
        <span className={cn("relative block overflow-hidden rounded-lg bg-muted", photo)}>
          <ProductThumb product={p} sizes={sizes} className="transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
        </span>
        <span className="flex items-baseline justify-between gap-4 pt-3 pr-2">
          <Caption className="min-w-0">{p.name}</Caption>
          <span className="shrink-0 text-sm font-bold tabular-nums">
            {from && "from "}
            {formatMoney(lowestPrice(p), currency)}
          </span>
        </span>
        <span className="mt-0.5 block text-xs text-muted-foreground sm:text-sm">{facts}</span>
      </Link>
      <div className={cn("pointer-events-none absolute inset-x-0 top-0", photo)}>
        <QuickBuy product={p} />
      </div>
    </div>
  );
}
