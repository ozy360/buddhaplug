import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardNav } from "./nav";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | Dashboard" }, robots: { index: false } };

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      {/* The nav reads the URL to highlight the current page, so it streams in. */}
      <Suspense fallback={<div className="h-16 border-b bg-background" />}>
        <DashboardNav />
      </Suspense>
      {/* Outlined cards on white; inside them, lines only between rows. */}
      <main className="flex-1 px-4 pt-6 pb-16 sm:px-6 md:pt-10 lg:px-8">
        <div className="mx-auto max-w-6xl">
          {/* Each page checks the session and reads the database per request; its
              loading.tsx shows a skeleton straight away, on first load and on navigation. */}
          {children}
        </div>
      </main>
    </div>
  );
}
