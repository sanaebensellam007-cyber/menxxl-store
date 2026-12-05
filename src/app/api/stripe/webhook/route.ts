import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { markOrderPaid, markUpsellPaid } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

// Stripe calls this after every payment event. Add the endpoint in
// Stripe Dashboard > Developers > Webhooks:  https://YOUR-DOMAIN/api/stripe/webhook
// Events: payment_intent.succeeded, payment_intent.payment_failed, charge.refunded, charge.dispute.created
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const sql = await db();
  try {
    switch (event.type) {
      case "payment_intent.succeeded": {
        const pi = event.data.object;
        if (pi.metadata?.kind === "upsell" && pi.metadata.upsell_id) await markUpsellPaid(pi.metadata.upsell_id, pi.id);
        else await markOrderPaid(pi);
        break;
      }
      case "payment_intent.payment_failed": {
        const pi = event.data.object;
        const msg = pi.last_payment_error?.message ?? "Payment failed";
        if (pi.metadata?.kind === "upsell" && pi.metadata.upsell_id) {
          await sql`update order_upsells set status = 'failed', error = ${msg} where id = ${pi.metadata.upsell_id} and status <> 'succeeded'`;
        } else {
          await sql`update orders set last_error = ${msg} where stripe_pi = ${pi.id} and status = 'pending'`;
        }
        break;
      }
      case "charge.refunded": {
        const ch = event.data.object;
        const piId = typeof ch.payment_intent === "string" ? ch.payment_intent : ch.payment_intent?.id;
        if (!piId) break;
        const full = ch.amount_refunded >= ch.amount;
        await sql`update order_upsells set status = 'refunded' where stripe_pi = ${piId} and ${full}`;
        await sql`update orders set status = ${full ? "refunded" : "partially_refunded"} where stripe_pi = ${piId} and status in ('paid', 'partially_refunded')`;
        break;
      }
      case "charge.dispute.created": {
        const d = event.data.object;
        const piId = typeof d.payment_intent === "string" ? d.payment_intent : d.payment_intent?.id;
        if (piId) {
          await sql`update orders set disputed = true where stripe_pi = ${piId}`;
          await sql`update orders set disputed = true where id = (select order_id from order_upsells where stripe_pi = ${piId})`;
        }
        break;
      }
    }
    await sql`insert into stripe_events (id, type) values (${event.id}, ${event.type}) on conflict (id) do nothing`;
  } catch (err) {
    console.error("webhook handling failed", event.type, err);
    return NextResponse.json({ error: "Handler failed" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
