import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { formatMoney, lowestPrice } from "@/lib/format";
import { HERO_PHOTO } from "@/lib/stock-photos";
import type { Product, Settings } from "@/lib/types";
import { MediaPlaceholder, ProductThumb } from "./product-media";
import { Container, PillLink } from "./section";

/**
 * Full-bleed photo with the copy bottom-left. Shows the product picked in
 * Dashboard → Settings → Home page hero, or the default photo with `pick`, one
 * product to buy, in the corner on wide screens. Starts at
 * the very top, behind the see-through bar (the negative margin takes back --header-space).
 */
export function Hero({ product, pick, settings }: { product?: Product; pick?: Product; settings: Settings }) {
  return (
    <section data-under-bar className="relative isolate -mt-[var(--header-space)] overflow-hidden bg-foreground text-background">
      <div className="absolute inset-0 -z-10">
        <HeroMedia product={product} />
      </div>
      {/* Scrims keep the copy at 4.5:1+ whatever the picture is. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-black/45 via-transparent to-transparent" />

      {/* Behind the top bar. */}
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-56 bg-gradient-to-b from-black/65 to-transparent" />

      <Container className="flex h-[92svh] max-h-[1000px] min-h-[540px] items-end justify-between gap-8 pt-32 pb-6 sm:pb-8">
        <div className="space-y-3">
          {/* On phones the header bar drops the logo, so it sits on the photo, in white, just above the words. */}
          <Logo mark name={settings.name} className="mb-4 h-16 invert sm:hidden" priority />
          {product ? <ProductCopy product={product} settings={settings} /> : <DefaultCopy />}
          <div className="pt-3">
            <PillLink href={product ? `/p/${product.slug}` : "/shop"} className="bg-card text-foreground">
              {product ? "See it" : "Shop now"}
            </PillLink>
          </div>
        </div>
        {!product && pick && <HeroPick product={pick} settings={settings} />}
      </Container>
    </section>
  );
}

/** One product to buy straight from the hero. */
function HeroPick({ product: p, settings }: { product: Product; settings: Settings }) {
  return (
    <Link href={`/p/${p.slug}`} className="group hidden w-60 shrink-0 rounded-lg bg-card p-2 pb-3 text-foreground md:block">
      <span className="relative block aspect-square overflow-hidden rounded-md bg-muted">
        <ProductThumb product={p} sizes="400px" className="transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
      </span>
      <span className="block px-1 pt-3 text-sm">
        <span className="block text-sm leading-snug font-normal">{p.name}</span>
        <span className="text-sm font-bold tabular-nums">{p.options.some((o) => o.add !== 0) && "from "}{formatMoney(lowestPrice(p), settings.currency)}</span>
      </span>
    </Link>
  );
}

const TITLE = "max-w-3xl text-2xl sm:text-4xl";

function HeroMedia({ product }: { product?: Product }) {
  const first = product?.media[0];
  const sizes = "(max-aspect-ratio: 4/3) 101svh, 100vw"; // on tall screens the photo is scaled by height
  if (product && first?.kind === "image") {
    return <Image src={first.url} alt={first.alt || product.name} fill priority sizes={sizes} className="object-cover saturate-[.8]" />;
  }
  if (product && first?.kind === "video") {
    return (
      <video className="h-full w-full object-cover saturate-[.8]" src={first.url} poster={first.poster} autoPlay muted loop playsInline preload="auto" aria-label={first.alt || product.name} />
    );
  }
  if (product) return <MediaPlaceholder product={product} sizes={sizes} priority className="p-[8%]" />;
  return (
    <Image
      src={HERO_PHOTO.src}
      alt="A silver iPhone 18 Pro lying on linen"
      fill
      priority
      sizes={sizes}
      className="object-cover object-[12%_50%] saturate-[.7] sm:object-[50%_38%]"
    />
  );
}

function DefaultCopy() {
  return (
    <>
      <h1 className={TITLE}>Phones and laptops, new and <span className="whitespace-nowrap">pre-owned.</span></h1>
      <p className="text-background/85 sm:text-lg">Order on WhatsApp. Pay when you collect.</p>
    </>
  );
}

function ProductCopy({ product: p, settings }: { product: Product; settings: Settings }) {
  const condition = p.condition === "new" ? "New" : `Pre-owned${p.grade ? `, grade ${p.grade}` : ""}`;
  return (
    <>
      <h1 className={TITLE}>{p.name}</h1>
      <p className="text-background/85">
        <span className="font-medium text-background tabular-nums">
          {p.options.length > 1 ? "From " : ""}
          {formatMoney(lowestPrice(p), settings.currency)}
        </span>
        <span aria-hidden> · </span>
        {condition}
      </p>
    </>
  );
}
