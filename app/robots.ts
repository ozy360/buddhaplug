import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Preview pictures stay open: WhatsApp and Facebook check these rules too.
    rules: { userAgent: "*", allow: ["/", "/api/og/"], disallow: ["/dashboard", "/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
