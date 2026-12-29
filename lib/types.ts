export const CATEGORIES = [
  { id: "phones", label: "Phones" },
  { id: "laptops", label: "Laptops & MacBooks" },
  { id: "tablets", label: "Tablets & iPads" },
  { id: "audio", label: "Audio" },
  { id: "charging", label: "Charging & power" },
  { id: "cases", label: "Cases & sleeves" },
  { id: "protection", label: "Screen protection" },
  { id: "wearables", label: "Wearables" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];
export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as [CategoryId, ...CategoryId[]];

/** Small add-ons, grouped as one "Accessories" filter on the shop. */
export const ACCESSORY_IDS: readonly string[] = ["charging", "cases", "protection"];

/** Whether a product's category matches a shop filter value (a category id, or "accessories"). */
export function inCategory(category: string, filter: string) {
  return filter === "accessories" ? ACCESSORY_IDS.includes(category) : category === filter;
}

/** The categories under the home page hero. */
export const CATEGORY_TILES = [
  { id: "phones", label: "Phones", image: "/categories/phones.jpg" },
  { id: "laptops", label: "Laptops", image: "/categories/laptops.jpg" },
  { id: "tablets", label: "Tablets", image: "/categories/tablets.jpg" },
  { id: "audio", label: "Audio", image: "/categories/audio.jpg" },
  { id: "wearables", label: "Wearables", image: "/categories/wearables.jpg" },
  { id: "accessories", label: "Accessories", image: "/categories/accessories.jpg" },
] as const;

export function categoryLabel(id: string) {
  if (id === "accessories") return "Accessories";
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export type Condition = "new" | "pre-owned";
export type Grade = "A" | "B";

/** Most photos one product can have. */
export const MAX_PHOTOS = 16;

export type Media = {
  kind: "image" | "video";
  url: string;
  /** Storage key, used to delete the file from UploadThing. Empty for external URLs. */
  key?: string;
  alt?: string;
  /** Still frame shown before a video plays. */
  poster?: string;
};

export type Colour = { name: string; hex: string };
/** A storage / size choice. `add` is added to the base price. */
export type Option = { label: string; add: number };

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: CategoryId;
  condition: Condition;
  grade?: Grade;
  /** Battery health %, pre-owned only. */
  battery?: number;
  price: number;
  stock: number;
  tag?: string;
  /** One line shown on the card, e.g. "M3 chip · 18 hr battery". */
  specs?: string;
  /** Short sales line. */
  blurb: string;
  colours: Colour[];
  options: Option[];
  media: Media[];
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: string;
};

export type DeliveryOption = { id: string; label: string; price: number; note: string };
/** Index 0 = Sunday. null = closed. */
export type Hours = ([string, string] | null)[];

export type Settings = {
  name: string;
  tagline: string;
  /** International format, digits only, e.g. 2349018371235. */
  whatsapp: string;
  address: string[];
  mapsLink: string;
  currency: { code: string; locale: string };
  delivery: DeliveryOption[];
  hours: Hours;
  warrantyMonths: number;
  /** Days to bring back an unopened item after a change of mind. 0 = ask first. Faulty items can always come back. */
  returnDays: number;
  repairQuoteTime: string;
  instagram: string;
  tiktok: string;
  /** Product id shown in the home page hero; empty shows the default photo (public/hero-iphone-18-pro.jpg). */
  heroProduct: string;
};

/** Something in stock a device can be swapped for; one per storage size, with its own price. */
export type SwapTarget = { id: string; productId: string; name: string; price: number };
