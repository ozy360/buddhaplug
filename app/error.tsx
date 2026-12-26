"use client";

import { ErrorScreen } from "@/components/error-screen";

/** Catches everything below the root layout, including the shop's own header and footer failing. */
export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main>
      <ErrorScreen error={error} retry={retry} />
    </main>
  );
}
