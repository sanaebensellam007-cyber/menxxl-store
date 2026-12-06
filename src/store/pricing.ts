import { GIFT_TIERS, STORE, bumpById, bumpRegular, findProduct, findTier, r2, tierOffer, tierPrice, tierRegular } from "./catalog";

// Pure pricing logic, shared by the browser cart and the server (the server re-prices every order).
// A line is one product, one tier (pack size), one size and one color, times qty.
export type Line = { id: string; handle: string; qty: number; n: number; size?: string; color?: string; bump?: string };

export const lineId = (l: Omit<Line, "id" | "qty">) => [l.bump ? `bump:${l.bump}` : l.handle, l.n, l.size ?? "", l.color ?? ""].join("|");

export function lineTotal(l: Line, now = Date.now()): number {
  const p = findProduct(l.handle);
  if (!p) return 0;
  if (l.bump) {
    const b = bumpById(l.bump);
    return b ? r2(b.price * l.qty) : 0;
  }
  const t = findTier(p, l.n);
  return t ? r2(tierPrice(t, now) * l.qty) : 0;
}
export function lineRegular(l: Line): number {
  const p = findProduct(l.handle);
  if (!p) return 0;
  if (l.bump) {
    const b = bumpById(l.bump);
    return b ? r2(bumpRegular(b) * l.qty) : 0;
  }
  const t = findTier(p, l.n);
  return t ? r2(tierRegular(p, t) * l.qty) : 0;
}
export function lineName(l: Line): string {
  const p = findProduct(l.handle);
  if (!p) return l.handle;
  if (l.bump) return `${p.short}, ${bumpById(l.bump)?.n === 2 && p.sized ? "2 pairs" : findTier(p, 1)?.label ?? ""}`.replace(/, $/, "");
  const t = findTier(p, l.n);
  if (p.kind === "bundle") return p.short;
  const offer = t ? tierOffer(t) : undefined;
  return `${p.short}, ${t?.label ?? ""}${offer ? ` (${offer})` : ""}`;
}
export function lineMeta(l: Line): string {
  const p = findProduct(l.handle);
  const color = p?.colors?.find((c) => c.key === l.color)?.label;
  const mix = !l.bump && p ? findTier(p, l.n)?.mix?.join(", ") : undefined;
  return [l.size ? `Size ${l.size}` : "", color ?? mix ?? "", l.bump ? "Checkout offer" : ""].filter(Boolean).join(" · ");
}

/** Percentage codes. The welcome code gives a gift instead (see summarize), so today no code takes money off. */
export function discountPct(code: string) {
  const c = code.trim().toUpperCase();
  const welcome = c === STORE.promoCode ? STORE.promoPct : 0;
  if (welcome > 0) return { pct: welcome, code: STORE.promoCode };
  return { pct: 0, code: "" };
}
export const hasWelcomeGift = (code: string) => code.trim().toUpperCase() === STORE.promoCode;

export function summarize(lines: Line[], code: string, protect = false, now = Date.now()) {
  const subtotal = r2(lines.reduce((s, l) => s + lineTotal(l, now), 0));
  const regular = r2(lines.reduce((s, l) => s + lineRegular(l), 0));
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const gifts = GIFT_TIERS.filter((t) => subtotal >= t.min).map((t) => t.name);
  const welcomeGift = subtotal > 0 && hasWelcomeGift(code);
  if (welcomeGift) gifts.push(STORE.promoGift);
  const d = discountPct(code);
  const discount = r2((subtotal * d.pct) / 100);
  const shipping = subtotal === 0 || subtotal >= STORE.freeShipMin ? 0 : STORE.shipFee;
  const protection = protect && subtotal > 0 ? STORE.protectionPrice : 0;
  const total = r2(subtotal - discount + protection + shipping);
  const saved = r2(regular - (subtotal - discount));
  const goal = GIFT_TIERS[GIFT_TIERS.length - 1].min;
  const progress = Math.min(100, Math.round((subtotal / goal) * 100));
  const toShip = shipping > 0 ? r2(STORE.freeShipMin - subtotal) : 0;
  const nextGift = GIFT_TIERS.find((t) => subtotal < t.min);
  return {
    subtotal,
    regular,
    count,
    gifts,
    codeOk: d.pct > 0 || welcomeGift,
    appliedCode: welcomeGift ? STORE.promoCode : d.code,
    pct: d.pct,
    discount,
    shipping,
    protection,
    total,
    saved,
    progress,
    toShip,
    nextGift: nextGift && subtotal > 0 ? { name: nextGift.name, away: r2(nextGift.min - subtotal) } : null,
  };
}
