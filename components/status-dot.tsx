import { cn } from "@/lib/utils";

const TONES = { on: "bg-status-on", off: "bg-status-off", paused: "bg-status-paused" };

/** Green: open, live or in stock. Red: closed or sold out. Amber: hidden. Always next to the word that says so. */
export function StatusDot({ tone, className }: { tone: keyof typeof TONES; className?: string }) {
  return <span aria-hidden className={cn("size-2 shrink-0 rounded-full", TONES[tone], className)} />;
}
