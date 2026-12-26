"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

/**
 * Product details sliding up over the shop. The URL is the product's own
 * (/p/slug), so back closes it and a shared link opens the full page.
 * No close button: pull the handle down or tap it, tap outside, or press Escape.
 */
export function ProductPanel({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(true);
  // Next keeps a closed panel's state when you leave the route; reset it so the
  // next tap on the same product slides it open again.
  useEffect(() => () => setOpen(true), []);

  const sheet = useRef<HTMLDivElement>(null);
  const drag = useRef({ from: 0, by: 0, on: false });

  // The same goes for how far it was pulled down: always open in place.
  useLayoutEffect(() => {
    if (open && sheet.current) sheet.current.style.translate = "";
  }, [open]);

  const close = () => {
    if (!open) return;
    setOpen(false);
    // Let the slide-down finish before leaving the route.
    setTimeout(() => router.back(), 200);
  };
  const move = (by: number, follow: boolean) => {
    if (!sheet.current) return;
    sheet.current.style.transition = follow ? "none" : "translate 200ms ease-out";
    sheet.current.style.translate = by ? `0 ${by}px` : "";
  };

  return (
    <Sheet open={open} onOpenChange={(next) => !next && close()}>
      <SheetContent ref={sheet} side="bottom" showCloseButton={false} aria-describedby={undefined} className="gap-0 data-[side=bottom]:h-[92svh] overflow-hidden border-0 bg-background p-0">
        <SheetTitle className="sr-only">Product details</SheetTitle>
        {/* Above the scrolling content, so it never covers it. */}
        <button
          type="button"
          aria-label="Close"
          className="group flex h-9 w-full shrink-0 cursor-grab touch-none items-center justify-center outline-none active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { from: e.clientY, by: 0, on: true };
          }}
          onPointerMove={(e) => {
            if (!drag.current.on) return;
            drag.current.by = Math.max(0, e.clientY - drag.current.from);
            move(drag.current.by, true);
          }}
          onPointerUp={() => {
            drag.current.on = false;
            if (drag.current.by > 80) close();
            else move(0, false);
          }}
          onPointerCancel={() => {
            drag.current = { from: 0, by: 0, on: false };
            move(0, false);
          }}
          onClick={() => {
            // A short pull that sprang back isn't a tap.
            if (drag.current.by < 6) close();
            drag.current.by = 0;
          }}
        >
          <span aria-hidden className="h-1 w-10 rounded-full bg-foreground/25 transition-colors group-hover:bg-foreground/50 group-focus-visible:bg-foreground group-focus-visible:outline-2 group-focus-visible:outline-offset-4" />
        </button>
        <div data-scroll-root className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-[1600px] px-4 pb-10 lg:px-5 lg:pt-1">{children}</div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
