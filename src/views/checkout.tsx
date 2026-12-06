"use client";
import { AddressElement, CardCvcElement, CardExpiryElement, CardNumberElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import type { StripeCardNumberElementOptions } from "@stripe/stripe-js";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { lineMeta, lineName, lineRegular, lineTotal, useCart } from "@/store/cart";
import { ExpressPay } from "./express-pay";
import { appearance, createIntent as requestIntent, finishOrder, fonts, returnUrl, stripePromise } from "./pay";
import { SALE, STORE, bumpById, bumpRegular, findProduct, findTier, money, pickBumps, saleActive } from "@/store/catalog";
import { Pic } from "@/store/pic";
import { ProtectToggle, SaleClock, saleEndLabel } from "@/store/sections";
import { Glyph, Logo, PayIcons, Tick } from "@/store/ui";

export default function Checkout() {
  const cart = useCart();
  const { ready } = cart;
  const lineCount = cart.lines.length;
  const [codeInput, setCodeInput] = useState("");
  const [codeMsg, setCodeMsg] = useState("");

  const baseLines = cart.lines.filter((l) => !l.bump);
  const size = baseLines.find((l) => l.size)?.size;
  const bumps = pickBumps(baseLines.map((l) => l.handle), cart.gifts.length > 0);
  const bumpLine = (key: string) => cart.lines.find((l) => l.bump === key);
  const toggleBump = (key: string) => {
    const b = bumpById(key);
    if (!b) return;
    const on = bumpLine(key);
    if (on) cart.setQty(on.id, 0);
    else cart.add({ handle: b.handle, n: b.n, bump: key, size: b.sized ? size : undefined }, 1, true);
  };

  const applyCode = () => {
    const ok = codeInput.trim().toUpperCase() === STORE.promoCode;
    cart.setCode(ok ? STORE.promoCode : "");
    setCodeMsg(ok ? `${STORE.promoCode} applied: your free gift is in the order.` : "That code is not valid.");
  };

  const amount = Math.round(cart.total * 100);
  const options = useMemo(() => ({ appearance, fonts }), []);

  if (!ready) {
    return <main className="mx-page"><div className="mx-wrap mx-prose"><h1>Loading your cart...</h1></div></main>;
  }
  if (lineCount === 0) {
    return (
      <main className="mx-page">
        <div className="mx-wrap mx-prose">
          <h1>Your cart is empty</h1>
          <p><a href="/collections/all" className="mx-btn">Shop boxer briefs</a></p>
        </div>
      </main>
    );
  }

  const bumpsNode =
    bumps.length > 0 ? (
      <section className="mx-cs">
        <h2 className="mx-cs-h">Add to your order <small>Checkout-only prices</small></h2>
        <div className="mx-bumps">
          {bumps.map((b) => {
            const p = findProduct(b.handle)!;
            const on = Boolean(bumpLine(b.key));
            const reg = bumpRegular(b);
            return (
              <label key={b.key} className="mx-bump" data-on={on}>
                <input type="checkbox" checked={on} onChange={() => toggleBump(b.key)} />
                <span className="mx-bump-check" aria-hidden="true"><Tick size={14} /></span>
                <span className="mx-bump-img"><Pic src={p.images[0].src} alt="" sizes="64px" /></span>
                <span className="mx-bump-copy">
                  <b>{b.title}{b.sized && size ? ` (${size})` : ""}</b>
                  <small>{b.text}</small>
                </span>
                <span className="mx-bump-price"><b>{money(b.price)}</b><s>{money(reg)}</s></span>
              </label>
            );
          })}
        </div>
      </section>
    ) : null;

  return (
    <main className="mx-co">
      <div className="mx-co-top">
        <div className="mx-wrap mx-co-top-row">
          <a href="/" aria-label="Unfelt home"><Logo height={24} /></a>
          <ul>
            <li><Tick size={16} />Ships {STORE.cutoffHourET > 0 ? "in 1 business day" : "fast"}</li>
            <li><Tick size={16} />{STORE.returnDays}-day perfect fit guarantee</li>
          </ul>
        </div>
      </div>
      <div className="mx-co-grid mx-wrap">
        <div className="mx-co-main">
          {saleActive() && cart.lines.some((l) => { const p = findProduct(l.handle); return p ? findTier(p, l.n)?.sale !== undefined : false; }) && (
            <div className="mx-co-note" role="status">
              <Glyph name="clock" size={22} />
              <div><b>{SALE.label} prices are applied.</b><span>They end {saleEndLabel()} at midnight ET.</span></div>
              <SaleClock compact />
            </div>
          )}
          <section className="mx-cs mx-cs-express">
            <ExpressPay lines={cart.lines} code={cart.code} protect={cart.protect} clearCart={cart.clear} label="Express checkout" />
          </section>
          {stripePromise ? (
            <Elements stripe={stripePromise} options={options}>
              <PayForm amount={amount} bumps={bumpsNode} />
            </Elements>
          ) : (
            <p className="mx-err" role="alert">Payments are not set up yet. Add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in Vercel.</p>
          )}
        </div>

        <aside className="mx-co-sum" aria-label="Order summary">
          <ul className="mx-sumlines">
            {cart.lines.map((l) => {
              const p = findProduct(l.handle);
              if (!p) return null;
              const total = lineTotal(l);
              const reg = lineRegular(l);
              const img = p.colors?.find((c) => c.key === l.color)?.image ?? p.images[0].src;
              return (
                <li key={l.id}>
                  <span className="mx-thumb"><Pic src={img} alt="" sizes="64px" /><em>{l.qty}</em></span>
                  <div><b>{lineName(l)}</b><small>{lineMeta(l)}</small></div>
                  <div className="mx-sumprice">{reg > total && <s>{money(reg)}</s>}<b>{money(total)}</b></div>
                </li>
              );
            })}
            {cart.gifts.map((g) => (
              <li key={g}>
                <span className="mx-thumb mx-thumb-gift" aria-hidden="true">★</span>
                <div><b>{g}</b><small>Free gift</small></div>
                <div className="mx-sumprice"><b className="mx-free">FREE</b></div>
              </li>
            ))}
          </ul>
          <div className="mx-code">
            <input value={codeInput} onChange={(e) => setCodeInput(e.target.value)} placeholder="Discount code" aria-label="Discount code" autoComplete="off" />
            <button type="button" onClick={applyCode}>Apply</button>
          </div>
          {codeMsg && <p className="mx-code-msg" role="status">{codeMsg}</p>}
          <div className="mx-sum">
            <div className="mx-sumrow"><span>Subtotal</span><b>{money(cart.subtotal)}</b></div>
            {cart.discount > 0 && <div className="mx-sumrow mx-sumrow-save"><span>Discount ({cart.appliedCode})</span><b>−{money(cart.discount)}</b></div>}
            <div className="mx-sumrow"><span>Shipping</span><b>{cart.shipping > 0 ? money(cart.shipping) : "FREE"}</b></div>
            {cart.protection > 0 && <div className="mx-sumrow"><span>Shipping protection</span><b>{money(cart.protection)}</b></div>}
            <div className="mx-sumrow mx-sumrow-total"><span>Total <small>USD</small></span><b>{money(cart.total)}</b></div>
          </div>
          {cart.saved > 0 && <p className="mx-saved">You save {money(cart.saved)} on this order</p>}
          {cart.toShip > 0 && <p className="mx-co-nudge">Add {money(cart.toShip)} more for free shipping.</p>}
          <ProtectToggle />
          <div className="mx-co-guar">
            <span className="mx-seal mx-seal-sm" aria-hidden="true"><b>{STORE.returnDays}</b><small>DAY</small></span>
            <div><b>Perfect fit guarantee</b><p>Wear them for {STORE.returnDays} days. Not right? Free exchange or a full refund, even if worn.</p></div>
          </div>
          <ul className="mx-co-why">
            <li><Glyph name="leaf" size={22} /><span><b>Bamboo viscose.</b> Softer and more breathable than plain cotton.</span></li>
            <li><Glyph name="shield" size={22} /><span><b>180-day no-hole guarantee.</b> A hole in normal wear means a free new pair.</span></li>
            <li><Glyph name="truck" size={22} /><span><b>US warehouse.</b> Delivery in {STORE.deliveryDays}.</span></li>
          </ul>
        </aside>
      </div>
    </main>
  );
}

const cardStyle: StripeCardNumberElementOptions["style"] = {
  base: { fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: "16px", fontWeight: "500", color: "#111214", "::placeholder": { color: "#9a958c" }, iconColor: "#111214" },
  invalid: { color: "#C2412D", iconColor: "#C2412D" },
};

function PayForm({ amount, bumps }: { amount: number; bumps: ReactNode }) {
  const stripe = useStripe();
  const elements = useElements();
  const cart = useCart();
  const [email, setEmail] = useState("");
  const [news, setNews] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState({ number: false, expiry: false, cvc: false });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!stripe || !elements || busy) return;
    setError("");
    const cardEl = elements.getElement(CardNumberElement);
    const addrEl = elements.getElement(AddressElement);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Please enter a valid email address.");
    if (!addrEl || !cardEl) return setError("The payment form is still loading. Please try again.");
    const addr = await addrEl.getValue();
    if (!addr.complete) return setError("Please complete your shipping address.");
    if (!done.number || !done.expiry || !done.cvc) return setError("Please complete your card details.");
    setBusy(true);
    try {
      const intent = await requestIntent({ lines: cart.lines, code: cart.code, protect: cart.protect, email: email.trim(), amount });
      const a = addr.value;
      const address = {
        line1: a.address.line1,
        line2: a.address.line2 ?? undefined,
        city: a.address.city,
        state: a.address.state,
        postal_code: a.address.postal_code,
        country: a.address.country,
      };
      const { error: payError, paymentIntent } = await stripe.confirmCardPayment(intent.clientSecret, {
        payment_method: { card: cardEl, billing_details: { name: a.name, email: email.trim(), phone: a.phone || undefined, address } },
        shipping: { name: a.name, phone: a.phone || undefined, address },
        return_url: returnUrl(intent.token),
      });
      if (payError) throw new Error(payError.message ?? "Your payment did not go through.");
      if (!paymentIntent || (paymentIntent.status !== "succeeded" && paymentIntent.status !== "processing")) throw new Error("Your payment was not completed. Please try again.");
      if (news) {
        void fetch("/api/subscribe", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ email: email.trim(), source: "checkout" }) });
      }
      finishOrder(intent, cart.clear);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-payform" noValidate>
      <div className="mx-or"><span>or</span></div>

      <section className="mx-cs">
        <h2 className="mx-cs-h">Contact</h2>
        <input className="mx-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" inputMode="email" placeholder="Email" aria-label="Email" />
        <label className="mx-check"><input type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} />Email me restocks and offers</label>
      </section>

      <section className="mx-cs">
        <h2 className="mx-cs-h">Delivery</h2>
        <AddressElement options={{ mode: "shipping", allowedCountries: ["US"], fields: { phone: "always" }, validation: { phone: { required: "never" } } }} />
      </section>

      <section className="mx-cs">
        <h2 className="mx-cs-h">Shipping method</h2>
        <div className="mx-shipopt"><span className="mx-radio" data-on="true" /><div><b>Standard, tracked</b><small>Ships in 1 business day, arrives in {STORE.deliveryDays}</small></div><b>{cart.shipping > 0 ? money(cart.shipping) : "FREE"}</b></div>
      </section>

      {bumps}

      <section className="mx-cs">
        <h2 className="mx-cs-h">Payment</h2>
        <p className="mx-secure"><Glyph name="lock" size={18} />All transactions are secure and encrypted.</p>
        <div className="mx-cardbox">
          <div className="mx-cardbox-head"><span className="mx-radio" data-on="true" /><b>Credit card</b><PayIcons /></div>
          <label className="mx-sfield"><span>Card number</span>
            <CardNumberElement className="mx-sinput" options={{ style: cardStyle, showIcon: true, placeholder: "1234 1234 1234 1234" }} onChange={(e) => setDone((d) => ({ ...d, number: e.complete }))} />
          </label>
          <div className="mx-srow">
            <label className="mx-sfield"><span>Expiration date</span>
              <CardExpiryElement className="mx-sinput" options={{ style: cardStyle }} onChange={(e) => setDone((d) => ({ ...d, expiry: e.complete }))} />
            </label>
            <label className="mx-sfield"><span>Security code</span>
              <CardCvcElement className="mx-sinput" options={{ style: cardStyle, placeholder: "CVC" }} onChange={(e) => setDone((d) => ({ ...d, cvc: e.complete }))} />
            </label>
          </div>
        </div>
      </section>

      {error && <p className="mx-err" role="alert">{error}</p>}
      <button type="submit" className="mx-paybtn" disabled={!stripe || busy}>
        {busy ? "Processing..." : `Complete purchase · ${money(amount / 100)}`}
      </button>
      <p className="mx-co-legal">
        By placing your order you agree to our <a href="/pages/terms">Terms</a>, <a href="/pages/refund">Refund Policy</a> and{" "}
        <a href="/pages/privacy">Privacy Policy</a>. Stripe saves your card securely so you can add a one-time offer after checkout in one
        click. You are only charged again if you choose to add something.
      </p>
    </form>
  );
}
