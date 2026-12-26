import localFont from "next/font/local";

// The one font, for everything: Inter Tight, a sans-serif (open licence, see
// inter-tight-LICENSE.txt), weights 400 to 700. Cut down to Latin letters and ₦. Many fonts lack
// the naira sign, and prices then borrow it from another font; check for ₦ before swapping this one.
// For arrows use an icon, not a typed "↗".
const sans = localFont({
  src: "./inter-tight.woff2",
  variable: "--font-body",
  weight: "400 700",
  adjustFontFallback: "Arial",
  fallback: ["system-ui", "sans-serif"],
  // Its letters are drawn large for their size; this brings the whole site down a touch at once.
  declarations: [{ prop: "size-adjust", value: "95%" }],
});

export const fontClasses = sans.variable;
