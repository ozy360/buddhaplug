# Buddha Plug

Shop site and dashboard for Buddha Plug: phones, laptops and accessories, new and pre-owned. Customers browse here and every order, sale, swap, repair and question goes to the vendor on WhatsApp. Nothing is paid on the site.

Next.js 16 (Cache Components) · Tailwind v4 · shadcn/ui · MongoDB (Mongoose) · UploadThing

## Run it locally

```bash
cp .env.example .env   # then fill it in
npm install
npm run dev
```

Without `MONGODB_URI` the shop runs read-only on the starter catalogue (`lib/seed.ts`) and the dashboard is unavailable.

## First-time setup

1. **Database.** Put the MongoDB Atlas connection string in `MONGODB_URI`.
2. **Admin login.** Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `AUTH_SECRET` (`openssl rand -base64 32`), then restart. Sign in at `/login` with that email and password. There is no sign-up and no customer login: customers order and ask questions on WhatsApp. Changing the password signs out every device.
3. **Catalogue.** Add products from the dashboard (**Products → Add product**). The starter catalogue in `lib/seed.ts` is only shown when no database is configured.
4. **Shop settings.** Dashboard → Settings: WhatsApp number, address, Maps link, opening hours (they set the "Open now, until…" line on the home page), delivery prices, warranty, days to return unopened items. Until settings are saved, `lib/seed.ts` supplies them. The shop's map pin is in `lib/site.ts`.
5. **Product photos** (UploadThing, free tier is enough to start):
   - Create an app at uploadthing.com, then **API Keys** → copy the token into `UPLOADTHING_TOKEN` in `.env` and restart.
   - Upload from the product editor (drag in or choose several at once, up to 16 per product). The browser shrinks each photo to 1600px and converts it to WebP before uploading (`lib/compress.ts`), so a phone photo of several MB ends up at a few hundred KB. Removing a photo, or deleting a product, deletes its files from UploadThing when you save.
   - The dashboard overview shows the space used. The limit is read from UploadThing (2 GB on the free plan), so it updates by itself after an upgrade. Uploads that would go over it are refused.
   - Only a signed-in admin can upload: `app/api/uploadthing/core.ts` checks the session cookie.

## How it fits together

| Where | What |
| --- | --- |
| `app/(shop)/` | Public pages: the one-page home (repairs, visit and FAQ are sections), the shop, the swap estimate (`/swap`), and product pages (`/p/[slug]`, shown in a slide-up panel when opened from the site) |
| `app/(shop)/returns`, `privacy`, `terms` | Policy pages. Change the words there, and the date in `components/shop/policy.tsx` |
| `app/dashboard/` | Admin dashboard: overview, products, settings |
| `app/actions/admin.ts` | Server Actions for the dashboard. Each one checks the session itself |
| `app/api/uploadthing/` | Photo uploads (admin only); `lib/uploads.ts` deletes files no longer used |
| `lib/data.ts` | Reads. Shop reads are cached (`use cache`) and refreshed the moment the dashboard saves (`updateTag`) |
| `lib/whatsapp.ts` | Pre-filled WhatsApp messages |
| `lib/seed.ts` | Starter catalogue and default settings |
| `proxy.ts` | Sends signed-out visitors from `/dashboard` to `/login` |
| `lib/admin-auth.ts`, `app/actions/auth.ts` | Fixed admin login: env credentials, signed session cookie, simple attempt limit |

## Usability decisions

- **Phones first.** Tap targets are at least 44px.
- **Compare from the card.** Condition, grade, battery health, storage, price and stock are on every product card (Baymard: hiding these forces shoppers to open every product).
- **Buy from the card.** The plus button on each photo adds the product straight away, or opens it when there's a size or colour to choose.
- **Costs up front.** Delivery prices, warranty and "pay when you collect" sit beside the price, not in the footer.
- **No forms for customers.** Repair and questions open WhatsApp with the message already written; delivery is agreed in the chat.
- **Sell and swap estimate.** The swap page (`/swap`, `components/shop/estimate.tsx`) gives a rough figure and sends it to WhatsApp. "Swap yours for this" on a product goes there with that product chosen. The device values and storage sizes, condition and extras are in `lib/trade-in.ts`: update them when prices move.
- **Filters in the URL.** Category, price, condition, brand, stock, sort and search can be shared, with a live result count. Sold-out items sink to the bottom rather than disappearing.
- **Calm motion.** No carousels that move on their own. Card videos are muted, don't load until they're needed, and "reduce motion" is respected.
- **Accessibility.** Text contrast meets WCAG AA. Every control has a visible focus ring and a label, and there's a skip link.

## Look

The layout rules follow *Refactoring UI* (Adam Wathan, Steve Schoger); `docs/design-prompt.md` holds them as a prompt to reuse on other sites.

Obsidian black (`#0b0f14`) on a white page, with light grey product tiles, cards and form boxes; red only on errors and delete buttons. The home page opens on a full photo with one product on it, and every page ends on a black question block (`.on-dark` swaps the colours inside it) and a pale footer. The look follows intl.nothing.tech: a see-through bar over a full photo (white once scrolled, hidden on the way down, logo first on the left, then the links), light headings, small-cornered buttons, underlined captions under pictures (`Caption` in `section.tsx`), 8px gaps, four products placed unevenly (`featured-products.tsx`), a pale footer under a black block. Colours are set once at the top of `app/globals.css`; buttons in `components/ui/button.tsx`; section headings, labels, links and the product `GRID` in `components/shop/section.tsx`. The one font is Inter Tight, a small sans-serif (the logo is a picture with its own lettering), set in `app/fonts/index.ts`; a replacement must include the ₦ sign, which many lack.

## Sharing and Google

Set `NEXT_PUBLIC_SITE_URL` on the host to the real address (e.g. `https://buddhaplug.com`) before building: link previews, `/sitemap.xml` and the Google data all use it. The general preview is `public/link-preview.jpg` (1200 × 630); products use their cover photo, converted to JPEG by `app/api/og/[slug]`. Prices, stock and opening hours for Google are in `components/shop/json-ld.tsx`. After launch, add the site in Google Search Console and submit `/sitemap.xml`.

If a page can't load, customers see `components/error-screen.tsx` with a WhatsApp button. It uses the number in `lib/seed.ts`, as the database may be what's down: change it there too if the shop's number changes.

## Home page hero

The hero shows `public/hero-iphone-18-pro.jpg` until a product is picked under **Dashboard → Settings → Home page hero**; then it shows that product's first photo. To change the default, add a wide landscape photo (2600px wide) to `public/` under a new file name and update `HERO_PHOTO` in `lib/stock-photos.ts`, credit included.

## iPhone photos

Products without their own photos show a real photo of the same iPhone model if there is one in `public/devices/`, else a drawing. The list, with credits, is `lib/stock-photos.ts`. The photos are from Wikimedia Commons under Creative Commons licences that require a credit, so keep the "Photo credits" list in the footer while they are in use. Product pages mark them "Example photo". Uploading a product's own photo replaces it.

## Category tiles

The six categories under the hero (Phones, Laptops, Tablets, Audio, Wearables, Accessories) are set in `CATEGORY_TILES` in `lib/types.ts`; their photos are in `public/categories/`. "Accessories" groups the charging, cases and screen protection categories; it links to `/shop?category=accessories`.

The photos are from Unsplash, free to use under the Unsplash licence: `images.unsplash.com/photo-` + 1511707171634-5f897ff02aa9 (phones), 1496181133206-80ce9b88a853 (laptops), 1527698266440-12104e498b76 (tablets), 1572569511254-d8f925fe2cbb (audio), 1546868871-7041f2a55e12 (wearables), 1583863788434-e58a36330cf0 (accessories).
