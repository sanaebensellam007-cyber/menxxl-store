"use client";
import { useEffect, useRef, useState } from "react";
import { AIR, IMG } from "../media";
import { useCart } from "../store/cart";
import {
  AIRMESH,
  BOXERS,
  BUNDLES,
  LOW_STOCK,
  SALE,
  SIZES,
  STORE,
  findProduct,
  money,
  perUnit,
  saleActive,
  shownTiers,
  stockOf,
  tierOffer,
  tierPrice,
  tierRegular,
  type Product,
  type Shot,
  type Tier,
} from "../store/catalog";
import { Pic } from "../store/pic";
import { Compare, FaqList, Features, Guarantee, ProductCard, Reviews, STORE_FAQ, ShipCutoff, SizeChart, TrustStrip, parts, useNow, type Qa } from "../store/sections";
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
            <span className="mx-count">{i + 1} / {shots.length}</span>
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

/** Real share of the sale stock sold so far. Null (hidden) until the server says at least 25% is gone. */
function useSaleClaimed(on: boolean) {
  const [pct, setPct] = useState<number | null>(null);
  useEffect(() => {
    if (!on) return;
    fetch("/api/sale-progress")
      .then((r) => r.json())
      .then((d: { pct: number | null }) => setPct(typeof d.pct === "number" && d.pct >= 25 ? d.pct : null))
      .catch(() => setPct(null));
  }, [on]);
  return pct;
}

const GLANCE = [
  { icon: "stretch" as const, label: "4-Way Stretch" },
  { icon: "leaf" as const, label: "Soft Bamboo Viscose" },
  { icon: "air" as const, label: "Breathable Mesh" },
  { icon: "shield" as const, label: "Anti-Chafe Design" },
];

const MIX_COLORS: Record<string, string> = { Black: "#16171A", Navy: "#1F2C4C", Burgundy: "#6E2232", Grey: "#5B5F66", Charcoal: "#4A4D52" };
const Mix = ({ mix }: { mix?: string[] }) =>
  mix ? (
    <span className="mx-mix">
      {mix.map((m) => {
        const c = m.split(" ").pop() ?? "";
        return <span key={m}><i style={{ background: MIX_COLORS[c] ?? "#999" }} />{m}</span>;
      })}
    </span>
  ) : null;

function OfferCard({ p, t, on, sale, onPick }: { p: Product; t: Tier; on: boolean; sale: boolean; onPick: () => void }) {
  const price = sale ? tierPrice(t) : t.price;
  const offer = sale ? tierOffer(t) : t.offer;
  const reg = tierRegular(p, t);
  const pct = reg > price ? Math.round(((reg - price) / reg) * 100) : 0;
  return (
    <button type="button" role="radio" aria-checked={on} className="mx-offer" onClick={onPick}>
      {t.tag && <em data-kind={t.tag === "Best value" ? "value" : "pop"}>{t.tag === "Best value" && sale ? "Limited offer" : t.tag}</em>}
      <span className="mx-radio" />
      <span className="mx-offer-main">
        <b>{t.label}{offer ? ` · ${offer}` : ""}</b>
        {pct > 0 && <span className="mx-off">{pct}% OFF</span>}
        {t.perk === "Free Mystery Gift" && <span className="mx-gift"><Tick size={14} />Free Mystery Gift</span>}
        <Mix mix={t.mix} />
      </span>
      <span className="mx-offer-price">
        {reg > price && <s>{money(p.single)}/pair</s>}
        <b>{money(Math.round((price / t.n) * 100) / 100)}</b>
        <small>/pair · {money(price)}</small>
      </span>
    </button>
  );
}

function SaleBox({ claimed }: { claimed: number | null }) {
  const now = useNow();
  if (!now || !saleActive(now)) return null;
  const left = parts(Date.parse(SALE.endsAt) - now);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="mx-salebox">
      <div className="mx-salebox-head"><Glyph name="clock" size={18} /><b>{SALE.label.toUpperCase()}</b><i aria-hidden="true" /><span>Offer live now</span></div>
      <p>Our biggest sale of the year. Pack prices go back up when the timer ends.</p>
      {claimed !== null && (
        <div className="mx-claimed" aria-label={`${claimed}% of sale stock claimed`}>
          <div><i style={{ width: `${claimed}%` }} /></div>
          <span><b>{claimed}% claimed</b></span>
        </div>
      )}
      <p className="mx-salebox-ends">Ends in <b>{left.d > 0 ? `${left.d}d ` : ""}{pad(left.h)}:{pad(left.m)}:{pad(left.s)}</b></p>
    </div>
  );
}

function Buy({ p }: { p: Product }) {
  const cart = useCart();
  const now = useNow(60_000);
  const sale = now > 0 && saleActive(now);
  const tiers = shownTiers(p);
  const single = p.tiers.find((t) => t.hidden && t.n === 1);
  const hasSaleTiers = p.tiers.some((t) => t.sale !== undefined);
  const defaultTier = tiers.find((t) => t.tag === "Best value") ?? tiers.find((t) => t.tag === "Most popular") ?? tiers[tiers.length - 1];
  const [n, setN] = useState(defaultTier.n);
  const [color, setColor] = useState(p.colors?.[0]?.key);
  const [size, setSize] = useState<string>("");
  const [needSize, setNeedSize] = useState(false);
  const [chart, setChart] = useState(false);
  const { ref, visible } = useStickyBar();
  const claimed = useSaleClaimed(sale && hasSaleTiers);
  const hero = p.handle === AIRMESH;

  const tier = p.tiers.find((t) => t.n === n) ?? defaultTier;
  const price = sale ? tierPrice(tier) : tier.price;
  const reg = tierRegular(p, tier);
  const left = size ? stockOf(p.handle, size) : 0;
  const colorObj = p.colors?.find((c) => c.key === color);
  const shots = colorObj ? [{ src: colorObj.image, alt: `${p.name}, ${colorObj.label}` }, ...p.images.filter((s) => s.src !== colorObj.image)] : p.images;

  const lineFor = (t: Tier) => ({ handle: p.handle, n: t.n, size: p.sized ? size : undefined, color });
  const addTier = (t: Tier) => {
    if (p.sized && !size) {
      setNeedSize(true);
      document.getElementById("mx-size")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    cart.add(lineFor(t), 1);
  };
  const add = () => addTier(tier);
  const faq: Qa[] = [
    ...(p.kind === "bundle" ? [{ q: "Can I mix sizes in a bundle?", a: "Each bundle ships in one size. Want two sizes? Add two bundles or two packs in different sizes." }] : []),
    ...(hero
      ? [
          { q: "What does \"Buy 3 Get 2 Free\" mean?", a: `During the ${SALE.label}, you pay the 2 Pack rate ($19.99 a pair) for 3 pairs and get 2 more free, so 5 pairs cost ${money(59.97)}. The 8 Pack works the same way: pay for 4, get 4 free, ${money(79.96)}. When the timer ends, the packs go back to their normal offers.` },
          { q: "What is the Free Mystery Gift?", a: `Every order of ${money(75)} or more gets a free surprise extra in the box, such as a mesh wash bag or a pair of bamboo socks. It is added automatically, and the 8 Pack always qualifies.` },
          { q: "Are they good for sensitive skin?", a: `The body is a smooth viscose-from-bamboo knit with flat-lock seams and a soft waistband, made to avoid rubbing. If anything bothers you, the ${STORE.returnDays}-day guarantee covers you.` },
          { q: "Can I machine wash them?", a: "Yes. Wash cold, tumble dry low. A mesh wash bag keeps the mesh zones looking new for longer." },
        ]
      : []),
    ...STORE_FAQ,
  ];
  const others = [...BOXERS, ...BUNDLES].filter((o) => o.handle !== p.handle).slice(0, 4);

  return (
    <main>
      <section className="mx-pdp">
        <div className="mx-wrap mx-pdp-grid">
          <Gallery shots={shots} name={p.name} />
          <div className="mx-buy" ref={ref}>
            {sale && hasSaleTiers && (
              <div className="mx-salepills"><span className="mx-pill-o">CYBER WEEK</span><span className="mx-pill-k">{(tiers[tiers.length - 1].saleLabel ?? "").toUpperCase()} TODAY</span></div>
            )}
            <h1 className="mx-title">{hero ? "Finally, Boxers That Actually Feel Amazing All Day" : p.name}</h1>
            <p className="mx-subtitle">{p.sub}</p>
            {hero && <p className="mx-lede">{p.blurb}</p>}

            {p.kind === "boxer" && (
              <div className="mx-glance-wrap">
                <small>AT A QUICK GLANCE:</small>
                <ul className="mx-glance" aria-label="At a glance">
                  {GLANCE.map((g) => <li key={g.label}><Glyph name={g.icon} size={22} />{g.label}</li>)}
                </ul>
              </div>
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
                  <b>Size:{size ? ` ${size}` : ""}</b>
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
                <p className="mx-fitnote"><Glyph name="ruler" size={16} />Fits true to size. Between sizes? Size up.</p>
              </div>
            )}

            {hasSaleTiers && <SaleBox claimed={claimed} />}

            {tiers.length > 1 && (
              <div className="mx-opt">
                <div className="mx-opt-head"><b>CHOOSE YOUR OFFER: {sale && hasSaleTiers ? <span className="mx-red">(LIMITED-TIME PRICING)</span> : null}</b></div>
                <div className="mx-offers" role="radiogroup" aria-label="Choose your offer">
                  {tiers.map((t) => <OfferCard key={t.n} p={p} t={t} sale={sale} on={t.n === n} onPick={() => setN(t.n)} />)}
                </div>
                {single && <button type="button" className="mx-single" onClick={() => addTier(single)}>Just want to try one pair? Add 1 pair for {money(single.price)}</button>}
              </div>
            )}

            {size && left > 0 && left <= LOW_STOCK ? (
              <p className="mx-low-size"><span className="mx-live mx-live-hot" aria-hidden="true" />Only {left} left in size {size}</p>
            ) : (
              <ShipCutoff />
            )}
            <button type="button" className="mx-addbtn mx-addbtn-gold" onClick={add}>
              <span>{p.sized && !size ? "Select a size" : "Add to cart now"}</span>
              <span>{money(price)}{reg > price ? <s>{money(reg)}</s> : null}</span>
            </button>
            {(!p.sized || size) && <ExpressPay key={`${tier.n}-${size}-${color}`} lines={[{ ...lineFor(tier), id: "x", qty: 1 }]} label="" />}
            <PayIcons />
            <ul className="mx-mini-trust">
              <li><Glyph name="ruler" size={26} />Perfect Fit</li>
              <li><Glyph name="return" size={26} />{STORE.returnDays}-Day Money-Back</li>
              <li><Glyph name="shield" size={26} />180-Day No-Hole</li>
              <li><Glyph name="truck" size={26} />Free Ship ${STORE.freeShipMin}+</li>
            </ul>

            <div className="mx-accs">
              <details open={!hero}>
                <summary>Why you'll love it</summary>
                <div>
                  {!hero && <p>{p.blurb}</p>}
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
                <summary>{STORE.returnDays}-day money-back guarantee</summary>
                <div><p>Wear them, wash them. If they are not right for you, email {STORE.email} within {STORE.returnDays} days of delivery for a full refund or a free size exchange, even if worn. No need to send them back. <a href="/pages/refund">Guarantee terms</a></p></div>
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

      {hero ? <AirMeshStory onChart={() => setChart(true)} /> : <DefaultStory p={p} onChart={() => setChart(true)} />}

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
          <h2 className="mx-h2 mx-center">Still have questions?</h2>
          <FaqList items={faq} />
        </div>
      </section>

      <div className="mx-sticky" data-show={visible} aria-hidden={!visible}>
        <div className="mx-sticky-info">
          <b>{p.short}</b>
          <small>{tier.label}{size ? ` · ${size}` : ""} · {money(price)}{reg > price ? <s> {money(reg)}</s> : null}</small>
        </div>
        <button type="button" onClick={() => (p.sized && !size ? (document.getElementById("mx-size")?.scrollIntoView({ behavior: "smooth", block: "center" }), setNeedSize(true)) : add())} tabIndex={visible ? 0 : -1}>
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

const ZONES = [
  { img: AIR.support, title: "Contour Pouch Fit", text: "A 3D pouch gives support without squeezing, so you never adjust in public." },
  { img: AIR.breathe, title: "AirMesh Airflow Zones", text: "Micro-perforated mesh where you heat up lets air move and sweat dry faster." },
  { img: AIR.clouds, title: "Soft Bamboo Body", text: "A smooth viscose-from-bamboo knit that feels light enough to forget." },
  { img: AIR.shape, title: "180-Day No-Hole Guarantee", text: "A hole or split seam in normal wear within 180 days? We replace the pair free." },
];
const GRID = [
  { icon: "leaf" as const, title: "Ultimate softness", text: "Smoother than cotton, with a cool hand-feel." },
  { icon: "air" as const, title: "Breathes with you", text: "Mesh zones release heat on hot days and long shifts." },
  { icon: "bolt" as const, title: "Moisture-wicking", text: "Pulls sweat away from skin so it dries faster." },
  { icon: "star" as const, title: "Stays fresh longer", text: "Less trapped sweat means less of that end-of-day smell." },
  { icon: "shield" as const, title: "Gentle on skin", text: "Flat-lock seams and a smooth knit that doesn't rub." },
  { icon: "band" as const, title: "Anti-roll waistband", text: "A wide band that lies flat. No rolling, no digging." },
];
const FRESH = ["Holds its shape", "Colors stay deep", "Pre-shrunk, no shrinking", "Stays smooth", "No color transfer", "Gets softer with every wash"];
const FABRIC = [
  { k: "Softness", v: 5, note: "" },
  { k: "Stretch", v: 4, note: "" },
  { k: "Breathability", v: 5, note: "" },
  { k: "Weight", v: 2, note: "Light" },
];

function AirMeshStory({ onChart }: { onChart: () => void }) {
  return (
    <>
      <section className="mx-sec">
        <div className="mx-wrap">
          <p className="mx-eyebrow mx-center">The 4-zone build</p>
          <h2 className="mx-h2 mx-center">Why MENXXL feels unlike any other boxer</h2>
          <div className="mx-zones">
            {ZONES.map((z) => (
              <figure key={z.title}>
                <div><Pic src={z.img} alt={z.title} sizes="(max-width: 800px) 100vw, 25vw" /></div>
                <figcaption><b>{z.title}</b>{z.text}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-split">
        <div className="mx-wrap mx-split-grid">
          <div className="mx-split-img"><Pic src={AIR.beforeAfter} alt="Before: cotton riding up. After: the AirMesh staying put" sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="mx-split-copy">
            <span className="mx-eyebrow">The problem</span>
            <h2 className="mx-h2">Your boys deserve better.</h2>
            <p>Most underwear is a cheap cotton afterthought. By noon it has ridden up, trapped heat and started to itch. The AirMesh was built to fix exactly that.</p>
            <ul className="mx-xlist">
              <li><span>Sweaty and hot by lunch</span><b>Mesh zones that breathe</b></li>
              <li><span>Legs that ride up and bunch</span><b>Long leg that stays down</b></li>
              <li><span>Waistband that rolls and digs</span><b>Wide band that lies flat</b></li>
              <li><span>Itching and rubbing</span><b>Smooth bamboo knit, flat seams</b></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-darkband">
        <div className="mx-darkband-img"><Pic src={AIR.meshBanner} alt="Air flowing through the micro-perforated mesh" sizes="100vw" /></div>
        <div className="mx-wrap mx-darkband-copy">
          <span className="mx-eyebrow mx-eyebrow-gold">AirMesh technology</span>
          <h2 className="mx-h2">Built for maximum breathability, all-day freshness.</h2>
          <p>Micro-perforated airflow panels sit exactly where heat builds up, so you stay cooler and drier from the first meeting to the last rep.</p>
        </div>
      </section>

      <section className="mx-sec">
        <div className="mx-wrap mx-fitgrid">
          <div>
            <h2 className="mx-h2">Size &amp; fit</h2>
            <SizeChart />
            <p className="mx-protip"><b>Pro tip:</b> between two sizes? Take the larger one. Wrong size anyway? We exchange it free within {STORE.returnDays} days. <button type="button" className="mx-link" onClick={onChart}>Open the size chart</button></p>
          </div>
          <div>
            <h2 className="mx-h2">Fabric &amp; care</h2>
            <ul className="mx-meters">
              {FABRIC.map((f) => (
                <li key={f.k}><span>{f.k}</span><div>{[1, 2, 3, 4, 5].map((i) => <i key={i} data-on={i <= f.v} />)}</div><small>{f.note}</small></li>
              ))}
            </ul>
            <p>95% viscose made from bamboo, 5% spandex, with micro-perforated mesh zones. Machine wash cold, tumble dry low.</p>
          </div>
        </div>
      </section>

      <section className="mx-sec mx-sec-tint">
        <div className="mx-wrap">
          <h2 className="mx-h2 mx-center">Bamboo fabric, made for men's essentials</h2>
          <div className="mx-grid6">
            {GRID.map((g) => (
              <div key={g.title} className="mx-gcell"><Glyph name={g.icon} size={28} /><b>{g.title}</b><p>{g.text}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-split mx-split-rev">
        <div className="mx-wrap mx-split-grid">
          <div className="mx-split-img"><Pic src={AIR.bandBanner} alt="The waistband stretching and springing back flat" sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="mx-split-copy">
            <span className="mx-eyebrow">Wash after wash</span>
            <h2 className="mx-h2">Keeps that fresh-from-the-pack feel.</h2>
            <ul className="mx-checks mx-checks-2">{FRESH.map((f) => <li key={f}><Tick size={18} />{f}</li>)}</ul>
            <p>And if a pair gets a hole or a split seam within 180 days of normal wear, we replace it free.</p>
          </div>
        </div>
      </section>

      <Compare />

      <section className="mx-split">
        <div className="mx-wrap mx-split-grid">
          <div className="mx-split-img"><Pic src={AIR.gift} alt="A MENXXL gift box" sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="mx-split-copy">
            <span className="mx-eyebrow">Gifting this season?</span>
            <h2 className="mx-h2">The gift he'll actually wear.</h2>
            <p>Every 8 Pack ships with a free mystery gift inside. Wrong size? Free exchange, even after the holidays.</p>
            <a className="mx-btn" href="#mx-size">Choose his size</a>
          </div>
        </div>
      </section>
    </>
  );
}

function DefaultStory({ p, onChart }: { p: Product; onChart: () => void }) {
  return (
    <>
      <section className="mx-split">
        <div className="mx-wrap mx-split-grid">
          <div className="mx-split-img"><Pic src={IMG.fabricStretch} alt="Close-up of the fabric" sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="mx-split-copy">
            <span className="mx-eyebrow">The fabric</span>
            <h2 className="mx-h2">Soft enough to forget you have them on.</h2>
            <p>Bamboo viscose has a smooth, cool hand-feel and drapes instead of bunching. A touch of spandex gives four-way stretch, so the fit holds its shape from morning to night.</p>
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
            <p>The 6" leg stays down instead of riding up, and the contoured front pouch gives support without squeezing. Sizes run S to 3XL{p.kind === "bundle" ? ", one size per bundle" : ""}.</p>
            <button type="button" className="mx-btn-ghost" onClick={onChart}>See the size chart</button>
          </div>
        </div>
      </section>
      <Compare />
    </>
  );
}
