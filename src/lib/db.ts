import "server-only";
import postgres from "postgres";
import { SCHEMA } from "./schema";

let client: postgres.Sql | undefined;
let ready: Promise<void> | undefined;

/** Shared Postgres client. Tables are created on first use. */
export async function db(): Promise<postgres.Sql> {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    const local = /localhost|127\.0\.0\.1/.test(url);
    client = postgres(url, { max: Number(process.env.DATABASE_POOL_MAX ?? 5), prepare: false, ssl: local ? false : "require", idle_timeout: 20 });
  }
  if (!ready) {
    const c = client;
    ready = c.unsafe(SCHEMA).then(() => undefined);
    ready.catch(() => {
      ready = undefined;
    });
  }
  await ready;
  return client;
}

export type OrderRow = {
  id: string;
  number: string;
  token: string;
  status: string;
  email: string | null;
  name: string | null;
  phone: string | null;
  shipping: ShippingAddress | null;
  lines: OrderLine[];
  gifts: string[];
  promo_code: string | null;
  subtotal_cents: number;
  discount_cents: number;
  protection_cents: number;
  shipping_cents: number;
  total_cents: number;
  upsell_total_cents: number;
  currency: string;
  stripe_pi: string | null;
  stripe_customer: string | null;
  payment_method: string | null;
  payment_type: string | null;
  last_error: string | null;
  disputed: boolean;
  fulfillment_status: string;
  carrier: string | null;
  tracking_number: string | null;
  shipped_at: Date | null;
  notes: string | null;
  created_at: Date;
  paid_at: Date | null;
};

export type OrderLine = { id: string; handle: string; name: string; qty: number; unit_cents: number | null; total_cents: number; label: string; n?: number; size?: string | null; color?: string | null };
export type ShippingAddress = { name?: string | null; line1?: string | null; line2?: string | null; city?: string | null; state?: string | null; postal_code?: string | null; country?: string | null };

export type UpsellRow = {
  id: string;
  order_id: string;
  step: number;
  offer_key: string;
  title: string;
  handles: string[];
  amount_cents: number;
  stripe_pi: string | null;
  status: string;
  error: string | null;
  created_at: Date;
};

export type LinkRow = {
  id: string;
  token: string;
  object_key: string;
  label: string | null;
  disposition: string;
  order_id: string | null;
  expires_at: Date | null;
  max_downloads: number | null;
  downloads: number;
  last_used_at: Date | null;
  revoked: boolean;
  created_at: Date;
};
