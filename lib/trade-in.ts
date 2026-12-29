/**
 * What a device traded in is worth, carried over from the old site. A rough guide: the real offer
 * comes after a look in the shop. `sizes`: the storage it was sold with, smallest first; "+" covers anything bigger. Change the amounts here when prices move (naira, best condition, smallest storage).
 */
export const DEVICES: { group: string; models: { name: string; value: number; sizes: string[] }[] }[] = [
  {
    group: "iPhone",
    models: [
      { name: "iPhone 16 Pro Max", value: 1310000, sizes: ["256GB", "512GB", "1TB"] },
      { name: "iPhone 16 Pro", value: 1150000, sizes: ["128GB", "256GB", "512GB", "1TB"] },
      { name: "iPhone 16", value: 865000, sizes: ["128GB", "256GB", "512GB"] },
      { name: "iPhone 15 Pro Max", value: 1025000, sizes: ["256GB", "512GB", "1TB"] },
      { name: "iPhone 15 Pro", value: 895000, sizes: ["128GB", "256GB", "512GB", "1TB"] },
      { name: "iPhone 15", value: 670000, sizes: ["128GB", "256GB", "512GB"] },
      { name: "iPhone 14 Pro Max", value: 750000, sizes: ["128GB", "256GB", "512GB", "1TB"] },
      { name: "iPhone 14 Pro", value: 655000, sizes: ["128GB", "256GB", "512GB", "1TB"] },
      { name: "iPhone 14", value: 480000, sizes: ["128GB", "256GB", "512GB"] },
      { name: "iPhone 13 Pro", value: 510000, sizes: ["128GB", "256GB", "512GB", "1TB"] },
      { name: "iPhone 13", value: 370000, sizes: ["128GB", "256GB", "512GB"] },
      { name: "iPhone 12", value: 240000, sizes: ["64GB", "128GB", "256GB"] },
      { name: "iPhone 11", value: 160000, sizes: ["64GB", "128GB", "256GB"] },
    ],
  },
  {
    group: "Samsung",
    models: [
      { name: "Galaxy S24 Ultra", value: 930000, sizes: ["256GB", "512GB", "1TB"] },
      { name: "Galaxy S24", value: 575000, sizes: ["128GB", "256GB", "512GB"] },
      { name: "Galaxy S23 Ultra", value: 655000, sizes: ["256GB", "512GB", "1TB"] },
      { name: "Galaxy S23", value: 400000, sizes: ["128GB", "256GB", "512GB"] },
      { name: "Galaxy S22 Ultra", value: 450000, sizes: ["128GB", "256GB", "512GB", "1TB"] },
      { name: "Galaxy A55", value: 270000, sizes: ["128GB", "256GB"] },
    ],
  },
  {
    group: "Other phones",
    models: [
      { name: "Pixel 8 Pro", value: 575000, sizes: ["128GB", "256GB", "512GB", "1TB"] },
      { name: "Pixel 8", value: 385000, sizes: ["128GB", "256GB"] },
      { name: "Redmi Note 13 Pro", value: 192000, sizes: ["128GB", "256GB", "512GB"] },
    ],
  },
  {
    group: "Laptops",
    models: [
      { name: "MacBook Air M3", value: 1120000, sizes: ["256GB", "512GB", "1TB+"] },
      { name: "MacBook Air M2", value: 895000, sizes: ["256GB", "512GB", "1TB+"] },
      { name: "MacBook Air M1", value: 610000, sizes: ["256GB", "512GB", "1TB+"] },
      { name: 'MacBook Pro 14" (M-series)', value: 1520000, sizes: ["512GB", "1TB", "2TB+"] },
      { name: "Windows laptop (recent i5/i7)", value: 400000, sizes: ["256GB", "512GB", "1TB+"] },
    ],
  },
];

/** What each step up in storage adds: a device's first, second, third and fourth size. */
const STORAGE_ADDS = [0, 64000, 144000, 208000];

const find = (model: string) => DEVICES.flatMap((g) => g.models).find((m) => m.name === model);

export const storageSizes = (model: string) => find(model)?.sizes ?? [];

/** `share` of the full value. `short`: for the scale under the slider. */
export const CONDITIONS: { label: string; short?: string; share: number; hint: string }[] = [
  { label: "Like new", share: 1, hint: "No marks you can see at arm's length." },
  { label: "Good", share: 0.85, hint: "Light scratches, nothing deep." },
  { label: "Worn", share: 0.66, hint: "Obvious scuffs or dents, all working." },
  { label: "Cracked", share: 0.4, hint: "Cracked screen or back, still powers on." },
  { label: "Not working", short: "Dead", share: 0.15, hint: "Won't turn on, or a major fault." },
];

export const EXTRAS = [
  { label: "Original box & charger", add: 16000 },
  { label: "I have the receipt", add: 5000 },
  { label: "Battery health under 80%", add: -40000 },
  { label: "Face ID / Touch ID not working", add: -60000 },
  { label: "Screen or parts replaced before", add: -30000 },
  // Changes nothing in the sum, but the shop needs to know.
  { label: "Still signed in to iCloud or Google", add: 0 },
];

/** `storage`, `condition` and `extras` are places in the lists above; `storage` in the device's own `sizes`. */
export type Trade = { model: string; storage: number; condition: number; extras: number[] };

/** Where the form starts: an ordinary trade-in rather than the dearest phone. */
export const FIRST_TRADE: Trade = { model: "iPhone 13", storage: 0, condition: 1, extras: [] };

/** Rounded (to ₦5,000 for most), and never below nothing: 0 means it has to be seen first. */
export function estimate({ model, storage, condition, extras }: Trade) {
  const value = find(model)?.value ?? 0;
  const sum = (value + STORAGE_ADDS[storage]) * CONDITIONS[condition].share + extras.reduce((n, i) => n + EXTRAS[i].add, 0);
  const step = Math.abs(sum) < 20_000 ? 500 : Math.abs(sum) < 200_000 ? 1000 : 5000;
  return Math.max(0, Math.round(sum / step) * step);
}
