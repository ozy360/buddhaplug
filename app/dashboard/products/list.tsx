"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { StatusDot } from "@/components/status-dot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatMoney } from "@/lib/format";
import { CATEGORIES, type Product, type Settings } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductPhoto } from "../product-photo";
import { CARD, PILL } from "../ui";
import { StockStepper } from "../widgets";

type Filter = "all" | "live" | "hidden" | "sold-out" | "low" | "restock" | "no-photos";
const FILTERS: { id: Filter; label: string; test: (p: Product) => boolean }[] = [
  { id: "all", label: "All", test: () => true },
  { id: "live", label: "Live", test: (p) => p.published },
  { id: "hidden", label: "Hidden", test: (p) => !p.published },
  { id: "sold-out", label: "Sold out", test: (p) => p.published && p.stock <= 0 },
  { id: "low", label: "Running low", test: (p) => p.published && p.stock > 0 && p.stock <= 2 },
  // Both of the above, for the overview's "See all"; no button of its own.
  { id: "restock", label: "Restock", test: (p) => p.published && p.stock <= 2 },
  { id: "no-photos", label: "No photos", test: (p) => p.published && p.media.length === 0 },
];

const SORTS: { id: string; label: string; compare?: (a: Product, b: Product) => number }[] = [
  { id: "shop", label: "Shop order" },
  { id: "newest", label: "Newest", compare: (a, b) => b.createdAt.localeCompare(a.createdAt) },
  { id: "stock", label: "Lowest stock", compare: (a, b) => a.stock - b.stock },
  { id: "price-down", label: "Highest price", compare: (a, b) => b.price - a.price },
  { id: "price-up", label: "Lowest price", compare: (a, b) => a.price - b.price },
  { id: "name", label: "Name A–Z", compare: (a, b) => a.name.localeCompare(b.name) },
];
const PAGE_SIZE = 20;

/** The catalogue as cards: search, filter, sort, change stock in place. */
export function ProductList({ products, currency, initialFilter }: { products: Product[]; currency: Settings["currency"]; initialFilter: string }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>(() => FILTERS.find((f) => f.id === initialFilter)?.id ?? "all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("shop");
  const [page, setPage] = useState(0);

  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f.id, products.filter(f.test).length])), [products]);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    const test = FILTERS.find((f) => f.id === filter)!.test;
    const list = products.filter(
      (p) => test(p) && (category === "all" || p.category === category) && (!term || `${p.name} ${p.brand} ${p.specs ?? ""}`.toLowerCase().includes(term)),
    );
    const compare = SORTS.find((o) => o.id === sort)?.compare;
    return compare ? [...list].sort(compare) : list;
  }, [products, q, filter, category, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const visible = rows.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  // Any change to what's shown goes back to the first page.
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(0);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-2">
        <div className="relative w-full sm:w-auto sm:max-w-sm sm:flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input type="search" placeholder="Search" value={q} onChange={(e) => reset(setQ)(e.target.value)} className="rounded-md pl-10" aria-label="Search products" />
        </div>
        <Select value={category} onValueChange={reset(setCategory)}>
          <SelectTrigger className="min-w-0 flex-1 rounded-md px-4 sm:w-44 sm:flex-none" aria-label="Category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="all">Categories</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={reset(setSort)}>
          <SelectTrigger className="min-w-0 flex-1 rounded-md px-4 sm:w-44 sm:flex-none" aria-label="Sort by">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {SORTS.map((o) => (
              <SelectItem key={o.id} value={o.id}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0" role="group" aria-label="Show">
        {/* Filters that would show nothing are left out. */}
        {FILTERS.filter((f) => f.id === "all" || f.id === filter || (counts[f.id] > 0 && f.id !== "restock")).map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => reset(setFilter)(f.id)} className={PILL}>
            {f.label}
            <span className="tabular-nums opacity-60">{counts[f.id]}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className={cn(CARD, "px-6 py-16 text-center text-muted-foreground")}>
          {products.length === 0 ? "Nothing here yet. Add your first product." : "No products match. Try another search or filter."}
        </p>
      ) : (
        <ul aria-label="Products" className="grid gap-2 sm:gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((p) => (
            // The name's link covers the whole card; the stock buttons and the arrow sit above it.
            <li key={p.id} className={cn(CARD, "group relative flex min-w-0 gap-4 p-3 max-[359px]:gap-3 transition-colors hover:border-input")}>
              <ProductPhoto media={p.media} className="size-24 rounded-lg max-[359px]:size-16 sm:size-28" sizes="112px" />
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2 pt-1">
                  <Link
                    href={`/dashboard/products/${p.id}`}
                    className="line-clamp-2 leading-snug underline-offset-4 group-hover:underline after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
                  >
                    {p.name}
                  </Link>
                  {/* Hidden products aren't on the shop. */}
                  {p.published && (
                    <Button asChild variant="ghost" size="icon" className="relative z-10 -mt-2 -mr-1 shrink-0 max-md:hidden" aria-label={`View ${p.name} in the shop`}>
                      <a href={`/p/${p.slug}`} target="_blank" rel="noopener noreferrer">
                        <ArrowUpRight />
                      </a>
                    </Button>
                  )}
                </div>
                <p className="mt-0.5 text-base font-bold tabular-nums">{formatMoney(p.price, currency)}</p>
                <div className="mt-auto flex items-center justify-between gap-2 text-sm">
                  <Status product={p} />
                  <div className="relative z-10 -mr-1 -mb-1">
                    <StockStepper key={p.stock} id={p.id} stock={p.stock} name={p.name} />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Footer: count and pages */}
      <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
        <p className="tabular-nums">
          {rows.length === 0 ? "0 products" : `${current * PAGE_SIZE + 1}–${current * PAGE_SIZE + visible.length} of ${rows.length}`}
        </p>
        {pages > 1 && (
          <div className="flex items-center gap-2">
            <span className="tabular-nums">
              Page {current + 1} of {pages}
            </span>
            <Button variant="outline" size="icon" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)}>
              <ChevronLeft />
            </Button>
            <Button variant="outline" size="icon" aria-label="Next page" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
              <ChevronRight />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function Status({ product: p }: { product: Product }) {
  const [label, tone] = !p.published ? (["Hidden", "paused"] as const) : p.stock <= 0 ? (["Sold out", "off"] as const) : (["Live", "on"] as const);
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <StatusDot tone={tone} />
      {label}
    </span>
  );
}
