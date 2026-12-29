import type { Hours, Product, Settings, SwapTarget } from "./types";

export function formatMoney(amount: number, currency: Settings["currency"]) {
  return new Intl.NumberFormat(currency.locale, {
    style: "currency",
    currency: currency.code,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function lowestPrice(p: Pick<Product, "price" | "options">) {
  const adds = p.options.map((o) => o.add);
  return p.price + (adds.length ? Math.min(...adds) : 0);
}

export function stockLabel(stock: number) {
  if (stock <= 0) return "Sold out";
  if (stock === 1) return "Last one";
  if (stock === 2) return "Last two";
  return "In stock";
}

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m ? `${h12}:${String(m).padStart(2, "0")}${suffix}` : `${h12}${suffix}`;
}

/** Shop status for a given moment. Only call on the client or at request time. */
export function openStatus(hours: Hours, now: Date): { open: boolean; text: string } {
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const today = hours[day];
  if (today && mins >= toMinutes(today[0]) && mins < toMinutes(today[1])) {
    return { open: true, text: `Open now · until ${formatTime(today[1])}` };
  }
  for (let i = 0; i < 7; i++) {
    const d = (day + i) % 7;
    const h = hours[d];
    if (!h) continue;
    if (i === 0 && mins < toMinutes(h[0])) return { open: false, text: `Closed · opens ${formatTime(h[0])}` };
    if (i === 1) return { open: false, text: `Closed · opens tomorrow ${formatTime(h[0])}` };
    if (i > 1) return { open: false, text: `Closed · opens ${DAY_NAMES[d]} ${formatTime(h[0])}` };
  }
  return { open: false, text: "Closed" };
}

/** 2147483648 → "2 GB", 254970 → "249 KB". */
export function formatBytes(bytes: number) {
  const units = ["KB", "MB", "GB", "TB"];
  let n = bytes / 1024;
  let i = 0;
  while (n >= 1023.5 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${i === 0 ? Math.ceil(n) : Number(n.toFixed(n < 10 ? 2 : n < 100 ? 1 : 0))} ${units[i]}`;
}

/** Just enough of each product, by id, to picture it in the cart and the swap estimate. */
export function cartThumbs(products: Product[]) {
  return Object.fromEntries(products.map(({ id, name, brand, category, colours, media }) => [id, { name, brand, category, colours, media: media.slice(0, 1) }]));
}

/** Can this be swapped for? Phones and laptops in stock. */
export const canSwapFor = (p: Pick<Product, "category" | "stock">) => (p.category === "phones" || p.category === "laptops") && p.stock > 0;

export const swapTargetId = (productId: string, option: number) => `${productId}:${option}`;

/** The swap page, set to a side, with the thing to swap for (a SwapTarget id) already chosen if given. */
export const swapHref = (mode: "swap" | "sell" = "swap", want?: string) => {
  const q = new URLSearchParams({ ...(mode === "sell" && { mode }), ...(want && { want }) }).toString();
  return q ? `/swap?${q}` : "/swap";
};

export function swapTargets(products: Product[]): SwapTarget[] {
  return products.filter(canSwapFor).flatMap((p) =>
    (p.options.length ? p.options : [{ label: "", add: 0 }]).map((o, i) => ({
      id: swapTargetId(p.id, i),
      productId: p.id,
      name: [p.name, o.label].filter(Boolean).join(" "),
      price: p.price + o.add,
    })),
  );
}
