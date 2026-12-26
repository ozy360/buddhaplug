"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { useBag } from "./providers";

const SQUARE =
  "pointer-events-auto absolute right-2 bottom-2 grid size-9 place-items-center rounded-md bg-card text-foreground transition-colors hover:bg-primary hover:text-background after:absolute after:-inset-2 sm:size-10"; // the tap area is larger than the square

/**
 * The white plus button in the corner of a product photo. Nothing to choose: straight into the cart.
 * Storage or colour to choose: opens the product, so nobody orders the wrong one.
 */
export function QuickBuy({ product: p }: { product: Product }) {
  const bag = useBag();
  if (p.stock <= 0) return null;

  if (p.options.length > 1 || p.colours.length > 1) {
    return (
      <Link href={`/p/${p.slug}`} aria-label={`Choose options for ${p.name}`} title="Choose options" className={SQUARE}>
        <Plus className="size-5" strokeWidth={1.75} aria-hidden />
      </Link>
    );
  }
  const option = p.options[0];
  return (
    <button
      type="button"
      aria-label={`Add ${p.name} to cart`}
      title="Add to cart"
      className={SQUARE}
      onClick={() =>
        bag.add({ productId: p.id, slug: p.slug, name: p.name, colour: p.colours[0]?.name, option: option?.label, unitPrice: p.price + (option?.add ?? 0), qty: 1 })
      }
    >
      <Plus className="size-5" strokeWidth={1.75} aria-hidden />
    </button>
  );
}
