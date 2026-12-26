"use client";

import { Accordion as AccordionPrimitive } from "radix-ui";

/** The most asked questions, one open at a time. Rows slide in via the page's RevealGroup. */
export function FaqList({ items }: { items: { q: string; a: React.ReactNode }[] }) {
  return (
    <AccordionPrimitive.Root type="single" collapsible className="border-t">
      {items.map(({ q, a }, i) => (
        <AccordionPrimitive.Item key={q} value={`q${i}`} data-reveal className="group/faq border-b">
          <AccordionPrimitive.Header>
            <AccordionPrimitive.Trigger className="flex w-full items-start gap-4 py-5 sm:py-6 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-8 ">
              <span className="flex-1 text-sm leading-snug font-medium sm:text-base">
                {q}
              </span>
              {/* Plus that turns into a minus. */}
              <span
                aria-hidden
                className="relative grid size-6 shrink-0 place-items-center"
              >
                <span className="absolute h-px w-3.5 bg-current" />
                <span className="absolute h-3.5 w-px bg-current transition-transform duration-300 ease-out group-data-[state=open]/faq:scale-y-0" />
              </span>
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
            <div className="max-w-[65ch] pr-10 pb-6 sm:pb-8 text-sm leading-relaxed text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:no-underline">
              {a}
            </div>
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}
