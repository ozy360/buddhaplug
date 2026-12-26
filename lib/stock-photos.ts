/**
 * Real iPhone photos from Wikimedia Commons, shown when a product has no photos
 * of its own. Matched on the exact model, so a product never shows a different
 * phone; other models fall back to the drawing (components/shop/device-art.tsx).
 * The licences ask for a credit: the footer lists every photo here.
 */
type StockPhoto = { src: string; credit: { title: string; by: string; licence: string; page: string } };

const file = (name: string) => `https://commons.wikimedia.org/wiki/File:${name}`;

const MODELS: (StockPhoto & { model: RegExp })[] = [
  {
    model: /\biphone 18 pro\b(?! max)/i,
    src: "/devices/iphone-18-pro.jpg",
    credit: { title: "iPhone 18 Pro", by: "Olgierd Rudak", licence: "CC BY-SA 4.0", page: file("Apple_iPhone_18_Pro_(2026-11-13)_2.jpg") },
  },
  {
    model: /\biphone 16 pro max\b/i,
    src: "/devices/iphone-16-pro-max.jpg",
    credit: { title: "iPhone 16 Pro Max", by: "Padgriffin", licence: "CC BY 4.0", page: file("IPhone_16_Pro_Max_Desert_Titanium_Rear.png") },
  },
  {
    model: /\biphone 15\b(?! (pro|plus))/i,
    src: "/devices/iphone-15.jpg",
    credit: { title: "iPhone 15", by: "IPHONE 15", licence: "CC BY-SA 4.0", page: file("IPhone_15_%26_iPhone_15_Plus.jpg") },
  },
  {
    model: /\biphone 14 pro\b(?! max)/i,
    src: "/devices/iphone-14-pro.jpg",
    credit: { title: "iPhone 14 Pro", by: "Hajoon0102", licence: "CC BY-SA 4.0", page: file("Back_of_the_iPhone_14_Pro.jpg") },
  },
  {
    model: /\biphone 13\b(?! (pro|mini))/i,
    src: "/devices/iphone-13.jpg",
    credit: { title: "iPhone 13", by: "Tatsuo Yamashita", licence: "CC BY 2.0", page: file("IPhone_13_for_Tora_(52641558635).jpg") },
  },
  {
    model: /\biphone 11\b(?! pro)/i,
    src: "/devices/iphone-11.jpg",
    credit: { title: "iPhone 11", by: "Rberchie", licence: "CC BY-SA 4.0", page: file("IPhone_11.jpeg") },
  },
];

/** Pictures used by the page itself, not tied to a product. */
export const HERO_PHOTO: StockPhoto = {
  src: "/hero-iphone-18-pro.jpg",
  credit: { title: "iPhone 18 Pro on linen", by: "Olgierd Rudak", licence: "CC BY-SA 4.0", page: file("Silver_Apple_iPhone_18_Pro_(2026-11-13).jpg") },
};
export const SELL_PHOTO = "/devices/iphone-13.jpg";
export const VISIT_PHOTO = "/devices/iphone-16-pro-max.jpg";
export const SWAP_PHOTO: StockPhoto = {
  src: "/devices/iphone-18-pro-and-17-pro.jpg",
  credit: { title: "iPhone 18 Pro and 17 Pro", by: "Olgierd Rudak", licence: "CC BY-SA 4.0", page: file("Apple_iPhone_18_Pro_%26_Apple_iPhone_17_Pro_(2026-11-13).jpg") },
};

export const REPAIR_PHOTO: StockPhoto = {
  src: "/devices/cracked-iphone.jpg",
  credit: { title: "Cracked iPhone", by: "Håkan Dahlström", licence: "CC BY 2.0", page: file("Apple_iPhone_cracked_glass_cover_(6750733205).jpg") },
};

export const PHOTO_CREDITS = [HERO_PHOTO, SWAP_PHOTO, REPAIR_PHOTO, ...MODELS].map((p) => p.credit);

/** A photo of this exact model, if there is one. Phones only: "iPhone 13 case" is not an iPhone. */
export function stockPhoto(p: { name: string; category: string }): string | undefined {
  return p.category === "phones" ? MODELS.find((m) => m.model.test(p.name))?.src : undefined;
}
