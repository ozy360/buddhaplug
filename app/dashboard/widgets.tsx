"use client";

import { Minus, Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updateStock } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

const STEP = "grid size-11 place-items-center rounded-full transition-colors hover:bg-muted disabled:opacity-25 [&_svg]:size-4";

/** Quick +/- stock control so the vendor can update counts from a phone in seconds. */
export function StockStepper({ id, stock: initial, name }: { id: string; stock: number; name: string }) {
  const [stock, setStock] = useState(initial);
  const [pending, start] = useTransition();
  const save = (next: number) => {
    if (next < 0) return;
    const prev = stock;
    setStock(next);
    start(async () => {
      const res = await updateStock(id, next);
      if (!res.ok) {
        setStock(prev);
        toast.error(res.error);
      }
    });
  };
  return (
    <div className="inline-flex shrink-0 items-center" aria-busy={pending}>
      <button type="button" className={STEP} aria-label={`One less ${name}`} disabled={stock <= 0} onClick={() => save(stock - 1)}>
        <Minus aria-hidden />
      </button>
      {/* Filled: sold out. Outlined: one or two left. */}
      <span
        className={cn("grid h-7 min-w-7 place-items-center rounded-full px-1.5 text-sm font-medium tabular-nums", stock <= 0 ? "bg-brand text-brand-foreground" : stock <= 2 && "border border-foreground")}
        aria-live="polite"
        aria-label={`${name} stock`}
      >
        {stock}
      </span>
      <button type="button" className={STEP} aria-label={`One more ${name}`} onClick={() => save(stock + 1)}>
        <Plus aria-hidden />
      </button>
    </div>
  );
}
