"use client";
import { loadStripe, type Appearance } from "@stripe/stripe-js";
import { saveOrderRef, type Line } from "@/store/cart";

const PK = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";
export const stripePromise = PK && !PK.includes("REPLACE_ME") ? loadStripe(PK) : null;

export const appearance: Appearance = {
  theme: "stripe",
  variables: {
    colorPrimary: "#111214",
    colorText: "#111214",
    colorDanger: "#C2412D",
    colorBackground: "#ffffff",
    fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    borderRadius: "10px",
    spacingUnit: "4px",
  },
  rules: {
    ".Input": { border: "1px solid #D9D4CA", boxShadow: "none", padding: "13px 14px" },
    ".Input:focus": { border: "1px solid #111214", boxShadow: "0 0 0 3px rgba(217,164,58,.25)" },
    ".Label": { fontWeight: "600", color: "#5d5950" },
    ".Tab": { border: "1px solid #D9D4CA" },
    ".Tab--selected": { border: "1px solid #111214" },
  },
};
export const fonts = [{ cssSrc: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" }];

export type Intent = { clientSecret: string; token: string; number: string; total: number; hasOffers: boolean; error?: string };

const PENDING = "mx-pending-order";
const readPending = () => {
  try {
    return window.sessionStorage.getItem(PENDING);
  } catch {
    return null;
  }
};

/** Ask the server to price the cart and create (or update) the order and its PaymentIntent. */
export async function createIntent(input: { lines: Line[]; code: string; protect: boolean; email?: string; amount: number }): Promise<Intent> {
  const res = await fetch("/api/checkout/intent", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ lines: input.lines, code: input.code, protect: input.protect, email: input.email, token: readPending() }),
  });
  const data = (await res.json()) as Intent;
  if (!res.ok) throw new Error(data.error ?? "We could not start your payment.");
  if (data.total !== input.amount) throw new Error("Your total was updated. Please check your order and try again.");
  try {
    window.sessionStorage.setItem(PENDING, data.token);
  } catch {
    /* ignore */
  }
  return data;
}

/** After a successful payment: remember the order for the offer and thank-you pages, then go there. */
export function finishOrder(intent: Intent, clearCart?: () => void) {
  saveOrderRef({ token: intent.token, number: intent.number, step: 0, stage: "offer" });
  try {
    window.sessionStorage.removeItem(PENDING);
  } catch {
    /* ignore */
  }
  clearCart?.();
  window.location.href = intent.hasOffers ? "/offer" : "/thank-you";
}

export const returnUrl = (token: string) => `${window.location.origin}/checkout/complete?t=${encodeURIComponent(token)}`;

/** The cart total already includes shipping, so the wallet sheet shows the rate as included. */
export const expressClickOptions = (shipping: number) => ({
  emailRequired: true,
  phoneNumberRequired: false,
  shippingAddressRequired: true,
  allowedShippingCountries: ["US"],
  shippingRates: [{ id: "std", displayName: shipping > 0 ? `Standard shipping ($${shipping.toFixed(2)}, included in total)` : "Free standard shipping", amount: 0 }],
});

/** Apple Pay and Google Pay buttons show even when the shopper has no card saved yet (they can add one in the sheet). */
export const expressButtonOptions = {
  paymentMethods: { applePay: "always", googlePay: "always", link: "never", amazonPay: "never", paypal: "never" },
  buttonType: { applePay: "buy", googlePay: "buy" },
  buttonTheme: { applePay: "black", googlePay: "black" },
  // Side by side on one row when there is room, stacked on narrow phones.
  layout: { maxColumns: 2, maxRows: 2, overflow: "auto" },
} as const;
