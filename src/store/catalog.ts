import { IMG } from "../media";

// ---- Store settings: edit these in one place ----
export const STORE = {
  name: "MENXXL",
  domain: "menxxl.com",
  company: "SBSCOMMERCE LLC",
  address1: "30 N Gould St #70871",
  address2: "Sheridan, WY 82801, USA",
  email: "support@menxxl.com",
  // Leave phone empty to hide it everywhere.
  phone: "",
  phoneHref: "",
  // First-order code given by the email pop-up.
  promoCode: "WELCOME10",
  promoPct: 10,
  protectionPrice: 2.95,
  freeShipMin: 50,
  shipFee: 5.95,
  // Your 3PL's same-day cutoff (US Eastern), Monday to Friday. Orders after it ship the next business day.
  cutoffHourET: 13,
  deliveryDays: "3 to 5 business days",
  returnDays: 45,
  updated: "December 5, 2026",
};

/**
 * A real, time-limited sale. While it runs, its code is applied to every cart automatically and the site shows a
 * countdown to `endsAt`. After `endsAt` the banner disappears and prices go back to normal on their own.
 * Set `endsAt` to "" to switch the sale off.
 */
export const SALE = {
  label: "Holiday Sale",
  code: "HOLIDAY15",
  pct: 15,
  endsAt: "2026-12-21T23:59:59-05:00",
};
export const saleActive = (now = Date.now()) => Boolean(SALE.endsAt) && now < Date.parse(SALE.endsAt);

export const r2 = (n: number) => Math.round(n * 100) / 100;
export const money = (n: number) => `$${n.toFixed(2)}`;

export type Shot = { src: string; alt: string };
export type Tier = { n: number; price: number; label: string; tag?: string; perk?: string };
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
export const SPORT = "coolmesh-sport-boxer";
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
    bullets: ["Soft, breathable bamboo viscose", "6\" leg that stays down, no ride-up", "Wide waistband that won't roll or dig", "Contoured front pouch, flat seams"],
    details: [
      "Fabric: 95% viscose made from bamboo, 5% spandex",
      "4-way stretch knit, pre-shrunk",
      "Wide 1.5\" brushed elastic waistband",
      "Contoured pouch and flat-lock seams",
      "Machine wash cold, tumble dry low",
    ],
  },
  {
    handle: SPORT,
    name: "The CoolMesh Sport Boxer",
    short: "CoolMesh Sport Boxer",
    sub: "Breathable mesh zones · 6\" leg · no chafing",
    kind: "boxer",
    single: 22,
    unitWord: "pair",
    sized: true,
    fit: "Workout · 6\" leg",
    badge: "New",
    tiers: [
      { n: 1, price: 22, label: "1 pair" },
      { n: 4, price: 59, label: "4-pack", tag: "Most popular", perk: "Free shipping" },
      { n: 8, price: 99, label: "8-pack", tag: "Best value", perk: "Free shipping + free wash bag" },
    ],
    colors: [{ key: "sport", label: "Sport Mix", swatches: [C.black, C.navy, C.charcoal, C.burgundy], image: IMG.sport4 }],
    images: [
      { src: IMG.sport4, alt: "Four CoolMesh Sport Boxers in black, navy, charcoal and burgundy" },
      { src: IMG.sportNavy, alt: "Navy CoolMesh Sport Boxer, front view" },
      { src: IMG.meshMacro, alt: "Close-up of the perforated mesh vents" },
      { src: IMG.lifeGym, alt: "Man leaving the gym in joggers" },
    ],
    blurb:
      "Built for the gym, long shifts and hot days. Perforated mesh zones on the legs let heat out, and a smooth finish keeps thighs from chafing.",
    bullets: ["Perforated mesh zones for airflow", "Smooth, anti-chafe leg", "Quick-drying, 4-way stretch", "Wide waistband that stays flat"],
    details: [
      "Fabric: 90% viscose made from bamboo, 10% spandex, mesh panels 88% nylon, 12% spandex",
      "Perforated vents on both legs",
      "6\" leg with silicone-free gripper hem",
      "Machine wash cold, tumble dry low",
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
    name: "Sport + Everyday Pack",
    short: "Sport + Everyday Pack",
    sub: "4 Everyday + 4 CoolMesh Sport",
    kind: "bundle",
    single: 89,
    regular: 160,
    unitWord: "pack",
    sized: true,
    badge: "Bundle",
    tiers: [{ n: 1, price: 89, label: "8 pairs", perk: "Free shipping + free wash bag" }],
    images: [
      { src: IMG.sportEveryday8, alt: "Four Everyday Boxer Briefs above four CoolMesh Sport Boxers" },
      { src: IMG.meshMacro, alt: "Close-up of the mesh vents" },
      { src: IMG.waistband, alt: "The waistband lying flat" },
    ],
    blurb: "One pair for every day and every workout. Four Everyday Boxer Briefs plus four CoolMesh Sport Boxers, all in one size.",
    bullets: ["8 pairs in one size", "Everyday comfort plus gym-ready airflow", "Ships free with a free wash bag"],
    includes: ["4 x Everyday Boxer Brief (Classic Mix)", "4 x CoolMesh Sport Boxer (Sport Mix)", "1 x Mesh Wash Bag (free)"],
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
      { src: IMG.unboxing, alt: "Opening the MENXXL box" },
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
export const perUnit = (p: Product, t: Tier) => r2(t.price / t.n);
/** Lowest per-pair price a product page can advertise. */
export const fromPrice = (p: Product) => Math.min(...p.tiers.map((t) => t.price / t.n));

/**
 * Stock by size. Replace these with the real counts from your 3PL. The site only says "low stock" when a size is at or
 * below LOW_STOCK, so the warning is always true.
 */
export const LOW_STOCK = 12;
export const STOCK: Record<string, Partial<Record<Size, number>>> = {
  [EVERYDAY]: { S: 64, M: 210, L: 240, XL: 180, "2XL": 9, "3XL": 7 },
  [SPORT]: { S: 30, M: 96, L: 110, XL: 11, "2XL": 40, "3XL": 18 },
  "sport-everyday-pack": { S: 20, M: 60, L: 72, XL: 11, "2XL": 30, "3XL": 14 },
  "drawer-reset-kit": { S: 15, M: 40, L: 44, XL: 38, "2XL": 6, "3XL": 5 },
  "boxers-socks-kit": { S: 18, M: 52, L: 61, XL: 47, "2XL": 9, "3XL": 7 },
};
export const stockOf = (handle: string, size?: string) => (size ? STOCK[handle]?.[size as Size] ?? 0 : 999);

// Free gift unlocked by cart subtotal. Shown as a line in cart, checkout and the order.
export const GIFT_TIERS = [{ min: 70, name: "Mesh Wash Bag" }];

/**
 * Real customer reviews only. Add them here once customers write them (name, city, text, stars, date).
 * The reviews section stays hidden while this list is empty.
 */
export const REVIEWS: { name: string; place: string; title: string; text: string; stars: number; date: string }[] = [];

// ---- Funnel logic ----

/** Cart drawer: the next tier up, if there is one. */
export function nextTier(p: Product, n: number): Tier | null {
  const i = p.tiers.findIndex((t) => t.n === n);
  return i >= 0 && i < p.tiers.length - 1 ? p.tiers[i + 1] : null;
}

/** Checkout bumps: low-priced add-ons with a checkout-only price. */
export const BUMPS: { key: string; handle: string; n: number; price: number; sized: boolean; title: string; text: string }[] = [
  { key: "socks", handle: SOCKS, n: 1, price: 12, sized: false, title: "Add 3 pairs of Bamboo Crew Socks", text: "Soft ribbed crew socks that match your boxers." },
  { key: "extra2", handle: EVERYDAY, n: 2, price: 20, sized: true, title: "Add 2 more Everyday pairs in your size", text: "Black and navy. Ships in the same box." },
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

/** Post-purchase plan: one upsell in the shopper's size (with a cheaper downsell), then one add-on. */
export function planFunnel(lines: { handle: string; size?: string | null }[]): FunnelStep[] {
  const handles = lines.map((l) => l.handle);
  const size = lines.find((l) => l.size)?.size ?? undefined;
  const steps: FunnelStep[] = [];
  const onlySport = handles.includes(SPORT) && !handles.includes(EVERYDAY) && !handles.some((h) => findProduct(h)?.kind === "bundle");
  if (size) {
    if (onlySport) {
      steps.push({
        offer: { key: "everyday3", title: `3 Everyday Boxer Briefs (size ${size})`, handles: [EVERYDAY], price: 27, regular: 54, image: IMG.pack3, size, pitch: "Your CoolMesh pairs are for the gym. These are for every other day: soft bamboo, 6\" leg, same size." },
        downsell: { key: "everyday2", title: `2 Everyday Boxer Briefs (size ${size})`, handles: [EVERYDAY], price: 19, regular: 36, image: IMG.frontBlack, size, pitch: "Just two pairs to try the Everyday fit, in your size." },
      });
    } else {
      steps.push({
        offer: { key: "more3", title: `3 more Everyday pairs (size ${size})`, handles: [EVERYDAY], price: 24, regular: 54, image: IMG.pack3, size, pitch: "Stock up while your order is still open. Three more pairs in black, navy and charcoal, same size, same box." },
        downsell: { key: "more2", title: `2 more Everyday pairs (size ${size})`, handles: [EVERYDAY], price: 17, regular: 36, image: IMG.frontBlack, size, pitch: "Not three? Take two more pairs in your size for $17." },
      });
    }
  }
  const hasSocks = handles.some((h) => h === SOCKS || h === "drawer-reset-kit" || h === "boxers-socks-kit");
  if (!hasSocks) {
    steps.push({ offer: { key: "socks6", title: "6 pairs of Bamboo Crew Socks", handles: [SOCKS], price: 19, regular: 36, image: IMG.socks6, pitch: "Matching bamboo crew socks, six pairs. Added to the same box at a price you only see here." } });
  } else if (size && !handles.includes(SPORT) && !handles.includes("sport-everyday-pack")) {
    steps.push({ offer: { key: "sport2", title: `2 CoolMesh Sport Boxers (size ${size})`, handles: [SPORT], price: 25, regular: 44, image: IMG.sportNavy, size, pitch: "Two gym-ready pairs with mesh vents, in your size." } });
  }
  return steps;
}
