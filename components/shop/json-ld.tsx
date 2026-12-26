import { lowestPrice } from "@/lib/format";
import { atShopPlace, PREVIEW, SHOP_PLACE, SITE_URL } from "@/lib/site";
import { stockPhoto } from "@/lib/stock-photos";
import type { Product, Settings } from "@/lib/types";

// Facts written for search engines: they let Google show prices, stock and opening hours in results.

function JsonLd({ data }: { data: object }) {
  // Escaping "<" keeps text typed in the dashboard from closing the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function ProductJsonLd({ product: p, settings }: { product: Product; settings: Settings }) {
  const photos = p.media.filter((m) => m.kind === "image").map((m) => m.url);
  const example = stockPhoto(p);
  const images = (photos.length ? photos : example ? [example] : []).map((src) => new URL(src, SITE_URL).href);
  const url = `${SITE_URL}/p/${p.slug}`;
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Product",
        name: p.name,
        description: p.blurb || undefined,
        brand: { "@type": "Brand", name: p.brand },
        image: images.length ? images : undefined,
        url,
        offers: {
          "@type": "Offer",
          url,
          price: lowestPrice(p),
          priceCurrency: settings.currency.code,
          availability: `https://schema.org/${p.stock > 0 ? "InStock" : "OutOfStock"}`,
          itemCondition: `https://schema.org/${p.condition === "new" ? "NewCondition" : "UsedCondition"}`,
          seller: { "@type": "Organization", name: settings.name },
        },
      }}
    />
  );
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function StoreJsonLd({ settings: s }: { settings: Settings }) {
  const hasAddress = Boolean(s.address[0]);
  const social = [s.instagram && `https://instagram.com/${s.instagram}`, s.tiktok && `https://tiktok.com/@${s.tiktok}`].filter(Boolean);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "ElectronicsStore",
        name: s.name,
        url: SITE_URL,
        image: SITE_URL + PREVIEW.url,
        telephone: `+${s.whatsapp}`,
        currenciesAccepted: s.currency.code,
        address: hasAddress ? { "@type": "PostalAddress", streetAddress: s.address[0], addressLocality: s.address.slice(1).filter(Boolean).join(", ") || undefined, addressCountry: "NG" } : undefined,
        ...(atShopPlace(s) && { geo: { "@type": "GeoCoordinates", latitude: SHOP_PLACE.latitude, longitude: SHOP_PLACE.longitude }, hasMap: SHOP_PLACE.listing }),
        openingHoursSpecification: s.hours.flatMap((h, i) => (h ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: DAYS[i], opens: h[0], closes: h[1] }] : [])),
        sameAs: social.length ? social : undefined,
      }}
    />
  );
}
