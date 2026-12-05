"use client";
import { useEffect, useState } from "react";
import { loadOrderRef, saveOrderRef, type OrderRef } from "@/store/cart";
import { money, r2, type Offer } from "@/store/catalog";
import { Pic } from "@/store/pic";
import { Tick } from "@/store/ui";
import { fetchOrder, type PublicOrder } from "./order-api";

export default function OfferPage() {
  const [ref, setRef] = useState<OrderRef | null>(null);
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const r = loadOrderRef();
    if (!r) {
      window.location.replace("/");
      return;
    }
    let tries = 0;
    const load = () =>
      fetchOrder(r.token).then((o) => {
        if (!o) return window.location.replace("/thank-you");
        if (o.status === "pending" && tries++ < 10) return void window.setTimeout(load, 1500);
        if (o.status !== "paid" || r.step >= o.plan.length) return window.location.replace("/thank-you");
        setRef(r);
        setOrder(o);
      });
    load();
  }, []);

  if (!ref || !order) {
    return <main className="mx-page"><div className="mx-wrap mx-prose"><h1>One moment...</h1></div></main>;
  }

  const step = order.plan[ref.step];
  const isDown = ref.stage === "down" && Boolean(step.downsell);
  const offer: Offer = isDown && step.downsell ? step.downsell : step.offer;
  const save = r2(offer.regular - offer.price);

  const go = (next: OrderRef) => {
    saveOrderRef(next);
    setError("");
    if (next.step >= order.plan.length) {
      window.location.href = "/thank-you";
      return;
    }
    setRef(next);
    window.scrollTo(0, 0);
  };
  const accept = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/upsell", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ t: ref.token, step: ref.step, choice: isDown ? "down" : "offer" }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "We could not add this. Nothing was charged.");
        setBusy(false);
        return;
      }
      setBusy(false);
      go({ ...ref, step: ref.step + 1, stage: "offer" });
    } catch {
      setError("We could not add this. Nothing was charged.");
      setBusy(false);
    }
  };
  const decline = () => {
    if (!isDown && step.downsell) go({ ...ref, stage: "down" });
    else go({ ...ref, step: ref.step + 1, stage: "offer" });
  };

  return (
    <main className="mx-offer">
      <div className="mx-wrap">
        <ol className="mx-funnel" aria-label="Order progress">
          <li data-done="true"><Tick size={16} />Order {order.number} confirmed</li>
          <li data-now="true">Special offer {ref.step + 1} of {order.plan.length}</li>
          <li>Summary</li>
        </ol>
        <div className="mx-offer-card" key={offer.key}>
          <div className="mx-offer-media">
            <Pic src={offer.image} alt={offer.title} sizes="(max-width: 800px) 100vw, 45vw" priority />
            <em>Save {money(save)}</em>
          </div>
          <div className="mx-offer-copy">
            <span className="mx-eyebrow">{isDown ? "How about this instead?" : "Wait, your order isn't packed yet"}</span>
            <h1>{isDown ? "Take" : "Add"} {offer.title} for {money(offer.price)}</h1>
            <p className="mx-price"><b>{money(offer.price)}</b><s>{money(offer.regular)}</s><em>Save {Math.round((save / offer.regular) * 100)}%</em></p>
            <p>{offer.pitch}</p>
            <ul className="mx-checks">
              <li><Tick size={18} />Ships in the same box, no extra shipping</li>
              <li><Tick size={18} />Covered by the same 45-day perfect fit guarantee</li>
              <li><Tick size={18} />This price is only on this page</li>
            </ul>
            {error && <p className="mx-err" role="alert">{error}</p>}
            <button type="button" className="mx-addbtn" onClick={accept} disabled={busy}>
              <span>{busy ? "Adding..." : "Yes, add it to my order"}</span>
              <span>{money(offer.price)}</span>
            </button>
            <button type="button" className="mx-offer-no" onClick={decline} disabled={busy}>No thanks{isDown || !step.downsell ? ", continue" : ""}</button>
            <p className="mx-offer-note">Clicking yes charges {money(offer.price)} to the card you just used, as a separate charge. Nothing is charged if you say no.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
