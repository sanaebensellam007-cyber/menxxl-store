import type { ReactNode } from "react";

export const Tick = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden="true" style={{ flex: "none" }}>
    <circle cx="11" cy="11" r="11" fill="#111214" />
    <path d="M6.2 11.4l3.1 3.1 6.4-6.9" fill="none" stroke="#E6C785" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function Chevron({ dir = "down", size = 20 }: { dir?: "down" | "up" | "left" | "right"; size?: number }) {
  const rot = { down: 0, up: 180, left: 90, right: -90 }[dir];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ transform: `rotate(${rot}deg)`, flex: "none" }}>
      <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const SearchIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </svg>
);
export const Bag = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 8h14l-1.2 12.5H6.2z" />
    <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
  </svg>
);

export type GlyphName = "truck" | "shield" | "box" | "lock" | "star" | "stretch" | "leaf" | "air" | "band" | "ruler" | "return" | "clock" | "bolt";
const GLYPHS: Record<GlyphName, ReactNode> = {
  truck: (
    <>
      <path d="M3 11h20v15H3z" />
      <path d="M23 16h7l6 6v4H23z" />
      <circle cx="11" cy="28" r="3.6" />
      <circle cx="29" cy="28" r="3.6" />
    </>
  ),
  shield: (
    <>
      <path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" />
      <path d="M14 19l4.5 4.5L27 15" />
    </>
  ),
  box: (
    <>
      <path d="M6 13l14-7 14 7v15l-14 7-14-7z" />
      <path d="M6 13l14 7 14-7M20 20v15" />
    </>
  ),
  lock: (
    <>
      <rect x="9" y="18" width="22" height="16" rx="3.5" />
      <path d="M13.5 18v-5a6.5 6.5 0 0 1 13 0v5" />
    </>
  ),
  star: <path d="M20 5l4.6 9.4 10.4 1.5-7.5 7.3 1.8 10.3L20 28.6l-9.3 4.9 1.8-10.3L5 15.9l10.4-1.5z" />,
  stretch: (
    <>
      <path d="M6 20h28" />
      <path d="M11 14l-6 6 6 6M29 14l6 6-6 6" />
      <path d="M20 6v8M20 26v8" />
    </>
  ),
  leaf: (
    <>
      <path d="M8 32C8 16 18 7 33 7c0 15-9 25-25 25z" />
      <path d="M8 32L24 16" />
    </>
  ),
  air: (
    <>
      <path d="M5 14h19a4 4 0 1 0-4-4" />
      <path d="M5 21h26a4 4 0 1 1-4 4" />
      <path d="M5 28h12" />
    </>
  ),
  band: (
    <>
      <rect x="5" y="10" width="30" height="8" rx="2" />
      <path d="M8 18l2 14h20l2-14" />
    </>
  ),
  ruler: (
    <>
      <rect x="4" y="13" width="32" height="14" rx="2" />
      <path d="M10 13v6M16 13v4M22 13v6M28 13v4" />
    </>
  ),
  return: (
    <>
      <path d="M12 12H27a8 8 0 0 1 0 16H12" />
      <path d="M17 7l-5 5 5 5" />
    </>
  ),
  clock: (
    <>
      <circle cx="20" cy="20" r="14" />
      <path d="M20 12v8l6 4" />
    </>
  ),
  bolt: <path d="M22 4L9 23h10l-2 13 14-20H21z" />,
};
export function Glyph({ name, size = 40, className }: { name: GlyphName; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
      {GLYPHS[name]}
    </svg>
  );
}

/** WEARUNFELT wordmark with the "UNDERWEAR" line under it: drawn as SVG so it stays sharp at any size. The arc is the "air" mark. */
export function Logo({ height = 30, light = false }: { height?: number; light?: boolean }) {
  const ink = light ? "#F5F2EC" : "#0F1D2B";
  return (
    <svg height={height} viewBox="0 0 196 44" role="img" aria-label="WEARUNFELT underwear" style={{ display: "block" }}>
      <title>WEARUNFELT underwear</title>
      <path d="M79 5.4C83 1.5 91 1.5 95 5.4" fill="none" stroke="#C9A35F" strokeWidth="2.2" strokeLinecap="round" />
      <text x="2" y="27" textLength="192" lengthAdjust="spacingAndGlyphs" fontFamily="var(--font-body), system-ui, sans-serif" fontSize="21" fill={ink}>
        <tspan fontWeight="500">WEAR</tspan><tspan fontWeight="800">UNFELT</tspan>
      </text>
      <path d="M2 36.5h52M142 36.5h52" stroke="#C9A35F" strokeWidth="1" />
      <text x="98" y="40" textAnchor="middle" textLength="76" lengthAdjust="spacing" fontFamily="var(--font-body), system-ui, sans-serif" fontWeight="700" fontSize="8.6" fill={ink}>UNDERWEAR</text>
    </svg>
  );
}

/** Payment logos shown on product pages, cart and footer. Every method is processed by Stripe. */
const B = "#DDD7CC";
const LOGOS: { label: string; svg: ReactNode }[] = [
  {
    label: "Visa",
    svg: (
      <>
        <rect x=".5" y=".5" width="49" height="29" rx="5" fill="#fff" stroke={B} />
        <text x="25" y="20" textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight="900" fontStyle="italic" fontSize="13" fill="#1434CB" letterSpacing="-.3">VISA</text>
      </>
    ),
  },
  {
    label: "Mastercard",
    svg: (
      <>
        <rect x=".5" y=".5" width="49" height="29" rx="5" fill="#fff" stroke={B} />
        <circle cx="20.5" cy="15" r="8.5" fill="#EB001B" />
        <circle cx="29.5" cy="15" r="8.5" fill="#F79E1B" />
        <path d="M25 7.8a8.5 8.5 0 0 1 0 14.4a8.5 8.5 0 0 1 0-14.4z" fill="#FF5F00" />
      </>
    ),
  },
  {
    label: "American Express",
    svg: (
      <>
        <rect x=".5" y=".5" width="49" height="29" rx="5" fill="#006FCF" stroke="#006FCF" />
        <text x="25" y="18.6" textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight="900" fontSize="9.6" fill="#fff" letterSpacing=".2">AMEX</text>
      </>
    ),
  },
  {
    label: "Discover",
    svg: (
      <>
        <rect x=".5" y=".5" width="49" height="29" rx="5" fill="#fff" stroke={B} />
        <text x="5" y="17.6" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="7" fill="#231F20">DISC</text>
        <circle cx="26.4" cy="15.2" r="3.4" fill="#FF6000" />
        <text x="30.4" y="17.6" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="7" fill="#231F20">VER</text>
        <path d="M30 29.5h14.5a5 5 0 0 0 5-5V20c-6 5-12 8-19.5 9.5z" fill="#FF6000" />
      </>
    ),
  },
  {
    label: "Apple Pay",
    svg: (
      <>
        <rect x=".5" y=".5" width="49" height="29" rx="5" fill="#000" stroke="#000" />
        <path d="M14.7 9.6c.6-.7 1-1.7.9-2.6-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.5 1 .1 1.9-.5 2.5-1.2zm.9 1.4c-1.4-.1-2.6.8-3.2.8-.7 0-1.7-.8-2.8-.7-1.4 0-2.8.8-3.5 2.1-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.5 2.2 2.6 2.1 1-.04 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.6 1.1 0 1.8-1 2.5-2.1.8-1.2 1.1-2.3 1.1-2.4 0 0-2.2-.9-2.2-3.4 0-2.1 1.7-3.1 1.8-3.2-1-1.5-2.5-1.6-3-1.6z" fill="#fff" />
        <text x="33" y="19.6" textAnchor="middle" fontFamily="-apple-system, Helvetica, Arial, sans-serif" fontWeight="600" fontSize="11.5" fill="#fff">Pay</text>
      </>
    ),
  },
  {
    label: "Google Pay",
    svg: (
      <>
        <rect x=".5" y=".5" width="49" height="29" rx="5" fill="#fff" stroke={B} />
        <text x="7" y="19.8" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="13">
          <tspan fill="#4285F4">G</tspan>
        </text>
        <text x="17.5" y="19.4" fontFamily="Arial, sans-serif" fontWeight="500" fontSize="11.5" fill="#5F6368">Pay</text>
      </>
    ),
  },
];
export function PayIcons() {
  return (
    <div className="mx-pay" aria-label="Accepted payment methods: Visa, Mastercard, American Express, Discover, Apple Pay, Google Pay">
      {LOGOS.map((l) => (
        <svg key={l.label} viewBox="0 0 50 30" role="img" aria-label={l.label}>
          <title>{l.label}</title>
          {l.svg}
        </svg>
      ))}
    </div>
  );
}
