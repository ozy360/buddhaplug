import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalogue } from "@/components/shop/catalogue";
import { ProductCard } from "@/components/shop/product-card";
import { GRID, Container } from "@/components/shop/section";
import { getProducts, getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Shop",
  description: "Phones, laptops, MacBooks and accessories. New and pre-owned, every price listed.",
  // Filtered lists (?category=…) are the same page to Google.
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  return (
    <Container className="pt-6 pb-4 sm:pt-10">
      {/* Filters read the URL, so they stream in; the full list is in the static HTML as a fallback. */}
      <Suspense
        fallback={
          <div>
            <h1 className="text-2xl sm:text-3xl">Shop</h1>
            {/* Room for the search box and categories, so the products don't jump down. */}
            <div aria-hidden className="h-33 sm:h-22" />
            <div className={GRID}>
              {products.map((p) => (
                <div key={p.id}>
                  <ProductCard product={p} currency={settings.currency} />
                </div>
              ))}
            </div>
          </div>
        }
      >
        <Catalogue products={products} currency={settings.currency} />
      </Suspense>
    </Container>
  );
}
