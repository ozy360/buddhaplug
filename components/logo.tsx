import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The logo: the Buddha over the name, made from public/logo.jpeg with the white taken out.
 * Set its height with a class (`h-28`); add `invert` on black.
 * `mark` leaves the name out: just the Buddha, for phones.
 * `inline` is for slim header bars, where the name would be too small to read under the
 * figure: it goes beside it instead (logo-wordmark.png, cut from the same picture, its two lines lined up on the left). Size that one with a text class.
 */
export function Logo({ name = "Buddha Plug", inline = false, mark = false, className, priority }: { name?: string; inline?: boolean; mark?: boolean; className?: string; priority?: boolean }) {
  if (inline) {
    return (
      <span className={cn("inline-flex items-center gap-2", className)}>
        <Image src="/logo-mark.png" alt="" width={160} height={192} priority={priority} className="h-[2.4em] w-auto" />
        <Image src="/logo-wordmark.png" alt={name} width={706} height={313} sizes="100px" priority={priority} className="h-[1.9em] w-auto" />
      </span>
    );
  }
  if (mark) return <Image src="/logo-mark.png" alt={name} width={698} height={832} sizes="200px" priority={priority} className={cn("w-auto self-start", className)} />;
  return <Image src="/logo.png" alt={name} width={706} height={1174} sizes="200px" priority={priority} className={cn("w-auto self-start", className)} />;
}
