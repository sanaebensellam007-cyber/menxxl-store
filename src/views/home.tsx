"use client";
import { useState } from "react";
import { AIR, HOME } from "../media";
import { AIRMESH, BOXERS, BUNDLES, STORE, findProduct, money, saleActive, tierPrice } from "../store/catalog";
import { Pic } from "../store/pic";
import { ProductCard, ReviewWall, RiskFree, SaleClock, useNow } from "../store/sections";
import { Glyph } from "../store/ui";

const SHOP = "/products/airmesh-boxer";

const PAINS: { key: string; title: string; cards: { k: string; t: string }[] }[] = [
  { key: "sweat", title: "Sweat", cards: [
    { k: "The problem", t: "Solid cotton traps heat. By lunch it's damp, by evening it's a swamp." },
    { k: "What we changed", t: "Micro-perforated AirMesh panels sit right where heat builds, so air can actually move." },
    { k: "What you feel", t: "Cooler and drier through the commute, the shift and the gym." },
  ] },
  { key: "rideup", title: "Ride-Up", cards: [
    { k: "The problem", t: "Short legs creep up your thighs and bunch every time you walk or sit." },
    { k: "What we changed", t: "A longer leg with a firm hem and four-way stretch that springs back." },
    { k: "What you feel", t: "No tugging at your legs in public. They stay where you put them." },
  ] },
  { key: "band", title: "Rolling Waistbands", cards: [
    { k: "The problem", t: "Thin elastic folds over, digs in and gives up after a few washes." },
    { k: "What we changed", t: "A wide, brushed waistband that lies flat and keeps its stretch." },
    { k: "What you feel", t: "No rolling, no red marks, no adjusting under your shirt." },
  ] },
  { key: "chafe", title: "Itch Or Chafe", cards: [
    { k: "The problem", t: "Scratchy fabric and raised seams rub the places you least want rubbed." },
    { k: "What we changed", t: "Smooth viscose made from bamboo, flat-lock seams and no itchy tag." },
    { k: "What you feel", t: "Soft enough that you forget you're wearing them." },
  ] },
];

const REASONS = [
  { img: AIR.works, t: "Built to perform all day", d: "AirMesh panels, an anti-roll waistband and a contour pouch, designed to keep up with every move." },
  { img: AIR.free, t: "Comfort like nothing else", d: "Snug, light and no adjusting. No chafing, no riding up, just a smooth second-skin feel." },
  { img: AIR.shape, t: "Made to last", d: "Pre-shrunk and built to hold its shape, backed by our 180-day no-hole guarantee." },
  { img: AIR.moneyBack, t: "Zero risk to try", d: `Wear them for ${STORE.returnDays} days. Not the best pair you own? Full refund, no need to send them back.` },
];

const PILLARS = [
  { icon: "box" as const, t: "Sold direct", d: "No retail middlemen. From our shipping partner straight to your door." },
  { icon: "leaf" as const, t: "Better materials", d: "95% viscose made from bamboo, 5% spandex. Soft, light, breathable." },
  { icon: "star" as const, t: "Honest pricing", d: "The struck-out price is our real single-pair price. Sales end when the timer does." },
  { icon: "lock" as const, t: "Full transparency", d: "Clear shipping costs, no subscriptions, no surprise fees at checkout." },
];

const PROMISE = [
  { icon: "leaf" as const, t: "Viscose made from bamboo", d: "A smooth bamboo-based fabric that feels cool and light against your skin." },
  { icon: "return" as const, t: `${STORE.returnDays}-Day Money-Back Guarantee`, d: "Love them or get a full refund. Worn pairs included, no need to send them back." },
  { icon: "clock" as const, t: "Real support from real people", d: `Write to ${STORE.email} and a person answers within one business day.` },
  { icon: "lock" as const, t: "Safe, encrypted payments", d: `Checkout runs on ${STORE.payBy} with full encryption. We never see your card number.` },
];

export default function Home() {
  const now = useNow(60_000);
  const sale = now > 0 && saleActive(now);
  const heroTier = findProduct(AIRMESH)?.tiers.find((t) => t.n === 13);
  const heroPrice = heroTier ? tierPrice(heroTier) : 113.94;
  const [tab, setTab] = useState(PAINS[0].key);
  const pain = PAINS.find((p) => p.key === tab) ?? PAINS[0];
  const loved = [...BOXERS.filter((b) => b.handle === AIRMESH), ...BUNDLES, ...BOXERS.filter((b) => b.handle !== AIRMESH)];

  return (
    <main>
      {/* 1. Hero, sized to sit fully above the fold */}
      <section className="mx-h1hero">
        <div className="mx-h1hero-bg">
          <Pic src={AIR.heroWide} alt="" priority sizes="100vw" className="mx-hero-wide" />
          <Pic src={AIR.heroTall} alt="" priority sizes="100vw" className="mx-hero-tall" />
        </div>
        <div className="mx-wrap mx-h1hero-inner">
          {sale ? (
            <>
              <h1><span>Cyber Week</span> <em>Sale</em></h1>
              <p className="mx-h1hero-offer">Up to <b>60%</b><small>OFF</small> + <i>Free pairs</i></p>
              <p className="mx-h1hero-sub">Stock up during our biggest sale of the year.</p>
            </>
          ) : (
            <>
              <h1><span>The</span> <em>AirMesh</em></h1>
              <p className="mx-h1hero-offer">Buy 6 <b>Get 7 Free</b></p>
              <p className="mx-h1hero-sub">13 pairs for {money(heroPrice)}, {money(Math.round((heroPrice / 13) * 100) / 100)} a pair. Bamboo boxers that breathe, stay put and last.</p>
            </>
          )}
          <a href={SHOP} className="mx-h1hero-btn">Shop now</a>
          <div className="mx-h1hero-meta">
            {sale && <span className="mx-h1hero-clock">Ends in <SaleClock compact /></span>}
            <span><Glyph name="shield" size={18} />{STORE.returnDays}-day money-back guarantee</span>
          </div>
        </div>
        <p className="mx-h1hero-strip">Underwear you <b>forget you're wearing.</b></p>
      </section>

      {/* 2. Proof row: only things we can stand behind */}
      <section className="mx-stats">
        <div className="mx-wrap">
          <div><b>{STORE.returnDays}-Day</b><span>Money-back guarantee</span></div>
          <div><b>180-Day</b><span>No-hole guarantee</span></div>
          <div><b>24h</b><span>Order processing</span></div>
        </div>
      </section>

      {/* 3. Best sellers carousel */}
      <section className="mx-sec">
        <div className="mx-wrap">
          <h2 className="mx-h2 mx-center">Our most loved. <span className="mx-dim">Your new go-to.</span></h2>
          <p className="mx-center mx-muted mx-lead">Made from our soft bamboo blend, these best-sellers bring all-day softness, airflow and a fit that stays put.</p>
          <div className="mx-carousel" role="list">
            {loved.map((p, i) => <div key={p.handle} role="listitem"><ProductCard p={p} priority={i < 2} /></div>)}
          </div>
        </div>
      </section>

      {/* 4. Waistband banner */}
      <section className="mx-bandshot" aria-label="The WEARUNFELT waistband">
        <Pic src={HOME.waistband} alt="Close-up of the WEARUNFELT waistband" sizes="100vw" />
      </section>

      {/* 5. Pain tabs */}
      <section className="mx-sec mx-pains">
        <div className="mx-wrap">
          <h2 className="mx-pains-h"><small><span>Your boys</span> deserve</small>Better.</h2>
          <p className="mx-center mx-muted">Most boxers just don't cut it. We listened to what men hate, and built the AirMesh to end it.</p>
          <div className="mx-tabs" role="tablist" aria-label="Common problems">
            {PAINS.map((p) => (
              <button key={p.key} type="button" role="tab" aria-selected={p.key === tab} onClick={() => setTab(p.key)}>{p.title}</button>
            ))}
          </div>
          <div className="mx-paincards" role="tabpanel">
            {pain.cards.map((c) => (
              <article key={c.k}><p>{c.t}</p><footer>{c.k}</footer></article>
            ))}
          </div>
          <RiskFree href={SHOP} label="Try it today, risk-free!" />
        </div>
      </section>

      {/* 6. Mesh technology */}
      <section className="mx-tech">
        <div className="mx-wrap mx-tech-grid">
          <div className="mx-tech-img"><Pic src={HOME.mesh} alt="The burgundy AirMesh boxer on a mannequin" sizes="(max-width: 900px) 100vw, 45vw" /></div>
          <div className="mx-tech-copy">
            <h2>AirMesh<sup>™</sup> Technology</h2>
            <h3>Built for maximum breathability, all-day freshness.</h3>
            <p>Micro-perforated AirMesh panels put airflow exactly where you need it most. Designed to let heat escape and sweat dry faster, so you stay cool and comfortable whatever your day looks like.</p>
            <a href={SHOP} className="mx-h1hero-btn">Shop now</a>
          </div>
        </div>
      </section>

      {/* 7. Category tiles */}
      <section className="mx-sec">
        <div className="mx-wrap">
          <h2 className="mx-h2">Other men's favorites</h2>
          <div className="mx-tiles">
            <a href={SHOP}><Pic src={AIR.main} alt="" sizes="(max-width: 800px) 100vw, 33vw" /><span>AirMesh Bamboo Boxers</span></a>
            <a href="/collections/all" data-hot={sale}><Pic src={AIR.pack8} alt="" sizes="(max-width: 800px) 100vw, 33vw" /><span>{sale ? "Shop Cyber Week Deals" : "Shop All"}</span></a>
            <a href="/collections/bundles"><Pic src={AIR.unbox} alt="" sizes="(max-width: 800px) 100vw, 33vw" /><span>Bundles &amp; Socks</span></a>
          </div>
        </div>
      </section>

      {/* 8. Big statement (a promise, not a customer quote) */}
      <section className="mx-bigquote">
        <div className="mx-wrap">
          <p>The best underwear is the kind you <mark>never feel</mark>. No riding up, no rolling, no readjusting.</p>
          <span>The WEARUNFELT promise</span>
        </div>
      </section>

      {/* 9. No-hole guarantee */}
      <section className="mx-sec">
        <div className="mx-wrap mx-washgrid">
          <div className="mx-wash-img"><Pic src={HOME.wash} alt="A burgundy AirMesh boxer glowing on a pedestal" sizes="(max-width: 900px) 100vw, 45vw" /></div>
          <div className="mx-wash-card">
            <h2>180-Day <span>No-Hole Guarantee</span></h2>
            <p>Our boxers are pre-shrunk and built to hold their shape. If a pair gets a hole or a split seam in normal wear within <b>180 days</b>, we send you a new one. Free.</p>
            <RiskFree href={SHOP} label="Try it today, risk-free!" />
          </div>
        </div>
      </section>

      {/* 10. Transparent pricing */}
      <section className="mx-sec">
        <div className="mx-wrap">
          <div className="mx-price-grid">
            <div>
              <h2 className="mx-h2">Transparent pricing</h2>
              <p className="mx-muted">Great underwear shouldn't come with a department-store markup. Every WEARUNFELT pair is backed by these four pillars:</p>
              <RiskFree href={SHOP} label="Try it today, risk-free!" />
            </div>
            <div className="mx-price-img"><Pic src={AIR.lifestyle} alt="A man at home wearing the AirMesh" sizes="(max-width: 900px) 100vw, 40vw" /></div>
          </div>
          <div className="mx-pillars">
            {PILLARS.map((p) => <div key={p.t}><b>{p.t}</b><Glyph name={p.icon} size={26} /><p>{p.d}</p></div>)}
          </div>
        </div>
      </section>

      {/* 11. Reviews: real ones only, hidden until they exist */}
      <ReviewWall />

      {/* 12. Four reasons */}
      <section className="mx-sec">
        <div className="mx-wrap">
          <h2 className="mx-h2 mx-center mx-display">4 Reasons Why</h2>
          <h3 className="mx-center mx-sub">WEARUNFELT isn't like any boxer you've worn before</h3>
          <p className="mx-center mx-muted mx-lead">WEARUNFELT started with one simple belief: the best underwear is the kind you forget you have on. No riding up, no rolling waistband, no losing shape after a few washes.</p>
          <div className="mx-reasons">
            {REASONS.map((r, i) => (
              <div key={r.t}>
                <div className="mx-reason-img"><Pic src={r.img} alt="" sizes="(max-width: 800px) 50vw, 25vw" /></div>
                <b><i>{i + 1}</i>{r.t}</b>
                <p>{r.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 13. Guarantee */}
      <section className="mx-sec mx-sec-tint">
        <div className="mx-wrap mx-promise-grid">
          <div className="mx-promise-img"><Pic src={HOME.gift} alt="A WEARUNFELT gift box with folded boxers" sizes="(max-width: 900px) 100vw, 40vw" /></div>
          <div>
            <h2 className="mx-h2 mx-display">The WEARUNFELT Guarantee</h2>
            <ul className="mx-promise-list">
              {PROMISE.map((p) => <li key={p.t}><span><Glyph name={p.icon} size={22} /></span><div><b>{p.t}</b><p>{p.d}</p></div></li>)}
            </ul>
          </div>
        </div>
        <RiskFree href={SHOP} label="Try it today, risk-free!" />
      </section>
    </main>
  );
}
