"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/app/actions/auth";
import { Logo } from "@/components/logo";
import { useHideOnScroll } from "@/components/use-hide-on-scroll";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/products", label: "Products" },
  { href: "/dashboard/settings", label: "Settings" },
];

const LINK = "flex h-11 items-center text-sm decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline";

export function DashboardNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const hidden = useHideOnScroll();
  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));

  return (
    // The shop's own bar. Desktop: the dashboard's sections in it. Phones: only the menu
    // button; the bar slides away on the way down the page and back on the way up.
    <header className={cn("sticky top-0 z-30 border-b bg-background px-4 transition-[translate] duration-300 ease-out has-focus-visible:translate-y-0 sm:px-6 md:translate-y-0 lg:px-8", hidden && "-translate-y-full")}>
      <div className="mx-auto flex h-16 max-w-6xl items-center">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="-ml-2.5 md:hidden" aria-label="Open menu">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" className="size-6" aria-hidden>
                <path d="M3.5 8.5h17M3.5 15.5h17" />
              </svg>
            </Button>
          </SheetTrigger>
          {/* The same side menu as the shop's (components/shop/header.tsx). */}
          <SheetContent side="left" aria-describedby={undefined} className="gap-0 overflow-y-auto p-0 shadow-none data-[side=left]:w-[85vw] data-[side=left]:max-w-sm data-[side=left]:border-r-0">
            <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
            <nav aria-label="Dashboard" className="flex flex-col px-4 pt-16">
              {ITEMS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(href) ? "page" : undefined}
                  className="flex h-14 shrink-0 items-center border-b text-lg font-title tracking-[-0.01em] decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline"
                >
                  {label}
                </Link>
              ))}
              <button type="button" onClick={() => signOut()} className="flex h-14 shrink-0 items-center text-lg font-title tracking-[-0.01em] text-muted-foreground hover:text-foreground">
                Sign out
              </button>
            </nav>
            <div className="mt-auto px-4 pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <Button asChild className="w-full">
                <Link href="/dashboard/products/new" onClick={() => setOpen(false)}>
                  <Plus aria-hidden /> Add product
                </Link>
              </Button>
            </div>
          </SheetContent>
        </Sheet>

        <Link href="/dashboard" aria-label="Dashboard home" className="flex items-center max-md:hidden">
          <Logo inline className="text-sm" />
        </Link>

        <nav aria-label="Dashboard" className="ml-10 hidden items-center gap-6 md:flex">
          {ITEMS.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={LINK}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-6 md:flex">
          <button type="button" onClick={() => signOut()} className={LINK}>
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
