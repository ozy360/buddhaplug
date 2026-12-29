"use client";

import { useSearchParams } from "next/navigation";
import { memo, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatMoney, swapHref } from "@/lib/format";
import { CONDITIONS, estimate, EXTRAS, FIRST_TRADE, storageSizes, type Trade } from "@/lib/trade-in";
import type { Settings, SwapTarget } from "@/lib/types";
import { cn } from "@/lib/utils";
import { estimateMessage } from "@/lib/whatsapp";
import { DeviceList } from "./device-list";
import { useSettings } from "./providers";
import { WhatsAppButton } from "./whatsapp-button";

/**
 * What's my device worth, or what would I add to swap it? A rough figure from lib/trade-in.ts, then
 * everything goes to WhatsApp as one message. Laid out as a ticket: the questions,
 * a tear line, then the sum and one button on the stub. Wide screens lay it on its side,
 * stub on the right, so it all fits on one screen. Swap or sell, and the product wanted, are in the address (`swapHref`), so
 * "Swap yours for this" on a product lands here with it chosen, and a refresh keeps it.
 * `targets`: the phones and laptops in stock, one per storage size.
 */
export function Estimate({ targets }: { targets: SwapTarget[] }) {
  const params = useSearchParams();
  const address = params.toString();
  // A tap shows at once; the address follows a moment later and then says the same.
  const [tapped, setTapped] = useState<{ on: string; mode: "swap" | "sell"; want?: string }>();
  const { mode, want } = tapped?.on === address ? tapped : { mode: params.get("mode") === "sell" ? ("sell" as const) : ("swap" as const), want: params.get("want") ?? undefined };
  const go = (mode: "swap" | "sell", want?: string) => {
    setTapped({ on: address, mode, want });
    window.history.replaceState(null, "", swapHref(mode, want));
  };
  const settings = useSettings();
  const money = (n: number) => formatMoney(n, settings.currency);
  const [trade, setTrade] = useState<Trade>(FIRST_TRADE);
  const set = (change: Partial<Trade>) => setTrade((t) => ({ ...t, ...change }));

  const setModel = (model: string) => {
    // Keeps the same size if the new device comes in it.
    set({ model, storage: Math.max(0, storageSizes(model).indexOf(storageSizes(trade.model)[trade.storage])) });
  };

  const cash = estimate(trade);
  const target = mode === "swap" ? (targets.find((t) => t.id === want) ?? targets[0]) : undefined;
  const difference = target ? target.price - cash : 0;
  const answer =
    cash === 0
      ? { label: "Your device", figure: "Needs a look" }
      : !target
        ? { label: "We'd pay about", figure: money(cash) }
        : { label: difference >= 0 ? "You top up about" : "We pay you about", figure: money(Math.abs(difference)) };

  const condition = CONDITIONS[trade.condition];

  return (
    <div>
      {/* Folder tabs on the ticket's top edge. The chosen one lies over the border, so it opens straight into the ticket. */}
      {targets.length > 0 && (
        <div role="group" aria-label="Sell or swap" className="relative -mb-px flex">
          {(["sell", "swap"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => go(m, want)}
              className="h-9 rounded-t-lg border border-foreground bg-muted px-5 font-medium whitespace-nowrap text-muted-foreground transition-colors relative after:absolute after:inset-x-0 after:-top-2 after:bottom-0 not-first:-ml-px hover:text-foreground focus-visible:-outline-offset-4 aria-pressed:border-b-background aria-pressed:bg-background aria-pressed:text-foreground sm:px-6"
            >
              {m === "swap" ? "Swap" : "Sell for cash"}
            </button>
          ))}
        </div>
      )}
      <div className={cn("rounded-xl border border-foreground bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_22rem]", targets.length > 0 && "rounded-tl-none")}>
        <div className="flex min-w-0 flex-col gap-5 p-4 pb-6 sm:gap-6 sm:p-8">
          <div className="grid gap-5 sm:gap-6 xl:grid-cols-2 xl:gap-x-8">
            {/* First, as it's what they came from a product page for. */}
            {target && (
              <Field id="trade-want" label="What do you want?">
                <Select value={target.id} onValueChange={(id) => go("swap", id)}>
                  <SelectTrigger id="trade-want" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <TargetList targets={targets} currency={settings.currency} />
                </Select>
              </Field>
            )}

            <Field id="trade-model" label={target ? "What are you swapping?" : "What are you selling?"}>
              <Select value={trade.model} onValueChange={setModel}>
                <SelectTrigger id="trade-model" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <DeviceList />
              </Select>
            </Field>

            <Radios label="How much storage?" options={storageSizes(trade.model)} value={trade.storage} onChange={(storage) => set({ storage })} />
          </div>

          {/* The question, and what the chosen answer means: under it on phones, across from it on wider screens. The slider runs below both. */}
          <div className="min-w-0">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <Label htmlFor="trade-condition" className="text-sm leading-5 font-normal">
                What shape is it in?
              </Label>
              <p className="text-sm leading-5 text-muted-foreground">
                <span className="font-medium text-foreground">{condition.label}.</span> {condition.hint}
              </p>
            </div>
            {/* The line, a short upright mark at each of the five stops and the filled part are drawn here; the real slider lies on top with only its handle showing. */}
            <div className="relative">
              <div aria-hidden className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-border">
                <span className="absolute inset-y-0 left-0 bg-foreground" style={{ width: stop(trade.condition) }} />
                {CONDITIONS.map((c, i) => (
                  <span key={c.label} style={{ left: stop(i) }} className={cn("absolute top-1/2 h-3.5 w-0.5 -translate-1/2", i <= trade.condition ? "bg-foreground" : "bg-input")} />
                ))}
              </div>
              {/* Half a handle wider at each end, so the handle's middle reaches the first and last marks. */}
              <div className="relative -mx-3">
                <input
                  id="trade-condition"
                  type="range"
                  min={0}
                  max={CONDITIONS.length - 1}
                  value={trade.condition}
                  onChange={(e) => set({ condition: Number(e.target.value) })}
                  aria-valuetext={`${condition.label}. ${condition.hint}`}
                  className="slider"
                />
              </div>
            </div>
            {/* The words can be tapped too. Screen readers and keyboards use the slider itself. */}
            <div aria-hidden className="relative h-6 text-xs text-muted-foreground">
              {CONDITIONS.map((c, i) => (
                <span
                  key={c.label}
                  style={{ left: stop(i) }}
                  onClick={() => set({ condition: i })}
                  className={cn("absolute cursor-pointer pb-2 whitespace-nowrap", i === CONDITIONS.length - 1 ? "-translate-x-full" : i > 0 && "-translate-x-1/2", i === trade.condition && "font-medium text-foreground")}
                >
                  {c.short ?? c.label}
                </span>
              ))}
            </div>
          </div>

          {/* Rows are taller than their text for easy tapping. */}
          <div role="group" aria-labelledby="trade-extras" className={cn(ROW, "-mb-3")}>
            <p id="trade-extras" className={ROW_LABEL}>
              Tick what&apos;s true
            </p>
            <div className="sm:grid sm:grid-cols-2 sm:gap-x-6 xl:grid-cols-3">
              {EXTRAS.map((x, i) => (
                <label key={x.label} className="flex min-h-11 cursor-pointer items-center gap-2.5">
                  <Checkbox className="size-5 rounded-sm" checked={trade.extras.includes(i)} onCheckedChange={(on) => set({ extras: on ? [...trade.extras, i] : trade.extras.filter((n) => n !== i) })} />
                  {x.label}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* The stub, in grey. Phones: a receipt, the sum last, right above the button. Wide screens: the sum first, the rest at the foot. */}
        <div className="relative">
          <div className="flex h-full flex-col rounded-b-[calc(var(--radius)-1px)] bg-muted p-4 pt-7 sm:p-8 lg:rounded-l-none lg:rounded-r-[calc(var(--radius)-1px)] lg:p-7 xl:p-8">
            <div aria-live="polite" className="flex flex-wrap items-baseline justify-between gap-x-4 max-lg:order-1 max-lg:mt-4 max-lg:border-t max-lg:border-foreground/15 max-lg:pt-4 lg:block">
              <p className="max-lg:font-medium lg:text-muted-foreground">{answer.label}</p>
              <p className="text-2xl leading-tight font-bold tracking-[-0.01em] tabular-nums sm:text-3xl sm:leading-tight lg:mt-1 lg:text-4xl lg:leading-tight">{answer.figure}</p>
            </div>
            <dl className="space-y-2 lg:mt-auto lg:border-t lg:border-foreground/15 lg:pt-4">
              {target && <Line label={target.name} value={money(target.price)} />}
              {target && cash > 0 && <Line label={`Your ${trade.model}`} value={`− ${money(cash)}`} />}
              {!target && <Line label={`${trade.model}, ${storageSizes(trade.model)[trade.storage]}`} value={condition.label} />}
            </dl>
            <div className="mt-5 max-lg:order-2 lg:mt-6">
              <WhatsAppButton size="lg" className="w-full" message={estimateMessage(settings, trade, cash, target)}>
                {target ? "Ask about this swap" : "Send on WhatsApp"}
              </WhatsAppButton>
              <p className="mt-3 text-center text-xs text-pretty text-muted-foreground">A rough guide. Final offer after we see it.</p>
            </div>
          </div>
          {/* The tear line, with half a circle cut out at each end. */}
          <span aria-hidden className="absolute inset-x-5 top-0 border-t border-dashed border-foreground/50 lg:inset-x-auto lg:inset-y-5 lg:left-0 lg:border-t-0 lg:border-l" />
          <span aria-hidden className={cn(NOTCH, "-top-3 -left-3.25 [clip-path:inset(0_0_0_50%)] lg:-top-3.25 lg:-left-3 lg:[clip-path:inset(50%_0_0_0)]")} />
          <span aria-hidden className={cn(NOTCH, "-top-3 -right-3.25 [clip-path:inset(0_50%_0_0)] lg:top-auto lg:right-auto lg:-bottom-3.25 lg:-left-3 lg:[clip-path:inset(0_0_50%_0)]")} />
        </div>
      </div>
    </div>
  );
}

const NOTCH = "absolute size-6 rounded-full border border-foreground bg-background";

// The long list. Kept apart so a tap elsewhere on the ticket doesn't redraw it.
const TargetList = memo(function TargetList({ targets, currency }: { targets: SwapTarget[]; currency: Settings["currency"] }) {
  return (
    <SelectContent>
      {targets.map((t) => (
        <SelectItem key={t.id} value={t.id}>
          {t.name} <span className="text-muted-foreground tabular-nums">{formatMoney(t.price, currency)}</span>
        </SelectItem>
      ))}
    </SelectContent>
  );
});

/** One question, asked in plain words, above its answer. */
const ROW = "grid min-w-0 content-start gap-1.5";
const ROW_LABEL = "text-sm leading-5 font-normal text-foreground";

/** How far along the slider a condition sits. */
const stop = (i: number) => `${(i / (CONDITIONS.length - 1)) * 100}%`;

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className={ROW}>
      <Label htmlFor={id} className={ROW_LABEL}>
        {label}
      </Label>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Plain radio buttons in a row. */
function Radios({ label, options, value, onChange }: { label: string; options: string[]; value: number; onChange: (i: number) => void }) {
  return (
    <div role="radiogroup" aria-labelledby="trade-storage" className={ROW}>
      <p id="trade-storage" className={ROW_LABEL}>
        {label}
      </p>
      <div className="flex flex-wrap justify-between gap-x-3 sm:justify-start sm:gap-x-6">
        {options.map((o, i) => (
          <label key={o} className="flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap sm:gap-2.5">
            <input
              type="radio"
              name="trade-storage"
              value={o}
              checked={i === value}
              onChange={() => onChange(i)}
              className="size-5 shrink-0 cursor-pointer appearance-none rounded-full border border-input bg-background outline-none checked:border-6 checked:border-foreground hover:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            {o}
          </label>
        ))}
      </div>
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4">
      <dt className="min-w-0 text-muted-foreground">{label}</dt>
      <dd className="ml-auto shrink-0 tabular-nums">{value}</dd>
    </div>
  );
}
