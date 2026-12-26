"use client";

import { Minus, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { formatMoney } from "@/lib/format";
import { describeItem, orderMessage } from "@/lib/whatsapp";
import { ProductThumb, type ThumbProduct } from "./product-media";
import { useBag, useSettings } from "./providers";
import { WhatsAppButton } from "./whatsapp-button";

// Taller than the grey box they sit in, for an easy tap.
const STEP = "grid h-11 w-8 place-items-center disabled:opacity-30 [&_svg]:size-3.5";

/**
 * Checkout without a form: the whole order goes to WhatsApp as one message.
 * Collection, delivery and payment are agreed in the chat. As wide as the menu.
 * Everything scrolls except the total and the button, so both are always in reach.
 * `products` pictures each line by product id.
 */
export function BagSheet({ products }: { products: Record<string, ThumbProduct> }) {
  const bag = useBag();
  const settings = useSettings();
  const money = (n: number) => formatMoney(n, settings.currency);
  const close = () => bag.setOpen(false);

  return (
    <Sheet open={bag.open} onOpenChange={bag.setOpen}>
      <SheetContent
        side="right"
        showCloseButton={false}
        aria-describedby={undefined}
        // Focus the cart itself, so nothing opens with a focus ring on it.
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        className="gap-0 p-0 shadow-none outline-none data-[side=right]:w-[85vw] data-[side=right]:max-w-sm data-[side=right]:border-l-0"
      >
        <div className="flex h-16 shrink-0 items-center justify-between pr-1 pl-4">
          <div className="flex items-baseline gap-2.5">
            <SheetTitle className="text-xl font-title tracking-[-0.01em]">Cart</SheetTitle>
            {bag.count > 0 && (
              <p className="text-sm text-muted-foreground tabular-nums">
                {bag.count} {bag.count === 1 ? "item" : "items"}
              </p>
            )}
          </div>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" aria-label="Close">
              <X aria-hidden />
            </Button>
          </SheetClose>
        </div>

        {bag.items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-5 pb-24">
            <p className="text-muted-foreground">Nothing in here yet.</p>
            <Button asChild onClick={close}>
              <Link href="/shop">Go to the shop</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4">
              <ul aria-label="Items in your cart" className="divide-y">
                {bag.items.map((item, i) => {
                  const product = products[item.productId];
                  const choice = [item.option, item.colour].filter(Boolean).join(", ");
                  return (
                    <li key={`${item.productId}-${item.option}-${item.colour}`} className="flex gap-3 py-4 first:pt-2 sm:gap-4">
                      <Link href={`/p/${item.slug}`} onClick={close} tabIndex={-1} aria-hidden className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted sm:size-24">
                        {product && <ProductThumb product={product} colour={product.colours.find((c) => c.name === item.colour)?.hex} sizes="192px" />}
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 text-sm leading-snug">
                        <div className="flex items-start justify-between gap-1">
                          <div className="min-w-0 pt-0.5">
                            <Link href={`/p/${item.slug}`} onClick={close} className="line-clamp-2 underline-offset-4 hover:underline">
                              {item.name}
                            </Link>
                            {choice && <p className="mt-0.5 text-muted-foreground">{choice}</p>}
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${describeItem(item)}`}
                            title="Remove"
                            onClick={() => bag.remove(i)}
                            className="-mt-2.5 -mr-3.5 grid size-11 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground"
                          >
                            <Trash2 className="size-4" strokeWidth={1.5} aria-hidden />
                          </button>
                        </div>
                        {/* How many on the left, what they come to on the right. Small phones have no room for both: the price goes on top. */}
                        <div className="flex flex-wrap-reverse items-center justify-between gap-x-2 gap-y-2.5 max-[374px]:flex-col-reverse max-[374px]:flex-nowrap max-[374px]:items-start">
                          <div className="flex h-8 items-center rounded-md bg-muted">
                            <button type="button" className={STEP} aria-label={`One fewer ${describeItem(item)}`} disabled={item.qty <= 1} onClick={() => bag.setQty(i, item.qty - 1)}>
                              <Minus aria-hidden />
                            </button>
                            <span className="w-5 text-center tabular-nums" aria-live="polite">
                              {item.qty}
                            </span>
                            <button type="button" className={STEP} aria-label={`One more ${describeItem(item)}`} disabled={item.qty >= 10} onClick={() => bag.setQty(i, item.qty + 1)}>
                              <Plus aria-hidden />
                            </button>
                          </div>
                          <p className="text-base leading-tight font-bold tabular-nums">{money(item.unitPrice * item.qty)}</p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mx-4 shrink-0 border-t pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <p className="flex items-baseline justify-between gap-4">
                <span className="text-sm text-muted-foreground">Total</span>
                <span className="text-2xl leading-none font-bold tracking-[-0.01em] tabular-nums" aria-live="polite">
                  {money(bag.subtotal)}
                </span>
              </p>
              <WhatsAppButton size="lg" className="mt-4 w-full" message={orderMessage(bag.items, settings)}>
                Order on WhatsApp
              </WhatsAppButton>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
