import { BagSheet } from "@/components/shop/bag-sheet";
import { Footer } from "@/components/shop/footer";
import { Header } from "@/components/shop/header";
import { ShopProviders } from "@/components/shop/providers";
import { getProducts, getSettings } from "@/lib/data";
import { cartThumbs } from "@/lib/format";

export default async function ShopLayout({ children, modal }: LayoutProps<"/">) {
  const [settings, products] = await Promise.all([getSettings(), getProducts()]);
  return (
    <ShopProviders settings={settings}>
      <a href="#main" className="sr-only z-50 bg-primary px-4 py-2 text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <Header />
      <main id="main" className="relative z-10 flex-1 bg-background pt-[var(--header-space)] pb-20 sm:pb-28">
        {children}
      </main>
      <Footer />
      <BagSheet products={cartThumbs(products)} />
      {modal}
    </ShopProviders>
  );
}
