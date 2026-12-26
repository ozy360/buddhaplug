// The sections that used to be their own pages (Sell & Swap, Repairs, Visit, FAQ).
// The site is one page now; the nav jumps to these by id. Each says one thing and
// offers one tap; the finer detail lives in the FAQ. `data-reveal` children slide
// in through the RevealGroup around the home page.
import { BatteryLow, Camera, Droplets, Hammer, MessageCircle, Smartphone, Unplug, Volume2, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { OpenHeadline } from "@/components/shop/open-status";
import { Chevron, Container, SECTION, SectionHeading } from "@/components/shop/section";
import { WhatsAppButton } from "@/components/shop/whatsapp-button";
import { FaqList } from "./faq-list";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatMoney } from "@/lib/format";
import { REPAIR_PHOTO, SELL_PHOTO, SWAP_PHOTO, VISIT_PHOTO } from "@/lib/stock-photos";
import type { Settings } from "@/lib/types";
import { cn } from "@/lib/utils";
import { questionMessage, repairMessage, sellMessage, swapMessage, waLink } from "@/lib/whatsapp";

/* ---------------------------------------------------------------- Banners */

/** Two photos side by side, title and button inside. The whole photo is the link. */
export function BannerSection({ settings }: { settings: Settings }) {
  return (
    <section id="sell-swap" className={cn(SECTION, "px-2")}>
      <h2 className="sr-only">Sell or swap</h2>
      <ul className="mx-auto grid max-w-[1904px] gap-2 md:grid-cols-2">
        <Banner href={waLink(settings.whatsapp, sellMessage(settings))} src={SELL_PHOTO} title="Sell it for cash" action="Get a price" />
        <Banner href={waLink(settings.whatsapp, swapMessage(settings))} src={SWAP_PHOTO.src} title="Swap it up" action="Pay the difference" />
      </ul>
    </section>
  );
}

function Banner({ href, src, title, action }: { href: string; src: string; title: string; action: string }) {
  return (
    <li data-reveal>
      <Link href={href} target="_blank" rel="noopener noreferrer" className="group relative isolate flex h-104 flex-col justify-end overflow-hidden rounded-lg bg-foreground p-4 text-white sm:h-[min(75svh,44rem)] sm:p-6">
        <Image src={src} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="-z-10 object-cover saturate-[.7] transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
        <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
        <h3 className="text-2xl font-title tracking-[-0.01em] sm:text-3xl">{title}</h3>
        <span className={cn(buttonVariants(), "mt-4 self-start bg-card text-foreground group-hover:bg-card/85")}>
          {action}
          <Chevron />
        </span>
        <span className="sr-only"> (opens WhatsApp)</span>
      </Link>
    </li>
  );
}

/* -------------------------------------------------------------------- Repairs */

const FAULTS: [string, LucideIcon][] = [
  ["Cracked screen", Smartphone],
  ["Battery drains fast", BatteryLow],
  ["Won't charge", Unplug],
  ["Smashed back", Hammer],
  ["Camera problem", Camera],
  ["Water damage", Droplets],
  ["Sound or mic", Volume2],
  ["Something else", MessageCircle],
];

/** The question on a photo of a broken phone, a tile for each answer beside it (under it on phones). Each opens WhatsApp with that fault written in. */
export function RepairsSection({ settings }: { settings: Settings }) {
  return (
    <Container id="repairs" className={SECTION}>
      <div data-reveal className="grid gap-2 lg:grid-cols-2">
        <div className="relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-lg bg-muted p-4 text-white sm:aspect-[2/1] sm:p-6 lg:aspect-auto lg:min-h-[32rem]">
          <Image src={REPAIR_PHOTO.src} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="-z-10 object-cover object-[60%_40%]" />
          <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
          <h2 className="text-2xl sm:text-3xl">What&apos;s broken?</h2>
          <p className="mt-1.5 text-pretty text-white/90">Tap the problem. You get a price {settings.repairQuoteTime}.</p>
        </div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
          {FAULTS.map(([fault, Icon]) => (
            <li key={fault}>
              <a
                href={waLink(settings.whatsapp, repairMessage(settings, fault === "Something else" ? undefined : fault))}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full flex-col justify-between gap-10 rounded-lg bg-muted p-4 transition-colors hover:bg-primary hover:text-primary-foreground sm:min-h-36 sm:gap-3 lg:min-h-0"
              >
                <Icon className="size-6 shrink-0" strokeWidth={1.5} aria-hidden />
                <span className="leading-tight">{fault}</span>
                <span className="sr-only"> (opens WhatsApp)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Container>
  );
}

/* ---------------------------------------------------------------------- Visit */

export function VisitSection({ settings }: { settings: Settings }) {
  const [street, ...area] = settings.address.filter(Boolean);
  return (
    // One photo filling the screen: are you open, where are you, take me there.
    // The negative scroll margin lets the menu link land with the photo at the very top, under the bar.
    <section id="visit" className={cn(SECTION, "-scroll-mt-[var(--header-space)]")}>
      <div className="relative isolate overflow-hidden bg-foreground text-white">
        <Image src={VISIT_PHOTO} alt="" fill sizes="(max-aspect-ratio: 4/3) 134vh, 100vw" className="-z-10 object-cover object-[22%_50%] saturate-[.6] sm:object-center" />
        <span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.75),rgb(0_0_0/0.1)_40%,rgb(0_0_0/0.15)_55%,rgb(0_0_0/0.85))]" />
        <Container className="flex min-h-svh flex-col justify-between gap-16 pt-24 pb-6 sm:pt-28 sm:pb-10">
          <h2 data-reveal className="max-w-3xl text-2xl sm:text-3xl">
            Test it before you pay.
          </h2>
          <div data-reveal className="flex justify-between gap-6 max-sm:flex-col sm:items-end">
            <div className="space-y-4">
              <OpenHeadline />
              {street && (
                <address className="not-italic">
                  {street}
                  {area.length > 0 && <span className="block text-white/80">{area.join(", ")}</span>}
                </address>
              )}
            </div>
            {settings.mapsLink && (
              <Button asChild className="bg-card text-foreground hover:bg-card/85 max-sm:self-start">
                <a href={settings.mapsLink} target="_blank" rel="noopener noreferrer">
                  Get directions
                  <Chevron />
                </a>
              </Button>
            )}
          </div>
        </Container>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ FAQ */

export function FaqSection({ settings }: { settings: Settings }) {
  const faqs: [string, React.ReactNode][] = [
    ["How do I pay?", "Nothing is charged on the website. Once we've confirmed your order on WhatsApp, you pay when you collect, or by transfer before we send it out."],
    ["How much is delivery?", settings.delivery.map((d) => `${d.label}: ${d.price ? formatMoney(d.price, settings.currency) : "free"} (${d.note.toLowerCase()})`).join(". ") + "."],
    [
      "Can I return something?",
      <>
        Yes, if it&apos;s faulty or not what we described. {settings.returnDays > 0 && `Unopened items can come back within ${settings.returnDays} days too. `}
        <Link href="/returns">Read the returns policy</Link>
      </>,
    ],
    [
      "Do pre-owned devices come with a warranty?",
      settings.warrantyMonths
        ? `Yes, ${settings.warrantyMonths} months on pre-owned phones and laptops for faults that happen on their own. Drops and water aren't covered. Keep your receipt.`
        : "Every pre-owned device is tested before sale. Ask us about cover for a specific device.",
    ],
    [
      "How does swapping work?",
      "Message us your device on WhatsApp for a price, then bring it in. We check it over and take its value off whatever you want from the shop. You pay the difference, or if yours is worth more, we pay you.",
    ],
  ];

  return (
    <Container id="faq" className={SECTION}>
      <div data-reveal>
        <SectionHeading
          title="Quick answers"
          action={
            <WhatsAppButton variant="outline" message={questionMessage(settings)}>
              Ask a question
            </WhatsAppButton>
          }
        />
      </div>
      <div className="mt-4 sm:mt-6">
        <FaqList items={faqs.map(([q, a]) => ({ q, a }))} />
      </div>
    </Container>
  );
}
