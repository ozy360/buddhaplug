import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FeaturedProducts } from "@/components/shop/featured-products";
import { Hero } from "@/components/shop/hero";
import { BannerSection, FaqSection, RepairsSection, VisitSection } from "@/components/shop/home-sections";
import { StoreJsonLd } from "@/components/shop/json-ld";
import { RevealGroup } from "@/components/shop/reveal";
import { Caption, Container, SECTION } from "@/components/shop/section";
import { getProducts, getSettings } from "@/lib/data";
import { CATEGORY_TILES } from "@/lib/types";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  const inStock = products.filter((p) => p.stock > 0);
  // Newest first, after any product switched to "Feature on the home page" in the dashboard.
  const latest = [...inStock].sort((a, b) => Number(b.featured) - Number(a.featured) || b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
  const all = inStock.length > 1 ? `Shop all ${inStock.length}` : "Visit the shop";
  const heroProduct = settings.heroProduct ? products.find((p) => p.id === settings.heroProduct) : undefined;

  return (
    <>
      <StoreJsonLd settings={settings} />
      <Hero product={heroProduct} pick={latest[0]} settings={settings} />

      {/* Everything below slides in, child by child, as it reaches the screen.
          The hero doesn't: it has to paint at once. */}
      <RevealGroup>
        {/* Categories: phones swipe; wider screens show all six. */}
        <Container className={SECTION}>
          <h2 className="sr-only">Categories</h2>
          <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto overscroll-x-contain px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-y-8 sm:px-0 lg:grid-cols-6">
            {CATEGORY_TILES.map((t) => (
              <li key={t.id} data-reveal className="w-[62vw] max-w-64 shrink-0 snap-start sm:w-auto sm:max-w-none">
                <Link href={`/shop?category=${t.id}`} className="group block">
                  <span className="relative block aspect-square overflow-hidden rounded-lg bg-muted">
                    <Image src={t.image} alt="" fill sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 62vw" className="object-cover saturate-[.8] transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
                  </span>
                  <Caption className="pt-3 text-muted-foreground group-hover:text-foreground">{`Shop ${t.label.toLowerCase()}`}</Caption>
                </Link>
              </li>
            ))}
          </ul>
        </Container>

        {latest.length > 0 && <FeaturedProducts products={latest} currency={settings.currency} all={all} />}

        <BannerSection settings={settings} />
        <RepairsSection settings={settings} />
        <VisitSection settings={settings} />
        <FaqSection settings={settings} />
      </RevealGroup>
    </>
  );
}
