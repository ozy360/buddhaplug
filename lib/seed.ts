/**
 * Starter data, carried over from the previous site's data.js.
 * Prices and stock were marked as examples there: check them in the dashboard.
 * Shown on the shop only when no database is configured (MONGODB_URI unset).
 */
import { SHOP_PLACE } from "./site";
import type { CategoryId, Condition, Grade, Product, Settings } from "./types";

export const defaultSettings: Settings = {
  name: "Buddha Plug",
  tagline: "Buy · Sell · Swap",
  whatsapp: "2349018371235",
  address: ["Shop UPH 59, Emporium 6, Everyday Supermarket", "Rumuokwuta Rd, Uniport", "Port Harcourt 500101, Rivers"],
  mapsLink: SHOP_PLACE.directions,
  currency: { code: "NGN", locale: "en-NG" },
  delivery: [
    { id: "pickup", label: "Collect from the shop", price: 0, note: "Usually ready same day" },
    { id: "local", label: "Local delivery", price: 8000, note: "Within town, 1–2 days" },
    { id: "courier", label: "Courier, nationwide", price: 19000, note: "Tracked, 2–4 days" },
  ],
  hours: [
    null,
    ["09:00", "18:30"],
    ["09:00", "18:30"],
    ["09:00", "18:30"],
    ["09:00", "18:30"],
    ["09:00", "19:30"],
    ["10:00", "17:00"],
  ],
  warrantyMonths: 3,
  returnDays: 0,
  repairQuoteTime: "the same day",
  instagram: "",
  tiktok: "",
  heroProduct: "",
};

type Seed = {
  id: string;
  name: string;
  brand: string;
  category: CategoryId;
  condition: Condition;
  grade?: Grade;
  battery?: number;
  price: number;
  stock: number;
  tag?: string;
  specs?: string;
  colours: [string, string][];
  options?: [string, number][];
  blurb: string;
};

const seeds: Seed[] = [
  // Phones
  { id: "iphone-16-pro-max", name: "iPhone 16 Pro Max", brand: "Apple", category: "phones", condition: "new", price: 1920000, stock: 3, tag: "New in",
    colours: [["Desert Titanium", "#c7ad92"], ["Black Titanium", "#3b3a38"], ["Natural Titanium", "#bfb8ad"], ["White Titanium", "#ece9e2"]],
    options: [["256GB", 0], ["512GB", 320000], ["1TB", 640000]],
    blurb: "6.9\" display, A18 Pro, the biggest battery Apple has put in an iPhone. Sealed box." },
  { id: "iphone-15", name: "iPhone 15", brand: "Apple", category: "phones", condition: "new", price: 1120000, stock: 6,
    colours: [["Blue", "#c9d7e3"], ["Black", "#2b2d30"], ["Pink", "#f1d4d6"], ["Green", "#d5e2cf"]],
    options: [["128GB", 0], ["256GB", 160000]],
    blurb: "6.1\" display, USB-C, 48MP main camera. Sealed box." },
  { id: "iphone-14-pro", name: "iPhone 14 Pro", brand: "Apple", category: "phones", condition: "pre-owned", grade: "A", battery: 91, price: 940000, stock: 2,
    colours: [["Deep Purple", "#4b4257"], ["Space Black", "#2a2a2c"], ["Gold", "#e8dcc2"]],
    options: [["128GB", 0], ["256GB", 112000]],
    blurb: "Grade A, barely a mark. Checked, wiped and unlocked to all networks." },
  { id: "iphone-13", name: "iPhone 13", brand: "Apple", category: "phones", condition: "pre-owned", grade: "B", battery: 87, price: 560000, stock: 4, tag: "Best value",
    colours: [["Red", "#b3262e"], ["Midnight", "#232a33"], ["Starlight", "#ece6dc"]],
    options: [["128GB", 0], ["256GB", 80000]],
    blurb: "Grade B, light wear on the frame, screen is clean." },
  { id: "iphone-12", name: "iPhone 12", brand: "Apple", category: "phones", condition: "pre-owned", grade: "B", battery: 84, price: 400000, stock: 5,
    colours: [["Blue", "#2f4c6b"], ["White", "#eceae6"], ["Green", "#cfe1cf"]],
    options: [["64GB", 0], ["128GB", 48000]],
    blurb: "Still a great everyday iPhone. 5G, OLED screen, fast enough for anything." },
  { id: "iphone-11", name: "iPhone 11", brand: "Apple", category: "phones", condition: "pre-owned", grade: "B", battery: 82, price: 285000, stock: 6,
    colours: [["Purple", "#d8cfe6"], ["Black", "#2a2b2d"], ["Yellow", "#f4e3a1"]],
    options: [["64GB", 0], ["128GB", 40000]],
    blurb: "The budget iPhone that refuses to die. Perfect first phone." },
  { id: "galaxy-s24-ultra", name: "Galaxy S24 Ultra", brand: "Samsung", category: "phones", condition: "new", price: 1760000, stock: 2,
    colours: [["Titanium Gray", "#8d8c88"], ["Titanium Black", "#2b2b2c"], ["Titanium Violet", "#4f4a5c"]],
    options: [["256GB", 0], ["512GB", 192000]],
    blurb: "S Pen built in, 200MP camera, 100× zoom. Sealed box." },
  { id: "galaxy-s24", name: "Galaxy S24", brand: "Samsung", category: "phones", condition: "new", price: 1200000, stock: 5,
    colours: [["Amber Yellow", "#ecd9a4"], ["Onyx Black", "#24262a"], ["Marble Grey", "#c9cacb"], ["Cobalt Violet", "#8a86b8"]],
    options: [["128GB", 0], ["256GB", 96000]],
    blurb: "Compact flagship, 6.2\" 120Hz screen, seven years of updates." },
  { id: "galaxy-a55", name: "Galaxy A55", brand: "Samsung", category: "phones", condition: "new", price: 640000, stock: 9,
    colours: [["Navy", "#2d3a52"], ["Ice Blue", "#cfe0ee"], ["Lilac", "#d9cfe6"]],
    options: [["128GB", 0], ["256GB", 80000]],
    blurb: "The sensible one. Big battery, metal frame, water resistant." },
  { id: "galaxy-s22-ultra", name: "Galaxy S22 Ultra", brand: "Samsung", category: "phones", condition: "pre-owned", grade: "A", battery: 89, price: 735000, stock: 1,
    colours: [["Phantom Black", "#1f2021"], ["Burgundy", "#5a1f2a"]],
    options: [["256GB", 0]],
    blurb: "S Pen included. 100× zoom. Clean screen, always kept in a case." },
  { id: "pixel-8", name: "Pixel 8", brand: "Google", category: "phones", condition: "pre-owned", grade: "A", battery: 94, price: 620000, stock: 3,
    colours: [["Hazel", "#a8ad9a"], ["Obsidian", "#2b2b2b"], ["Rose", "#e9c8c0"]],
    options: [["128GB", 0], ["256GB", 96000]],
    blurb: "Clean Android and a brilliant point-and-shoot camera." },
  { id: "redmi-note-13-pro", name: "Redmi Note 13 Pro", brand: "Xiaomi", category: "phones", condition: "new", price: 480000, stock: 8,
    colours: [["Midnight Black", "#222326"], ["Aurora Purple", "#9b8ac4"], ["Ocean Teal", "#3e7b7a"]],
    options: [["256GB", 0], ["512GB", 64000]],
    blurb: "200MP camera and fast charging at a price that makes sense." },
  { id: "oneplus-12", name: "OnePlus 12", brand: "OnePlus", category: "phones", condition: "pre-owned", grade: "A", battery: 96, price: 845000, stock: 0,
    colours: [["Flowy Emerald", "#2f5a4b"], ["Silky Black", "#1d1d1f"]],
    options: [["256GB", 0]],
    blurb: "Charges from flat to full in under half an hour." },

  // Laptops
  { id: "macbook-air-13-m3", name: "MacBook Air 13\" M3", brand: "Apple", category: "laptops", condition: "new", price: 1680000, stock: 3, tag: "New in",
    specs: "M3 chip · 18 hr battery",
    colours: [["Midnight", "#2e3440"], ["Starlight", "#e3dccf"], ["Space Grey", "#7d7e80"], ["Silver", "#dcdddf"]],
    options: [["8GB / 256GB", 0], ["16GB / 512GB", 640000]],
    blurb: "Silent (no fan), light, and lasts all day. The laptop most people should buy." },
  { id: "macbook-pro-14-m3-pro", name: "MacBook Pro 14\" M3 Pro", brand: "Apple", category: "laptops", condition: "pre-owned", grade: "A", battery: 95, price: 2400000, stock: 1,
    specs: "M3 Pro · 120Hz XDR screen",
    colours: [["Space Black", "#2a2a2c"], ["Silver", "#dcdddf"]],
    options: [["18GB / 512GB", 0]],
    blurb: "For editing, music and code. Barely used, low cycle count." },
  { id: "macbook-air-m1", name: "MacBook Air M1", brand: "Apple", category: "laptops", condition: "pre-owned", grade: "B", battery: 86, price: 880000, stock: 4, tag: "Best value",
    specs: "M1 · 8-core · 13.3\"",
    colours: [["Space Grey", "#7d7e80"], ["Gold", "#e4cdb4"], ["Silver", "#dcdddf"]],
    options: [["8GB / 256GB", 0], ["16GB / 512GB", 290000]],
    blurb: "Still fast. The cheapest way into a Mac that'll last years." },
  { id: "dell-xps-13", name: "Dell XPS 13", brand: "Dell", category: "laptops", condition: "pre-owned", grade: "A", battery: 90, price: 1040000, stock: 2,
    specs: "Core i7 · 13.4\" · Windows 11",
    colours: [["Platinum", "#cfd1d4"], ["Graphite", "#3a3c40"]],
    options: [["16GB / 512GB", 0]],
    blurb: "Tiny, sharp screen, great keyboard. A business laptop that doesn't look like one." },
  { id: "thinkpad-e14", name: "ThinkPad E14", brand: "Lenovo", category: "laptops", condition: "pre-owned", grade: "B", battery: 83, price: 605000, stock: 5,
    specs: "Ryzen 5 · 14\" · Windows 11",
    colours: [["Black", "#1f2022"]],
    options: [["8GB / 256GB", 0], ["16GB / 512GB", 128000]],
    blurb: "Built for school and office. Tough, easy keyboard, all the ports you need." },
  { id: "hp-laptop-15", name: "HP Laptop 15", brand: "HP", category: "laptops", condition: "new", price: 720000, stock: 6,
    specs: "Core i5 · 15.6\" · Windows 11",
    colours: [["Natural Silver", "#c8cacd"], ["Jet Black", "#232427"]],
    options: [["8GB / 512GB", 0], ["16GB / 512GB", 112000]],
    blurb: "Big screen and number pad for homework, spreadsheets and Netflix." },

  // Cases
  { id: "clear-magnetic-case", name: "Clear Magnetic Case", brand: "Buddha Plug", category: "cases", condition: "new", price: 30000, stock: 40, tag: "Bestseller",
    colours: [["Clear", "#e9eef2"]],
    options: [["iPhone 16 range", 0], ["iPhone 15 range", 0], ["iPhone 14 range", 0], ["iPhone 13 range", 0]],
    blurb: "Magnets built in, raised lip around the camera, slow to yellow." },
  { id: "soft-silicone-case", name: "Soft Silicone Case", brand: "Buddha Plug", category: "cases", condition: "new", price: 24000, stock: 55,
    colours: [["Clay", "#c4643f"], ["Sage", "#9aab8e"], ["Ink", "#25272b"], ["Butter", "#efd98c"], ["Sky", "#a9c6dd"]],
    options: [["iPhone", 0], ["Samsung", 0], ["Pixel", 0], ["Redmi", 0]],
    blurb: "Grippy, microfibre lined. Tell us your exact model when you order." },
  { id: "rugged-armour-case", name: "Rugged Armour Case", brand: "Buddha Plug", category: "cases", condition: "new", price: 46000, stock: 18,
    colours: [["Black", "#1e1f21"], ["Olive", "#5b6146"]],
    options: [["Samsung", 0], ["iPhone", 0]],
    blurb: "Built for building sites and school bags. Kickstand built in." },
  { id: "laptop-sleeve", name: "Laptop Sleeve", brand: "Buddha Plug", category: "cases", condition: "new", price: 40000, stock: 12,
    colours: [["Charcoal", "#3a3b3e"], ["Camel", "#b48a5e"], ["Navy", "#2a3550"]],
    options: [["13–14\"", 0], ["15–16\"", 8000]],
    blurb: "Padded felt sleeve with a front pocket for the charger." },

  // Charging
  { id: "20w-usb-c-charger", name: "20W USB-C Fast Charger", brand: "Buddha Plug", category: "charging", condition: "new", price: 22000, stock: 70,
    colours: [["White", "#f4f4f2"], ["Black", "#202124"]],
    blurb: "Charges an iPhone 0–50% in around 30 minutes. Safety certified." },
  { id: "65w-gan-charger", name: "65W GaN Dual Charger", brand: "Buddha Plug", category: "charging", condition: "new", price: 62000, stock: 22, tag: "Does laptops",
    colours: [["Graphite", "#3a3c40"], ["White", "#f4f4f2"]],
    blurb: "One plug for phone and laptop, MacBook included." },
  { id: "braided-usb-c-cable", name: "Braided USB-C Cable", brand: "Buddha Plug", category: "charging", condition: "new", price: 14500, stock: 120,
    colours: [["Charcoal", "#2f3134"], ["Sand", "#d9ccb3"], ["Rust", "#b65a34"]],
    options: [["1 m", 0], ["2 m", 5000], ["C to Lightning 1 m", 3000]],
    blurb: "Thick braided cable that doesn't fray at the end after a month." },
  { id: "10000mah-power-bank", name: "10,000mAh Slim Power Bank", brand: "Buddha Plug", category: "charging", condition: "new", price: 46000, stock: 25,
    colours: [["Black", "#232427"], ["Stone", "#d8d3c8"]],
    blurb: "About two full phone charges. Fits a jeans pocket." },
  { id: "20000mah-power-bank", name: "20,000mAh Power Bank", brand: "Buddha Plug", category: "charging", condition: "new", price: 72000, stock: 10,
    colours: [["Graphite", "#3a3c40"], ["White", "#ecebe7"]],
    blurb: "Four phone charges or a top-up for a laptop. For travel and power cuts." },
  { id: "magnetic-car-mount", name: "Magnetic Car Mount", brand: "Buddha Plug", category: "charging", condition: "new", price: 35000, stock: 14,
    colours: [["Black", "#1f2022"]],
    blurb: "Clips onto the air vent and holds tight over bumps." },

  // Audio
  { id: "buds-pro-anc", name: "Buds Pro ANC", brand: "Buddha Plug", category: "audio", condition: "new", price: 94000, stock: 16, tag: "Staff pick",
    colours: [["White", "#f2f2ef"], ["Black", "#222326"]],
    blurb: "Noise cancelling for the bus. 7 h per charge, 28 h with the case." },
  { id: "buds-lite", name: "Buds Lite", brand: "Buddha Plug", category: "audio", condition: "new", price: 40000, stock: 30,
    colours: [["White", "#f2f2ef"], ["Mint", "#bfe0cf"], ["Black", "#222326"]],
    blurb: "Everyday wireless earbuds with a decent mic for calls." },
  { id: "over-ear-headphones", name: "Over-ear Headphones", brand: "Buddha Plug", category: "audio", condition: "new", price: 126000, stock: 7,
    colours: [["Black", "#232427"], ["Cream", "#ece3cf"]],
    blurb: "Folding, padded, 40 h battery. Wired mode for flights." },

  // Protection
  { id: "tempered-glass", name: "Tempered Glass", brand: "Buddha Plug", category: "protection", condition: "new", price: 19000, stock: 200,
    colours: [["Clear", "#dfe9ee"]],
    options: [["iPhone", 0], ["Samsung", 0], ["Pixel", 0], ["Redmi", 0]],
    blurb: "Edge-to-edge 9H glass. Ask us and we'll put it on for you." },
  { id: "privacy-glass", name: "Privacy Glass", brand: "Buddha Plug", category: "protection", condition: "new", price: 29000, stock: 60,
    colours: [["Tinted", "#4c5257"]],
    options: [["iPhone", 0], ["Samsung", 0]],
    blurb: "Screen goes dark from the side. For the train and nosy siblings." },

  // Wearables
  { id: "fit-watch", name: "Fit Watch", brand: "Buddha Plug", category: "wearables", condition: "new", price: 78000, stock: 11,
    colours: [["Black", "#1f2022"], ["Rose", "#e4c2bd"], ["Moss", "#6c7a5c"]],
    blurb: "Steps, heart rate, sleep and notifications. Works with iPhone and Android." },
];

const FEATURED = new Set(["iphone-16-pro-max", "iphone-14-pro", "galaxy-s24-ultra", "macbook-air-13-m3", "iphone-13", "buds-pro-anc", "65w-gan-charger", "pixel-8"]);

export type ProductInput = Omit<Product, "id" | "createdAt">;

export const seedProducts: ProductInput[] = seeds.map((s, i) => ({
  slug: s.id,
  name: s.name,
  brand: s.brand,
  category: s.category,
  condition: s.condition,
  grade: s.grade,
  battery: s.battery,
  price: s.price,
  stock: s.stock,
  tag: s.tag,
  specs: s.specs,
  blurb: s.blurb,
  colours: s.colours.map(([name, hex]) => ({ name, hex })),
  options: (s.options ?? []).map(([label, add]) => ({ label, add })),
  media: [],
  featured: FEATURED.has(s.id),
  published: true,
  sortOrder: i,
}));

/** Read-only products for running without a database. */
export const fallbackProducts: Product[] = seedProducts.map((p) => ({
  ...p,
  id: p.slug,
  createdAt: "2026-12-01T00:00:00.000Z",
}));
