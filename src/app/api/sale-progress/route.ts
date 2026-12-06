import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { SALE, findProduct, saleActive } from "@/store/catalog";

// Real share of the sale stock already sold: paid boxer pairs since the sale started, against SALE.units.
// The page only shows the bar at 25% or more, so it never invents demand.
export const revalidate = 300;

export async function GET() {
  if (!saleActive()) return NextResponse.json({ pct: null });
  try {
    const sql = await db();
    const rows = await sql<{ lines: { handle: string; n?: number; qty: number }[] }[]>`
      select lines from orders where status = 'paid' and created_at >= ${new Date(SALE.startsAt)}`;
    let pairs = 0;
    for (const r of rows) for (const l of r.lines ?? []) if (findProduct(l.handle)?.kind === "boxer") pairs += (l.n ?? 1) * l.qty;
    const pct = Math.min(99, Math.round((pairs / SALE.units) * 100));
    return NextResponse.json({ pct }, { headers: { "cache-control": "public, s-maxage=300" } });
  } catch {
    return NextResponse.json({ pct: null });
  }
}
