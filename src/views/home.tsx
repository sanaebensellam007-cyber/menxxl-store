"use client";
import { IMG } from "../media";
import { BOXERS, BUNDLES, SALE, STORE, saleActive } from "../store/catalog";
import { Pic } from "../store/pic";
import { Compare, FaqList, Features, Guarantee, ProductCard, Promises, Reviews, STORE_FAQ, SaleClock, TrustStrip, saleEndLabel, useNow } from "../store/sections";
import { Tick } from "../store/ui";

export default function Home() {
  const now = useNow(60_000);
  const sale = now > 0 && saleActive(now);
  return (
    <main>
      <section className="mx-hero">
        <div className="mx-hero-bg">
          <Pic src={IMG.heroWide} alt="" priority sizes="100vw" className="mx-hero-wide" />
          <Pic src={IMG.heroTall} alt="" priority sizes="100vw" className="mx-hero-tall" />
        </div>
        <div className="mx-wrap mx-hero-inner">
          <span className="mx-eyebrow mx-eyebrow-gold">{sale ? `${SALE.label} · ends ${saleEndLabel()}` : "Bamboo viscose boxer briefs"}</span>
          <h1>The last boxer briefs<br />you'll <em>want</em> to buy.</h1>
          <p>Soft bamboo viscose, a 6" leg that stays down and a waistband that never rolls. Packs from $9.25 a pair.</p>
          <div className="mx-hero-cta">
            <a href="/products/everyday-boxer-brief" className="mx-btn mx-btn-gold">Shop the Everyday</a>
            <a href="/collections/bundles" className="mx-btn-ghost mx-btn-ghost-light">Bundle &amp; Save</a>
          </div>
          {sale && (
            <div className="mx-hero-sale">
              <span><b>Extra {SALE.pct}% off</b> everything, applied at checkout. Ends in</span>
              <SaleClock />
            </div>
          )}
          <ul className="mx-hero-ticks">
            <li><Tick size={18} />Free shipping over ${STORE.freeShipMin}</li>
            <li><Tick size={18} />{STORE.returnDays}-day perfect fit guarantee</li>
            <li><Tick size={18} />Ships from the US</li>
          </ul>
        </div>
      </section>

      <nav className="mx-pills mx-wrap" aria-label="Categories">
        <a href="/collections/all" data-on="true">All</a>
        <a href="/products/everyday-boxer-brief">Everyday</a>
        <a href="/products/coolmesh-sport-boxer">Sport</a>
        <a href="/collections/bundles">Bundles</a>
        <a href="/products/bamboo-crew-socks">Socks</a>
      </nav>

      <section className="mx-sec mx-sec-tight" id="shop">
        <div className="mx-wrap">
          <div className="mx-sec-head">
            <h2 className="mx-h2">Best deals right now</h2>
            {sale && <span className="mx-sec-meta">{SALE.label} ends {saleEndLabel()}</span>}
          </div>
          <div className="mx-grid3">
            {[...BOXERS, ...BUNDLES.slice(0, 1)].map((p, i) => <ProductCard key={p.handle} p={p} priority={i < 3} />)}
          </div>
        </div>
      </section>

      <section className="mx-sec mx-sec-tight">
        <div className="mx-wrap">
          <div className="mx-sec-head"><h2 className="mx-h2">Bundle &amp; save</h2><a href="/collections/bundles" className="mx-link">See all bundles</a></div>
          <div className="mx-grid3">{BUNDLES.map((p) => <ProductCard key={p.handle} p={p} />)}</div>
        </div>
      </section>

      <Features title="Made for men's comfort" />
      <Promises />

      <section className="mx-banner">
        <div className="mx-banner-img"><Pic src={IMG.meshMacro} alt="Close-up of perforated mesh vents" sizes="100vw" /></div>
        <div className="mx-wrap mx-banner-copy">
          <span className="mx-eyebrow mx-eyebrow-gold">CoolMesh Sport</span>
          <h2>Vents where you heat up.</h2>
          <p>Perforated mesh zones on both legs let heat out during workouts and long, hot days.</p>
          <a href="/products/coolmesh-sport-boxer" className="mx-btn mx-btn-gold">Shop Sport</a>
        </div>
      </section>

      <section className="mx-sec">
        <div className="mx-wrap">
          <h2 className="mx-h2 mx-center">One pair for every part of the day</h2>
          <div className="mx-life">
            <figure><div><Pic src={IMG.lifeBedroom} alt="Getting dressed in the morning" sizes="(max-width: 800px) 100vw, 33vw" /></div><figcaption><b>Morning to night</b>Soft enough to forget you have them on.</figcaption></figure>
            <figure><div><Pic src={IMG.lifeWork} alt="On the job in a warehouse" sizes="(max-width: 800px) 100vw, 33vw" /></div><figcaption><b>The long shift</b>A 6" leg that stays down, all day.</figcaption></figure>
            <figure><div><Pic src={IMG.lifeGym} alt="Walking out of the gym" sizes="(max-width: 800px) 100vw, 33vw" /></div><figcaption><b>The workout</b>Mesh vents and an anti-chafe leg.</figcaption></figure>
          </div>
        </div>
      </section>

      <section className="mx-split">
        <div className="mx-wrap mx-split-grid">
          <div className="mx-split-img"><Pic src={IMG.drawer} alt="An old drawer of worn boxers next to a fresh, organized drawer" sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="mx-split-copy">
            <span className="mx-eyebrow">The drawer reset</span>
            <h2 className="mx-h2">Swap the stretched-out pack for pairs that last.</h2>
            <p>Most of us keep wearing boxers long after the waistband gave up. Replace the whole drawer in one order: eight pairs, six pairs of socks and a free wash bag.</p>
            <a href="/products/drawer-reset-kit" className="mx-btn">Shop the Drawer Reset Kit</a>
          </div>
        </div>
      </section>

      <Compare />
      <TrustStrip />
      <Guarantee />
      <Reviews />

      <section className="mx-split mx-split-rev">
        <div className="mx-wrap mx-split-grid">
          <div className="mx-split-img"><Pic src={IMG.unboxing} alt="Opening the MENXXL box" sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="mx-split-copy">
            <span className="mx-eyebrow">Why we started</span>
            <h2 className="mx-h2">Better basics, without the department store markup.</h2>
            <p>We make one thing well: boxer briefs that feel good on day one and still fit on day 180. We sell direct, ship from a US warehouse and stand behind every pair with a guarantee that covers worn pairs too.</p>
            <a href="/pages/about" className="mx-link">More about MENXXL</a>
          </div>
        </div>
      </section>

      <section className="mx-sec" id="faq">
        <div className="mx-wrap mx-narrow">
          <h2 className="mx-h2 mx-center">Questions</h2>
          <FaqList items={STORE_FAQ} />
        </div>
      </section>

      <section className="mx-final">
        <div className="mx-wrap">
          <h2>Try them for {STORE.returnDays} days.</h2>
          <p>If they are not the best pair you own, we refund you. Worn pairs included.</p>
          <a href="/products/everyday-boxer-brief" className="mx-btn mx-btn-gold">Choose your pack</a>
        </div>
      </section>
    </main>
  );
}
