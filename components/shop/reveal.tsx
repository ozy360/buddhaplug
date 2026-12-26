"use client";

import { useEffect, useRef } from "react";

/**
 * Slides each descendant marked `data-reveal` into view the first time it
 * scrolls on screen. Items that arrive together are staggered slightly.
 * The hidden starting state lives in globals.css and only applies when
 * scripts run and the visitor hasn't asked for reduced motion.
 */
export function RevealGroup({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
          .forEach((e, i) => {
            const el = e.target as HTMLElement;
            el.style.setProperty("--reveal-delay", `${Math.min(i, 5) * 50}ms`);
            el.dataset.shown = "";
            io.unobserve(el);
          });
      },
      // Everything above the screen counts too: a fast flick or a jump to a section must not leave gaps behind it.
      { rootMargin: "100000px 0px -4% 0px" },
    );
    const watch = () => root.querySelectorAll("[data-reveal]:not([data-shown])").forEach((el) => io.observe(el));
    watch();
    // Children that arrive later (refreshed stock, a new product) must not stay hidden.
    const mo = new MutationObserver(watch);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
