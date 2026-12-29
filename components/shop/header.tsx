"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useRef, useState, useSyncExternalStore, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/logo";
import { useHideOnScroll } from "@/components/use-hide-on-scroll";
import { cn } from "@/lib/utils";
import { questionMessage } from "@/lib/whatsapp";
import { useBag, useSettings } from "./providers";
import { WhatsAppButton } from "./whatsapp-button";

export const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/swap", label: "Sell & Swap" },
  { href: "/#repairs", label: "Repairs" },
  { href: "/#visit", label: "Visit us" },
  { href: "/#faq", label: "FAQ" },
];

export function Wordmark({ className }: { className?: string }) {
  const settings = useSettings();
  return <Logo inline name={settings.name} className={cn("text-sm", className)} priority />;
}

type NavLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/**
 * A link that knows if it's the current page. The address isn't known while a new
 * product's page is being prerendered, so until it is, this is a plain link.
 */
function NavLink(props: NavLinkProps) {
  return (
    <Suspense fallback={<Link {...props} />}>
      <CurrentLink {...props} />
    </Suspense>
  );
}

function CurrentLink(props: NavLinkProps) {
  const pathname = usePathname();
  return <Link {...props} aria-current={pathname === props.href ? "page" : undefined} />;
}

export function Header() {
  const router = useRouter();
  const bag = useBag();
  const settings = useSettings();
  const [menuOpen, setMenuOpen] = useState(false);
  const atTop = useAtTop();
  const hidden = useHideOnScroll();
  // A home-page section picked in the menu: go to it once the menu has closed,
  // otherwise the menu's scroll lock and focus return undo the jump.
  const pendingSection = useRef<string | null>(null);

  return (
    // Across the top: logo, links, then search and cart on the right. Below 1440px (phones, tablets,
    // small laptops) a menu button opens the links from the side. Slides away on the way down the
    // page and back on the way up, or when a keyboard reaches it. See-through with
    // white text over the home page photo, white once scrolled (.top-bar in globals.css).
    // The sticky wrapper takes no height; pages reserve room with --header-space.
    <header className="sticky top-0 z-40 h-0">
      <div data-top={atTop ? "" : undefined} className={cn("top-bar border-b bg-background text-foreground transition-[translate,color,background-color,border-color] duration-300 ease-out has-focus-visible:translate-y-0", hidden && "-translate-y-full")}>
        <div className="mx-auto flex h-16 w-full max-w-[1920px] items-center px-4 lg:px-6">
          <div className="-ml-2.5 flex items-center sm:mr-2 min-[1440px]:hidden">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" className="size-6" aria-hidden>
                    <path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17" />
                  </svg>
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                aria-describedby={undefined}
                className="gap-0 overflow-y-auto p-0 shadow-none data-[side=left]:w-[85vw] data-[side=left]:max-w-sm data-[side=left]:border-r-0"
                onCloseAutoFocus={(e) => {
                  const id = pendingSection.current;
                  if (!id) return;
                  pendingSection.current = null;
                  e.preventDefault();
                  if (window.location.pathname !== "/") return router.push(`/#${id}`);
                  history.replaceState(null, "", `#${id}`);
                  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <nav aria-label="Main" className="flex flex-col px-4 pt-16">
                  {[{ href: "/", label: "Home" }, ...NAV].map((item) => (
                    <NavLink
                      key={item.href}
                      href={item.href}
                      onClick={(e) => {
                        if (item.href.startsWith("/#")) {
                          e.preventDefault();
                          pendingSection.current = item.href.slice(2);
                        }
                        setMenuOpen(false);
                      }}
                      className="flex h-14 shrink-0 items-center border-b text-lg font-title tracking-[-0.01em] hover:font-medium aria-[current=page]:font-medium"
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </nav>
                <div className="mt-auto px-4 pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                  <WhatsAppButton className="w-full" message={questionMessage(settings)}>
                    Chat with us
                  </WhatsAppButton>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <Link href="/" className="hidden shrink-0 items-center sm:flex" aria-label={`${settings.name}, home`}>
            <Wordmark />
          </Link>

          <nav aria-label="Main" className="ml-12 hidden items-center gap-8 min-[1440px]:flex">
            {NAV.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                data-label={item.label}
                // The hidden copy keeps room for the bold label, so the links don't shift on hover or from page to page.
                className="inline-grid after:invisible after:h-0 after:overflow-hidden after:font-medium after:content-[attr(data-label)] hover:font-medium aria-[current=page]:font-medium"
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <Button asChild variant="ghost" size="icon">
              <Link
                href="/shop?focus=search"
                aria-label="Search"
                title="Search"
                onClick={(e) => {
                  // Already on the shop: go to its search box and keep the filters.
                  const box = document.getElementById("shop-search");
                  if (!box) return;
                  e.preventDefault();
                  box.focus();
                }}
              >
                <Search className="size-5" strokeWidth={1.75} aria-hidden />
              </Link>
            </Button>
            <button
              type="button"
              onClick={() => bag.setOpen(true)}
              aria-label={`Cart, ${bag.count} item${bag.count === 1 ? "" : "s"}`}
              className="flex h-11 items-center press rounded-md bg-primary px-4 font-medium text-primary-foreground tabular-nums"
            >
              Cart [{bag.count}]
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

/** True until the page is scrolled. */
function useAtTop() {
  return useSyncExternalStore(
    (changed) => {
      window.addEventListener("scroll", changed, { passive: true });
      return () => window.removeEventListener("scroll", changed);
    },
    () => window.scrollY < 24,
    () => true,
  );
}
