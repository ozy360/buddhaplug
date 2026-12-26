import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

/**
 * Drawn product stand-ins, tinted with the product's own colour, shown until
 * real photos are uploaded. One consistent style: soft studio light from the
 * top-left, a floor shadow, no outlines.
 */

type Art = "phone" | "laptop" | "buds" | "headphones" | "watch" | "charger" | "cable" | "powerbank" | "case" | "sleeve" | "glass" | "carmount";
type Camera = "pro" | "duo" | "column" | "visor" | "square";

export function artFor(p: Pick<Product, "category" | "name">): Art {
  const n = p.name.toLowerCase();
  switch (p.category) {
    case "phones":
      return "phone";
    case "laptops":
      return "laptop";
    case "tablets":
      return "glass";
    case "audio":
      return n.includes("headphone") ? "headphones" : "buds";
    case "charging":
      if (n.includes("cable")) return "cable";
      if (n.includes("power bank")) return "powerbank";
      if (n.includes("mount")) return "carmount";
      return "charger";
    case "cases":
      return n.includes("sleeve") ? "sleeve" : "case";
    case "protection":
      return "glass";
    case "wearables":
      return "watch";
  }
}

function cameraFor(p: Pick<Product, "brand" | "name">): Camera {
  const b = p.brand.toLowerCase();
  if (b === "samsung") return "column";
  if (b === "google") return "visor";
  if (b === "apple") return /pro|max/i.test(p.name) ? "pro" : "duo";
  return "square";
}

/** Relative luminance, to decide whether details on the body should be light or dark. */
function isDark(hex: string) {
  const v = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.45;
}

export function DeviceArt({
  product,
  colour,
  className,
}: {
  product: Pick<Product, "category" | "name" | "brand" | "colours">;
  /** Override the colour (e.g. the swatch picked on the product page). */
  colour?: string;
  className?: string;
}) {
  const hex = colour ?? product.colours[0]?.hex ?? "#d4d4d4";
  const art = artFor(product);
  const id = `g${hex.slice(1)}${art}`;
  const detail = isDark(hex) ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.10)";

  return (
    <svg viewBox="0 0 240 240" className={cn("saturate-[.72]", className)} role="img" aria-label={product.name} preserveAspectRatio="xMidYMid meet">
      <defs>
        {/* Studio light: brighter top-left, falling off bottom-right. */}
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="1" stopColor="#000" stopOpacity="0.14" />
        </linearGradient>
        <radialGradient id={`${id}-floor`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.22" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a3d44" />
          <stop offset="1" stopColor="#0d0e11" />
        </linearGradient>
        <linearGradient id={`${id}-lens`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a4d55" />
          <stop offset="1" stopColor="#060709" />
        </linearGradient>
      </defs>
      {renderArt(art, { hex, id, detail, camera: cameraFor(product) })}
    </svg>
  );
}

type Ctx = { hex: string; id: string; detail: string; camera: Camera };

function Floor({ id, cx = 120, cy = 212, rx = 70 }: { id: string; cx?: number; cy?: number; rx?: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={7} fill={`url(#${id}-floor)`} />;
}

function Body({ id, hex, ...rect }: { id: string; hex: string } & React.SVGProps<SVGRectElement>) {
  return (
    <>
      <rect {...rect} fill={hex} />
      <rect {...rect} fill={`url(#${id}-sheen)`} />
    </>
  );
}

function Lens({ id, cx, cy, r }: { id: string; cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 1.6} fill="rgba(0,0,0,0.25)" />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-lens)`} />
      <circle cx={cx - r * 0.32} cy={cy - r * 0.32} r={r * 0.28} fill="#fff" opacity="0.22" />
    </g>
  );
}

function renderArt(art: Art, c: Ctx) {
  const { hex, id, detail } = c;
  switch (art) {
    case "phone": {
      // Back of the phone, slightly offset by a second phone (front) behind it.
      return (
        <g>
          <Floor id={id} rx={62} />
          <rect x="102" y="30" width="84" height="174" rx="16" fill="#111214" />
          <rect x="106" y="34" width="76" height="166" rx="13" fill={`url(#${id}-glass)`} />
          <Body id={id} hex={hex} x="58" y="22" width="88" height="184" rx="17" />
          <rect x="58.5" y="22.5" width="87" height="183" rx="16.5" fill="none" stroke="rgba(0,0,0,0.12)" />
          {cameraBlock(c)}
        </g>
      );
    }
    case "laptop":
      return (
        <g>
          <Floor id={id} rx={96} cy={196} />
          <Body id={id} hex={hex} x="44" y="52" width="152" height="104" rx="7" />
          <rect x="50" y="58" width="140" height="92" rx="3" fill={`url(#${id}-glass)`} />
          <path d="M60 64 L120 64 L84 146 L60 146 Z" fill="#fff" opacity="0.05" />
          <path d="M26 158 H214 L206 172 Q204 176 198 176 H42 Q36 176 34 172 Z" fill={hex} />
          <path d="M26 158 H214 L206 172 Q204 176 198 176 H42 Q36 176 34 172 Z" fill={`url(#${id}-sheen)`} />
          <rect x="104" y="158" width="32" height="4" rx="2" fill={detail} />
        </g>
      );
    case "buds":
      return (
        <g>
          <Floor id={id} rx={70} />
          <Body id={id} hex={hex} x="58" y="112" width="124" height="88" rx="40" />
          <rect x="58" y="138" width="124" height="2" fill={detail} />
          <circle cx="120" cy="170" r="3" fill={detail} />
          {[92, 148].map((x, i) => (
            <g key={x} transform={`rotate(${i ? 14 : -14} ${x} 84)`}>
              <rect x={x - 11} y="68" width="22" height="58" rx="11" fill={hex} />
              <rect x={x - 11} y="68" width="22" height="58" rx="11" fill={`url(#${id}-sheen)`} />
              <ellipse cx={x} cy="66" rx="17" ry="15" fill={hex} />
              <ellipse cx={x} cy="66" rx="17" ry="15" fill={`url(#${id}-sheen)`} />
              <ellipse cx={x} cy="62" rx="7" ry="5" fill={detail} />
            </g>
          ))}
        </g>
      );
    case "headphones":
      return (
        <g>
          <Floor id={id} rx={76} />
          <path d="M58 130 V104 A62 62 0 0 1 182 104 V130" fill="none" stroke={hex} strokeWidth="14" strokeLinecap="round" />
          <path d="M58 130 V104 A62 62 0 0 1 182 104 V130" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="4" strokeLinecap="round" />
          {[52, 188].map((x) => (
            <g key={x}>
              <Body id={id} hex={hex} x={x - 22} y="118" width="44" height="80" rx="20" />
              <rect x={x - 14} y="130" width="28" height="56" rx="13" fill={detail} />
            </g>
          ))}
        </g>
      );
    case "watch":
      return (
        <g>
          <Floor id={id} rx={56} />
          <rect x="94" y="18" width="52" height="64" rx="12" fill={hex} />
          <rect x="94" y="158" width="52" height="56" rx="12" fill={hex} />
          <rect x="94" y="18" width="52" height="196" rx="12" fill={`url(#${id}-sheen)`} opacity="0.7" />
          <rect x="76" y="68" width="88" height="104" rx="26" fill="#1a1b1e" />
          <rect x="82" y="74" width="76" height="92" rx="21" fill={`url(#${id}-glass)`} />
          <rect x="164" y="100" width="7" height="20" rx="3" fill="#2b2c30" />
          <text x="120" y="118" textAnchor="middle" fontSize="20" fontWeight="600" fill="#fff" fontFamily="system-ui, sans-serif">
            10:09
          </text>
          <circle cx="120" cy="140" r="9" fill="none" stroke="#d71921" strokeWidth="3" strokeDasharray="40 60" />
        </g>
      );
    case "charger":
      return (
        <g>
          <Floor id={id} rx={60} />
          <rect x="102" y="38" width="7" height="30" rx="2" fill="#a8a9ad" />
          <rect x="131" y="38" width="7" height="30" rx="2" fill="#a8a9ad" />
          <Body id={id} hex={hex} x="70" y="64" width="100" height="136" rx="20" />
          <rect x="104" y="166" width="32" height="10" rx="5" fill={detail} />
          <rect x="108" y="169" width="24" height="4" rx="2" fill="rgba(0,0,0,0.35)" />
        </g>
      );
    case "cable":
      return (
        <g>
          <Floor id={id} rx={70} />
          <path d="M70 186 C 20 150, 60 70, 120 96 S 220 150, 170 64" fill="none" stroke={hex} strokeWidth="9" strokeLinecap="round" />
          <path d="M70 186 C 20 150, 60 70, 120 96 S 220 150, 170 64" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="3" strokeLinecap="round" />
          <g transform="rotate(-30 70 192)">
            <rect x="60" y="182" width="20" height="34" rx="5" fill={hex} />
            <rect x="64" y="214" width="12" height="10" rx="2" fill="#b8b9bd" />
          </g>
          <g transform="rotate(25 170 60)">
            <rect x="160" y="30" width="20" height="34" rx="5" fill={hex} />
            <rect x="164" y="22" width="12" height="10" rx="2" fill="#b8b9bd" />
          </g>
        </g>
      );
    case "powerbank":
      return (
        <g>
          <Floor id={id} rx={58} />
          <Body id={id} hex={hex} x="76" y="30" width="88" height="174" rx="18" />
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={102 + i * 12} cy="178" r="3" fill={i < 3 ? "#e9e9e9" : detail} />
          ))}
          <rect x="106" y="30" width="28" height="4" rx="2" fill="rgba(0,0,0,0.3)" />
        </g>
      );
    case "case":
      return (
        <g>
          <Floor id={id} rx={62} />
          <rect x="66" y="22" width="108" height="190" rx="24" fill={hex} />
          <rect x="66" y="22" width="108" height="190" rx="24" fill={`url(#${id}-sheen)`} />
          <rect x="74" y="30" width="92" height="174" rx="18" fill="rgba(0,0,0,0.08)" />
          <rect x="80" y="38" width="50" height="54" rx="14" fill="#141518" opacity="0.85" />
          <circle cx="120" cy="138" r="26" fill="none" stroke={detail} strokeWidth="3" />
        </g>
      );
    case "sleeve":
      return (
        <g>
          <Floor id={id} rx={94} />
          <Body id={id} hex={hex} x="28" y="58" width="184" height="138" rx="14" />
          <rect x="54" y="120" width="132" height="62" rx="8" fill={detail} />
          <rect x="28" y="58" width="184" height="10" rx="5" fill="rgba(0,0,0,0.12)" />
        </g>
      );
    case "glass":
      return (
        <g>
          <Floor id={id} rx={62} />
          <rect x="70" y="24" width="100" height="188" rx="18" fill={hex} opacity="0.55" />
          <rect x="70" y="24" width="100" height="188" rx="18" fill="none" stroke="rgba(0,0,0,0.18)" />
          <rect x="106" y="32" width="28" height="7" rx="3.5" fill="rgba(0,0,0,0.22)" />
          <path d="M84 60 L132 60 L92 200 L84 200 Z" fill="#fff" opacity="0.35" />
          <path d="M140 60 L150 60 L112 200 L102 200 Z" fill="#fff" opacity="0.25" />
        </g>
      );
    case "carmount":
      return (
        <g>
          <Floor id={id} rx={50} />
          <rect x="108" y="132" width="24" height="60" rx="8" fill="#2b2c30" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x="100" y={176 + i * 8} width="40" height="4" rx="2" fill="#4a4b50" />
          ))}
          <circle cx="120" cy="96" r="58" fill={hex} />
          <circle cx="120" cy="96" r="58" fill={`url(#${id}-sheen)`} />
          <circle cx="120" cy="96" r="40" fill="none" stroke={detail} strokeWidth="3" />
        </g>
      );
  }
}

function cameraBlock({ id, hex, camera, detail }: Ctx) {
  // Positions are relative to the phone back at x 58..146, y 22..206.
  switch (camera) {
    case "pro":
      return (
        <g>
          <rect x="66" y="30" width="50" height="52" rx="13" fill={hex} />
          <rect x="66" y="30" width="50" height="52" rx="13" fill="rgba(255,255,255,0.12)" stroke="rgba(0,0,0,0.12)" />
          <Lens id={id} cx={79} cy={44} r={8.5} />
          <Lens id={id} cx={79} cy={68} r={8.5} />
          <Lens id={id} cx={102} cy={56} r={8.5} />
          <circle cx="104" cy="37" r="2.5" fill="#f0e6c8" />
        </g>
      );
    case "duo":
      return (
        <g>
          <rect x="66" y="30" width="42" height="44" rx="12" fill="rgba(255,255,255,0.14)" stroke="rgba(0,0,0,0.1)" />
          <Lens id={id} cx={78} cy={42} r={7.5} />
          <Lens id={id} cx={96} cy={62} r={7.5} />
          <circle cx="98" cy="40" r="2.2" fill="#f0e6c8" />
        </g>
      );
    case "column":
      return (
        <g>
          <Lens id={id} cx={76} cy={42} r={8} />
          <Lens id={id} cx={76} cy={64} r={8} />
          <Lens id={id} cx={76} cy={86} r={8} />
          <circle cx="92" cy="42" r="2.4" fill="#f0e6c8" />
        </g>
      );
    case "visor":
      return (
        <g>
          <rect x="58" y="50" width="88" height="24" rx="2" fill="#141518" />
          <rect x="58" y="50" width="88" height="3" fill="rgba(255,255,255,0.15)" />
          <Lens id={id} cx={78} cy={62} r={7} />
          <Lens id={id} cx={98} cy={62} r={7} />
          <circle cx="126" cy="62" r="2.4" fill="#f0e6c8" />
        </g>
      );
    case "square":
      return (
        <g>
          <rect x="66" y="30" width="50" height="50" rx="10" fill="rgba(0,0,0,0.08)" stroke={detail} />
          <Lens id={id} cx={80} cy={44} r={8} />
          <Lens id={id} cx={102} cy={44} r={8} />
          <Lens id={id} cx={80} cy={66} r={6} />
          <circle cx="102" cy="66" r="2.4" fill="#f0e6c8" />
        </g>
      );
  }
}
