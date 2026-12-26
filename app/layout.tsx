import type { Metadata, Viewport } from "next";
import { Toaster } from "@/components/ui/sonner";
import { PREVIEW, SITE_NAME, SITE_URL } from "@/lib/site";
import { fontClasses } from "./fonts";
import "./globals.css";


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Buddha Plug | Buy, sell & swap phones, laptops & accessories",
    template: "%s | Buddha Plug",
  },
  description:
    "iPhones, Android phones, MacBooks and laptops, new and pre-owned, in Port Harcourt. Plus chargers, cases and power banks. Every price on the site. Sell or swap your old device on WhatsApp.",
  // How a shared link looks on WhatsApp, Facebook and X. Titles and descriptions come from each page.
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_NG", images: [PREVIEW] },
  twitter: { card: "summary_large_image" },
  // No browser tab icon, on purpose. This one is for a phone's home screen.
  icons: { apple: { url: "/apple-touch-icon.png?v=4", sizes: "180x180" } },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${fontClasses} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
