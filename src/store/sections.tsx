"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useCart } from "./cart";
import { LOW_STOCK, REVIEWS, SALE, SIZES, SIZE_CHART, STORE, STOCK, fromPrice, money, saleActive, type Product, type Review } from "./catalog";
import { AIR } from "../media";
import { Pic } from "./pic";
import { Chevron, Glyph, Tick, type GlyphName } from "./ui";

/** Current time, refreshed every `ms`. Zero until mounted so server and browser render the same HTML. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(t);
  }, [ms]);
  return now;
}
export function parts(msLeft: number) {
  const s = Math.max(0, Math.floor(msLeft / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
const pad = (n: number) => String(n).padStart(2, "0");

/** Countdown to the real end of the sale. Renders nothing when no sale is running. */
export function SaleClock({ compact = false }: { compact?: boolean }) {
  const now = useNow();
  if (!now || !saleActive(now)) return null;
  const p = parts(Date.parse(SALE.endsAt) - now);
  const cells: [number, string][] = [[p.d, "days"], [p.h, "hrs"], [p.m, "min"], [p.s, "sec"]];
  return (
    <span className="mx-clock" data-compact={compact} role="timer" aria-label={`${SALE.label} ends in ${p.d} days ${p.h} hours ${p.m} minutes`}>
      {cells.map(([v, l], i) => (
        <span key={l} className="mx-clock-cell">
          <b>{pad(v)}</b>
          {!compact && <small>{l}</small>}
          {compact && i < 3 && <i>:</i>}
        </span>
      ))}
    </span>
  );
}

export function saleEndLabel() {
  return new Date(SALE.endsAt).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "America/New_York" });
}

/** Next 3PL dispatch: today before the cutoff on weekdays, otherwise the next business day. */
function dispatch(now: number) {
  const et = new Date(new Date(now).toLocaleString("en-US", { timeZone: "America/New_York" }));
  const day = et.getDay();
  const cutoff = new Date(et);
  cutoff.setHours(STORE.cutoffHourET, 0, 0, 0);
  if (day >= 1 && day <= 5 && et < cutoff) return { today: true, left: cutoff.getTime() - et.getTime(), label: "today" };
  const next = new Date(et);
  do next.setDate(next.getDate() + 1);
  while (next.getDay() === 0 || next.getDay() === 6);
  const tomorrow = next.getDate() === new Date(et.getTime() + 86400000).getDate();
  return { today: false, left: 0, label: tomorrow ? "tomorrow" : next.toLocaleDateString("en-US", { weekday: "long" }) };
}
export function ShipCutoff() {
  const now = useNow(30_000);
  if (!now) return <p className="mx-cutoff"><Glyph name="truck" size={22} />Ships from our US warehouse in 1 business day</p>;
  const d = dispatch(now);
  const p = parts(d.left);
  return (
    <p className="mx-cutoff">
      <span className="mx-live" aria-hidden="true" />
      {d.today ? (
        <span>Order in the next <b>{p.h > 0 ? `${p.h}h ` : ""}{p.m}m</b> and it ships <b>today</b></span>
      ) : (
        <span>Order now and it ships <b>{d.label}</b> from our US warehouse</span>
      )}
    </p>
  );
}

export function lowSizes(handle: string) {
  const s = STOCK[handle];
  if (!s) return [];
  return SIZES.filter((z) => (s[z] ?? 0) > 0 && (s[z] ?? 0) <= LOW_STOCK);
}

export function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  const href = `/products/${p.handle}`;
  const low = lowSizes(p.handle);
  const unit = fromPrice(p);
  const isBundle = p.kind === "bundle";
  const top = p.tiers[p.tiers.length - 1];
  const reg = isBundle ? p.regular ?? 0 : p.single;
  const now = isBundle ? top.price : unit;
  const pct = reg > now ? Math.round((1 - now / reg) * 100) : 0;
  return (
    <article className="mx-card">
      <a href={href} className="mx-card-img" aria-label={p.name}>
        <Pic src={p.images[0].src} alt={p.images[0].alt} sizes="(max-width: 700px) 50vw, 25vw" priority={priority} />
        {p.badge && <em className="mx-badge">{p.badge}</em>}
        {pct > 0 && <em className="mx-badge mx-badge-save">Save {pct}%</em>}
      </a>
      <div className="mx-card-body">
        {p.fit && <span className="mx-fit">{p.fit}</span>}
        <h3><a href={href}>{p.name}</a></h3>
        <p>{p.sub}</p>
        <div className="mx-card-price">
          {isBundle ? (
            <><b>{money(top.price)}</b><s>{money(reg)}</s></>
          ) : (
            <><span>From</span> <b>{money(unit)}</b><span>/{p.unitWord}</span>{p.single > unit && <s>{money(p.single)}</s>}</>
          )}
        </div>
        {low.length > 0 && <p className="mx-low">Low stock in {low.join(", ")}</p>}
        <a href={href} className="mx-card-cta">{isBundle ? "Shop the bundle" : "Choose your pack"}</a>
      </div>
    </article>
  );
}

const TRUST: { icon: GlyphName; title: string; text: string }[] = [
  { icon: "truck", title: `Free shipping over $${STORE.freeShipMin}`, text: "Ships from our US warehouse" },
  { icon: "return", title: `${STORE.returnDays}-day perfect fit promise`, text: "Wear them. Not right? Refund." },
  { icon: "shield", title: "180-day no-hole guarantee", text: "A hole appears? Free new pair" },
  { icon: "lock", title: "Secure checkout", text: `Encrypted payments by ${STORE.payBy}` },
];
export function TrustStrip() {
  return (
    <section className="mx-trust" aria-label="Why shop with us">
      <div className="mx-wrap mx-trust-grid">
        {TRUST.map((t) => (
          <div key={t.title}>
            <Glyph name={t.icon} size={30} />
            <div><b>{t.title}</b><span>{t.text}</span></div>
          </div>
        ))}
      </div>
    </section>
  );
}

const FEATURES: { icon: GlyphName; title: string; text: string }[] = [
  { icon: "stretch", title: "4-way stretch", text: "Moves with you and springs back" },
  { icon: "leaf", title: "Bamboo viscose", text: "Soft, smooth and breathable" },
  { icon: "air", title: "Breathes all day", text: "Light knit that lets heat out" },
  { icon: "band", title: "Waistband that stays flat", text: "Wide, brushed, no rolling" },
];
export function Features({ title = "Made for all-day comfort" }: { title?: string }) {
  return (
    <section className="mx-sec">
      <div className="mx-wrap">
        <h2 className="mx-h2 mx-center">{title}</h2>
        <div className="mx-features">
          {FEATURES.map((f) => (
            <div key={f.title}>
              <span className="mx-ficon"><Glyph name={f.icon} size={30} /></span>
              <b>{f.title}</b>
              <span>{f.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Promises() {
  return (
    <section className="mx-promises">
      <div className="mx-wrap mx-promises-grid">
        <div><strong>{STORE.returnDays}</strong><span>Day perfect fit<br />guarantee</span></div>
        <div><strong>180</strong><span>Day no-hole<br />guarantee</span></div>
        <div><strong>${STORE.freeShipMin}</strong><span>Free shipping<br />threshold</span></div>
        <div><strong>1</strong><span>Business day<br />to ship</span></div>
      </div>
    </section>
  );
}

export function Guarantee() {
  return (
    <section className="mx-sec mx-guar">
      <div className="mx-wrap mx-guar-grid">
        <div className="mx-seal" aria-hidden="true"><b>{STORE.returnDays}</b><small>DAY</small><span>Perfect fit</span></div>
        <div>
          <span className="mx-eyebrow">The Unfelt promise</span>
          <h2 className="mx-h2">Wear them for {STORE.returnDays} days. Love them or get your money back.</h2>
          <ul className="mx-guar-list">
            <li><Tick size={20} /><span><b>{STORE.returnDays}-day perfect fit guarantee.</b> Wear and wash them. If they are not the best pair you own, email us for a free size exchange or a full refund, even if worn.</span></li>
            <li><Tick size={20} /><span><b>180-day no-hole guarantee.</b> If a seam splits or a hole appears in normal wear within 180 days, we send a new pair free.</span></li>
            <li><Tick size={20} /><span><b>Real support.</b> Write to {STORE.email} and a person answers within one business day.</span></li>
          </ul>
          <a href="/pages/refund" className="mx-link">Read the guarantee terms</a>
        </div>
      </div>
    </section>
  );
}

export function Compare() {
  return (
    <section className="mx-sec">
      <div className="mx-wrap">
        <p className="mx-eyebrow mx-center">See how Unfelt compares</p>
        <h2 className="mx-h2 mx-center">Why the AirMesh stands above the pack in your drawer</h2>
        <div className="mx-cmp-wrap">
          <table className="mx-cmp">
            <thead>
              <tr><th /><th className="mx-cmp-us">Unfelt AirMesh</th>{CMP_COLS.map((c) => <th key={c}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {CMP.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  <td className="mx-cmp-us">{r.us === true ? <span className="mx-cmp-yes"><Tick size={16} />Yes</span> : r.us}</td>
                  {r.them.map((t, i) => <td key={i}>{t === false ? <span className="mx-cmp-no">No</span> : t}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mx-center mx-muted mx-small">Compared with typical products in each category. Prices and fabrics vary by brand.</p>
      </div>
    </section>
  );
}

const CMP_COLS = ["Big-box cotton 3-pack", "Polyester sport brief", "Designer cotton brief"];
const CMP: { label: string; us: string | true; them: (string | false)[] }[] = [
  { label: "Fabric", us: "95% bamboo viscose, 5% spandex", them: ["Cotton", "Polyester / nylon", "Cotton / elastane"] },
  { label: "Breathable mesh zones", us: true, them: [false, "Some", false] },
  { label: "Long anti-chafe leg", us: true, them: [false, "Some", false] },
  { label: "Durability", us: "180-day no-hole guarantee", them: ["Shrinks, stretches out", "Pills over time", "Shrinking can occur"] },
  { label: "Fit guarantee", us: `${STORE.returnDays}-day money-back`, them: ["Usually final sale", "Varies", "Usually final sale"] },
];

function Stars({ n }: { n: number }) {
  return <span className="mx-stars" aria-label={`${n} out of 5 stars`}>{"★★★★★".slice(0, n)}<i>{"★★★★★".slice(n)}</i></span>;
}
/** Layout preview only: opened with ?preview=reviews, always labeled as sample content, never shown to shoppers. */
const SAMPLE: Review[] = [
  { name: "Sample A.", place: "", title: "Sample review title goes here", text: "This is placeholder text showing where a real customer's review will appear, about 40 to 60 words long. It is not a real review.", stars: 5, date: "", photo: AIR.unbox },
  { name: "Sample B.", place: "", title: "Second sample title", text: "Placeholder text for layout only. Real reviews from verified orders replace these cards automatically once they are added.", stars: 5, date: "", photo: AIR.pack8 },
  { name: "Sample C.", place: "", title: "Third sample title", text: "Placeholder text for layout only. Real reviews from verified orders replace these cards automatically once they are added.", stars: 4, date: "", photo: AIR.main },
  { name: "Sample D.", place: "", title: "Fourth sample title", text: "Placeholder text for layout only. Real reviews from verified orders replace these cards automatically once they are added.", stars: 5, date: "", photo: AIR.lifestyle },
];

/** BoxHero-style photo wall + review carousel. Shows only real reviews from catalog.REVIEWS; hidden until there are some. */
export function ReviewWall() {
  const [preview, setPreview] = useState(false);
  useEffect(() => setPreview(new URLSearchParams(window.location.search).get("preview") === "reviews"), []);
  const list = REVIEWS.length > 0 ? REVIEWS : preview ? SAMPLE : [];
  if (list.length === 0) return null;
  const sample = REVIEWS.length === 0;
  const avg = list.reduce((s, r) => s + r.stars, 0) / list.length;
  const photos = list.filter((r) => r.photo);
  return (
    <section className="mx-sec mx-rwall" id="reviews">
      {sample && <p className="mx-sample-banner">Layout preview with sample content. Not visible to shoppers and not real reviews.</p>}
      <div className="mx-wrap">
        <p className="mx-center"><Stars n={Math.round(avg)} /> <span className="mx-muted">{avg.toFixed(1)}/5 based on {list.length} {list.length === 1 ? "review" : "reviews"}</span></p>
        {photos.length > 0 && (
          <div className="mx-polaroids">
            {photos.slice(0, 7).map((r, i) => (
              <figure key={`${r.name}-${i}`} style={{ transform: `rotate(${[-3, 2, -1.5, 1, -2, 2.5, -1][i % 7]}deg)` }}>
                <div><Pic src={r.photo!} alt={sample ? "Sample photo" : `Photo from ${r.name}`} sizes="220px" /></div>
              </figure>
            ))}
          </div>
        )}
        {!sample && <div className="mx-bigcount"><b>{list.length.toLocaleString("en-US")}+</b><span>Happy customers</span></div>}
        <div className="mx-rcards" role="list">
          {list.map((r, i) => (
            <article key={`${r.name}-${i}`} className="mx-rcard" role="listitem">
              {r.photo && <div className="mx-rcard-img"><Pic src={r.photo} alt="" sizes="280px" /></div>}
              <div className="mx-rcard-body">
                <Stars n={r.stars} />
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </div>
              <footer><b>{r.name}</b><span><Tick size={14} />{sample ? "Sample" : "Verified buyer"}</span></footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
export const Reviews = ReviewWall;

export function SizeChart() {
  return (
    <table className="mx-sizes">
      <thead><tr><th>Size</th><th>Waist</th><th>Hip</th></tr></thead>
      <tbody>
        {SIZE_CHART.map((r) => (
          <tr key={r.size}><td>{r.size}</td><td>{r.waist}</td><td>{r.hip}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

export function EmailOffer({ compact = false, onDone }: { compact?: boolean; onDone?: () => void }) {
  const cart = useCart();
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    setState("busy");
    fetch("/api/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, source: "popup" }) })
      .then((r) => {
        if (!r.ok) throw new Error();
        cart.setCode(STORE.promoCode);
        setState("done");
        onDone?.();
      })
      .catch(() => setState("error"));
  };
  if (state === "done") return <p className="mx-ok" role="status">Done. Your free gift (code <b>{STORE.promoCode}</b>) is saved to your cart.</p>;
  return (
    <form className="mx-emailform" data-compact={compact} onSubmit={onSubmit}>
      <input type="email" name="email" required placeholder="you@example.com" aria-label="Email address" autoComplete="email" />
      <button type="submit" disabled={state === "busy"}>{state === "busy" ? "..." : "Claim my gift"}</button>
      {state === "error" && <small role="alert">Please check your email address.</small>}
    </form>
  );
}

export function ProtectToggle() {
  const cart = useCart();
  return (
    <label className="mx-protect">
      <input type="checkbox" checked={cart.protect} onChange={(e) => cart.setProtect(e.target.checked)} />
      <span>
        <b>Shipping protection, {money(STORE.protectionPrice)}</b>
        <small>Lost, stolen or damaged in transit? We reship it free. Optional.</small>
      </span>
    </label>
  );
}

export type Qa = { q: string; a: string };
export function FaqList({ items }: { items: Qa[] }) {
  return (
    <div className="mx-faq">
      {items.map((it) => (
        <details key={it.q}>
          <summary>{it.q}<Chevron size={18} /></summary>
          <p>{it.a}</p>
        </details>
      ))}
    </div>
  );
}
export const STORE_FAQ: Qa[] = [
  { q: "How do they fit?", a: "True to size. Pick your usual size, or check the size chart. If the fit is off, we exchange your size free within 45 days, even if you wore them." },
  { q: "What is bamboo viscose?", a: "It is a soft fiber made from bamboo pulp. It feels smoother than cotton, breathes well and drapes nicely. By law it is labeled viscose (or rayon) made from bamboo, and that is exactly what ours is." },
  { q: "How fast do you ship?", a: `Orders placed before 1 PM Eastern on a business day ship the same day from our US warehouse. Delivery takes ${STORE.deliveryDays}. Shipping is free over $${STORE.freeShipMin}, otherwise ${money(STORE.shipFee)}.` },
  { q: "What if I don't like them?", a: `Email ${STORE.email} within ${STORE.returnDays} days of delivery. We refund you in full or exchange your size, even if you wore and washed them. No need to send worn underwear back.` },
  { q: "What does the 180-day no-hole guarantee cover?", a: "If a pair gets a hole or a split seam in normal wear within 180 days of delivery, send us a photo and we ship a new pair free." },
  { q: "Is checkout secure?", a: `Yes. Payments are processed by ${STORE.payBy}. Card details go straight to ${STORE.payBy} and never touch our servers.` },
];

/** The yellow "Try it risk-free" button with the two guarantee badges, repeated down the page like BoxHero. */
export function RiskFree({ href = "#mx-size", label = "Try it risk-free" }: { href?: string; label?: string }) {
  return (
    <div className="mx-riskfree">
      <a className="mx-riskfree-btn" href={href}>{label}</a>
      <div className="mx-riskfree-badges">
        <span><Glyph name="shield" size={22} /><span><b>{STORE.returnDays}-day</b> money-back guarantee</span></span>
        <i aria-hidden="true" />
        <span><Glyph name="return" size={22} /><span><b>Free exchanges,</b> no questions asked</span></span>
      </div>
    </div>
  );
}

