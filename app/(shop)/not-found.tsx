import { NotFoundScreen } from "@/components/shop/not-found-screen";

/** A product that's gone. Runs from the header down into the black footer, so the margins cancel the page's own spacing. */
export default function NotFound() {
  return <NotFoundScreen className="-mt-[var(--header-space)] -mb-20 min-h-svh pt-[var(--header-space)] border-b border-foreground/20 sm:-mb-28" />;
}
