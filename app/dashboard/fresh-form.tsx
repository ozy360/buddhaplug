"use client";

import { Fragment, useEffect, useState } from "react";

/**
 * Next keeps a page you leave in memory, with whatever was typed in it. This starts its form
 * again on the way out, so "Add product" always opens empty and Cancel really drops the changes.
 */
export function FreshForm({ children }: { children: React.ReactNode }) {
  const [visit, setVisit] = useState(0);
  useEffect(() => () => setVisit((n) => n + 1), []);
  return <Fragment key={visit}>{children}</Fragment>;
}
