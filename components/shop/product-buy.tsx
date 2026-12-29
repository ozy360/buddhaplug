"use client";

import { Check, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { StatusDot } from "@/components/status-dot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { canSwapFor, formatMoney, stockLabel, swapHref, swapTargetId } from "@/lib/format";
import { categoryLabel, type Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { productMessage, swapMessage, waLink } from "@/lib/whatsapp";
import { Gallery } from "./gallery";
import { useBag, useSettings } from "./providers";
import { WhatsAppButton } from "./whatsapp-button";

const SWAP = "inline-flex min-h-11 items-center font-medium underline underline-offset-4 hover:no-underline";

const noop = () => () => {};

/**
 * Gallery + buying column. They share the chosen colour, so the drawn device
 * (shown until real photos exist) changes colour with the swatch.
 * The details (`children`, server-rendered) fold away under the buttons. On wide screens
 * whichever column is shorter stays in view while the other scrolls past.
 */
export function ProductView({ product: p, children, panel = false }: { product: Product; children?: React.ReactNode; panel?: boolean }) {
  const settings = useSettings();
  const bag = useBag();
  const money = (n: number) => formatMoney(n, settings.currency);
  const [colourIdx, setColourIdx] = useState(0);
  const [optionIdx, setOptionIdx] = useState(0);
  const [added, setAdded] = useState(false);
  // Full product link for the WhatsApp message (the origin is only known in the browser).
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => process.env.NEXT_PUBLIC_SITE_URL ?? "");
  const url = `${origin}/p/${p.slug}`;

  const pin = panel ? "lg:top-0" : "lg:top-20"; // under the header bar, or at the top of the panel

  const colour = p.colours[colourIdx];
  const option = p.options[optionIdx];
  const price = p.price + (option?.add ?? 0);
  const soldOut = p.stock <= 0;
  const facts = [
    p.grade && { value: `Grade ${p.grade}`, label: p.grade === "A" ? "Close to new" : "Light wear" },
    p.battery && { value: `${p.battery}%`, label: "Battery" },
    p.condition === "pre-owned" && settings.warrantyMonths > 0 && { value: `${settings.warrantyMonths} month${settings.warrantyMonths === 1 ? "" : "s"}`, label: "Warranty" },
  ].filter((f) => !!f);
  const hasPriceSteps = p.options.some((o) => o.add !== 0);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(t);
  }, [added]);

  const message = productMessage(p, { colour: colour?.name, option: option?.label, price, url }, settings);
  const summary = [p.name, option?.label, colour?.name].filter(Boolean).join(" · ");
  const addToBag = () => {
    bag.add({ productId: p.id, slug: p.slug, name: p.name, colour: colour?.name, option: option?.label, unitPrice: price, qty: 1 });
    setAdded(true);
  };
  const soldOutMessage = `Hi ${settings.name}, the ${summary} shows as sold out. Will you get more in?\n${url}`;

  return (
    <div className="grid grid-cols-1 gap-x-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] lg:items-start xl:gap-x-16">
      <div className={cn("min-w-0 lg:sticky", pin)}>
        <Gallery product={p} colour={colour?.hex} />
      </div>

      <div className={cn("min-w-0 space-y-6 pt-6 sm:space-y-7 lg:sticky lg:pt-2", pin)}>
        <div>
          {/* In the panel you've just come from the list, so the way back to it is left out. */}
          {!panel && (
            <p className="mb-1.5 text-sm text-muted-foreground">
              <Link href={`/shop?category=${p.category}`} className="underline-offset-4 hover:text-foreground hover:underline">
                {categoryLabel(p.category)}
              </Link>
            </p>
          )}
          {/* The badge stays level with the first line when a long name wraps. */}
          <div className="flex items-start gap-2.5">
            <h1 className="min-w-0 text-xl leading-snug sm:text-2xl sm:leading-snug">{p.name}</h1>
            <Badge variant="secondary" className="mt-0.5 h-6 shrink-0 px-2.5 text-xs font-medium sm:mt-1">
              {p.condition === "new" ? "New" : "Pre-owned"}
            </Badge>
          </div>
          {/* The price, and across from it: can I have it? Green means yes, red means sold out. */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <p className="text-3xl leading-none font-bold tracking-[-0.01em] tabular-nums sm:text-4xl sm:leading-none" aria-live="polite">
              {money(price)}
            </p>
            <p className="flex items-center gap-2 text-sm whitespace-nowrap">
              <StatusDot tone={soldOut ? "off" : "on"} />
              {stockLabel(p.stock)}
            </p>
          </div>
          {p.blurb && <p className="mt-4 max-w-[55ch] leading-relaxed text-pretty text-muted-foreground">{p.blurb}</p>}
        </div>

        {/* What people ask first about a used phone. One grey panel to read; the white outlined boxes below are for tapping. */}
        {facts.length > 0 && (
          <dl className="flex rounded-lg bg-muted px-4 py-4 sm:px-5">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-1 flex-col-reverse justify-end">
                <dt className="text-xs text-muted-foreground sm:text-sm">{f.label}</dt>
                <dd className="font-medium whitespace-nowrap tabular-nums sm:text-lg">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {/* What to choose, last before the buttons. Label and choice on one line, the boxes or dots with it. */}
        {p.colours.length > 0 && (
          <fieldset className="flex items-center justify-between gap-4">
            <legend className="sr-only">Colour</legend>
            <p className="text-sm">
              <span className="block text-muted-foreground">Colour</span>
              <span className="font-medium">{colour?.name}</span>
            </p>
            <div className="-mr-2 flex flex-wrap justify-end">
              {p.colours.map((c, i) => (
                <button key={c.name} type="button" aria-pressed={i === colourIdx} aria-label={c.name} title={c.name} onClick={() => setColourIdx(i)} className="group grid size-11 place-items-center rounded-full">
                  <span
                    className="size-7 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.15)] ring-foreground ring-offset-3 ring-offset-background group-aria-pressed:ring-1"
                    style={{ background: c.hex }}
                  />
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {/* Each size shows its own price, so nobody has to tap to compare. */}
        {p.options.length > 1 && (
          <fieldset>
            <legend className="mb-2 text-sm text-muted-foreground">{p.category === "phones" || p.category === "laptops" ? "Storage" : "Option"}</legend>
            <div className={cn("grid gap-2", p.options.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
              {p.options.map((o, i) => (
                <button
                  key={o.label}
                  type="button"
                  aria-pressed={i === optionIdx}
                  onClick={() => setOptionIdx(i)}
                  className="min-h-14 rounded-lg border border-input bg-card px-3 py-2.5 text-left transition-[border-color,box-shadow] hover:border-foreground aria-pressed:border-foreground aria-pressed:shadow-[inset_0_0_0_1px_var(--foreground)] sm:px-4"
                >
                  <span className="block font-medium">{o.label}</span>
                  {hasPriceSteps && <span className="block text-xs text-muted-foreground tabular-nums sm:text-sm">{money(p.price + o.add)}</span>}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="space-y-2">
          {soldOut ? (
            <WhatsAppButton size="lg" className="sm:w-full" message={soldOutMessage}>
              Ask when it&apos;s back
            </WhatsAppButton>
          ) : (
            // Side by side. On phones each is only as wide as its label.
            <div className="flex flex-wrap gap-2 sm:*:flex-auto">
              <WhatsAppButton size="lg" className="h-13 max-sm:px-4" message={message}>
                Order on WhatsApp
              </WhatsAppButton>
              <Button size="lg" variant="outline" className="h-13 max-sm:px-4 max-sm:[&_svg]:hidden" onClick={addToBag}>
                {added ? (
                  <>
                    <Check /> Added to cart
                  </>
                ) : (
                  <>
                    <ShoppingBag /> Add to cart
                  </>
                )}
              </Button>
            </div>
          )}
          {(p.category === "phones" || p.category === "laptops") &&
            (canSwapFor(p) ? (
              <Link className={SWAP} href={swapHref("swap", swapTargetId(p.id, optionIdx))}>
                Swap yours for this
              </Link>
            ) : (
              <a className={SWAP} href={waLink(settings.whatsapp, swapMessage(settings, p.name))} target="_blank" rel="noopener noreferrer">
                Swap yours for this
                <span className="sr-only"> (opens WhatsApp)</span>
              </a>
            )
          )}
        </div>

        <div className="border-t">{children}</div>
      </div>
    </div>
  );
}
