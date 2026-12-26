import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductDetail } from "@/components/shop/product-detail";
import { ProductPanel } from "@/components/shop/product-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { getProduct, getProducts, getSettings } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

// Same known slugs as the full product page, so the shell can be prerendered.
export async function generateStaticParams() {
  const products = await getProducts();
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: "__placeholder__" }];
}

// Tapping a product inside the site opens it here, over the page you were on.
// Opening /p/slug directly (a shared link, a refresh) shows the full product page instead.
export default function ProductPanelPage({ params }: Props) {
  return (
    <ProductPanel>
      <Suspense fallback={<PanelSkeleton />}>
        <Details params={params} />
      </Suspense>
    </ProductPanel>
  );
}

async function Details({ params }: Props) {
  const { slug } = await params;
  const [p, settings] = await Promise.all([getProduct(slug), getSettings()]);
  if (!p) notFound();
  return <ProductDetail product={p} settings={settings} panel />;
}

function PanelSkeleton() {
  return (
    <div className="grid gap-x-12 lg:grid-cols-2 xl:gap-x-20">
      <Skeleton className="-mx-4 aspect-square lg:mx-0 lg:aspect-[4/5] lg:max-h-[calc(100svh-7.5rem)] lg:rounded-lg" />
      <div className="w-full space-y-4 pt-6 lg:pt-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}
