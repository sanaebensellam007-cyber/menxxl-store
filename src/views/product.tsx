"use client";
import { useEffect, useRef, useState } from "react";
import { AIR, IMG, UGC, sized } from "../media";
import { useCart } from "../store/cart";
import {
  AIRMESH,
  BOXERS,
  BUNDLES,
  LOW_STOCK,
  LAUNCH,
  SALE,
  launchActive,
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
import { Compare, FaqList, Features, Guarantee, ProductCard, ReviewWall, RiskFree, STORE_FAQ, ShipCutoff, SizeChart, TrustStrip, parts, useNow, type Qa } from "../store/sections";
import { Glyph, PayIcons, Tick } from "../store/ui";
import { SizeFinder } from "../store/size-finder";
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
          <button key={s.video ?? s.src} type="button" role="tab" aria-selected={n === i} aria-label={s.video ? `Video ${n + 1}` : `Photo ${n + 1}`} onClick={() => setI(n)}>
            <Pic src={s.src} alt="" sizes="80px" />
            {s.video && <span className="mx-thumb-play" aria-hidden="true">▶</span>}
          </button>
        ))}
      </div>
      <div className="mx-stage">
        {shots[i].video ? (
          <div className="mx-stage-video">
            <video key={shots[i].video} src={shots[i].video} poster={sized(shots[i].src, 828)} autoPlay muted loop playsInline controls aria-label={shots[i].alt} />
            <span className="mx-ai-tag">AI-generated demo</span>
          </div>
        ) : (
          <Pic key={shots[i].src} src={shots[i].src} alt={shots[i].alt} sizes="(max-width: 900px) 100vw, 55vw" priority={i === 0} className="mx-fade" />
        )}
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

/**
 * Bold line under the gallery. Always true: when at least 40% of the sale stock has sold it shows the real stock left;
 * before that it shows the real time left on the sale, with the bar draining as the sale window runs out.
 */
function GalleryStock({ sold }: { sold: number | null }) {
  const now = useNow();
  if (!now || !saleActive(now)) return null;
  const start = Date.parse(SALE.startsAt);
  const end = Date.parse(SALE.endsAt);
  const left = parts(end - now);
  const ends = new Date(end).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" });
  const useStock = sold !== null && sold >= 40;
  const pct = useStock ? Math.max(1, 100 - sold) : Math.max(2, Math.min(100, Math.round(((end - now) / (end - start)) * 100)));
  return (
    <div className="mx-galstock">
      <div className="mx-galstock-track" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
      <div className="mx-galstock-foot">
        <b>{useStock ? `${pct}% Sale Stock Left` : `${left.d > 0 ? `${left.d} day${left.d === 1 ? "" : "s"}` : `${left.h}h ${left.m}m`} Left On Sale Prices`}</b>
        <b>{useStock ? "Offer Ends Soon" : `Ends ${ends}`}</b>
      </div>
    </div>
  );
}

const PAINS = [
  { b: "No ride-up.", t: "A snug trunk leg that stays put all day." },
  { b: "No sweat-trap.", t: "Open-knit mesh side panels let heat out where you run hot." },
  { b: "No rolling waistband.", t: "A soft, wide band that never digs in or flips over." },
  { b: "No chafing.", t: "Flat-lock seams and silky viscose made from bamboo." },
];

function Check() {
  return (
    <svg className="mx-pcheck" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <circle cx="11" cy="11" r="11" fill="#0f1d2b" />
      <path d="M6.4 11.4l3 3 6.2-6.6" fill="none" stroke="#e6c785" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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

/** Real share of the sale stock sold so far (0-100), straight from paid orders. Null when unknown. */
function useSaleClaimed(on: boolean) {
  const [pct, setPct] = useState<number | null>(null);
  useEffect(() => {
    if (!on) return;
    fetch("/api/sale-progress")
      .then((r) => r.json())
      .then((d: { pct: number | null }) => setPct(typeof d.pct === "number" ? d.pct : null))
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
  const price = tierPrice(t);
  const offer = tierOffer(t);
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
        {price >= STORE.freeShipMin && <span className="mx-gift"><Tick size={14} />Free Shipping</span>}
        <Mix mix={t.mix} />
      </span>
      <span className="mx-offer-price">
        {reg > price && <s>{money(p.single)}/pair</s>}
        <b>{money(Math.round((price / t.n) * 100) / 100)}</b>
        <small>{t.n > 1 ? `/pair · ${money(price)}` : "/pair"}</small>
      </span>
    </button>
  );
}

/** Launch offer countdown. The end is real: the site and Shopify both move to the higher pack prices at LAUNCH.endsAt. */
function LaunchBar() {
  const now = useNow();
  if (!now || !launchActive(now)) return null;
  const start = Date.parse(LAUNCH.startsAt);
  const end = Date.parse(LAUNCH.endsAt);
  const left = parts(end - now);
  const pad = (n: number) => String(n).padStart(2, "0");
  const pct = Math.round(25 + 75 * Math.max(0, Math.min(1, (now - start) / (end - start))));
  return (
    <div className="mx-launch">
      <p>Launch offer, for a limited time only. Pack prices go up when the timer ends.</p>
      <div className="mx-launch-track" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
      <div className="mx-launch-foot">
        <b>{LAUNCH.label}</b>
        <span role="timer" aria-label={`${LAUNCH.label} ends in ${left.d} days ${left.h} hours ${left.m} minutes`}>Ends in <b>{left.d > 0 ? `${left.d}d ` : ""}{pad(left.h)}:{pad(left.m)}:{pad(left.s)}</b></span>
      </div>
    </div>
  );
}

function SaleBox({ claimed: raw }: { claimed: number | null }) {
  const now = useNow();
  const claimed = raw !== null && raw >= 25 ? raw : null;
  if (!now || !saleActive(now)) return null;
  const left = parts(Date.parse(SALE.endsAt) - now);
  const pad = (n: number) => String(n).padStart(2, "0");
  const hot = claimed !== null && claimed >= 50;
  return (
    <div className="mx-stockbar">
      <b>Our biggest sale of the year{hot ? " · Selling out fast" : ""}</b>
      <p>{claimed !== null ? `${SALE.label} pricing covers ${SALE.units.toLocaleString("en-US")} pairs.` : `${SALE.label} prices end when the timer hits zero.`}</p>
      {claimed !== null && <div className="mx-stockbar-track" aria-hidden="true"><i style={{ width: `${claimed}%` }} /></div>}
      <div className="mx-stockbar-foot">
        {claimed !== null ? <span>{claimed}% sold</span> : <span />}
        <span className="mx-stockbar-ends" role="timer">Ends in <b>{left.d > 0 ? `${left.d}d ` : ""}{pad(left.h)}:{pad(left.m)}:{pad(left.s)}</b></span>
      </div>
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
  const price = tierPrice(tier);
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
          ...(launchActive()
            ? [{ q: "What does \"Buy 3 Get 2 Free\" mean?", a: `One pair on its own is ${money(p.single)}. In a pack you pay our pack rate of ${money(STORE.packRate)} a pair: the 5 Pack charges you for 3 pairs and adds 2 free, so 5 pairs cost ${money(56.97)}. The 13 Pack charges you for 6 pairs and adds 7 free, so 13 pairs cost ${money(113.94)}, which is ${money(8.76)} a pair. All pairs in a pack are the same size. This is our launch offer: it ends on December 24 at midnight Eastern Time, and pack prices go up after that.` }]
            : []),
          { q: "What is the Free Mystery Gift?", a: `Every order of ${money(75)} or more gets a free surprise extra in the box, such as a mesh wash bag or a pair of bamboo socks. It is added automatically, and the 13 Pack always qualifies.` },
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
          <div className="mx-galcol">
            <Gallery shots={shots} name={p.name} />
            {hasSaleTiers && <GalleryStock sold={claimed} />}
          </div>
          <div className="mx-buy" ref={ref}>
            {sale && hasSaleTiers && (
              <div className="mx-salepills"><span className="mx-pill-o">CYBER WEEK</span><span className="mx-pill-k">{(tiers[tiers.length - 1].saleLabel ?? "").toUpperCase()} TODAY</span></div>
            )}
            {hero ? (
              <>
                <div className="mx-salepills"><span className="mx-pill-o">{STORE.brand}<sup>™</sup></span><span className="mx-pill-k">{(p.badge ?? "").toUpperCase()}</span></div>
                <p className="mx-toptrust"><Check /><span><b>{STORE.returnDays}-day perfect fit guarantee</b> · free size exchanges</span></p>
                <h1 className="mx-title mx-title-top">Boxers You Forget You&apos;re Wearing: No Ride-Up. No Sweat-Trap. No Readjusting.</h1>
                <p className="mx-toplead">Made from soft bamboo viscose with open mesh side panels. They breathe when it gets hot, stay put when you move, and feel so light you forget you have them on.</p>
              </>
            ) : (
              <>
                <p className="mx-brandline"><b>{STORE.brand}<sup>™</sup></b> {p.short}</p>
                <h1 className="mx-title">{p.name}</h1>
                <p className="mx-subtitle">{p.sub}</p>
              </>
            )}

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
                  <button type="button" className="mx-link mx-findsize" onClick={() => setChart(true)}><Glyph name="ruler" size={18} />Find my size</button>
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
            {hero && <LaunchBar />}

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
                <div><p>Wear them, wash them. If they are not right for you, email {STORE.email} within {STORE.returnDays} days of delivery for a full refund or a free size exchange, even if worn. No need to send them back. <a href="/policies/refund-policy">Guarantee terms</a></p></div>
              </details>
              <details>
                <summary>Shipping</summary>
                <div><p>Orders are processed within 24 hours and shipped with tracking by our shipping partner. Delivery in {STORE.deliveryDays}. Free over ${STORE.freeShipMin}, otherwise {money(STORE.shipFee)}. <a href="/policies/shipping-policy">Shipping policy</a></p></div>
              </details>
            </div>
          </div>
        </div>
      </section>

      <TrustStrip />

      {hero ? <AirMeshStory onChart={() => setChart(true)} /> : <DefaultStory p={p} onChart={() => setChart(true)} />}

      <ReviewWall />
      <Guarantee />

      <section className="mx-sec" id="faq">
        <div className="mx-wrap mx-narrow">
          <p className="mx-eyebrow mx-center">FAQ</p>
          <h2 className="mx-h2 mx-center">Still have questions? Check here.</h2>
          <FaqList items={faq} />
          {hero && <RiskFree />}
        </div>
      </section>

      {hero && <EndBanner />}

      <section className="mx-sec mx-shelf">
        <div className="mx-wrap">
          <h2 className="mx-h2">You may also like</h2>
          <div className="mx-grid4">{others.map((o) => <ProductCard key={o.handle} p={o} />)}</div>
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
        <div className="mx-modal mx-modal-fs" role="dialog" aria-label="Find my size" onClick={() => setChart(false)}>
          <div className="mx-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="mx-fs-top">
              <h2><Glyph name="ruler" size={22} />Find my size</h2>
              <button type="button" className="mx-fs-close" onClick={() => setChart(false)}>× Close</button>
            </div>
            <SizeFinder canPick={p.sized} onPick={(z) => { if (stockOf(p.handle, z) > 0) { setSize(z); setNeedSize(false); } }} onClose={() => setChart(false)} />
          </div>
        </div>
      )}
    </main>
  );
}

const ICONS = [
  { icon: "ruler" as const, label: "Snug fit that stays put" },
  { icon: "air" as const, label: "Mesh where you heat up" },
  { icon: "shield" as const, label: "Anti-chafe trunk leg" },
  { icon: "leaf" as const, label: "Soft bamboo viscose" },
];

function EndBanner() {
  return (
    <section className="mx-endbanner">
      <div className="mx-endbanner-img"><Pic src={AIR.heroWide} alt="" sizes="100vw" /></div>
      <div className="mx-wrap mx-endbanner-copy">
        <span className="mx-eyebrow mx-eyebrow-gold">Built for men's essentials</span>
        <h2 className="mx-h2">Toss the old pack. Step into something built for you.</h2>
        <p>Boxers that bunch, trap heat and fall apart are not a fact of life. The AirMesh was designed to fix all three, and you get {STORE.returnDays} days to prove it to yourself.</p>
        <a className="mx-riskfree-btn" href="#mx-size">Try it risk-free</a>
      </div>
    </section>
  );
}

function VideoWall() {
  if (UGC.length === 0) return null;
  return (
    <section className="mx-sec mx-sec-tint">
      <div className="mx-wrap">
        <p className="mx-eyebrow mx-center">See it in action</p>
        <h2 className="mx-h2 mx-center">15 seconds with the AirMesh</h2>
        <div className="mx-vids">
          {UGC.map((v) => (
            <figure key={v.src}>
              <div>
                <video src={v.src} poster={sized(v.poster, 640)} muted loop playsInline controls preload="none" aria-label={v.title} />
                <span className="mx-ai-tag">AI-generated demo</span>
              </div>
              <figcaption>{v.title}</figcaption>
            </figure>
          ))}
        </div>
        <p className="mx-center mx-muted mx-small">These short demos use AI-generated presenters to show the product and the current offer. They are not customer reviews.</p>
      </div>
    </section>
  );
}

const ZONES = [
  { img: AIR.support, n: "01", title: "Contour Pouch Fit", sub: "Support without the squeeze", text: "Firm hold at the waist and leg openings, with flexible stretch around the pouch. It stays where you put it, so you stop adjusting in public." },
  { img: AIR.breathe, n: "02", title: "AirMesh Airflow Zones", sub: "Ventilation where heat builds", text: "Most boxers are one solid sheet of fabric. The AirMesh places micro-perforated panels exactly where you heat up. You can see them, and you can feel the air move." },
  { img: AIR.clouds, n: "03", title: "Soft Bamboo Body", sub: "Smooth, light, cool to the touch", text: "A fine viscose-from-bamboo knit with 5% spandex. Smoother than cotton, with flat-lock seams that don't rub." },
  { img: AIR.shape, n: "04", title: "180-Day No-Hole Guarantee", sub: "If the seams lose, we pay", text: "A hole, a split seam or a dead waistband in normal wear within 180 days? We send a new pair to your door. Free." },
];
const GRID = [
  { icon: "leaf" as const, title: "Ultimate comfort", text: "Soft bamboo viscose that feels like a second skin." },
  { icon: "air" as const, title: "Breathes with you", text: "Mesh zones keep air moving, so hot spots cool down." },
  { icon: "bolt" as const, title: "Moisture-wicking", text: "Pulls sweat away from skin so it dries faster." },
  { icon: "star" as const, title: "Fresh for longer", text: "Less trapped sweat means less of that end-of-day feeling." },
  { icon: "shield" as const, title: "Gentle on skin", text: "Smooth knit and flat seams for sensitive spots." },
  { icon: "band" as const, title: "Anti-roll waistband", text: "A wide band that lies flat. No rolling, no digging." },
];
const GENTLE = [
  "Smooth knit with no scratchy tags or raised seams",
  "Snug leg that stops fabric bunching between the thighs",
  "Breathable panels so sweat has somewhere to go",
  "Soft enough to forget you're wearing them",
];
const FRESH = ["Retains its shape", "Colors stay deep", "Pre-shrunk, no shrinking", "Stays smooth", "Holds its structure", "No color transfer", "Gets softer with every wash"];
const FABRIC = [
  { k: "Softness", v: 5, note: "" },
  { k: "Stretch", v: 4, note: "" },
  { k: "Breathability", v: 5, note: "" },
  { k: "Weight", v: 2, note: "Light" },
];
const MOVE = [
  { title: "A pouch that cradles, not crushes", text: "Room where you need it and support where you want it, so nothing gets pinched when you sit, squat or drive." },
  { title: "Freedom of movement", text: "Four-way stretch moves with your stride and springs back, so the legs don't creep up during the day." },
  { title: "Bamboo against your skin", text: "Viscose made from bamboo is smooth, light and breathable, a big upgrade on the cotton in most drawers." },
];
const FAIR = [
  { icon: "box" as const, title: "Sold direct", text: "No retail middlemen. Our shipping partner sends your order straight to you." },
  { icon: "star" as const, title: "Honest pack prices", text: "The struck-out price is what the same pairs cost bought one at a time on this site. No fake sales, no countdown tricks." },
  { icon: "return" as const, title: "Guarantees we honor", text: `${STORE.returnDays}-day money-back and 180-day no-hole, handled by a real team at ${STORE.email}.` },
];

function AirMeshStory({ onChart }: { onChart: () => void }) {
  return (
    <>
      <section className="mx-sec mx-iconrow-sec">
        <div className="mx-wrap">
          <h2 className="mx-h2 mx-center">Made for men who are <em className="mx-accent">done with bad underwear</em></h2>
          <ul className="mx-iconrow">
            {ICONS.map((g) => <li key={g.label}><span><Glyph name={g.icon} size={34} /></span>{g.label}</li>)}
          </ul>
          <p className="mx-iconrow-note"><Tick size={18} />Backed by a {STORE.returnDays}-day money-back guarantee and a 180-day no-hole guarantee</p>
        </div>
      </section>

      <section className="mx-sec">
        <div className="mx-wrap">
          <p className="mx-eyebrow mx-center">The 4-Zone System</p>
          <h2 className="mx-h2 mx-center">Why the AirMesh feels unlike any other boxer</h2>
          <div className="mx-zones">
            {ZONES.map((z) => (
              <figure key={z.title}>
                <div><Pic src={z.img} alt={z.title} sizes="(max-width: 800px) 100vw, 25vw" /></div>
                <figcaption><small>{z.n}</small><b>{z.title}</b><em>{z.sub}</em>{z.text}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <VideoWall />

      <section className="mx-split">
        <div className="mx-wrap mx-split-grid">
          <div className="mx-split-img"><Pic src={AIR.beforeAfter} alt="Before: cotton riding up. After: the AirMesh staying put" sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="mx-split-copy">
            <span className="mx-eyebrow">The problem</span>
            <h2 className="mx-h2">Your boys deserve better.</h2>
            <p>Most underwear is a cheap cotton afterthought. By noon it has ridden up, trapped heat and started to itch. The AirMesh was built to fix exactly that.</p>
            <ul className="mx-xlist">
              <li><span>Sweaty and hot by lunch</span><b>Mesh zones that breathe</b></li>
              <li><span>Legs that ride up and bunch</span><b>Trunk leg that stays put</b></li>
              <li><span>Waistband that rolls and digs</span><b>Wide band that lies flat</b></li>
              <li><span>Itching and rubbing</span><b>Smooth bamboo knit, flat seams</b></li>
            </ul>
            <RiskFree />
          </div>
        </div>
      </section>

      <section className="mx-darkband">
        <div className="mx-darkband-img"><Pic src={AIR.meshBanner} alt="Air flowing through the micro-perforated mesh" sizes="100vw" /></div>
        <div className="mx-wrap mx-darkband-copy">
          <span className="mx-eyebrow mx-eyebrow-gold">Innovation in men's essentials</span>
          <h2 className="mx-h2">AirMesh technology. Built to breathe all day.</h2>
          <p>Micro-perforated airflow panels sit exactly where heat builds up, so you stay cooler and drier from the first meeting to the last rep.</p>
          <a className="mx-riskfree-btn" href="#mx-size">Try it risk-free</a>
        </div>
      </section>

      <section className="mx-sec mx-sec-tint">
        <div className="mx-wrap">
          <h2 className="mx-h2 mx-center">Your new favorite boxers. For real.</h2>
          <p className="mx-center mx-muted">Every must-have feature you've wanted in a boxer, plus a few extras.</p>
          <div className="mx-grid6">
            {GRID.map((g) => (
              <div key={g.title} className="mx-gcell"><Glyph name={g.icon} size={28} /><b>{g.title}</b><p>{g.text}</p></div>
            ))}
          </div>
          <RiskFree />
        </div>
      </section>

      <section className="mx-split mx-split-rev">
        <div className="mx-wrap mx-split-grid">
          <div className="mx-split-img"><Pic src={AIR.lifestyle} alt="A man at home wearing the AirMesh" sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="mx-split-copy">
            <span className="mx-eyebrow">Gentle comfort</span>
            <h2 className="mx-h2">Made for the sensitive spots.</h2>
            <ul className="mx-checks">{GENTLE.map((f) => <li key={f}><Tick size={18} />{f}</li>)}</ul>
            <RiskFree />
          </div>
        </div>
      </section>

      <section className="mx-split">
        <div className="mx-wrap mx-split-grid">
          <div className="mx-split-img"><Pic src={AIR.bandBanner} alt="The waistband stretching and springing back flat" sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="mx-split-copy">
            <span className="mx-eyebrow">Wash after wash</span>
            <h2 className="mx-h2">Keep that fresh-from-the-pack feel.</h2>
            <p>Remember slipping into a brand-new pair? Soft fabric, perfect fit. After a few washes most boxers lose it. The AirMesh is pre-shrunk and built to keep it:</p>
            <ul className="mx-checks mx-checks-2">{FRESH.map((f) => <li key={f}><Tick size={18} />{f}</li>)}</ul>
            <div className="mx-guar-chip"><b>180-day no-hole guarantee</b><span>A hole or split seam in normal wear within 180 days? New pair, free.</span></div>
            <RiskFree />
          </div>
        </div>
      </section>

      <section className="mx-split mx-split-rev mx-move">
        <div className="mx-wrap mx-split-grid">
          <div className="mx-split-img mx-split-tall"><Pic src={AIR.heroTall} alt="The AirMesh boxer against a bold backdrop" sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="mx-split-copy">
            <h2 className="mx-h2">Men who move deserve more than ordinary underwear.</h2>
            <p><b>Built for men with places to be.</b> The AirMesh lets things breathe, stay cool and move freely, from the commute to the gym to a 12-hour shift.</p>
            <h3 className="mx-h3">Here's how the AirMesh keeps you comfortable:</h3>
            <ul className="mx-movelist">{MOVE.map((m) => <li key={m.title}><b>{m.title}</b><span>{m.text}</span></li>)}</ul>
            <RiskFree />
          </div>
        </div>
      </section>

      <section className="mx-sec mx-fair">
        <div className="mx-wrap">
          <p className="mx-eyebrow mx-center">Transparent pricing</p>
          <h2 className="mx-h2 mx-center">Premium quality without the premium markup</h2>
          <div className="mx-fair-grid">
            {FAIR.map((f) => <div key={f.title}><Glyph name={f.icon} size={30} /><b>{f.title}</b><p>{f.text}</p></div>)}
          </div>
        </div>
      </section>

      <Compare />

      <section className="mx-sec">
        <div className="mx-wrap mx-fitgrid">
          <div>
            <h2 className="mx-h2">Size &amp; fit</h2>
            <p>A snug, supportive fit designed to stay in place all day. Take your normal boxer brief size.</p>
            <SizeChart />
            <p className="mx-protip"><b>Pro tip:</b> between two sizes or like a looser fit? Take the larger one. Wrong size anyway? We exchange it free within {STORE.returnDays} days. <button type="button" className="mx-link" onClick={onChart}>Find my size in 20 seconds</button></p>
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

      <section className="mx-split">
        <div className="mx-wrap mx-split-grid">
          <div className="mx-split-img"><Pic src={AIR.gift} alt="A WEARUNFELT gift box" sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="mx-split-copy">
            <span className="mx-eyebrow">Gifting this season?</span>
            <h2 className="mx-h2">The gift he'll actually wear.</h2>
            <p>Every 13 Pack ships with a free mystery gift inside. Wrong size? Free exchange, even after the holidays.</p>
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
            <p>The snug trunk leg stays put instead of riding up, and the contoured front pouch gives support without squeezing. Sizes run S to 3XL{p.kind === "bundle" ? ", one size per bundle" : ""}.</p>
            <button type="button" className="mx-btn-ghost" onClick={onChart}>Find my size</button>
          </div>
        </div>
      </section>
      <Compare />
    </>
  );
}
