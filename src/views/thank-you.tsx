"use client";
import { useEffect, useState } from "react";
import { loadOrderRef } from "@/store/cart";
import { STORE } from "@/store/catalog";
import { Tick } from "@/store/ui";
import { fetchOrder, usd, type PublicOrder } from "./order-api";

export default function ThankYou() {
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const r = loadOrderRef();
    if (!r) {
      setLoaded(true);
      return;
    }
    let tries = 0;
    const load = () =>
      fetchOrder(r.token).then((o) => {
        setOrder(o);
        setLoaded(true);
        if (o && o.status === "pending" && tries++ < 15) window.setTimeout(load, 2000);
      });
    load();
  }, []);

  if (!loaded) return <main className="mx-page"><div className="mx-wrap mx-prose"><h1>One moment...</h1></div></main>;
  if (!order) {
    return (
      <main className="mx-page">
        <div className="mx-wrap mx-prose">
          <h1>No recent order</h1>
          <p><a href="/">Back to the shop</a></p>
        </div>
      </main>
    );
  }
  const pending = order.status === "pending";
  return (
    <main className="mx-page mx-ty">
      <div className="mx-wrap">
        <div className="mx-ty-head">
          <span className="mx-ty-tick"><Tick size={56} /></span>
          <div>
            <h1>{pending ? "Thank you. We are confirming your payment." : "Thank you. Your order is in."}</h1>
            <p>Order {order.number}.{order.email ? ` A receipt is on its way to ${order.email}.` : ""}</p>
          </div>
        </div>
        <div className="mx-ty-grid">
          <section className="mx-ty-card">
            <h2>What you ordered</h2>
            <ul className="mx-ty-items">
              {order.lines.map((it, i) => (
                <li key={`${it.name}-${i}`}><span>{it.qty} x {it.name}</span><b>{usd(it.total)}</b></li>
              ))}
              {order.protection > 0 && <li><span>Shipping protection</span><b>{usd(order.protection)}</b></li>}
              {order.upsells.map((u, i) => (
                <li key={`u-${i}`}><span>{u.title} (add-on)</span><b>{usd(u.amount)}</b></li>
              ))}
              {order.gifts.map((g) => (
                <li key={g}><span>{g} (free gift)</span><b>FREE</b></li>
              ))}
            </ul>
            {order.discount > 0 && <div className="mx-sumrow mx-sumrow-off"><span>Discount</span><b>−{usd(order.discount)}</b></div>}
            <div className="mx-sumrow"><span>Shipping</span><b>{order.shipping > 0 ? usd(order.shipping) : "Free"}</b></div>
            <div className="mx-sumrow mx-sumrow-total"><span>Total</span><b>{usd(order.total)}</b></div>
          </section>
          <section className="mx-ty-card">
            {order.downloads.length > 0 && (
              <>
                <h2>Your downloads</h2>
                <ul className="mx-ty-next">
                  {order.downloads.map((d) => (
                    <li key={d.url}><a href={d.url}>{d.label}</a></li>
                  ))}
                </ul>
                <p>These links are private to you and expire after a few downloads, so save the files to your device.</p>
              </>
            )}
            <h2>What happens next</h2>
            <ol className="mx-ty-next">
              <li>You get a payment receipt by email.</li>
              <li>Your order is processed within 24 hours and handed to our shipping partner.</li>
              <li>A tracking number arrives by email as soon as it leaves.</li>
            </ol>
            <p>Questions? Write to <a href={`mailto:${STORE.email}`}>{STORE.email}</a>.</p>
            <a href="/" className="mx-btn">Back to the store</a>
          </section>
        </div>
      </div>
    </main>
  );
}
