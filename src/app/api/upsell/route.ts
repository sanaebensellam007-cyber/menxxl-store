import { NextResponse } from "next/server";
import { CheckoutError, orderByToken, syncOrder, takeUpsell } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { t?: string; step?: number; choice?: string };
  const found = await orderByToken(String(body.t ?? ""));
  if (!found) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  const step = Number(body.step);
  const choice = body.choice === "down" ? "down" : "offer";
  if (!Number.isInteger(step) || step < 0 || step > 10) return NextResponse.json({ error: "Invalid offer" }, { status: 400 });
  try {
    const order = await syncOrder(found);
    return NextResponse.json(await takeUpsell(order, step, choice));
  } catch (err) {
    if (err instanceof CheckoutError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("upsell failed", err);
    return NextResponse.json({ error: "We could not add this. Nothing was charged." }, { status: 500 });
  }
}
