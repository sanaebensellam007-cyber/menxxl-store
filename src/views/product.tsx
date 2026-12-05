"use client";
import { useEffect, useRef, useState } from "react";
import { IMG } from "../media";
import { useCart } from "../store/cart";
import { BUNDLES, BOXERS, LOW_STOCK, SALE, SIZES, STORE, findProduct, money, perUnit, saleActive, stockOf, tierRegular, type Product, type Shot } from "../store/catalog";
import { Pic } from "../store/pic";
import { Compare, FaqList, Features, Guarantee, ProductCard, Reviews, STORE_FAQ, ShipCutoff, SizeChart, TrustStrip, useNow, type Qa } from "../store/sections";
import { Glyph, PayIcons, Tick } from "../store/ui";
import { ExpressPay } from "./express-pay";

export default function ProductPage({ handle }: { handle: string }) {
  const p = findProduct(handle);
  if (!p) return null;
  return <Buy key={p.handle} p={p} />;
}

function Gallery({ shots, name }: { shots: Shot[]; name: string }) {
  const [i, setI] = useState(0);
  const go = (d: number) => setI((n) => (n + d + shots.length) % shots.length);
  return (
    <div className="mx-gallery">
      <div className="mx-thumbs" role="tablist" aria-label={`${name} photos`}>
        {shots.map((s, n) => (
          <button key={s.src} type="button" role="tab" aria-selected={n === i} aria-label={`Photo ${n + 1}`} onClick={() => setI(n)}>
            <Pic src={s.src} alt="" sizes="80px" />
          </button>
        ))}
      </div>
      <div className="mx-stage">
        <Pic key={shots[i].src} src={shots[i].src} alt={shots[i].alt} sizes="(max-width: 900px) 100vw, 55vw" priority={i === 0} className="mx-fade" />
        {shots.length > 1 && (
          <>
            <button type="button" className="mx-arrow mx-arrow-l" aria-label="Previous photo" onClick={() => go(-1)}>‹</button>
            <button type="button" className="mx-arrow mx-arrow-r" aria-label="Next photo" onClick={() => go(1)}>›</button>
            <div className="mx-dots" aria-hidden="true">{shots.map((s, n) => <span key={s.src} data-on={n === i} />)}</div>
          </>
        )}
      </div>
    </div>
  );
}

function useStickyBar() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, visible };
}

const GLANCE = [
  { icon: "stretch" as const, label: "4-way stretch" },
  { icon: "leaf" as const, label: "Bamboo viscose" },
  { icon: "air" as const, label: "Breathable" },
  { icon: "band" as const, label: "No-roll waistband" },
];

function Buy({ p }: { p: Product }) {
  const cart = useCart();
  const now = useNow(60_000);
  const sale = now > 0 && saleActive(now);
  const defaultTier = p.tiers.find((t) => t.tag === "Most popular") ?? p.tiers[p.tiers.length - 1];
  const [n, setN] = useState(defaultTier.n);
  const [color, setColor] = useState(p.colors?.[0]?.key);
  const [size, setSize] = useState<string>("");
  const [needSize, setNeedSize] = useState(false);
  const [chart, setChart] = useState(false);
  const { ref, visible } = useStickyBar();

  const tier = p.tiers.find((t) => t.n === n) ?? defaultTier;
  const reg = tierRegular(p, tier);
  const save = reg - tier.price;
  const pct = reg > 0 ? Math.round((save / reg) * 100) : 0;
  const left = size ? stockOf(p.handle, size) : 0;
  const colorObj = p.colors?.find((c) => c.key === color);
  const shots = colorObj ? [{ src: colorObj.image, alt: `${p.name}, ${colorObj.label}` }, ...p.images.filter((s) => s.src !== colorObj.image)] : p.images;

  const line = { handle: p.handle, n: tier.n, size: p.sized ? size : undefined, color };
  const add = () => {
    if (p.sized && !size) {
      setNeedSize(true);
      document.getElementById("mx-size")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    cart.add(line, 1);
  };
  const faq: Qa[] = p.kind === "bundle"
    ? [{ q: "Can I mix sizes in a bundle?", a: "Each bundle ships in one size. Want two sizes? Add two bundles or two packs in different sizes." }, ...STORE_FAQ]
    : STORE_FAQ;
  const others = [...BUNDLES, ...BOXERS].filter((o) => o.handle !== p.handle).slice(0, 4);

  return (
    <main>
      <section className="mx-pdp">
        <div className="mx-wrap mx-pdp-grid">
          <Gallery shots={shots} name={p.name} />
          <div className="mx-buy" ref={ref}>
            <p className="mx-crumbs"><a href="/">Home</a><span>/</span><a href={p.kind === "bundle" ? "/collections/bundles" : "/collections/all"}>{p.kind === "bundle" ? "Bundle & Save" : "Shop all"}</a></p>
            {sale && <span className="mx-tag-sale">{SALE.label} · extra {SALE.pct}% off at checkout</span>}
            <h1 className="mx-title">{p.name}</h1>
            <p className="mx-subtitle">{p.sub}</p>
            <div className="mx-price">
              <b>{money(tier.price)}</b>
              {save > 0 && <s>{money(reg)}</s>}
              {save > 0 && <em>Save {pct}%</em>}
              {tier.n > 1 && p.kind !== "bundle" && <span>{money(perUnit(p, tier))} per {p.unitWord}</span>}
            </div>
            {sale && <p className="mx-salenote">With {SALE.code}: <b>{money(tier.price * (1 - SALE.pct / 100))}</b>, applied automatically at checkout</p>}

            {p.kind === "boxer" && (
              <ul className="mx-glance" aria-label="At a glance">
                {GLANCE.map((g) => <li key={g.label}><Glyph name={g.icon} size={22} />{g.label}</li>)}
              </ul>
            )}

            {p.includes && (
              <div className="mx-includes">
                <b>What's inside</b>
                <ul>{p.includes.map((it) => <li key={it}><Tick size={16} />{it}</li>)}</ul>
              </div>
            )}

            {p.colors && p.colors.length > 1 && (
              <div className="mx-opt">
                <div className="mx-opt-head"><b>Colors</b><span>{colorObj?.label}</span></div>
                <div className="mx-colors" role="radiogroup" aria-label="Colors">
                  {p.colors.map((c) => (
                    <button key={c.key} type="button" role="radio" aria-checked={c.key === color} onClick={() => setColor(c.key)} title={c.label}>
                      <span className="mx-swatch">{c.swatches.map((s, i) => <i key={i} style={{ background: s }} />)}</span>
                      <small>{c.label}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {p.sized && (
              <div className="mx-opt" id="mx-size">
                <div className="mx-opt-head">
                  <b>Size</b>
                  <button type="button" className="mx-link" onClick={() => setChart(true)}><Glyph name="ruler" size={18} />Size chart</button>
                </div>
                <div className="mx-sizebtns" role="radiogroup" aria-label="Size" data-need={needSize && !size}>
                  {SIZES.map((z) => {
                    const st = stockOf(p.handle, z);
                    return (
                      <button key={z} type="button" role="radio" aria-checked={z === size} disabled={st <= 0} onClick={() => { setSize(z); setNeedSize(false); }}>
                        {z}
                        {st > 0 && st <= LOW_STOCK && <i aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
                {needSize && !size && <p className="mx-err" role="alert">Please choose your size.</p>}
                {size && left > 0 && left <= LOW_STOCK && <p className="mx-low-size"><span className="mx-live mx-live-hot" aria-hidden="true" />Only {left} left in {size}</p>}
                {size && left > LOW_STOCK && <p className="mx-instock"><span className="mx-live" aria-hidden="true" />In stock in {size}, ready to ship</p>}
              </div>
            )}

            {p.tiers.length > 1 && (
              <div className="mx-opt">
                <div className="mx-opt-head"><b>Choose your pack</b><span>More pairs, lower price per pair</span></div>
                <div className="mx-tiers" role="radiogroup" aria-label="Choose your pack">
                  {p.tiers.map((t) => {
                    const r = tierRegular(p, t);
                    return (
                      <button key={t.n} type="button" role="radio" aria-checked={t.n === n} className="mx-tier" onClick={() => setN(t.n)}>
                        {t.tag && <em data-kind={t.tag === "Best value" ? "value" : "pop"}>{t.tag}</em>}
                        <span className="mx-radio" />
                        <span className="mx-tier-main">
                          <b>{t.label}</b>
                          <small>{t.n > 1 ? `${money(perUnit(p, t))} per ${p.unitWord}` : `${money(t.price)} per ${p.unitWord}`}{t.perk ? ` · ${t.perk}` : ""}</small>
                        </span>
                        <span className="mx-tier-price">
                          <b>{money(t.price)}</b>
                          {r > t.price && <s>{money(r)}</s>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <ShipCutoff />
            <button type="button" className="mx-addbtn" onClick={add}>
              <span>{p.sized && !size ? "Select a size" : "Add to cart"}</span>
              <span>{money(tier.price)}</span>
            </button>
            {(!p.sized || size) && <ExpressPay key={`${tier.n}-${size}-${color}`} lines={[{ ...line, id: "x", qty: 1 }]} label="" />}
            <PayIcons />
            <ul className="mx-assure">
              <li><Glyph name="truck" size={20} />Free shipping over ${STORE.freeShipMin}</li>
              <li><Glyph name="return" size={20} />{STORE.returnDays}-day perfect fit guarantee</li>
            </ul>

            <div className="mx-accs">
              <details open>
                <summary>Why you'll love it</summary>
                <div>
                  <p>{p.blurb}</p>
                  <ul>{p.bullets.map((b) => <li key={b}><Tick size={16} />{b}</li>)}</ul>
                </div>
              </details>
              {p.details && (
                <details>
                  <summary>Fabric &amp; care</summary>
                  <div><ul className="mx-plain">{p.details.map((d) => <li key={d}>{d}</li>)}</ul></div>
                </details>
              )}
              <details>
                <summary>{STORE.returnDays}-day perfect fit guarantee</summary>
                <div><p>Wear and wash them. If they are not right, email {STORE.email} within {STORE.returnDays} days of delivery for a free size exchange or a full refund, even if worn. <a href="/pages/refund">Guarantee terms</a></p></div>
              </details>
              <details>
                <summary>Shipping</summary>
                <div><p>Ships from our US warehouse within 1 business day (same day before 1 PM ET on weekdays). Delivery in {STORE.deliveryDays}. Free over ${STORE.freeShipMin}, otherwise {money(STORE.shipFee)}. <a href="/pages/shipping">Shipping policy</a></p></div>
              </details>
            </div>
          </div>
        </div>
      </section>

      <TrustStrip />

      <section className="mx-split">
        <div className="mx-wrap mx-split-grid">
          <div className="mx-split-img"><Pic src={p.handle === "coolmesh-sport-boxer" ? IMG.meshMacro : IMG.fabricStretch} alt="Close-up of the fabric" sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="mx-split-copy">
            <span className="mx-eyebrow">The fabric</span>
            <h2 className="mx-h2">{p.handle === "coolmesh-sport-boxer" ? "Vents where you heat up." : "Soft enough to forget you have them on."}</h2>
            <p>{p.handle === "coolmesh-sport-boxer"
              ? "Perforated mesh panels on both legs let heat escape while you move. The smooth knit glides instead of grabbing, so long days and leg days end without chafing."
              : "Bamboo viscose has a smooth, cool hand-feel and drapes instead of bunching. A touch of spandex gives four-way stretch, so the fit holds its shape from morning to night."}</p>
            <ul className="mx-checks">
              <li><Tick size={18} />Pre-shrunk: the size you buy is the size you keep</li>
              <li><Tick size={18} />Flat seams that don't press or rub</li>
              <li><Tick size={18} />Wide brushed waistband that lies flat</li>
            </ul>
          </div>
        </div>
      </section>

      <Features />

      <section className="mx-split mx-split-rev">
        <div className="mx-wrap mx-split-grid">
          <div className="mx-split-img"><Pic src={IMG.lifeWork} alt="Man walking through a warehouse at work" sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="mx-split-copy">
            <span className="mx-eyebrow">The fit</span>
            <h2 className="mx-h2">Stays put through a 12-hour shift.</h2>
            <p>The 6" leg stays down instead of riding up, and the contoured front pouch gives support without squeezing. Sizes run S to 3XL, cut for real bodies.</p>
            <button type="button" className="mx-btn-ghost" onClick={() => setChart(true)}>See the size chart</button>
          </div>
        </div>
      </section>

      <Compare />

      <section className="mx-sec mx-shelf">
        <div className="mx-wrap">
          <h2 className="mx-h2">You may also like</h2>
          <div className="mx-grid4">{others.map((o) => <ProductCard key={o.handle} p={o} />)}</div>
        </div>
      </section>

      <Guarantee />
      <Reviews />

      <section className="mx-sec" id="faq">
        <div className="mx-wrap mx-narrow">
          <h2 className="mx-h2 mx-center">Questions</h2>
          <FaqList items={faq} />
        </div>
      </section>

      <div className="mx-sticky" data-show={visible} aria-hidden={!visible}>
        <div className="mx-sticky-info">
          <b>{p.short}</b>
          <small>{tier.label}{size ? ` · ${size}` : ""} · {money(tier.price)}</small>
        </div>
        <button type="button" onClick={() => (p.sized && !size ? (window.scrollTo({ top: 0, behavior: "smooth" }), setNeedSize(true)) : add())} tabIndex={visible ? 0 : -1}>
          {p.sized && !size ? "Select a size" : "Add to cart"}
        </button>
      </div>

      {chart && (
        <div className="mx-modal" role="dialog" aria-label="Size chart" onClick={() => setChart(false)}>
          <div className="mx-modal-box" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="mx-x" onClick={() => setChart(false)} aria-label="Close">×</button>
            <h2>Size chart</h2>
            <p>Measure around your natural waist and the widest part of your hips. Between sizes? Size up for a relaxed fit.</p>
            <SizeChart />
          </div>
        </div>
      )}
    </main>
  );
}
