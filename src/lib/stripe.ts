import "server-only";
import Stripe from "stripe";

let client: Stripe | undefined;

export function stripe(): Stripe {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key || key.includes("REPLACE_ME")) throw new Error("STRIPE_SECRET_KEY is not set");
    // STRIPE_API_HOST is only for local testing against stripe-mock.
    const host = process.env.STRIPE_API_HOST;
    client = new Stripe(key, {
      appInfo: { name: "Unfelt store" },
      maxNetworkRetries: 2,
      ...(host ? { host, protocol: "http" as const, port: Number(process.env.STRIPE_API_PORT ?? 12111) } : {}),
    });
  }
  return client;
}

export const stripeDashboardUrl = (piId: string, live: boolean) => `https://dashboard.stripe.com/${live ? "" : "test/"}payments/${piId}`;
export const isLiveKey = () => (process.env.STRIPE_SECRET_KEY ?? "").startsWith("sk_live_");
