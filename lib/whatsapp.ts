/**
 * Every customer contact goes through WhatsApp. These helpers build wa.me links
 * with the message already written, so the vendor knows exactly what the
 * customer wants before replying. Nothing is sent until the customer taps send.
 */
import { formatMoney } from "./format";
import { CONDITIONS, EXTRAS, storageSizes, type Trade } from "./trade-in";
import type { Product, Settings, SwapTarget } from "./types";

export function waLink(number: string, text?: string) {
  const base = `https://wa.me/${number.replace(/\D/g, "")}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export type LineItem = {
  productId: string;
  slug: string;
  name: string;
  colour?: string;
  option?: string;
  unitPrice: number;
  qty: number;
};

export function describeItem(i: Pick<LineItem, "name" | "colour" | "option">) {
  return [i.name, i.option, i.colour].filter(Boolean).join(" · ");
}

export function productMessage(
  p: Pick<Product, "name" | "condition" | "grade" | "battery">,
  choice: { colour?: string; option?: string; price: number; url: string },
  settings: Settings,
) {
  const details = [choice.option, choice.colour].filter(Boolean).join(", ");
  const condition =
    p.condition === "pre-owned"
      ? ` (pre-owned${p.grade ? `, grade ${p.grade}` : ""}${p.battery ? `, ${p.battery}% battery` : ""})`
      : " (new)";
  return [
    `Hi ${settings.name}, is this still available?`,
    "",
    `${p.name}${details ? ` – ${details}` : ""}${condition}`,
    `Price on the site: ${formatMoney(choice.price, settings.currency)}`,
    choice.url,
  ].join("\n");
}

/** Collection, delivery and payment are agreed in the chat, so the total is for the items only. */
export function orderMessage(items: LineItem[], settings: Settings) {
  const money = (n: number) => formatMoney(n, settings.currency);
  return [
    `Hi ${settings.name}, I'd like to order:`,
    items.map((i) => `• ${i.qty} × ${describeItem(i)} – ${money(i.unitPrice * i.qty)}`).join("\n"),
    `Total: ${money(items.reduce((s, i) => s + i.unitPrice * i.qty, 0))}`,
  ].join("\n\n");
}

export function swapMessage(settings: Settings, towards?: string) {
  return `Hi ${settings.name}, I'd like to swap my device${towards ? ` towards the ${towards}` : ""}.\n\nMy device:\nStorage:\nCondition:\n\n(I'll send a few photos.)`;
}

/** From the estimate panel: the device, and what the site worked out for it. */
export function estimateMessage(settings: Settings, trade: Trade, cash: number, target?: SwapTarget) {
  const money = (n: number) => formatMoney(n, settings.currency);
  const difference = target ? target.price - cash : 0;
  const result = !cash
    ? "Site estimate: needs a look"
    : !target
      ? `Site estimate: about ${money(cash)}`
      : difference >= 0
        ? `Site estimate: I add about ${money(difference)}`
        : `Site estimate: you pay me about ${money(-difference)}`;
  return [
    `Hi ${settings.name}, I'd like to ${target ? "swap my device" : "sell my device for cash"}.`,
    [`My device: ${trade.model}`, `Storage: ${storageSizes(trade.model)[trade.storage]}`, `Condition: ${CONDITIONS[trade.condition].label}`, ...trade.extras.map((i) => `• ${EXTRAS[i].label}`)].join("\n"),
    [target && `I want: ${target.name}, ${money(target.price)}`, result].filter(Boolean).join("\n"),
    "(I'll send a few photos.)",
  ].join("\n\n");
}

export function repairMessage(settings: Settings, issue = "") {
  return `Hi ${settings.name}, I need a repair price.\n\nDevice and model:\nWhat's wrong: ${issue}`.trimEnd();
}

export function questionMessage(settings: Settings, topic?: string) {
  return `Hi ${settings.name}${topic ? `, I have a question about ${topic}.` : ", I have a question."}`;
}
