import { db, type OrderRow } from "@/lib/db";
import { fmtCents } from "@/lib/money";
import { AdminNav, fmtDate } from "./nav";

export const dynamic = "force-dynamic";

type Search = { q?: string; status?: string; ship?: string };

export default async function Orders({ searchParams }: { searchParams: Promise<Search> }) {
  const { q = "", status = "all", ship = "all" } = await searchParams;
  const sql = await db();
  const term = q.trim() ? `%${q.trim().toLowerCase()}%` : null;
  const orders = await sql<OrderRow[]>`
    select * from orders
    where (${status} = 'all' and status <> 'pending' or status = ${status})
      and (${ship} = 'all' or fulfillment_status = ${ship})
      and (${term}::text is null or lower(number) like ${term} or lower(coalesce(email, '')) like ${term} or lower(coalesce(name, '')) like ${term})
    order by created_at desc limit 200`;
  const [stats] = await sql<{ today: number; today_rev: number; month: number; month_rev: number; to_ship: number }[]>`
    select
      count(*) filter (where paid_at >= date_trunc('day', now() at time zone 'America/New_York') at time zone 'America/New_York')::int as today,
      coalesce(sum(total_cents + upsell_total_cents) filter (where paid_at >= date_trunc('day', now() at time zone 'America/New_York') at time zone 'America/New_York'), 0)::int as today_rev,
      count(*) filter (where paid_at >= now() - interval '30 days')::int as month,
      coalesce(sum(total_cents + upsell_total_cents) filter (where paid_at >= now() - interval '30 days'), 0)::int as month_rev,
      count(*) filter (where status = 'paid' and fulfillment_status = 'unfulfilled')::int as to_ship
    from orders where status in ('paid', 'partially_refunded', 'refunded')`;
  const [take] = await sql<{ shown: number; taken: number }[]>`
    select count(distinct order_id)::int as shown, count(*) filter (where status = 'succeeded')::int as taken
    from order_upsells where created_at >= now() - interval '30 days'`;
  return (
    <>
      <AdminNav on="orders" />
      <main className="ad-main">
        <div className="ad-stats">
          <div className="ad-stat"><span>Orders today (ET)</span><strong>{stats.today}</strong></div>
          <div className="ad-stat"><span>Revenue today</span><strong>{fmtCents(stats.today_rev)}</strong></div>
          <div className="ad-stat"><span>Orders, last 30 days</span><strong>{stats.month}</strong></div>
          <div className="ad-stat"><span>Revenue, last 30 days</span><strong>{fmtCents(stats.month_rev)}</strong></div>
          <div className="ad-stat"><span>Add-ons taken, 30 days</span><strong>{take.taken}</strong></div>
          <div className="ad-stat"><span>Waiting to ship</span><strong>{stats.to_ship}</strong></div>
        </div>
        <form className="ad-bar" method="get">
          <input name="q" defaultValue={q} placeholder="Order number, email or name" />
          <select name="status" defaultValue={status}>
            <option value="all">All paid and refunded</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
            <option value="partially_refunded">Partly refunded</option>
            <option value="pending">Abandoned / unpaid</option>
          </select>
          <select name="ship" defaultValue={ship}>
            <option value="all">Any shipping status</option>
            <option value="unfulfilled">Not shipped</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button className="ad-btn" type="submit">Filter</button>
          <a className="ad-btn alt" href="/api/admin/orders.csv">Export CSV</a>
        </form>
        <div className="ad-wrap">
          <table className="ad-table">
            <thead>
              <tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Shipping</th></tr>
            </thead>
            <tbody>
              {orders.length === 0 && (
                <tr><td colSpan={7} className="ad-note">No orders yet.</td></tr>
              )}
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><a href={`/admin/orders/${o.number}`}><b>{o.number}</b></a></td>
                  <td>{fmtDate(o.paid_at ?? o.created_at)}</td>
                  <td>{o.shipping?.name ?? o.name ?? ""}<br /><span className="ad-note">{o.email}</span></td>
                  <td>{o.lines.map((l) => `${l.qty} x ${l.name}`).join(", ")}{o.upsell_total_cents > 0 && <><br /><span className="ad-note">+ add-ons</span></>}</td>
                  <td>{fmtCents(o.total_cents + o.upsell_total_cents)}</td>
                  <td><span className="ad-pill" data-s={o.status}>{o.status.replace("_", " ")}</span>{o.disputed && <> <span className="ad-pill" data-s="disputed">disputed</span></>}</td>
                  <td><span className="ad-pill" data-s={o.fulfillment_status}>{o.fulfillment_status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="ad-note">Showing up to 200 orders. Times are US Eastern. Abandoned checkouts are kept under &quot;Abandoned / unpaid&quot;.</p>
      </main>
    </>
  );
}
