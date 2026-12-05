import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, type LinkRow, type OrderRow, type UpsellRow } from "@/lib/db";
import { fmtCents } from "@/lib/money";
import { isLiveKey, stripeDashboardUrl } from "@/lib/stripe";
import { AdminNav, fmtDate } from "../../nav";

export const dynamic = "force-dynamic";

async function saveFulfillment(form: FormData) {
  "use server";
  const id = String(form.get("id"));
  const status = String(form.get("fulfillment_status"));
  if (!["unfulfilled", "shipped", "delivered", "cancelled"].includes(status)) return;
  const carrier = String(form.get("carrier") ?? "").slice(0, 60) || null;
  const tracking = String(form.get("tracking_number") ?? "").slice(0, 100) || null;
  const notes = String(form.get("notes") ?? "").slice(0, 2000) || null;
  const sql = await db();
  const [o] = await sql<{ number: string }[]>`
    update orders set fulfillment_status = ${status}, carrier = ${carrier}, tracking_number = ${tracking}, notes = ${notes},
      shipped_at = case when ${status} = 'shipped' and shipped_at is null then now() else shipped_at end
    where id = ${id} returning number`;
  if (o) revalidatePath(`/admin/orders/${o.number}`);
}

export default async function OrderPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const sql = await db();
  const [o] = await sql<OrderRow[]>`select * from orders where number = ${number}`;
  if (!o) notFound();
  const upsells = await sql<UpsellRow[]>`select * from order_upsells where order_id = ${o.id} order by step`;
  const links = await sql<LinkRow[]>`select * from download_links where order_id = ${o.id} order by id`;
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const live = isLiveKey();
  const a = o.shipping;
  return (
    <>
      <AdminNav on="orders" />
      <main className="ad-main">
        <p><a href="/admin">← All orders</a></p>
        <h1>
          Order {o.number} <span className="ad-pill" data-s={o.status}>{o.status.replace("_", " ")}</span>{" "}
          <span className="ad-pill" data-s={o.fulfillment_status}>{o.fulfillment_status}</span>
          {o.disputed && <> <span className="ad-pill" data-s="disputed">disputed</span></>}
        </h1>
        <div className="ad-grid">
          <div>
            <section className="ad-card">
              <h2>Items</h2>
              <table className="ad-table">
                <tbody>
                  {o.lines.map((l) => (
                    <tr key={l.id}><td>{l.qty} x {l.name}{l.label && <span className="ad-note"> · {l.label}</span>}</td><td>{fmtCents(l.total_cents)}</td></tr>
                  ))}
                  {o.gifts.map((g) => (
                    <tr key={g}><td>{g} <span className="ad-note">· free gift, pack it too</span></td><td>FREE</td></tr>
                  ))}
                  {o.protection_cents > 0 && <tr><td>Shipping Protection</td><td>{fmtCents(o.protection_cents)}</td></tr>}
                  {o.shipping_cents > 0 && <tr><td>Shipping</td><td>{fmtCents(o.shipping_cents)}</td></tr>}
                  {o.discount_cents > 0 && <tr><td>Discount {o.promo_code}</td><td>−{fmtCents(o.discount_cents)}</td></tr>}
                  <tr><td><b>Order total</b></td><td><b>{fmtCents(o.total_cents)}</b></td></tr>
                </tbody>
              </table>
            </section>
            {upsells.length > 0 && (
              <section className="ad-card">
                <h2>Post-purchase add-ons</h2>
                <table className="ad-table">
                  <tbody>
                    {upsells.map((u) => (
                      <tr key={u.id}>
                        <td>{u.title}<br /><span className="ad-note">{u.handles.join(", ")}</span>{u.error && <><br /><span className="ad-note">{u.error}</span></>}</td>
                        <td>{fmtCents(u.amount_cents)}</td>
                        <td><span className="ad-pill" data-s={u.status}>{u.status}</span></td>
                        <td>{u.stripe_pi && <a href={stripeDashboardUrl(u.stripe_pi, live)} target="_blank" rel="noreferrer">Stripe</a>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="ad-note">Ship succeeded add-ons in the same package. Each add-on is its own charge in Stripe.</p>
              </section>
            )}
            {links.length > 0 && (
              <section className="ad-card">
                <h2>Download links sent to this buyer</h2>
                <table className="ad-table">
                  <tbody>
                    {links.map((l) => (
                      <tr key={l.id}>
                        <td>{l.label ?? l.object_key}<br /><span className="ad-code">{site}/d/{l.token}</span></td>
                        <td>{l.downloads}/{l.max_downloads ?? "∞"} used</td>
                        <td>expires {fmtDate(l.expires_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}
            <section className="ad-card">
              <h2>Shipping</h2>
              <form action={saveFulfillment} className="ad-form">
                <input type="hidden" name="id" value={o.id} />
                <label>Status
                  <select name="fulfillment_status" defaultValue={o.fulfillment_status}>
                    <option value="unfulfilled">Not shipped</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </label>
                <label>Carrier<input name="carrier" defaultValue={o.carrier ?? ""} placeholder="USPS, UPS, YunExpress..." /></label>
                <label>Tracking number<input name="tracking_number" defaultValue={o.tracking_number ?? ""} /></label>
                <label>Internal notes<textarea name="notes" rows={3} defaultValue={o.notes ?? ""} /></label>
                <div><button className="ad-btn" type="submit">Save</button></div>
                {o.shipped_at && <p className="ad-note">Marked shipped {fmtDate(o.shipped_at)}.</p>}
              </form>
            </section>
          </div>
          <div>
            <section className="ad-card">
              <h2>Customer</h2>
              <dl className="ad-kv">
                <dt>Name</dt><dd>{a?.name ?? o.name}</dd>
                <dt>Email</dt><dd>{o.email && <a href={`mailto:${o.email}?subject=${encodeURIComponent(`Your MENXXL order ${o.number}`)}`}>{o.email}</a>}</dd>
                <dt>Phone</dt><dd>{o.phone}</dd>
                <dt>Ship to</dt>
                <dd>{a ? <>{a.line1}{a.line2 ? <>, {a.line2}</> : null}<br />{a.city}, {a.state} {a.postal_code}<br />{a.country}</> : "Not captured"}</dd>
              </dl>
            </section>
            <section className="ad-card">
              <h2>Payment</h2>
              <dl className="ad-kv">
                <dt>Placed</dt><dd>{fmtDate(o.created_at)}</dd>
                <dt>Paid</dt><dd>{fmtDate(o.paid_at)}</dd>
                <dt>Stripe payment</dt><dd className="ad-code">{o.stripe_pi}</dd>
                <dt>Collected</dt><dd>{fmtCents(o.total_cents + o.upsell_total_cents)}</dd>
                {o.last_error && <><dt>Last error</dt><dd>{o.last_error}</dd></>}
              </dl>
              {o.stripe_pi && (
                <p style={{ marginTop: 12 }}>
                  <a className="ad-btn alt" href={stripeDashboardUrl(o.stripe_pi, live)} target="_blank" rel="noreferrer">Open in Stripe</a>
                </p>
              )}
              <p className="ad-note">Refunds are issued from Stripe. This page updates automatically when Stripe reports the refund.</p>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
