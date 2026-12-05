import { db, type OrderRow } from "@/lib/db";

export const dynamic = "force-dynamic";

const cell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : v instanceof Date ? v.toISOString() : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET() {
  const sql = await db();
  const rows = await sql<OrderRow[]>`select * from orders where status <> 'pending' order by created_at desc limit 10000`;
  const head = ["number", "created_at", "status", "fulfillment", "email", "name", "phone", "line1", "line2", "city", "state", "zip", "country", "items", "total_usd", "carrier", "tracking"];
  const lines = rows.map((o) =>
    [
      o.number, o.created_at, o.status, o.fulfillment_status, o.email, o.shipping?.name ?? o.name, o.phone,
      o.shipping?.line1, o.shipping?.line2, o.shipping?.city, o.shipping?.state, o.shipping?.postal_code, o.shipping?.country,
      o.lines.map((l) => `${l.qty} x ${l.name}`).join("; "),
      ((o.total_cents + o.upsell_total_cents) / 100).toFixed(2), o.carrier, o.tracking_number,
    ].map(cell).join(","),
  );
  return new Response([head.join(","), ...lines].join("\n"), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="orders-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}
