"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { CartProvider, lineMeta, lineName, lineRegular, lineTotal, useCart } from "./cart";
import { ADDONS, AIRMESH, BOXERS, BUNDLES, GIFT_TIERS, SALE, STORE, findProduct, findTier, money, nextTier, saleActive, tierPrice } from "./catalog";
import { AIR } from "../media";
import { Pic } from "./pic";
import { EmailOffer, ProtectToggle, SaleClock, ShipCutoff, useNow } from "./sections";
import { Bag, Chevron, Logo, PayIcons, SearchIcon, Tick } from "./ui";
import { ExpressPay } from "@/views/express-pay";

function SaleBar() {
  const now = useNow(60_000);
  const on = now > 0 && saleActive(now);
  return (
    <div className="mx-salebar" data-on={on}>
      <div className="mx-wrap mx-salebar-row">
        {on ? (
          <>
            <span className="mx-salebar-title">{SALE.label.replace(" Sale", "")}</span>
            <a href="/products/airmesh-boxer" className="mx-salebar-text"><b>{SALE.headline}</b></a>
            <SaleClock compact />
            <span className="mx-salebar-extra">{STORE.returnDays}-Day Money-Back Guarantee</span>
          </>
        ) : (
          <span className="mx-salebar-text">Free US shipping over ${STORE.freeShipMin} · {STORE.returnDays}-day perfect fit guarantee</span>
        )}
      </div>
    </div>
  );
}

function Header() {
  const cart = useCart();
  const [menu, setMenu] = useState(false);
  return (
    <header className="mx-nav">
      <div className="mx-wrap mx-nav-row">
        <button type="button" className="mx-burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <span /><span /><span />
        </button>
        <a href="/" className="mx-logo" aria-label="WEARUNFELT underwear, home"><Logo height={30} /></a>
        <nav className="mx-links" data-open={menu} aria-label="Main">
          <a href="/collections/all">Shop all</a>
          <a href="/products/airmesh-boxer">AirMesh <em className="mx-navtag">6 + 7 Free</em></a>
          <a href="/products/everyday-boxer-brief">Everyday</a>
          <a href="/collections/bundles">Bundle &amp; Save</a>
          <a href="/pages/size-guide">Size guide</a>
          <a href="/pages/contact">Help</a>
        </nav>
        <a href="/search" className="mx-searchbtn" aria-label="Search"><SearchIcon /></a>
        <button type="button" className="mx-cartbtn" onClick={() => cart.setOpen(true)} aria-label={`Open cart, ${cart.count} items`}>
          <Bag />
          {cart.count > 0 && <b>{cart.count}</b>}
        </button>
      </div>
    </header>
  );
}

function Meter() {
  const cart = useCart();
  const goal = GIFT_TIERS[GIFT_TIERS.length - 1].min;
  const shipAt = Math.round((STORE.freeShipMin / goal) * 100);
  return (
    <div className="mx-meter">
      <p>
        {cart.toShip > 0 ? (
          <>You are <b>{money(cart.toShip)}</b> away from <b>free shipping</b></>
        ) : cart.nextGift ? (
          <>Free shipping unlocked. Add <b>{money(cart.nextGift.away)}</b> for a <b>free {cart.nextGift.name}</b></>
        ) : (
          <>You unlocked <b>free shipping</b> and a <b>free {GIFT_TIERS[GIFT_TIERS.length - 1].name}</b></>
        )}
      </p>
      <div className="mx-meter-bar">
        <span style={{ width: `${cart.progress}%` }} />
        <i style={{ left: `${shipAt}%` }} data-on={cart.subtotal >= STORE.freeShipMin} />
        <i style={{ left: "100%" }} data-on={cart.subtotal >= goal} />
      </div>
      <div className="mx-meter-marks">
        <span style={{ left: `${shipAt}%` }}>Free shipping</span>
        <span style={{ left: "100%" }}>Free gift</span>
      </div>
    </div>
  );
}

function AddonRail() {
  const cart = useCart();
  const size = cart.lines.find((l) => l.size)?.size;
  const has = new Set(cart.lines.map((l) => l.handle));
  const items = [
    ...(size && !has.has(AIRMESH) ? [findProduct(AIRMESH)!] : []),
    ...ADDONS.filter((a) => !has.has(a.handle)),
    ...(size ? BOXERS.filter((b) => b.handle !== AIRMESH && !has.has(b.handle)) : []),
  ].slice(0, 4);
  if (items.length === 0) return null;
  return (
    <div className="mx-rail">
      <h3>Complete your order</h3>
      <div className="mx-rail-track">
        {items.map((p) => {
          const t = p.tiers[0];
          return (
            <div key={p.handle} className="mx-rail-card">
              <div className="mx-rail-img"><Pic src={p.images[0].src} alt="" sizes="140px" /></div>
              <b>{p.short}</b>
              <span>{t.label}{p.sized && size ? `, size ${size}` : ""}</span>
              <div className="mx-rail-foot">
                <em>{money(tierPrice(t))}</em>
                <button type="button" onClick={() => cart.add({ handle: p.handle, n: t.n, size: p.sized ? size : undefined, color: p.colors?.[0]?.key }, 1, true)}>+ Add</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CartDrawer() {
  const cart = useCart();
  const { open, setOpen } = cart;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, setOpen]);

  // Offer the next pack size up on the first boxer line that has one.
  const upLine = cart.lines.find((l) => !l.bump && findProduct(l.handle)?.kind === "boxer" && nextTier(findProduct(l.handle)!, l.n));
  const upP = upLine ? findProduct(upLine.handle) : undefined;
  const upCur = upP && upLine ? findTier(upP, upLine.n) : undefined;
  const upNext = upP && upLine ? nextTier(upP, upLine.n) : null;
  const pctOff = cart.regular > 0 ? Math.round((1 - (cart.subtotal - cart.discount) / cart.regular) * 100) : 0;

  return (
    <>
      <div className="mx-scrim" data-open={open} onClick={() => setOpen(false)} aria-hidden="true" />
      <aside className="mx-drawer" data-open={open} aria-label="Shopping cart" aria-hidden={!open} role="dialog">
        <div className="mx-drawer-head">
          <span className="mx-drawer-title">Your cart <small>{cart.count}</small></span>
          <button ref={closeRef} type="button" className="mx-x" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} aria-label="Close cart">×</button>
        </div>
        {cart.lines.length === 0 ? (
          <div className="mx-drawer-empty">
            <p>Your cart is empty.</p>
            <a href="/collections/all" className="mx-btn">Shop boxer briefs</a>
          </div>
        ) : (
          <>
            <div className="mx-drawer-body">
              {saleActive() && cart.lines.some((l) => findTier(findProduct(l.handle)!, l.n)?.sale !== undefined) && (
                <div className="mx-drawer-sale">
                  <span><b>{SALE.label} prices applied.</b> Ends in</span>
                  <SaleClock compact />
                </div>
              )}
              <Meter />
              <ul className="mx-lines">
                {cart.lines.map((l) => {
                  const p = findProduct(l.handle);
                  if (!p) return null;
                  const total = lineTotal(l);
                  const reg = lineRegular(l);
                  const img = p.colors?.find((c) => c.key === l.color)?.image ?? p.images[0].src;
                  return (
                    <li key={l.id}>
                      <a href={`/products/${p.handle}`} className="mx-line-img"><Pic src={img} alt="" sizes="88px" /></a>
                      <div className="mx-line-info">
                        <div className="mx-line-top">
                          <a href={`/products/${p.handle}`}>{lineName(l)}</a>
                          <button type="button" className="mx-line-x" aria-label={`Remove ${p.short}`} onClick={() => cart.setQty(l.id, 0)}>×</button>
                        </div>
                        <small>{lineMeta(l)}</small>
                        <div className="mx-line-bottom">
                          {l.bump ? (
                            <span className="mx-qty-fixed">Qty 1</span>
                          ) : (
                            <div className="mx-qty">
                              <button type="button" aria-label={`Decrease quantity of ${p.short}`} onClick={() => cart.setQty(l.id, l.qty - 1)}>−</button>
                              <span aria-label="Quantity">{l.qty}</span>
                              <button type="button" aria-label={`Increase quantity of ${p.short}`} onClick={() => cart.setQty(l.id, l.qty + 1)}>+</button>
                            </div>
                          )}
                          <div className="mx-line-price">
                            {reg > total && <s>{money(reg)}</s>}
                            <b>{money(total)}</b>
                            {reg > total && <em>Save {money(reg - total)}</em>}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
                {cart.gifts.map((g) => (
                  <li key={g} className="mx-line-gift">
                    <span className="mx-gift-ico" aria-hidden="true">★</span>
                    <div className="mx-line-info"><b>{g}</b><small>Free gift, added to your box</small></div>
                    <b className="mx-free">FREE</b>
                  </li>
                ))}
              </ul>

              {upLine && upP && upCur && upNext && (
                <div className="mx-upgrade">
                  <div>
                    <b>Upgrade to the {upNext.label} for {money(tierPrice(upNext) - tierPrice(upCur))} more</b>
                    <span>{money(tierPrice(upNext) / upNext.n)} a pair instead of {money(tierPrice(upCur) / upCur.n)}{upNext.perk ? `. ${upNext.perk}.` : "."}</span>
                  </div>
                  <button type="button" onClick={() => cart.changeTier(upLine.id, upNext.n)}>Upgrade</button>
                </div>
              )}

              <ProtectToggle />
              <AddonRail />
            </div>

            <div className="mx-drawer-foot">
              <div className="mx-sum">
                <div className="mx-sumrow"><span>Subtotal</span><b>{money(cart.regular)}</b></div>
                {cart.regular - cart.subtotal + cart.discount > 0 && (
                  <div className="mx-sumrow mx-sumrow-save"><span>Pack savings{cart.discount > 0 ? ` + ${cart.appliedCode}` : ""}</span><b>−{money(cart.regular - cart.subtotal + cart.discount)}</b></div>
                )}
                <div className="mx-sumrow"><span>Shipping</span><b>{cart.shipping > 0 ? money(cart.shipping) : "FREE"}</b></div>
                {cart.protection > 0 && <div className="mx-sumrow"><span>Shipping protection</span><b>{money(cart.protection)}</b></div>}
                <div className="mx-sumrow mx-sumrow-total">
                  <span>Total</span>
                  <span>
                    {pctOff > 0 && <em className="mx-off">{pctOff}% OFF</em>}
                    {cart.regular + cart.shipping + cart.protection > cart.total && <s>{money(cart.regular + cart.shipping + cart.protection)}</s>}
                    <b>{money(cart.total)}</b>
                  </span>
                </div>
              </div>
              <a href="/checkout" className="mx-checkout" tabIndex={open ? 0 : -1}><LockIcon />Secure checkout</a>
              {open && <ExpressPay lines={cart.lines} code={cart.code} protect={cart.protect} clearCart={cart.clear} label="" />}
              <PayIcons />
              <ShipCutoff />
            </div>
          </>
        )}
      </aside>
    </>
  );
}

const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
);

function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      if (!window.localStorage.getItem("mx-cookies")) setShow(true);
    } catch {
      setShow(true);
    }
  }, []);
  const choose = (value: string) => {
    try {
      window.localStorage.setItem("mx-cookies", value);
    } catch {
      /* storage unavailable */
    }
    setShow(false);
  };
  if (!show) return null;
  return (
    <div className="mx-cookie" role="dialog" aria-label="Cookie preferences">
      <p>We use essential cookies to run the cart and checkout, and with your OK, analytics and ad cookies. <a href="/policies/privacy-policy">Privacy Policy</a></p>
      <div>
        <button type="button" className="mx-btn" onClick={() => choose("all")}>Accept</button>
        <button type="button" className="mx-btn-ghost" onClick={() => choose("essential")}>Essential only</button>
      </div>
    </div>
  );
}

function OfferPop() {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState<"ask" | "email">("ask");
  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith("/checkout") || path.startsWith("/offer") || path.startsWith("/thank-you")) return;
    const t = window.setTimeout(() => {
      try {
        if (!window.localStorage.getItem("mx-pop") && window.localStorage.getItem("mx-cookies")) setShow(true);
      } catch {
        /* storage unavailable */
      }
    }, 12000);
    return () => window.clearTimeout(t);
  }, []);
  const close = () => {
    try {
      window.localStorage.setItem("mx-pop", "1");
    } catch {
      /* storage unavailable */
    }
    setShow(false);
  };
  if (!show) return null;
  return (
    <div className="mx-pop-wrap" role="dialog" aria-label="First order gift">
      <div className="mx-pop mx-pop-split">
        <button type="button" className="mx-x" onClick={close} aria-label="Close">×</button>
        <div className="mx-pop-copy">
          <Logo height={26} />
          {step === "ask" ? (
            <>
              <h2>Want a <em>gift</em> with your first order?</h2>
              <p>A free Mesh Wash Bag that keeps your pairs soft, added to your box.</p>
              <button type="button" className="mx-btn mx-btn-gold" onClick={() => setStep("email")}>Yes, please</button>
              <button type="button" className="mx-pop-no" onClick={close}>No thanks, I want my order only</button>
            </>
          ) : (
            <>
              <h2>Where should we send it?</h2>
              <p>Join the list for restocks and new colors. Your gift is saved to your cart.</p>
              <EmailOffer compact onDone={() => window.setTimeout(close, 1800)} />
            </>
          )}
        </div>
        <div className="mx-pop-img"><Pic src={AIR.gift} alt="" sizes="260px" /></div>
      </div>
    </div>
  );
}

function Footer() {
  const [note, setNote] = useState("");
  const year = new Date().getFullYear();
  const onNews = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    void fetch("/api/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, source: "footer" }) })
      .then((r) => setNote(r.ok ? "Thanks, you are on the list." : "Please check your email address."))
      .catch(() => setNote("Something went wrong. Please try again."));
  };
  return (
    <footer className="mx-footer">
      <div className="mx-wrap">
        <div className="mx-foot-grid">
          <div className="mx-foot-brand">
            <Logo height={34} light />
            <p>Bamboo viscose boxer briefs that stay put, breathe and last. Tracked shipping on every order.</p>
            <form onSubmit={onNews} className="mx-news">
              <label htmlFor="mx-news-email">Restocks, new colors and offers</label>
              <div>
                <input id="mx-news-email" name="email" type="email" placeholder="you@example.com" required />
                <button type="submit">Join</button>
              </div>
              {note && <small role="status">{note}</small>}
            </form>
          </div>
          <nav aria-label="Shop">
            <h3>Shop</h3>
            {[...BOXERS, ...BUNDLES].map((p) => (
              <a key={p.handle} href={`/products/${p.handle}`}>{p.short}</a>
            ))}
            <a href="/collections/bundles">Bundle &amp; Save</a>
          </nav>
          <nav aria-label="Help">
            <h3>Help</h3>
            <a href="/pages/contact">Contact us</a>
            <a href="/pages/size-guide">Size guide</a>
            <a href="/policies/shipping-policy">Shipping policy</a>
            <a href="/policies/refund-policy">Returns &amp; guarantee</a>
            <a href="/pages/track">Track my order</a>
          </nav>
          <nav aria-label="Legal">
            <h3>Legal</h3>
            <a href="/pages/about">About us</a>
            <a href="/policies/terms-of-service">Terms of service</a>
            <a href="/policies/privacy-policy">Privacy policy</a>
            <a href="/policies/refund-policy">Refund policy</a>
            <a href="/policies/contact-information">Contact information</a>
          </nav>
          <div className="mx-foot-contact">
            <h3>Contact</h3>
            <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
            {STORE.phone && <a href={STORE.phoneHref}>{STORE.phone}</a>}
            <p>{STORE.hours}.<br />Replies within one business day.</p>
            <p><b>{STORE.company}</b><br />{STORE.address1}<br />{STORE.address2}</p>
          </div>
        </div>
        <div className="mx-foot-bottom">
          <div className="mx-foot-legal">
            <p>© {year}, {STORE.name}. {STORE.name} is a brand of {STORE.company}, registered in {STORE.registeredIn}. All rights reserved.</p>
            <p>Payments are processed securely by {STORE.payBy} and charged in US dollars. We never see or store your card number. Questions about a charge? Write to {STORE.email}.</p>
            <nav aria-label="Policies">
              <a href="/policies/refund-policy">Refund policy</a>
              <a href="/policies/privacy-policy">Privacy policy</a>
              <a href="/policies/terms-of-service">Terms of service</a>
              <a href="/policies/shipping-policy">Shipping policy</a>
              <a href="/policies/contact-information">Contact information</a>
            </nav>
          </div>
          <PayIcons />
        </div>
      </div>
    </footer>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <div className="mx">
        <SaleBar />
        <Header />
        {children}
        <Footer />
        <CartDrawer />
        <OfferPop />
        <CookieBanner />
      </div>
    </CartProvider>
  );
}

export { Chevron, Tick };
