import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductJsonLd } from "@/components/shop/json-ld";
import { ProductCard } from "@/components/shop/product-card";
import { ProductDetail } from "@/components/shop/product-detail";
import { GRID, Container, PillLink, SectionHeading } from "@/components/shop/section";
import { Skeleton } from "@/components/ui/skeleton";
import { getProduct, getProducts, getSettings } from "@/lib/data";
import { formatMoney, lowestPrice } from "@/lib/format";
import { PREVIEW, SITE_NAME } from "@/lib/site";
import { stockPhoto } from "@/lib/stock-photos";
import { cn } from "@/lib/utils";

export async function generateStaticParams() {
  const products = await getProducts();
  // Cache Components needs at least one entry; unknown slugs are rendered on demand.
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [p, settings] = await Promise.all([getProduct(slug), getSettings()]);
  if (!p) return { title: "Not found" };
  const condition = p.condition === "new" ? "New" : `Pre-owned, grade ${p.grade ?? ""}`.trim();
  const price = `${p.options.length > 1 ? "from " : ""}${formatMoney(lowestPrice(p), settings.currency)}`;
  const photo = p.media.some((m) => m.kind === "image" || m.poster) || stockPhoto(p);
  return {
    title: p.name,
    description: `${condition}, ${price}. ${p.blurb}`,
    alternates: { canonical: `/p/${p.slug}` },
    // The price is in the title, so it shows in the WhatsApp preview.
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_NG",
      url: `/p/${p.slug}`,
      title: `${p.name}, ${price}`,
      images: [photo ? { url: `/api/og/${p.slug}`, width: PREVIEW.width, height: PREVIEW.height, alt: p.name } : PREVIEW],
    },
  };
}

export default function ProductPage({ params }: PageProps<"/p/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({ params }: Pick<PageProps<"/p/[slug]">, "params">) {
  const { slug } = await params;
  const [p, settings, all] = await Promise.all([getProduct(slug), getSettings(), getProducts()]);
  if (!p) notFound();

  const related = all.filter((x) => x.category === p.category && x.id !== p.id && x.stock > 0).slice(0, 4);

  return (
    <>
      <ProductJsonLd product={p} settings={settings} />
      {/* The photo starts right under the header bar on phones. */}
      <Container className="-mt-3 pb-20 sm:pb-32 lg:mt-4">
        <ProductDetail product={p} settings={settings} />
      </Container>

      {related.length > 0 && (
        <Container className="space-y-4 sm:space-y-5">
          <SectionHeading title="You might also like" link={{ href: `/shop?category=${p.category}`, label: "See all" }} />
          <div className={cn(GRID, "grid-cols-2")}>
            {related.map((r) => (
              <div key={r.id}>
                <ProductCard product={r} currency={settings.currency} sizes="(min-width: 768px) 25vw, 50vw" />
              </div>
            ))}
          </div>
          <PillLink href={`/shop?category=${p.category}`} className="sm:hidden">
            See all
          </PillLink>
        </Container>
      )}
    </>
  );
}

function ProductSkeleton() {
  return (
    <Container className="-mt-3 pb-20 lg:mt-4 grid gap-x-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] xl:gap-x-16">
      <Skeleton className="-mx-4 aspect-square lg:mx-0 lg:aspect-[4/5] lg:max-h-[calc(100svh-7.5rem)] lg:rounded-lg" />
      <div className="w-full space-y-4 pt-6 lg:pt-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-13 w-full" />
      </div>
    </Container>
  );
}
