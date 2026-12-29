import type { Metadata } from "next";
import { Suspense } from "react";
import { Estimate } from "@/components/shop/estimate";
import { getProducts } from "@/lib/data";
import { swapTargets } from "@/lib/format";

export const metadata: Metadata = {
  title: "Swap or sell",
  description: "See what your phone or laptop is worth, or what you'd add to swap it for one in the shop.",
  alternates: { canonical: "/swap" },
};

// Heading and ticket. Phones: the ticket is tall. Wide screens: it lies on its side.
export default async function SwapPage() {
  const products = await getProducts();
  return (
    <div className="mx-auto w-full max-w-[1320px] space-y-6 px-4 pt-6 sm:px-8 sm:pt-12 lg:space-y-8 lg:px-12">
      <header>
        <h1 className="text-3xl leading-[1.1] text-balance sm:text-5xl sm:leading-[1.05]">Sell it for cash, or swap it up.</h1>
        <p className="mt-3 max-w-[52ch] text-pretty text-muted-foreground sm:mt-4 sm:text-base">
          See what your phone or laptop is worth before you leave the house.
        </p>
      </header>

      <div>
        {/* What's chosen is in the address, which is only known in the browser. */}
        <Suspense fallback={<div className="min-h-[57rem] rounded-xl border border-foreground bg-background lg:min-h-[35rem]" />}>
          <Estimate targets={swapTargets(products)} />
        </Suspense>
      </div>
    </div>
  );
}
