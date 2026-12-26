import { Container } from "./section";

/** Change this whenever the words on the returns, privacy or terms page change. */
const UPDATED = "25 December 2026";

/** A page of plain text: the short answer first, then the detail under headings. */
export function PolicyPage({ title, summary, children }: { title: string; summary: string; children: React.ReactNode }) {
  return (
    <Container className="grid gap-x-10 gap-y-10 pt-6 sm:pt-10 lg:grid-cols-[1fr_2fr]">
      <div>
        <h1 className="text-2xl sm:text-3xl">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">Updated {UPDATED}</p>
      </div>
      <div className="max-w-2xl">
        <p className="text-xl leading-snug tracking-[-0.01em] text-pretty sm:text-2xl">{summary}</p>
        <div className="mt-10 border-b">{children}</div>
      </div>
    </Container>
  );
}

export function PolicySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t py-6">
      <h2 className="text-xl">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-pretty text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">{children}</div>
    </section>
  );
}
