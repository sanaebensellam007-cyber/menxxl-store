import { NextResponse } from "next/server";
import { CheckoutError, startCheckout } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const out = await startCheckout({ lines: body.lines, code: body.code, protect: body.protect, email: body.email, token: body.token });
    return NextResponse.json(out);
  } catch (err) {
    if (err instanceof CheckoutError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("checkout intent failed", err);
    return NextResponse.json({ error: "We could not start your payment. Please try again." }, { status: 500 });
  }
}
