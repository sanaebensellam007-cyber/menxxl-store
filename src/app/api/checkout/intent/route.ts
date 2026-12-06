import { NextResponse } from "next/server";
import { CheckoutError, startCheckout } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!process.env.DATABASE_URL) {
    console.error("checkout intent blocked: DATABASE_URL is not set (connect a Neon database in Vercel > Storage)");
    return NextResponse.json({ error: "Checkout is being set up and can't take payments yet. Please try again shortly." }, { status: 503 });
  }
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
