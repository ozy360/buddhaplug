"use client";

import { ErrorScreen } from "@/components/error-screen";
import { fontClasses } from "./fonts";
import "./globals.css";

/** Last resort, when even the root layout fails. Replaces the whole document, so it brings its own styles. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className={`${fontClasses} antialiased`}>
      <body>
        <title>Something went wrong | Buddha Plug</title>
        <main>
          <ErrorScreen error={error} retry={retry} />
        </main>
      </body>
    </html>
  );
}
