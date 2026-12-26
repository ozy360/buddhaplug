"use client";

import { useEffect, useState } from "react";

/** True while scrolling down, false again on the first scroll up and near the top. */
export function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    // Kept inside the page, so the rubber-band bounce on iPhones doesn't count as scrolling.
    const position = () => Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
    let last = position();
    const onScroll = () => {
      const y = position();
      if (Math.abs(y - last) < 8 && y > 0) return; // a shaky thumb
      setHidden(y > last && y > 80);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return hidden;
}
