"use client";

import { MessageCircle } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { defaultSettings } from "@/lib/seed";
import { waLink } from "@/lib/whatsapp";

/**
 * Shown when a page can't load. Customers can still order: the WhatsApp button
 * works without the database, so it uses the number in lib/seed.ts.
 */
export function ErrorScreen({ error, retry, staff = false }: { error: unknown; retry: () => void; staff?: boolean }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[70svh] w-full max-w-[1600px] flex-col items-start justify-center gap-6 px-4 py-20 lg:px-5">
      <div className="max-w-xl space-y-3">
        <h1 className="text-2xl sm:text-4xl">This page didn&apos;t load.</h1>
        <p className="text-muted-foreground">{staff ? "The dashboard couldn't reach the database. Nothing was lost. Try again in a minute." : "It's us, not you. Try again, or tell us what you're after on WhatsApp."}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant={staff ? "default" : "outline"} onClick={() => retry()}>
          Try again
        </Button>
        {!staff && (
          <Button asChild className="order-first">
            <a href={waLink(defaultSettings.whatsapp, `Hi ${defaultSettings.name}, your website isn't loading for me. I'm looking for: `)} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden /> Message us
              <span className="sr-only"> (opens WhatsApp)</span>
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
