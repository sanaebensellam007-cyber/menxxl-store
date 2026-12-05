import { NextResponse } from "next/server";
import { orderByToken, publicOrder, syncOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("t") ?? "";
  const found = await orderByToken(token);
  if (!found) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  try {
    const order = await syncOrder(found);
    return NextResponse.json(await publicOrder(order), { headers: { "cache-control": "no-store" } });
  } catch (err) {
    console.error("order lookup failed", err);
    return NextResponse.json(await publicOrder(found), { headers: { "cache-control": "no-store" } });
  }
}
