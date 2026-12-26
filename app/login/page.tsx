import type { Metadata } from "next";
import { Suspense } from "react";
import { BagSheet } from "@/components/shop/bag-sheet";
import { Footer } from "@/components/shop/footer";
import { Header } from "@/components/shop/header";
import { ShopProviders } from "@/components/shop/providers";
import { getProducts, getSettings } from "@/lib/data";
import { cartThumbs } from "@/lib/format";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

/** Just the form, between the shop's bar and its footer. */
export default async function LoginPage() {
  const [settings, products] = await Promise.all([getSettings(), getProducts()]);
  return (
    <ShopProviders settings={settings}>
      <Header />
      <main className="flex min-h-[80svh] flex-1 flex-col justify-center bg-background px-4 pt-[calc(var(--header-space)+2.5rem)] pb-16 sm:items-center sm:pb-24">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl sm:text-3xl">Sign in</h1>
          {/* The minimum height keeps everything still while the form loads. */}
          <div className="mt-8 min-h-64">
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </main>
      <Footer ask={false} />
      <BagSheet products={cartThumbs(products)} />
    </ShopProviders>
  );
}
