import "server-only";
import type Stripe from "stripe";
import { SIZES, bumpById, findProduct, findTier, planFunnel, type Offer } from "@/store/catalog";
import { lineId, lineMeta, lineName, lineTotal, summarize, type Line } from "@/store/pricing";
import { db, type LinkRow, type OrderLine, type OrderRow, type UpsellRow } from "./db";
import { DIGITAL_FILES } from "./digital";
import { toCents } from "./money";
import { stripe } from "./stripe";
import { newOrderNumber, newToken } from "./tokens";

export class CheckoutError extends Error {}

/** Re-price a cart on the server. The browser's prices are never trusted. */
export function priceCart(rawLines: unknown, rawCode: unknown, rawProtect: unknown) {
  if (!Array.isArray(rawLines) || rawLines.length === 0) throw new CheckoutError("Your cart is empty.");
  if (rawLines.length > 30) throw new CheckoutError("Your cart has too many lines.");
  const lines: Line[] = [];
  const seen = new Set<string>();
  const stale = () => new CheckoutError("Something in your cart is no longer available. Please review your cart.");
  for (const raw of rawLines as Record<string, unknown>[]) {
    const handle = String(raw?.handle ?? "");
    const qty = Number(raw?.qty);
    const n = Number(raw?.n);
    const p = findProduct(handle);
    if (!p || !Number.isInteger(qty) || qty < 1 || qty > 20) throw stale();
    const bump = raw.bump ? String(raw.bump) : undefined;
    const size = raw.size ? String(raw.size) : undefined;
    const color = raw.color ? String(raw.color) : undefined;
    if (size && !(SIZES as readonly string[]).includes(size)) throw stale();
    if (color && !p.colors?.some((c) => c.key === color)) throw stale();
    if (bump) {
      const b = bumpById(bump);
      if (!b || b.handle !== handle || b.n !== n || qty !== 1 || (b.sized && !size)) throw stale();
    } else {
      if (!findTier(p, n)) throw stale();
      if (p.sized && !size) throw new CheckoutError(`Please choose a size for ${p.short}.`);
    }
    const line: Line = { id: "", handle, qty, n, size, color, bump };
    line.id = lineId(line);
    if (seen.has(line.id)) throw stale();
    seen.add(line.id);
    lines.push(line);
  }
  const code = typeof rawCode === "string" ? rawCode.slice(0, 40) : "";
  const s = summarize(lines, code, rawProtect === true);
  if (s.total < 0.5) throw new CheckoutError("Your order total is too low.");
  const orderLines: OrderLine[] = lines.map((l) => ({
    id: l.id,
    handle: l.handle,
    name: lineName(l),
    qty: l.qty,
    unit_cents: null,
    total_cents: toCents(lineTotal(l)),
    label: lineMeta(l),
    n: l.n,
    size: l.size ?? null,
    color: l.color ?? null,
  }));
  return {
    lines: orderLines,
    gifts: s.gifts,
    code: s.codeOk ? s.appliedCode : null,
    subtotal: toCents(s.subtotal),
    discount: toCents(s.discount),
    protection: toCents(s.protection),
    shipping: toCents(s.shipping),
    total: toCents(s.total),
  };
}

const baseHandles = (o: Pick<OrderRow, "lines">) => o.lines.map((l) => l.handle);

// One-click add-ons charge the saved payment method again. That works for cards (incl. Apple Pay / Google Pay) and Link;
// Klarna, Cash App Pay and bank payments need the shopper to approve each charge, so they skip the offer pages.
const REUSABLE = new Set(["card", "link"]);
export const canUpsell = (o: Pick<OrderRow, "payment_type">) => !o.payment_type || REUSABLE.has(o.payment_type);
export const orderPlan = (o: Pick<OrderRow, "lines">) => planFunnel(o.lines.map((l) => ({ handle: l.handle, size: l.size ?? null })));

/** Create (or update, if the shopper edits their cart and tries again) the pending order and its PaymentIntent. */
export async function startCheckout(input: { lines: unknown; code: unknown; protect: unknown; email: unknown; token: unknown }) {
  const priced = priceCart(input.lines, input.code, input.protect);
  const email = typeof input.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) ? input.email.trim().slice(0, 200) : null;
  const sql = await db();
  const s = stripe();

  // Re-use the pending order from an earlier attempt in this browser.
  if (typeof input.token === "string" && input.token) {
    const [prev] = await sql<OrderRow[]>`select * from orders where token = ${input.token} and status = 'pending'`;
    if (prev?.stripe_pi) {
      const pi = await s.paymentIntents.retrieve(prev.stripe_pi);
      const cardOnly = pi.payment_method_types.length === 1 && pi.payment_method_types[0] === "card";
      if (cardOnly && (pi.status === "requires_payment_method" || pi.status === "requires_confirmation" || pi.status === "requires_action")) {
        if (email && prev.stripe_customer) await s.customers.update(prev.stripe_customer, { email });
        const updated = await s.paymentIntents.update(pi.id, { amount: priced.total, ...(email ? { receipt_email: email } : {}) });
        await sql`
          update orders set lines = ${sql.json(priced.lines)}, gifts = ${sql.json(priced.gifts)}, promo_code = ${priced.code},
            subtotal_cents = ${priced.subtotal}, discount_cents = ${priced.discount}, protection_cents = ${priced.protection}, shipping_cents = ${priced.shipping},
            total_cents = ${priced.total}, email = coalesce(${email}, email)
          where id = ${prev.id}`;
        return { clientSecret: updated.client_secret!, token: prev.token, number: prev.number, total: priced.total, hasOffers: orderPlan({ lines: priced.lines }).length > 0 };
      }
    }
  }

  const number = newOrderNumber();
  const token = newToken();
  const customer = await s.customers.create({ ...(email ? { email } : {}), metadata: { order_number: number } });
  const [row] = await sql<{ id: string }[]>`
    insert into orders (number, token, lines, gifts, promo_code, subtotal_cents, discount_cents, protection_cents, shipping_cents, total_cents, email, stripe_customer)
    values (${number}, ${token}, ${sql.json(priced.lines)}, ${sql.json(priced.gifts)}, ${priced.code}, ${priced.subtotal}, ${priced.discount},
            ${priced.protection}, ${priced.shipping}, ${priced.total}, ${email}, ${customer.id})
    returning id`;
  const pi = await s.paymentIntents.create(
    {
      amount: priced.total,
      currency: "usd",
      customer: customer.id,
      // Saves the card with the customer's consent so a post-purchase add-on can be charged in one click.
      setup_future_usage: "off_session",
      // Cards only (Apple Pay and Google Pay are cards too). Add more types here to offer them.
      payment_method_types: ["card"],
      description: `Unfelt order ${number}`,
      ...(email ? { receipt_email: email } : {}),
      metadata: { kind: "order", order_id: String(row.id), order_number: number },
    },
    { idempotencyKey: `order-${token}` },
  );
  await sql`update orders set stripe_pi = ${pi.id} where id = ${row.id}`;
  return { clientSecret: pi.client_secret!, token, number, total: priced.total, hasOffers: orderPlan({ lines: priced.lines }).length > 0 };
}

function shippingFrom(pi: Stripe.PaymentIntent) {
  const sh = pi.shipping;
  if (!sh) return null;
  return { name: sh.name ?? null, line1: sh.address?.line1 ?? null, line2: sh.address?.line2 ?? null, city: sh.address?.city ?? null, state: sh.address?.state ?? null, postal_code: sh.address?.postal_code ?? null, country: sh.address?.country ?? null };
}

async function createDownloads(orderId: string, handles: string[]) {
  const sql = await db();
  const days = Number(process.env.DOWNLOAD_LINK_DAYS ?? 7) || 7;
  const max = Number(process.env.DOWNLOAD_LINK_MAX ?? 5) || 5;
  for (const h of new Set(handles)) {
    for (const f of DIGITAL_FILES[h] ?? []) {
      await sql`
        insert into download_links (token, object_key, label, order_id, expires_at, max_downloads)
        values (${newToken()}, ${f.key}, ${f.label}, ${orderId}, ${new Date(Date.now() + days * 86_400_000)}, ${max})`;
    }
  }
}

/** Mark an order paid from its PaymentIntent. Safe to call many times (webhook retries, page polling). */
export async function markOrderPaid(pi: Stripe.PaymentIntent) {
  const sql = await db();
  const charge = typeof pi.latest_charge === "object" && pi.latest_charge ? pi.latest_charge : pi.latest_charge ? await stripe().charges.retrieve(pi.latest_charge) : null;
  const email = pi.receipt_email ?? charge?.billing_details?.email ?? null;
  const name = pi.shipping?.name ?? charge?.billing_details?.name ?? null;
  const phone = pi.shipping?.phone ?? charge?.billing_details?.phone ?? null;
  const pm = typeof pi.payment_method === "string" ? pi.payment_method : pi.payment_method?.id ?? null;
  const shipping = shippingFrom(pi);
  const ptype = charge?.payment_method_details?.type ?? null;
  const rows = await sql<OrderRow[]>`
    update orders set status = 'paid', paid_at = now(), last_error = null,
      email = coalesce(${email}, email), name = coalesce(${name}, name), phone = coalesce(${phone}, phone),
      shipping = coalesce(${shipping ? sql.json(shipping) : null}, shipping), payment_method = coalesce(${pm}, payment_method), payment_type = coalesce(${ptype}, payment_type)
    where stripe_pi = ${pi.id} and status = 'pending'
    returning *`;
  if (rows[0]) await createDownloads(rows[0].id, baseHandles(rows[0]));
}

/** If the webhook has not arrived yet, ask Stripe directly. */
export async function syncOrder(order: OrderRow): Promise<OrderRow> {
  if (order.status !== "pending" || !order.stripe_pi) return order;
  const pi = await stripe().paymentIntents.retrieve(order.stripe_pi, { expand: ["latest_charge"] });
  if (pi.status !== "succeeded") return order;
  await markOrderPaid(pi);
  const sql = await db();
  const [fresh] = await sql<OrderRow[]>`select * from orders where id = ${order.id}`;
  return fresh ?? order;
}

export async function orderByToken(token: string) {
  if (!token || token.length > 100) return null;
  const sql = await db();
  const [o] = await sql<OrderRow[]>`select * from orders where token = ${token}`;
  return o ?? null;
}

/** What the shopper's own browser may see about their order. */
export async function publicOrder(order: OrderRow) {
  const sql = await db();
  const upsells = await sql<UpsellRow[]>`select * from order_upsells where order_id = ${order.id} order by step`;
  const links = await sql<LinkRow[]>`select * from download_links where order_id = ${order.id} and not revoked order by id`;
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const plan = canUpsell(order) ? orderPlan(order) : [];
  return {
    number: order.number,
    status: order.status,
    email: order.email,
    lines: order.lines.map((l) => ({ name: l.name, qty: l.qty, total: l.total_cents, label: l.label })),
    shipping: order.shipping_cents,
    gifts: order.gifts,
    subtotal: order.subtotal_cents,
    discount: order.discount_cents,
    protection: order.protection_cents,
    total: order.total_cents + order.upsell_total_cents,
    upsells: upsells.filter((u) => u.status === "succeeded").map((u) => ({ title: u.title, amount: u.amount_cents })),
    taken: upsells.map((u) => ({ step: u.step, status: u.status })),
    downloads: links.map((l) => ({ label: l.label ?? l.object_key, url: `${site}/d/${l.token}`, expires: l.expires_at })),
    plan,
  };
}

function offerFor(order: OrderRow, step: number, choice: "offer" | "down"): Offer | null {
  const s = orderPlan(order)[step];
  if (!s) return null;
  return choice === "down" ? s.downsell ?? null : s.offer;
}

/** Mark an add-on paid. Safe to call many times. */
export async function markUpsellPaid(upsellId: string, piId: string) {
  const sql = await db();
  const rows = await sql<UpsellRow[]>`
    update order_upsells set status = 'succeeded', stripe_pi = ${piId}, error = null
    where id = ${upsellId} and status <> 'succeeded' returning *`;
  const u = rows[0];
  if (!u) return;
  await sql`update orders set upsell_total_cents = upsell_total_cents + ${u.amount_cents} where id = ${u.order_id}`;
  await createDownloads(u.order_id, u.handles);
}

/** One-click post-purchase add-on, charged to the card the shopper just used. */
export async function takeUpsell(order: OrderRow, step: number, choice: "offer" | "down") {
  if (order.status !== "paid") throw new CheckoutError("Your order is still being confirmed. Please try again in a moment.");
  if (!canUpsell(order)) throw new CheckoutError("One-click add-ons are only available for card payments.");
  const offer = offerFor(order, step, choice);
  if (!offer) throw new CheckoutError("This offer is no longer available.");
  if (!order.payment_method || !order.stripe_customer) throw new CheckoutError("We could not add this to your order.");
  const sql = await db();
  const amount = toCents(offer.price);
  const inserted = await sql<{ id: string }[]>`
    insert into order_upsells (order_id, step, offer_key, title, handles, amount_cents)
    values (${order.id}, ${step}, ${offer.key}, ${offer.title}, ${sql.json(offer.handles)}, ${amount})
    on conflict (order_id, step) do nothing
    returning id`;
  if (!inserted[0]) {
    const [prev] = await sql<{ status: string }[]>`select status from order_upsells where order_id = ${order.id} and step = ${step}`;
    if (prev?.status === "failed") throw new CheckoutError("This add-on could not be charged, so nothing was taken. Your original order is not affected.");
    return { ok: true as const, already: true };
  }
  const upsellId = inserted[0].id;
  try {
    const pi = await stripe().paymentIntents.create(
      {
        amount,
        currency: "usd",
        customer: order.stripe_customer,
        payment_method: order.payment_method,
        off_session: true,
        confirm: true,
        description: `Unfelt order ${order.number} add-on: ${offer.title}`,
        ...(order.email ? { receipt_email: order.email } : {}),
        metadata: { kind: "upsell", order_id: String(order.id), order_number: order.number, upsell_id: String(upsellId), step: String(step) },
      },
      { idempotencyKey: `upsell-${order.id}-${step}` },
    );
    if (pi.status === "succeeded") await markUpsellPaid(upsellId, pi.id);
    else await sql`update order_upsells set stripe_pi = ${pi.id}, status = 'pending' where id = ${upsellId}`;
    return { ok: true as const, already: false };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Payment failed";
    await sql`update order_upsells set status = 'failed', error = ${message.slice(0, 500)} where id = ${upsellId}`;
    throw new CheckoutError("Your bank did not approve this add-on, so nothing was charged. Your original order is not affected.");
  }
}
