/**
 * Every customer contact goes through WhatsApp. These helpers build wa.me links
 * with the message already written, so the vendor knows exactly what the
 * customer wants before replying. Nothing is sent until the customer taps send.
 */
import { formatMoney } from "./format";
import type { Product, Settings } from "./types";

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

export function sellMessage(settings: Settings) {
  return `Hi ${settings.name}, I'd like to sell my device for cash.\n\nDevice:\nStorage:\nCondition:\n\n(I'll send a few photos.)`;
}

export function swapMessage(settings: Settings, towards?: string) {
  return `Hi ${settings.name}, I'd like to swap my device${towards ? ` towards the ${towards}` : ""}.\n\nMy device:\nStorage:\nCondition:\n\n(I'll send a few photos.)`;
}

export function repairMessage(settings: Settings, issue = "") {
  return `Hi ${settings.name}, I need a repair price.\n\nDevice and model:\nWhat's wrong: ${issue}`.trimEnd();
}

export function questionMessage(settings: Settings, topic?: string) {
  return `Hi ${settings.name}${topic ? `, I have a question about ${topic}.` : ", I have a question."}`;
}
