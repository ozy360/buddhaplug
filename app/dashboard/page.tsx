import { ArrowUpRight, Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { adminGetSettings, adminListProducts } from "@/lib/data";
import { formatBytes, formatMoney } from "@/lib/format";
import { requireStaff } from "@/lib/session";
import type { Product, Settings } from "@/lib/types";
import { getStorage, hasUploads } from "@/lib/uploads";
import { cn } from "@/lib/utils";
import { ProductPhoto } from "./product-photo";
import { CARD, PageHeader } from "./ui";
import { StockStepper } from "./widgets";

export default async function OverviewPage() {
  await requireStaff();
  const [products, settings] = await Promise.all([adminListProducts(), adminGetSettings()]);

  const live = products.filter((p) => p.published);
  const soldOut = live.filter((p) => p.stock <= 0);
  const low = live.filter((p) => p.stock > 0 && p.stock <= 2);
  const restock = [...soldOut, ...low];
  const recent = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader title="Overview">
        <Button asChild>
          <Link href="/dashboard/products/new">
            <Plus aria-hidden /> Add product
          </Link>
        </Button>
      </PageHeader>

      <div className="space-y-3 sm:space-y-4">
        {/* Each number opens the list behind it. */}
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <Stat label="Live" value={live.length} filter="live" />
          <Stat label="Sold out" value={soldOut.length} filter="sold-out" alert />
          <Stat label="Running low" value={low.length} filter="low" />
          <Stat label="Hidden" value={products.length - live.length} filter="hidden" />
        </ul>

        {hasUploads && (
          <Suspense fallback={<Skeleton className="h-24 w-full rounded-2xl" />}>
            <Storage />
          </Suspense>
        )}

        {products.length === 0 ? (
          <p className={cn(CARD, "px-4 py-16 text-center text-muted-foreground")}>Nothing here yet. Add your first product.</p>
        ) : (
          <div className={cn("grid grid-cols-1 items-start gap-3 sm:gap-4", restock.length > 0 && "lg:grid-cols-2")}>
            {restock.length > 0 && <ProductList title="Restock" products={restock.slice(0, 5)} more={restock.length > 5 ? "/dashboard/products?filter=restock" : undefined} currency={settings.currency} />}
            <ProductList title="Recent products" products={recent} more="/dashboard/products" currency={settings.currency} />
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, filter, alert }: { label: string; value: number; filter: string; alert?: boolean }) {
  return (
    <li>
      <Link href={`/dashboard/products?filter=${filter}`} className={cn(CARD, "group flex h-26 flex-col justify-between p-4 transition-colors hover:bg-accent sm:h-34 sm:p-5")}>
        <span className="flex items-center justify-between text-sm">
          {label}
          <ArrowUpRight className="size-4 opacity-40 transition-opacity group-hover:opacity-100" aria-hidden />
        </span>
        <span className={cn("text-3xl leading-none font-title tracking-[-0.01em] tabular-nums sm:text-4xl", alert && value > 0 && "text-brand")}>{value}</span>
      </Link>
    </li>
  );
}

/** Products with their stock, changed in place. */
function ProductList({ title, products, more, currency }: { title: string; products: Product[]; more?: string; currency: Settings["currency"] }) {
  return (
    <section className={cn(CARD, "px-4 pt-5 pb-2 sm:px-6 sm:pt-6")}>
      <div className="flex items-center justify-between pb-2">
        <h2 className="text-lg sm:text-xl">{title}</h2>
        {more && (
          <Link href={more} className="relative text-sm text-muted-foreground underline-offset-4 after:absolute after:-inset-3 hover:text-foreground hover:underline">
            See all
          </Link>
        )}
      </div>
      <ul className="divide-y">
        {products.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
            <Link href={`/dashboard/products/${p.id}`} className="group flex min-w-0 flex-1 items-center gap-3">
              <ProductPhoto media={p.media} />
              <span className="min-w-0 text-sm">
                <span className="line-clamp-2 font-medium sm:line-clamp-1 underline-offset-4 group-hover:underline">{p.name}</span>
                <span className="block text-sm text-muted-foreground tabular-nums">{formatMoney(p.price, currency)}</span>
              </span>
            </Link>
            {/* Keyed by stock: a product can be in both lists, and a change in one shows in the other. */}
            <div className="-mr-3">
              <StockStepper key={p.stock} id={p.id} stock={p.stock} name={p.name} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Space the photos take up on UploadThing, against the plan's limit. */
async function Storage() {
  const s = await getStorage();
  const pct = s && s.limit > 0 ? Math.min(100, (s.used / s.limit) * 100) : 0;
  const nearlyFull = pct >= 85;
  return (
    <section aria-labelledby="storage" className={cn(CARD, "space-y-3 p-4 sm:px-6 sm:py-5")}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="storage" className="text-base sm:text-lg">
          Photo storage
        </h2>
        {s && (
          <p className="text-sm text-muted-foreground tabular-nums">
            <span className={nearlyFull ? "text-destructive" : "text-foreground"}>{formatBytes(s.used)}</span> of {formatBytes(s.limit)}, {s.files} {s.files === 1 ? "photo" : "photos"}
          </p>
        )}
      </div>
      {s ? (
        <>
          <div role="progressbar" aria-labelledby="storage" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} className="h-2 overflow-hidden rounded-full bg-muted">
            <div className={`h-full rounded-full ${nearlyFull ? "bg-destructive" : "bg-primary"}`} style={{ width: `max(${pct}%, 8px)` }} />
          </div>
          {nearlyFull && <p className="text-sm text-destructive">{pct >= 100 ? "Full. New photos won't upload" : "Nearly full"}. Delete old products or upgrade UploadThing.</p>}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Couldn&apos;t reach UploadThing. Reload to try again.</p>
      )}
    </section>
  );
}
