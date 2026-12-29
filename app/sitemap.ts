import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

/** Every page Google should know about. Follows the product list, so new products appear by themselves. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/shop`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/swap`, changeFrequency: "weekly", priority: 0.8 },
    ...["returns", "privacy", "terms"].map((path) => ({ url: `${SITE_URL}/${path}`, changeFrequency: "yearly" as const, priority: 0.3 })),
    ...products.map((p) => ({ url: `${SITE_URL}/p/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
