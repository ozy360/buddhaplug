import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The info pages became sections of the home page; keep old links working.
  async redirects() {
    return ["sell-swap", "repairs", "visit", "faq"].map((id) => ({ source: `/${id}`, destination: `/#${id}`, permanent: true }));
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Product photos are served by UploadThing (<app-id>.ufs.sh; utfs.io for older files).
    remotePatterns: [
      { protocol: "https", hostname: "*.ufs.sh", pathname: "/f/**" },
      { protocol: "https", hostname: "utfs.io", pathname: "/f/**" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
