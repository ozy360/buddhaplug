import { MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/data";
import { cn } from "@/lib/utils";
import { questionMessage, waLink } from "@/lib/whatsapp";
import { Container } from "./section";

const FOUR = "text-[7.5rem] leading-none font-bold tracking-[-0.06em] sm:text-[13rem] lg:text-[16rem]";

/** The 404 page, white on black: the Buddha from the logo sits in for the zero. */
export async function NotFoundScreen({ className }: { className?: string }) {
  const settings = await getSettings();
  return (
    <section data-under-bar className={cn("on-dark flex items-center", className)}>
      <Container className="flex flex-col items-center py-14 text-center sm:py-20">
        <p className="flex items-center justify-center gap-2 sm:gap-4">
          <span className="sr-only">404</span>
          <span aria-hidden className={FOUR}>4</span>
          <Image src="/logo-mark.png" alt="" width={698} height={832} sizes="(min-width: 1024px) 230px, (min-width: 640px) 190px, 110px" priority className="h-30 w-auto invert sm:h-52 lg:h-64" />
          <span aria-hidden className={FOUR}>4</span>
        </p>
        <h1 className="mt-8 text-2xl sm:mt-10 sm:text-3xl">Not on the shelf.</h1>
        <p className="mt-3 text-foreground/80 sm:text-lg">It may have sold, or the link is wrong.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Button asChild size="lg">
            <Link href="/shop">Go to the shop</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={waLink(settings.whatsapp, questionMessage(settings))} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden /> Ask us
              <span className="sr-only"> (opens WhatsApp)</span>
            </a>
          </Button>
        </div>
      </Container>
    </section>
  );
}
