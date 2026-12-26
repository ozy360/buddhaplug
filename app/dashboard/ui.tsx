import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Page title on the left, main action on the right.
 * A page inside a section shows where it is on the right instead: `crumb` gives "Products / Edit".
 */
export function PageHeader({ title, note, crumb, children }: { title: string; note?: React.ReactNode; crumb?: { href: string; label: string; current: string }; children?: React.ReactNode }) {
  return (
    <header>
      <div className={cn("flex min-h-11 items-center justify-between gap-x-3 gap-y-4", !crumb && "flex-wrap")}>
        <h1 className="min-w-0 text-xl break-words min-[400px]:text-2xl sm:text-3xl">{title}</h1>
        {crumb && (
          <nav aria-label="Breadcrumb" className="shrink-0">
            <ol className="flex items-center gap-2 text-sm text-muted-foreground">
              <li>
                <Link href={crumb.href} className="flex h-11 items-center underline-offset-4 hover:text-foreground hover:underline">
                  {crumb.label}
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-foreground">
                {crumb.current}
              </li>
            </ol>
          </nav>
        )}
        {children}
      </div>
      {note && <p className="mt-2 text-muted-foreground">{note}</p>}
    </header>
  );
}

/** A panel: the page is white too, so a thin outline marks it. */
export const CARD = "rounded-2xl border bg-card";

/** One topic of a form on its own card: what it is on the left, its fields on the right (below, on phones). */
export function FormSection({ title, hint, action, children }: { title: string; hint?: string; /** Sits under the hint. */ action?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className={cn(CARD, "grid gap-5 px-4 py-6 sm:p-8 lg:grid-cols-[1fr_2fr] lg:gap-12")}>
      <div className="space-y-1.5">
        <h2 className="text-lg sm:text-xl">{title}</h2>
        {hint && <p className="max-w-xs text-sm text-pretty text-muted-foreground">{hint}</p>}
        {action && <div className="pt-3">{action}</div>}
      </div>
      {children && <div className="min-w-0">{children}</div>}
    </section>
  );
}

/** Two or three choices as buttons: one tap, nothing to open. */
export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-1">
        {options.map((o) => (
          <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)} className={PILL}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export const PILL = cn(
  "flex h-11 shrink-0 items-center gap-2 rounded-md bg-muted px-4 text-sm whitespace-nowrap",
  "aria-pressed:bg-primary aria-pressed:text-background",
);
