"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { formatMoney, lowestPrice } from "@/lib/format";
import { ACCESSORY_IDS, CATEGORY_TILES, categoryLabel, inCategory, type Product, type Settings } from "@/lib/types";
import { useHideOnScroll } from "@/components/use-hide-on-scroll";
import { cn } from "@/lib/utils";
import { ProductCard } from "./product-card";
import { useSettings } from "./providers";
import { GRID } from "./section";
import { WhatsAppButton } from "./whatsapp-button";

const SORTS = {
  featured: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  newest: "Newest",
} as const;
type SortKey = keyof typeof SORTS;

const CONDITIONS = [
  { id: "new", label: "New" },
  { id: "pre-owned", label: "Pre-owned" },
] as const;

const PRICES = [
  [0, 100_000],
  [100_000, 500_000],
  [500_000, 1_000_000],
  [1_000_000, Infinity],
] as const;
const priceId = ([lo, hi]: (typeof PRICES)[number]) => `${lo}-${hi === Infinity ? "" : hi}`;

function matches(p: Product, q: string) {
  const hay = [p.name, p.brand, p.specs, p.category, ...p.options.map((o) => o.label), ...p.colours.map((c) => c.name)].join(" ").toLowerCase();
  return q.split(/\s+/).every((word) => hay.includes(word));
}

export function Catalogue({ products, currency }: { products: Product[]; currency: Settings["currency"] }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const settings = useSettings();
  const inputRef = useRef<HTMLInputElement>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const barHidden = useHideOnScroll(); // the same rule as the header bar, so the row below can follow it

  const category = params.get("category") ?? "all";
  const condition = params.get("condition") ?? "all";
  const brandParam = params.get("brand") ?? "";
  const chosenBrands = useMemo(() => brandParam.split(",").filter((b) => b && b !== "all"), [brandParam]);
  const price = PRICES.find((r) => priceId(r) === params.get("price"));
  const inStockOnly = params.get("stock") === "in";
  const sort = (params.get("sort") as SortKey) in SORTS ? (params.get("sort") as SortKey) : "featured";
  const [query, setQuery] = useState(params.get("q") ?? "");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  useEffect(() => {
    if (params.get("focus") === "search") inputRef.current?.focus();
  }, [params]);

  function update(key: string, value: string | null) {
    // Straight to the address bar (Next keeps useSearchParams in step). It's instant, and quick
    // taps can't overwrite each other the way queued navigations do.
    const next = new URLSearchParams(window.location.search);
    next.delete("focus");
    if (!value || value === "all" || (key === "sort" && value === "featured")) next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
  }

  // Keep the search term in the URL (debounced) so results can be shared.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get("q") ?? "") !== query.trim()) update("q", query.trim() || null);
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const { results, brands } = useMemo(() => {
    const tests = {
      category: (p: Product) => category === "all" || inCategory(p.category, category),
      condition: (p: Product) => condition === "all" || p.condition === condition,
      brand: (p: Product) => !chosenBrands.length || chosenBrands.includes(p.brand),
      price: (p: Product) => !price || (lowestPrice(p) >= price[0] && lowestPrice(p) < price[1]),
      stock: (p: Product) => !inStockOnly || p.stock > 0,
      search: (p: Product) => !deferredQuery || matches(p, deferredQuery),
    };
    const list = products.filter((p) => Object.values(tests).every((test) => test(p)));
    if (sort === "price-asc") list.sort((a, b) => lowestPrice(a) - lowestPrice(b));
    if (sort === "price-desc") list.sort((a, b) => lowestPrice(b) - lowestPrice(a));
    if (sort === "newest") list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    // Sold-out items stay visible (useful to know) but sink to the bottom.
    list.sort((a, b) => Number(a.stock <= 0) - Number(b.stock <= 0));

    const names = products.filter((p) => tests.category(p) || chosenBrands.includes(p.brand)).map((p) => p.brand);
    return { results: list, brands: [...new Set(names)].sort() };
  }, [products, category, condition, chosenBrands, price, inStockOnly, sort, deferredQuery]);

  const stocked = useMemo(() => CATEGORY_TILES.filter((c) => products.some((p) => inCategory(p.category, c.id))), [products]);
  // Short prices (₦100K, ₦1M) keep the filter pills small.
  const money = (n: number) => (n >= 1_000_000 ? `${formatMoney(n / 1_000_000, currency)}M` : `${formatMoney(n / 1_000, currency)}K`);
  const priceLabel = ([lo, hi]: (typeof PRICES)[number]) => (lo === 0 ? `Under ${money(hi)}` : hi === Infinity ? `${money(lo)} and up` : `${money(lo)} – ${money(hi)}`);
  const toggleBrand = (b: string) => update("brand", (chosenBrands.includes(b) ? chosenBrands.filter((x) => x !== b) : [...chosenBrands, b]).join(","));

  const chips = [
    ...(condition !== "all" ? [{ label: CONDITIONS.find((c) => c.id === condition)?.label ?? condition, clear: () => update("condition", null) }] : []),
    ...(price ? [{ label: priceLabel(price), clear: () => update("price", null) }] : []),
    ...chosenBrands.map((b) => ({ label: b, clear: () => toggleBrand(b) })),
    ...(inStockOnly ? [{ label: "In stock", clear: () => update("stock", null) }] : []),
  ];
  const clearFilters = () => ["condition", "price", "brand", "stock"].forEach((key) => update(key, null));

  // Every choice is the same pill: tap to pick, tap again to undo.
  const filterGroups = (
    <div className="space-y-6">
      {/* The sort menu sits beside the search box on larger screens. */}
      <FilterGroup label="Sort by" className="lg:hidden">
        {Object.entries(SORTS).map(([k, label]) => (
          <Pill key={k} active={sort === k} onClick={() => update("sort", k)}>
            {label}
          </Pill>
        ))}
      </FilterGroup>
      <FilterGroup label="Condition">
        {CONDITIONS.map((c) => (
          <Pill key={c.id} active={condition === c.id} onClick={() => update("condition", condition === c.id ? null : c.id)}>
            {c.label}
          </Pill>
        ))}
        <Pill active={inStockOnly} onClick={() => update("stock", inStockOnly ? null : "in")}>
          In stock
        </Pill>
      </FilterGroup>
      <FilterGroup label="Price">
        {PRICES.filter((r) => products.some((p) => lowestPrice(p) >= r[0] && lowestPrice(p) < r[1])).map((r) => (
          <Pill key={r[0]} active={price === r} onClick={() => update("price", price === r ? null : priceId(r))}>
            {priceLabel(r)}
          </Pill>
        ))}
      </FilterGroup>
      {brands.length > 1 && (
        <FilterGroup label="Brand">
          {brands.map((b) => (
            <Pill key={b} active={chosenBrands.includes(b)} onClick={() => toggleBrand(b)}>
              {b}
            </Pill>
          ))}
        </FilterGroup>
      )}
    </div>
  );

  function pickCategory(id: string) {
    update("category", id);
    // Picked from the pinned row, half way down: start the new list from its top.
    if (topRef.current && topRef.current.getBoundingClientRect().top < 0) topRef.current.scrollIntoView({ behavior: "instant" });
  }

  return (
    <div ref={topRef}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl sm:text-3xl">{category === "all" ? "Shop" : (CATEGORY_TILES.find((c) => c.id === category)?.label ?? categoryLabel(category))}</h1>
          <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
            {results.length} {results.length === 1 ? "product" : "products"}
          </p>
        </div>
        <div className="flex gap-2">
          <label className="relative flex-1 sm:w-80">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              ref={inputRef}
              id="shop-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="pr-11 pl-10 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="absolute top-1/2 right-0 grid size-11 -translate-y-1/2 place-items-center" aria-label="Clear search">
                <X className="size-4" />
              </button>
            )}
          </label>
          <Select value={sort} onValueChange={(v) => update("sort", v)}>
            <SelectTrigger
              className="hidden w-52 px-4 lg:flex"
              aria-label="Sort by"
            >
              <SelectValue>{SORTS[sort]}</SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              {Object.entries(SORTS).map(([k, label]) => (
                <SelectItem key={k} value={k}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Dialog open={filtersOpen} onOpenChange={setFiltersOpen}>
            <DialogTrigger asChild>
              <button type="button" className="relative -mr-3 grid size-11 shrink-0 place-items-center rounded-md hover:text-muted-foreground" aria-label={chips.length ? `Filters, ${chips.length} in use` : "Filters"} title="Filters">
                <SlidersHorizontal className="size-5" strokeWidth={1.5} aria-hidden />
                {chips.length > 0 && (
                  <span aria-hidden className="absolute top-0 right-0 grid size-5 place-items-center rounded-full bg-primary text-xs text-background tabular-nums">
                    {chips.length}
                  </span>
                )}
              </button>
            </DialogTrigger>
            <DialogContent
              aria-describedby={undefined}
              showCloseButton={false}
              // Focus the pop-up itself, so no pill opens with a focus ring on it.
              onOpenAutoFocus={(e) => {
                e.preventDefault();
                (e.currentTarget as HTMLElement).focus();
              }}
              className="flex max-h-[88svh] flex-col gap-0 overflow-hidden p-0 ring-0 sm:max-w-md"
            >
              <div className="flex items-center justify-between pt-3 pr-3 pl-5 sm:pl-6">
                <DialogTitle className="text-xl font-title tracking-[-0.01em]">Filters</DialogTitle>
                <DialogClose asChild>
                  <Button variant="ghost" size="icon" aria-label="Close">
                    <X aria-hidden />
                  </Button>
                </DialogClose>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-6 sm:px-6">{filterGroups}</div>
              <div className="flex gap-2 px-5 pb-5 sm:px-6 sm:pb-6">
                {chips.length > 0 && (
                  <Button variant="ghost" onClick={clearFilters}>
                    Clear
                  </Button>
                )}
                <Button className="max-sm:ml-auto sm:flex-1" onClick={() => setFiltersOpen(false)}>
                  Show {results.length} {results.length === 1 ? "product" : "products"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Categories stay pinned while the list scrolls: under the header bar, or at the very top while that is hidden. */}
      <div
        className={cn(
          "sticky z-30 -mx-4 mt-3 border-b bg-background px-4 transition-[top] duration-300 ease-out sm:mt-6 lg:-mx-6 lg:px-6",
          barHidden ? "top-0" : "top-16",
        )}
      >
        <div className="no-scrollbar -mx-4 flex gap-6 overflow-x-auto px-4 lg:-mx-6 lg:px-6" role="group" aria-label="Category">
          {[{ id: "all", label: "All" }, ...stocked].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id || (c.id === "accessories" && ACCESSORY_IDS.includes(category))}
              onClick={() => pickCategory(c.id)}
              className="relative my-1.5 h-11 shrink-0 whitespace-nowrap text-muted-foreground transition-colors after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 hover:text-foreground focus-visible:-outline-offset-2 aria-pressed:text-foreground aria-pressed:after:bg-foreground"
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
      {chips.length > 0 && (
        <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Filters in use">
          {chips.map((c) => (
            <li key={c.label}>
              <button
                type="button"
                onClick={c.clear}
                aria-label={`Remove filter: ${c.label}`}
                className="flex h-9 items-center gap-2 rounded-md bg-muted px-3.5 text-sm transition-colors hover:bg-accent"
              >
                {c.label}
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
          <li>
            <button type="button" onClick={clearFilters} className="h-9 px-1 text-sm underline underline-offset-4 hover:no-underline">
              Clear all
            </button>
          </li>
        </ul>
      )}

      {results.length ? (
        <>
          <div className={cn(GRID, "mt-4 sm:mt-6")}>
            {results.map((p, i) => (
              <div key={p.id}>
                <ProductCard product={p} currency={currency} priority={i < 4} sizes="(min-width: 768px) 25vw, (min-width: 640px) 50vw, 100vw" />
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-col items-start gap-5 rounded-lg bg-muted px-5 py-8 sm:mt-20 sm:flex-row sm:items-center sm:justify-between sm:px-10">
            <div>
              <h2 className="text-xl sm:text-2xl">Can&apos;t find it?</h2>
              <p className="mt-1 text-foreground/75">Tell us what you&apos;re after. We can usually get it.</p>
            </div>
            <WhatsAppButton message={`Hi ${settings.name}, do you have ${query.trim() || "something I couldn't find on the site"}?`}>Ask us</WhatsAppButton>
          </div>
        </>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-4 rounded-lg bg-muted px-6 py-20 sm:mt-6 text-center">
          <h2 className="text-2xl">Not on the shelf yet</h2>
          <p className="max-w-sm text-muted-foreground">Not on the site doesn&apos;t mean we can&apos;t get it. Tell us what you&apos;re after.</p>
          <WhatsAppButton message={`Hi ${settings.name}, do you have ${query.trim() || "something I couldn't find on the site"}?`}>Ask us on WhatsApp</WhatsAppButton>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <fieldset className={className}>
      <legend className="mb-2.5 text-sm text-muted-foreground">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Pill({ active, ...props }: React.ComponentProps<"button"> & { active: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className="h-11 shrink-0 rounded-md border bg-card px-4 text-sm whitespace-nowrap transition-colors hover:bg-muted aria-pressed:bg-primary aria-pressed:text-background"
      {...props}
    />
  );
}
