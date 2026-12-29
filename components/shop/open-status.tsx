"use client";

import { useEffect, useState } from "react";
import { StatusDot } from "@/components/status-dot";
import { openStatus } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useSettings } from "./providers";

/** The visitor's current time, kept fresh. Null until the browser takes over, as the page itself is static. */
function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const t = setInterval(update, 60_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/** One small line: "Open now · until 6:30pm". */
export function OpenStatus({ className }: { className?: string }) {
  const { hours } = useSettings();
  const now = useNow();
  const status = now && openStatus(hours, now);
  return (
    <span className={cn("inline-flex min-h-5 items-center gap-2 text-sm", className)}>
      {status && (
        <>
          <StatusDot tone={status.open ? "on" : "off"} />
          {status.text}
        </>
      )}
    </span>
  );
}

/** The same status, large, over two lines. For dark backgrounds. */
export function OpenHeadline({ className }: { className?: string }) {
  const { hours } = useSettings();
  const now = useNow();
  const status = now && openStatus(hours, now);
  const [state, detail] = status ? status.text.split(" · ") : [];
  return (
    <p className={cn("min-h-[2.4em] text-xl leading-[1.2] font-title tracking-[-0.01em] sm:text-2xl sm:leading-[1.2]", className)}>
      {status && (
        <>
          <span className="flex items-center gap-3">
            {state}
            <StatusDot tone={status.open ? "on" : "off"} className="size-2.5" />
          </span>
          {detail && <span className="block text-background/85">{detail}</span>}
        </>
      )}
    </p>
  );
}
