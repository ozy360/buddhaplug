/** The site's public address, without a trailing slash. Links in previews, the sitemap and Google data need it in full. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/+$/, "");

export const SITE_NAME = "Buddha Plug";

/** Shown when a page is shared on WhatsApp and has no picture of its own. 1200 × 630. */
export const PREVIEW = { url: "/link-preview.jpg", width: 1200, height: 630, alt: "Buddha Plug: phones and laptops, new and pre-owned" };

/** The shop on Google Maps: its own listing (cid) and the exact pin. */
export const SHOP_PLACE = {
  latitude: 4.8970541,
  longitude: 6.907809,
  listing: "https://www.google.com/maps?cid=13968776557457788159",
  directions: "https://www.google.com/maps/dir/?api=1&destination=4.8970541%2C6.907809",
};

/** False once the Maps link is changed in the dashboard, so Google is never given the old pin for a new shop. */
export const atShopPlace = (s: { mapsLink: string }) => s.mapsLink === SHOP_PLACE.directions;
