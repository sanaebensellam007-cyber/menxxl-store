import { AIR, IMG, UGC } from "../media";

// ---- Store settings: edit these in one place ----
export const STORE = {
  name: "WEARUNFELT",
  /** Brand as written on the site and next to product names. */
  brand: "WEARUNFELT",
  /** Pack rate: the per-pair price the "Buy X Get Y Free" packs are built on. */
  packRate: 18.99,
  /** Who runs the checkout and the hosting: Shopify on the Shopify store, Stripe and Vercel on the standalone site. */
  payBy: process.env.UF_SHOPIFY === "1" ? "Shopify" : "Stripe",
  hostBy: process.env.UF_SHOPIFY === "1" ? "Shopify" : "Vercel",
  domain: "wearunfelt.com",
  company: "BluePrintCommerce LLC",
  // Where the company is registered. Shown in the footer and used as the governing law in the terms.
  registeredIn: "New Mexico, USA",
  lawState: "New Mexico",
  address1: "1209 Mountain Road Pl NE, Ste N",
  address2: "Albuquerque, NM 87110, USA",
  email: "support@wearunfelt.com",
  // Leave phone empty to hide it everywhere.
  phone: "+1 (716) 347-4400",
  phoneHref: "tel:+17163474400",
  hours: "Mon to Fri, 09:00 to 18:00 MT",
  // First-order gift given by the email pop-up. The code adds the gift as a free line; it does not change prices.
  promoCode: "WELCOMEGIFT",
  promoPct: 0,
  promoGift: "Mesh Wash Bag (welcome gift)",
  protectionPrice: 2.95,
  freeShipMin: 50,
  shipFee: 5.95,
  // Your 3PL's same-day cutoff (US Eastern), Monday to Friday. Orders after it ship the next business day.
  cutoffHourET: 13,
  deliveryDays: "6 to 15 days",
  returnDays: 45,
  updated: "December 19, 2026",
};

/**
 * A real, time-limited sale: the Cyber Week pack prices (each tier's `sale` price) apply only between `startsAt` and
 * `endsAt`. After `endsAt` the countdown disappears and every pack goes back to its normal price on its own, on the
 * site and on the server. `units` is the number of pairs set aside for the sale: the "claimed" bar counts real paid
 * pairs against it and stays hidden until at least 25% are sold. Change the dates to run the next sale.
 */
export const SALE = {
  label: "Cyber Week Sale",
  headline: "Up to 65% OFF + FREE Pairs",
  code: "",
  pct: 0,
  startsAt: "2026-12-01T00:00:00-05:00",
  endsAt: "2026-12-14T23:59:59-05:00",
  units: 3000,
};
/**
 * Launch offer: the AirMesh pack prices below (each tier's `price`) are real until `endsAt`. From then on the site
 * shows each tier's `after` price by itself. Shopify charges the same way: the variants carry the `after` price and the
 * automatic discount "Launch offer" (same end time) brings them down to `price` until it expires.
 */
export const LAUNCH = { label: "Launch offer", startsAt: "2026-12-19T00:00:00-05:00", endsAt: "2026-12-24T23:59:59-05:00" };
export const launchActive = (now = Date.now()) => now < Date.parse(LAUNCH.endsAt);
export const saleActive = (now = Date.now()) =>
  Boolean(SALE.endsAt) && now < Date.parse(SALE.endsAt) && now >= Date.parse(SALE.startsAt);

export const r2 = (n: number) => Math.round(n * 100) / 100;
export const money = (n: number) => `$${n.toFixed(2)}`;

export type Shot = { src: string; alt: string; video?: string };
export type Tier = {
  n: number;
  /** Normal price of the whole tier. */
  price: number;
  label: string;
  tag?: string;
  perk?: string;
  /** Price while the sale runs, and the label to show then (e.g. "Buy 3 Get 2 Free"). */
  sale?: number;
  saleLabel?: string;
  /** Price once the launch offer has ended (see LAUNCH). */
  after?: number;
  offer?: string;
  /** Fixed color mix that ships in this pack, e.g. ["2x Black", "1x Navy"]. */
  mix?: string[];
  /** Not shown in the pack selector (e.g. single pair, offered as a small link). */
  hidden?: boolean;
};
export type Product = {
  handle: string;
  name: string;
  short: string;
  sub: string;
  kind: "boxer" | "bundle" | "addon";
  /** Price of one unit (one pair, one sock 3-pack...) bought on its own. Used to show real savings. */
  single: number;
  /** For bundles: what the contents cost bought separately. */
  regular?: number;
  unitWord: string;
  tiers: Tier[];
  sized: boolean;
  colors?: { key: string; label: string; swatches: string[]; image: string }[];
  badge?: string;
  fit?: string;
  images: Shot[];
  blurb: string;
  bullets: string[];
  includes?: string[];
  details?: string[];
};

export const SIZES = ["S", "M", "L", "XL", "2XL", "3XL"] as const;
export type Size = (typeof SIZES)[number];
export const SIZE_CHART: { size: Size; waist: string; hip: string }[] = [
  { size: "S", waist: "28-30 in", hip: "34-36 in" },
  { size: "M", waist: "31-33 in", hip: "37-39 in" },
  { size: "L", waist: "34-36 in", hip: "40-42 in" },
  { size: "XL", waist: "37-40 in", hip: "43-45 in" },
  { size: "2XL", waist: "41-44 in", hip: "46-48 in" },
  { size: "3XL", waist: "45-48 in", hip: "49-52 in" },
];

const C = { black: "#16171A", charcoal: "#4A4D52", navy: "#1F2C4C", olive: "#56603F", stone: "#A9A6A0", burgundy: "#6E2232" };

export const EVERYDAY = "everyday-boxer-brief";
export const AIRMESH = "airmesh-boxer";
/** Kept as an alias: the AirMesh replaced the CoolMesh Sport as the mesh boxer. */
export const SPORT = AIRMESH;
export const SOCKS = "bamboo-crew-socks";
export const BAG = "mesh-wash-bag";

export const PRODUCTS: Product[] = [
  {
    handle: EVERYDAY,
    name: "The Everyday Boxer Brief",
    short: "Everyday Boxer Brief",
    sub: "Bamboo viscose · 6\" leg · all-day support",
    kind: "boxer",
    single: 18,
    unitWord: "pair",
    sized: true,
    fit: "All-day support · 6\" leg",
    badge: "Best seller",
    tiers: [
      { n: 1, price: 18, label: "1 pair" },
      { n: 3, price: 39, label: "3-pack" },
      { n: 5, price: 54, label: "5-pack", tag: "Most popular", perk: "Free shipping" },
      { n: 8, price: 74, label: "8-pack", tag: "Best value", perk: "Free shipping + free wash bag" },
    ],
    colors: [
      { key: "classic", label: "Classic Mix", swatches: [C.black, C.navy, C.charcoal, C.olive, C.stone], image: IMG.pack5 },
      { key: "black", label: "All Black", swatches: [C.black], image: IMG.allBlack },
      { key: "bold", label: "Bold Mix", swatches: [C.black, C.burgundy, C.navy, C.olive, C.stone], image: IMG.pack8 },
    ],
    images: [
      { src: IMG.pack5, alt: "Five Everyday Boxer Briefs fanned out in black, charcoal, navy, olive and stone" },
      { src: IMG.frontBlack, alt: "Black Everyday Boxer Brief, front view" },
      { src: IMG.backBlack, alt: "Black Everyday Boxer Brief, back view" },
      { src: IMG.waistband, alt: "The wide soft waistband lying flat" },
      { src: IMG.fabricStretch, alt: "Hands stretching the soft navy bamboo knit" },
      { src: IMG.lifeBedroom, alt: "Man getting dressed in the morning wearing the boxer brief" },
      { src: IMG.pack8, alt: "Eight boxer briefs in two rows" },
    ],
    blurb:
      "The pair you reach for first. Soft bamboo viscose knit that breathes, stretches four ways and stays put, with a wide waistband that lies flat all day.",
    bullets: ["Soft, breathable bamboo viscose", "Snug trunk leg that stays put, no ride-up", "Wide waistband that won't roll or dig", "Contoured front pouch, flat seams"],
    details: [
      "Fabric: 95% viscose made from bamboo, 5% spandex",
      "4-way stretch knit, pre-shrunk",
      "Wide 1.5\" brushed elastic waistband",
      "Contoured pouch and flat-lock seams",
      "Machine wash cold, tumble dry low",
    ],
  },
  {
    handle: AIRMESH,
    name: "The AirMesh Bamboo Boxer",
    short: "AirMesh Bamboo Boxer",
    sub: "Boxers reinvented: no ride-up, no sweat-trap, just comfort that moves with you.",
    kind: "boxer",
    single: 24.99,
    unitWord: "pair",
    sized: true,
    fit: "Trunk fit · mesh side panels",
    badge: "Buy 6 Get 7 Free",
    tiers: [
      { n: 1, price: 24.99, label: "1 Pair", mix: ["1x Black"] },
      { n: 5, price: 56.97, after: 64.97, label: "5 Pack", offer: "Buy 3 Get 2 Free", perk: "Free shipping", mix: ["2x Black", "1x Navy", "1x Burgundy", "1x Grey"] },
      { n: 13, price: 113.94, after: 129.94, label: "13 Pack", offer: "Buy 6 Get 7 Free", tag: "Best value", perk: "Free Mystery Gift", mix: ["4x Black", "3x Navy", "3x Burgundy", "3x Grey"] },
    ],
    images: [
      { src: AIR.main, alt: "Two black AirMesh boxers with mesh side panels and the WEARUNFELT waistband" },
      { src: AIR.pack8, alt: "Eight AirMesh boxers in black, navy, burgundy and grey" },
      { src: UGC[0].poster, alt: "AI-generated demo video of the AirMesh boxer", video: UGC[0].src },
      { src: AIR.free, alt: "Old cotton boxers riding up next to the AirMesh that stays flat: no ride-up, soft on skin, no squeezing" },
      { src: AIR.clouds, alt: "The AirMesh floating on clouds: so comfortable you forget you're wearing them" },
      { src: AIR.breathe, alt: "Illustration: sweaty cotton versus breathable mesh zones that stay cool and fresh" },
      { src: AIR.versus, alt: "WEARUNFELT versus ordinary boxers comparison" },
      { src: AIR.switching, alt: "Why men are switching to WEARUNFELT: one happy WEARUNFELT boxer on a pile of tired old boxers" },
      { src: AIR.beforeAfter, alt: "Before: cotton boxers riding up. After: the AirMesh staying put" },
      { src: AIR.support, alt: "Contoured 3D pouch: support where it counts, comfort without pressure" },
      { src: AIR.shape, alt: "Ordinary cotton stretches out; WEARUNFELT holds its shape, with a 180-day no-hole guarantee" },
      { src: AIR.moneyBack, alt: "The most comfortable underwear you've ever worn, or your money back" },
      { src: AIR.works, alt: "Why it works: 3D contour pouch, flat-lock seams, mesh airflow zones, cool-touch fabric" },
      { src: AIR.gift, alt: "A gift box of AirMesh boxers: the gift he'll actually wear" },
      { src: AIR.lifestyle, alt: "Man at home wearing the AirMesh: all-day comfort, desk to gym" },
      { src: AIR.guarantee, alt: "45-day perfect fit guarantee" },
      { src: AIR.unbox, alt: "The 8-pack box with the free mystery gift" },
      { src: AIR.row5, alt: "Five AirMesh boxers in a row" },
    ],
    blurb:
      "Crafted with a soft viscose-from-bamboo body and breathable mesh side panels. It breathes in the heat, stays put when you move, and feels so light you forget you're wearing it.",
    bullets: [
      "Soft viscose made from bamboo, 4-way stretch",
      "Open-knit mesh side panels where you heat up, so sweat dries faster",
      "Snug trunk leg that stays put, no ride-up",
      "Contoured 3D pouch: support without squeezing",
      "Wide waistband that doesn't roll or dig",
    ],
    details: [
      "Body: 95% viscose made from bamboo, 5% spandex",
      "Side panels: open-knit perforated mesh for airflow",
      "Contoured 3D pouch and flat-lock seams",
      "Wide, soft elastic waistband with a woven WEARUNFELT logo, tag-free",
      "Machine wash cold, tumble dry low. Pre-shrunk.",
    ],
  },
  {
    handle: SOCKS,
    name: "Bamboo Crew Socks",
    short: "Bamboo Crew Socks",
    sub: "Soft ribbed crew · fits US 7 to 13",
    kind: "addon",
    single: 18,
    unitWord: "3 pairs",
    sized: false,
    tiers: [
      { n: 1, price: 18, label: "3 pairs" },
      { n: 2, price: 29, label: "6 pairs", tag: "Save $7" },
    ],
    images: [{ src: IMG.socks6, alt: "Six pairs of bamboo crew socks in black, charcoal, navy and grey" }],
    blurb: "Soft ribbed crew socks in bamboo viscose. Cushioned sole, a cuff that stays up and colors that match your boxers.",
    bullets: ["Soft bamboo viscose blend", "Cushioned sole", "Cuff that stays up", "Fits US shoe sizes 7 to 13"],
  },
  {
    handle: BAG,
    name: "Mesh Wash Bag",
    short: "Mesh Wash Bag",
    sub: "Keeps your pairs soft wash after wash",
    kind: "addon",
    single: 8,
    unitWord: "bag",
    sized: false,
    tiers: [{ n: 1, price: 8, label: "1 bag" }],
    images: [{ src: IMG.washBag, alt: "White zip mesh wash bag with a boxer brief inside" }],
    blurb: "A fine zip mesh bag that protects soft knits from snags in the wash, so your pairs keep their shape longer.",
    bullets: ["Fine mesh, smooth zip", "Fits up to 8 pairs", "Reusable"],
  },
  {
    handle: "sport-everyday-pack",
    name: "AirMesh + Everyday Pack",
    short: "AirMesh + Everyday Pack",
    sub: "4 Everyday + 4 AirMesh",
    kind: "bundle",
    single: 89,
    regular: 160,
    unitWord: "pack",
    sized: true,
    badge: "Bundle",
    tiers: [{ n: 1, price: 89, label: "8 pairs", perk: "Free shipping + free wash bag" }],
    images: [
      { src: IMG.sportEveryday8, alt: "Four Everyday Boxer Briefs above four mesh boxers" },
      { src: AIR.pack8, alt: "AirMesh boxers in four colors" },
      { src: IMG.meshMacro, alt: "Close-up of the mesh vents" },
      { src: IMG.waistband, alt: "The waistband lying flat" },
    ],
    blurb: "One pair for every day and every workout. Four Everyday Boxer Briefs plus four AirMesh Bamboo Boxers, all in one size.",
    bullets: ["8 pairs in one size", "Everyday comfort plus gym-ready airflow", "Ships free with a free wash bag"],
    includes: ["4 x Everyday Boxer Brief (Classic Mix)", "4 x AirMesh Bamboo Boxer (Black, Navy, Burgundy, Grey)", "1 x Mesh Wash Bag (free)"],
  },
  {
    handle: "drawer-reset-kit",
    name: "Drawer Reset Kit",
    short: "Drawer Reset Kit",
    sub: "8 boxer briefs + 6 pairs of socks",
    kind: "bundle",
    single: 99,
    regular: 188,
    unitWord: "kit",
    sized: true,
    badge: "Biggest saving",
    tiers: [{ n: 1, price: 99, label: "8 + 6 pairs", perk: "Free shipping + free wash bag" }],
    images: [
      { src: IMG.drawer, alt: "A drawer of old worn boxers next to the same drawer reset with new pairs" },
      { src: IMG.boxersSocks, alt: "Boxer briefs with matching bamboo socks" },
      { src: IMG.pack8, alt: "Eight boxer briefs in two rows" },
    ],
    blurb: "Throw out the stretched-out old pairs and start fresh. Eight Everyday Boxer Briefs, six pairs of crew socks and a wash bag.",
    bullets: ["8 Everyday Boxer Briefs in one size", "6 pairs of bamboo crew socks", "Free wash bag and free shipping"],
    includes: ["8 x Everyday Boxer Brief (Classic Mix)", "6 x Bamboo Crew Socks", "1 x Mesh Wash Bag (free)"],
  },
  {
    handle: "boxers-socks-kit",
    name: "Boxers + Socks Kit",
    short: "Boxers + Socks Kit",
    sub: "5 boxer briefs + 3 pairs of socks",
    kind: "bundle",
    single: 64,
    regular: 108,
    unitWord: "kit",
    sized: true,
    tiers: [{ n: 1, price: 64, label: "5 + 3 pairs", perk: "Free shipping" }],
    images: [
      { src: IMG.boxersSocks, alt: "Five boxer briefs with matching bamboo socks" },
      { src: IMG.unboxing, alt: "Opening the WEARUNFELT box" },
    ],
    blurb: "The weekday set. Five Everyday Boxer Briefs and three pairs of matching crew socks.",
    bullets: ["5 Everyday Boxer Briefs in one size", "3 pairs of bamboo crew socks", "Free shipping"],
    includes: ["5 x Everyday Boxer Brief (Classic Mix)", "3 x Bamboo Crew Socks"],
  },
];

export const findProduct = (handle: string) => PRODUCTS.find((p) => p.handle === handle);
export const BOXERS = PRODUCTS.filter((p) => p.kind === "boxer");
export const BUNDLES = PRODUCTS.filter((p) => p.kind === "bundle");
export const ADDONS = PRODUCTS.filter((p) => p.kind === "addon");
export const findTier = (p: Product, n: number) => p.tiers.find((t) => t.n === n);
/** What the tier would cost at the single price. Bundles compare against their contents bought separately. */
export const tierRegular = (p: Product, t: Tier) => (p.regular !== undefined ? r2(p.regular * t.n) : r2(p.single * t.n));
/** What the tier costs right now: the sale price while the sale runs, otherwise the normal price. */
const launchOver = (t: Tier, now: number) => t.after !== undefined && !launchActive(now);
export const tierPrice = (t: Tier, now = Date.now()) => (launchOver(t, now) ? (t.after as number) : t.sale !== undefined && saleActive(now) ? t.sale : t.price);
export const tierOffer = (t: Tier, now = Date.now()) => (launchOver(t, now) ? undefined : t.sale !== undefined && saleActive(now) ? t.saleLabel : t.offer);
export const shownTiers = (p: Product) => p.tiers.filter((t) => !t.hidden);
export const perUnit = (p: Product, t: Tier, now = Date.now()) => r2(tierPrice(t, now) / t.n);
/** Lowest per-pair price a product page can advertise. */
export const fromPrice = (p: Product, now = Date.now()) => Math.min(...p.tiers.map((t) => tierPrice(t, now) / t.n));

/**
 * Stock by size. Replace these with the real counts from your 3PL. The site only says "low stock" when a size is at or
 * below LOW_STOCK, so the warning is always true.
 */
export const LOW_STOCK = 12;
// Stock is not tracked per size on the store, so every size shows as available and no "low stock" label appears.
export const STOCK: Record<string, Partial<Record<Size, number>>> = {
  [EVERYDAY]: { S: 500, M: 500, L: 500, XL: 500, "2XL": 500, "3XL": 500 },
  [AIRMESH]: { S: 500, M: 500, L: 500, XL: 500, "2XL": 500, "3XL": 500 },
  "sport-everyday-pack": { S: 500, M: 500, L: 500, XL: 500, "2XL": 500, "3XL": 500 },
  "drawer-reset-kit": { S: 500, M: 500, L: 500, XL: 500, "2XL": 500, "3XL": 500 },
  "boxers-socks-kit": { S: 500, M: 500, L: 500, XL: 500, "2XL": 500, "3XL": 500 },
};
export const stockOf = (handle: string, size?: string) => (size ? STOCK[handle]?.[size as Size] ?? 0 : 999);

// Free gift unlocked by cart subtotal. Shown as a line in cart, checkout and the order.
export const GIFT_TIERS = [{ min: 75, name: "Mystery Gift" }];

/**
 * Real customer reviews only. Add them here once customers write them (name, city, text, stars, date).
 * The reviews section stays hidden while this list is empty.
 */
/** Real customer reviews only. Each one must come from a real buyer (order number on file). photo is optional: a URL to the buyer's own photo, shared with their permission. */
export type Review = { name: string; place: string; title: string; text: string; stars: number; date: string; photo?: string; order?: string };
export const REVIEWS: Review[] = [];

// ---- Funnel logic ----

/** Cart drawer: the next tier up, if there is one. */
export function nextTier(p: Product, n: number): Tier | null {
  const tiers = p.tiers;
  const i = tiers.findIndex((t) => t.n === n);
  return i >= 0 && i < tiers.length - 1 ? tiers[i + 1] : null;
}

/** Checkout bumps: low-priced add-ons with a checkout-only price. */
export const BUMPS: { key: string; handle: string; n: number; price: number; sized: boolean; title: string; text: string }[] = [
  { key: "socks", handle: SOCKS, n: 1, price: 12, sized: false, title: "Add 3 pairs of Bamboo Crew Socks", text: "Soft ribbed crew socks that match your boxers." },
  { key: "extra2", handle: AIRMESH, n: 2, price: 19.98, sized: true, title: "Add 2 more AirMesh pairs in your size", text: "Black and navy, $9.99 a pair. Ships in the same box." },
  { key: "bag", handle: BAG, n: 1, price: 5, sized: false, title: "Add a Mesh Wash Bag", text: "Keeps your pairs soft wash after wash." },
];
export function pickBumps(handles: string[], hasGift: boolean) {
  const out = BUMPS.filter((b) => {
    if (b.handle === SOCKS) return !handles.some((h) => h === SOCKS || h === "drawer-reset-kit" || h === "boxers-socks-kit");
    if (b.handle === BAG) return !hasGift && !handles.includes(BAG);
    return handles.some((h) => findProduct(h)?.sized);
  });
  return out.slice(0, 2);
}
export const bumpById = (key: string) => BUMPS.find((b) => b.key === key);
export const bumpRegular = (b: (typeof BUMPS)[number]) => r2((findProduct(b.handle)?.single ?? 0) * b.n);

export type Offer = { key: string; title: string; handles: string[]; price: number; regular: number; pitch: string; image: string; size?: string };
export type FunnelStep = { offer: Offer; downsell?: Offer };

/**
 * Post-purchase plan (one click, card saved on the first payment):
 * 1. 4 more AirMesh pairs in the shopper's size at $9.99 a pair, or 2 pairs at $10.99 if they say no.
 * 2. 6 pairs of bamboo socks, or 3 Everyday pairs if socks are already in the order.
 */
export function planFunnel(lines: { handle: string; size?: string | null }[]): FunnelStep[] {
  const handles = lines.map((l) => l.handle);
  const size = lines.find((l) => l.size)?.size ?? undefined;
  const steps: FunnelStep[] = [];
  const hasAir = handles.includes(AIRMESH) || handles.includes("sport-everyday-pack");
  if (size) {
    steps.push({
      offer: {
        key: "air4", title: `4 more AirMesh pairs (size ${size})`, handles: [AIRMESH], price: 39.96, regular: 99.96, image: AIR.pack8, size,
        pitch: hasAir
          ? "Your order is still open, so we can add four more pairs to the same box at $9.99 a pair. Black, navy, burgundy and grey, same size."
          : "Add the breathable one: four AirMesh pairs in your size at $9.99 a pair, packed in the same box.",
      },
      downsell: {
        key: "air2", title: `2 more AirMesh pairs (size ${size})`, handles: [AIRMESH], price: 21.98, regular: 49.98, image: AIR.main, size,
        pitch: "Not four? Take two more pairs in your size for $21.98, same box, no extra shipping.",
      },
    });
  }
  const hasSocks = handles.some((h) => h === SOCKS || h === "drawer-reset-kit" || h === "boxers-socks-kit");
  if (!hasSocks) {
    steps.push({ offer: { key: "socks6", title: "6 pairs of Bamboo Crew Socks", handles: [SOCKS], price: 19, regular: 36, image: IMG.socks6, pitch: "Matching bamboo crew socks, six pairs. Added to the same box at a price you only see here." } });
  } else if (size) {
    steps.push({ offer: { key: "everyday3", title: `3 Everyday Boxer Briefs (size ${size})`, handles: [EVERYDAY], price: 27, regular: 54, image: IMG.pack3, size, pitch: "The everyday pair for lighter days: soft bamboo, 6\" leg, same size." } });
  }
  return steps;
}
