"use client";

import { ErrorScreen } from "@/components/error-screen";

/** One shop page failed: the header, cart and footer stay in place around this. */
export default function ShopError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} />;
}
