import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-[1920px] px-4 lg:px-6", className)} {...props} />;
}

/** Space between home page sections. */
export const SECTION = "mt-20 sm:mt-32";

/** Product tiles: one across on phones, two on large phones, four on wide screens. */
export const GRID = "grid gap-x-2 gap-y-8 sm:grid-cols-2 md:grid-cols-4 md:gap-y-12";

/** The small › that ends a button or caption. */
export function Chevron() {
  return (
    <svg viewBox="0 0 6 10" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-2.5! w-1.5! shrink-0" aria-hidden>
      <path d="m1 1 4 4-4 4" />
    </svg>
  );
}

/** Caption under a picture: underlined, with a chevron. Sits inside the link (`group`). */
export function Caption({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 text-sm", className)}>
      <span className="min-w-0 truncate pb-1.5 -mb-1.5 underline decoration-1 underline-offset-4 group-hover:decoration-2">{children}</span>
      <Chevron />
    </span>
  );
}

/** Black button that is a link, as wide as its label. */
export function PillLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Button asChild className={className}>
      <Link href={href}>
        {children}
        <Chevron />
      </Link>
    </Button>
  );
}

/** Small label on a photo. Dark unless given a colour. */
export function Tag({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("inline-block rounded-sm bg-foreground px-1.5 py-1 text-xs leading-none text-background", className)} {...props} />;
}

/**
 * The heading on the left and one action on the right.
 * On phones a `link` is hidden here: put a <PillLink className="sm:hidden"> after the content,
 * so products come first.
 */
export function SectionHeading({
  title,
  intro,
  link,
  action,
  className,
}: {
  title: React.ReactNode;
  intro?: React.ReactNode;
  link?: { href: string; label: string };
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-6 gap-y-4", className)}>
      <div className="max-w-5xl space-y-1">
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        {intro && <p className="text-pretty text-muted-foreground">{intro}</p>}
      </div>
      {link ? (
        <Link href={link.href} className="group shrink-0 max-sm:hidden">
          <Caption>{link.label}</Caption>
        </Link>
      ) : action}
    </div>
  );
}
