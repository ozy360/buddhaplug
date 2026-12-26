"use client";

import Link from "next/link";
import { PHOTO_CREDITS } from "@/lib/stock-photos";
import { questionMessage, waLink } from "@/lib/whatsapp";
import { NAV } from "./header";
import { OpenStatus } from "./open-status";
import { useSettings } from "./providers";
import { Container } from "./section";
import { WhatsAppButton } from "./whatsapp-button";

/** "CC BY-SA 4.0" → https://creativecommons.org/licenses/by-sa/4.0/ */
const licenceUrl = (l: string) => `https://creativecommons.org/licenses/${l.replace("CC ", "").toLowerCase().replace(" ", "/")}/`;

const LINKS = [...NAV, { href: "/returns", label: "Returns" }, { href: "/privacy", label: "Privacy" }, { href: "/terms", label: "Terms" }];

/** The question on black, then a pale footer: open or closed and where, the links, the small print. `ask={false}` leaves out the question. */
export function Footer({ ask = true }: { ask?: boolean }) {
  const settings = useSettings();
  const pretty = `+${settings.whatsapp.replace(/^(\d{3})(\d{3})(\d{3})(\d+)$/, "$1 $2 $3 $4")}`;
  const address = settings.address.filter(Boolean);
  return (
    <footer>
      {ask && (
        <div className="on-dark">
          <Container className="flex min-h-80 flex-col items-center justify-center gap-8 py-20 text-center sm:min-h-112">
            <h2 className="text-2xl sm:text-3xl">What are you after?</h2>
            <WhatsAppButton size="lg" message={questionMessage(settings)}>
              Ask on WhatsApp
            </WhatsAppButton>
          </Container>
        </div>
      )}
      <Container className="bg-muted max-w-none">
        {/* Where the shop is on the left, ways to reach it on the right (below, on phones). */}
        <div className="mx-auto flex max-w-[1872px] flex-col justify-between gap-x-16 gap-y-4 pt-12 pb-10 sm:flex-row sm:items-end lg:pt-20 lg:pb-14">
          <div>
            <h3 className="sr-only">Visit</h3>
            <OpenStatus className="min-h-7 text-xl font-title tracking-[-0.01em] sm:min-h-8 sm:text-2xl" />
            {address.length > 0 && <address className="mt-3 max-w-72 leading-relaxed text-muted-foreground not-italic">{address.join(", ")}</address>}
          </div>
          <ul className="flex flex-wrap gap-x-6 sm:-mb-2.5">
            {settings.mapsLink && <OutLink href={settings.mapsLink}>Get directions</OutLink>}
            <OutLink href={waLink(settings.whatsapp, questionMessage(settings))}>
              {pretty}
              <span className="sr-only"> (opens WhatsApp)</span>
            </OutLink>
            {settings.instagram && <OutLink href={`https://instagram.com/${settings.instagram}`}>Instagram</OutLink>}
            {settings.tiktok && <OutLink href={`https://tiktok.com/@${settings.tiktok}`}>TikTok</OutLink>}
          </ul>
        </div>

        {/* Eight links: two columns of four on phones, read downwards; one row on wider screens. */}
        <nav aria-label="Footer" className="mx-auto max-w-[1872px] border-t py-4">
          <ul className="grid grid-flow-col grid-cols-2 grid-rows-4 gap-x-4 sm:flex sm:gap-x-8">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block py-2.5 text-muted-foreground underline-offset-4 max-sm:w-full hover:text-foreground hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mx-auto flex max-w-[1872px] flex-col gap-2 border-t py-5 text-xs text-muted-foreground sm:flex-row sm:flex-wrap sm:justify-between sm:gap-x-8">
          <p>© {settings.name}. Brand and model names belong to their owners.</p>
          <details className="open:basis-full">
            <summary className="cursor-pointer underline-offset-4 hover:underline">Photo credits</summary>
            <ul className="mt-2 space-y-1">
              {PHOTO_CREDITS.map((c) => (
                <li key={c.page}>
                  <a href={c.page} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    {c.title}
                  </a>{" "}
                  by {c.by},{" "}
                  <a href={licenceUrl(c.licence)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    {c.licence}
                  </a>
                  , cropped
                </li>
              ))}
            </ul>
          </details>
        </div>
      </Container>
    </footer>
  );
}

function OutLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <a href={href} target="_blank" rel="noopener noreferrer" className="inline-block py-2.5 underline underline-offset-4 hover:no-underline">
        {children}
      </a>
    </li>
  );
}
