"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import { STORE, money } from "./catalog";
import { FaqList, STORE_FAQ, SizeChart } from "./sections";
import { SizeFinder } from "./size-finder";
import { IMG } from "../media";
import { Pic } from "./pic";

function Company() {
  return (
    <address className="mx-company">
      <b>{STORE.name}</b> ({STORE.domain}) is a brand of <b>{STORE.company}</b>, a limited liability company registered in {STORE.registeredIn}.
      <br />
      {STORE.address1}
      <br />
      {STORE.address2}
      <br />
      Email: <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
      {STORE.phone && (
        <>
          <br />
          Phone: <a href={STORE.phoneHref}>{STORE.phone}</a>
        </>
      )}
      <br />
      Support hours: {STORE.hours}
    </address>
  );
}
const Mail = () => <a href={`mailto:${STORE.email}`}>{STORE.email}</a>;

function ContactForm() {
  const [sent, setSent] = useState(false);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "");
    const order = String(data.get("order") ?? "");
    const message = String(data.get("message") ?? "");
    const subject = encodeURIComponent(`Question from ${name}${order ? ` (order ${order})` : ""}`);
    window.location.href = `mailto:${STORE.email}?subject=${subject}&body=${encodeURIComponent(message)}`;
    setSent(true);
  };
  return (
    <form className="mx-form" onSubmit={onSubmit}>
      <div className="mx-row2">
        <label className="mx-field"><span>Your name</span><input name="name" required autoComplete="name" /></label>
        <label className="mx-field"><span>Order number (optional)</span><input name="order" placeholder="UF-123456" /></label>
      </div>
      <label className="mx-field"><span>How can we help?</span><textarea name="message" rows={5} required /></label>
      <button type="submit" className="mx-btn">Send message</button>
      {sent && <p className="mx-ok" role="status">Your email app should have opened. If not, write to {STORE.email}.</p>}
    </form>
  );
}

function About(): ReactNode {
  return (
    <>
      <p className="mx-lead">WEARUNFELT makes bamboo viscose boxers for men who want underwear they never have to think about: no rolling waistband, no legs riding up, nothing to readjust. Our name is the goal. If you can feel them, we have more work to do.</p>
      <div className="mx-prose-img"><Pic src={IMG.unboxing} alt="A WEARUNFELT box with five boxer briefs inside" sizes="760px" /></div>
      <h2>What we make</h2>
      <p>Two styles, done properly: the AirMesh Bamboo Boxer and the Everyday Boxer Brief, in sizes S to 3XL. Soft bamboo viscose with a touch of spandex, a snug leg, flat seams and a wide waistband that lies flat.</p>
      <h2>How we sell</h2>
      <p>We sell direct from this site and ship through our fulfillment partner, which keeps prices fair. Packs bring the price per pair down, so you can replace the whole drawer at once.</p>
      <h2>Our promise</h2>
      <p>Every order is covered by a {STORE.returnDays}-day perfect fit guarantee and a 180-day no-hole guarantee. Details are on our <a href="/policies/refund-policy">Returns &amp; guarantee</a> page.</p>
      <Company />
    </>
  );
}

function Contact(): ReactNode {
  return (
    <>
      <p className="mx-lead">Questions about sizing, an order or a return? Write to us and a person answers within one business day.</p>
      <ul>
        <li>Email: <Mail /></li>
        {STORE.phone && <li>Phone: <a href={STORE.phoneHref}>{STORE.phone}</a></li>}
        <li>Hours: {STORE.hours}</li>
        <li>For an order, include your order number (it starts with UF-)</li>
      </ul>
      <ContactForm />
      <h2>Common questions</h2>
      <FaqList items={STORE_FAQ} />
      <h2>Company</h2>
      <Company />
    </>
  );
}

function ContactInfo(): ReactNode {
  return (
    <>
      <dl className="mx-facts">
        <div><dt>Trade name</dt><dd>{STORE.name}</dd></div>
        <div><dt>Legal name</dt><dd>{STORE.company}</dd></div>
        <div><dt>Registered in</dt><dd>{STORE.registeredIn}</dd></div>
        <div><dt>Address</dt><dd>{STORE.address1}<br />{STORE.address2}</dd></div>
        <div><dt>Email</dt><dd><Mail /></dd></div>
        {STORE.phone && <div><dt>Phone</dt><dd><a href={STORE.phoneHref}>{STORE.phone}</a></dd></div>}
        <div><dt>Support hours</dt><dd>{STORE.hours}</dd></div>
        <div><dt>Website</dt><dd>{STORE.domain}</dd></div>
      </dl>
      <p>For help with an order, see <a href="/pages/contact">Contact us</a>. Our policies: <a href="/policies/shipping-policy">Shipping</a>, <a href="/policies/refund-policy">Refunds</a>, <a href="/policies/terms-of-service">Terms of service</a> and <a href="/policies/privacy-policy">Privacy</a>.</p>
    </>
  );
}

function SizeGuide(): ReactNode {
  return (
    <>
      <p className="mx-lead">Our boxer briefs fit true to size. Measure, compare with the chart, and if it is not right we exchange it free within {STORE.returnDays} days.</p>
      <SizeFinder canPick={false} />
      <h2>Full size chart</h2>
      <SizeChart />
      <h2>How to measure</h2>
      <ul>
        <li><b>Waist:</b> around your natural waist, where your pants usually sit.</li>
        <li><b>Hip:</b> around the widest part of your hips and seat.</li>
        <li>Between two sizes? Size up for a relaxed fit, down for a snug fit.</li>
      </ul>
    </>
  );
}

function Track(): ReactNode {
  return (
    <>
      <p className="mx-lead">Your tracking link is emailed as soon as your order is on its way. Orders are processed within 24 hours.</p>
      <ul>
        <li>Check your inbox and spam folder for an email from {STORE.name} with the subject "Your order has shipped".</li>
        <li>Can't find it? Email <Mail /> with your order number and we send it again.</li>
      </ul>
    </>
  );
}

function Shipping(): ReactNode {
  return (
    <>
      <p>We ship to addresses in the United States, including APO/FPO, through our shipping partner.</p>
      <h2>Processing</h2>
      <p>Orders are processed within 24 hours and then handed to our shipping partner. You get a tracking link by email as soon as your order is on its way.</p>
      <h2>Delivery time and cost</h2>
      <ul>
        <li>Standard tracked shipping: {STORE.deliveryDays} from the order date.</li>
        <li>Free on orders of ${STORE.freeShipMin} or more (before discounts). Below that, shipping is {money(STORE.shipFee)}.</li>
      </ul>
      <h2>Tracking</h2>
      <p>You get a tracking link by email when your order ships.</p>
      <h2>Shipping protection</h2>
      <p>Optional shipping protection ({money(STORE.protectionPrice)}) covers packages that are lost, stolen or damaged in transit: we reship your order at no cost. Without it, we still help you file a claim with the carrier.</p>
      <h2>Wrong address</h2>
      <p>Please check your address at checkout. Email <Mail /> within 2 hours of ordering if you need to change it. We can't change an address after the order ships.</p>
      <Company />
    </>
  );
}

function Refund(): ReactNode {
  return (
    <>
      <p className="mx-lead">Two guarantees cover every order: a {STORE.returnDays}-day perfect fit guarantee and a 180-day no-hole guarantee.</p>
      <h2>{STORE.returnDays}-day perfect fit guarantee</h2>
      <p>Wear them, wash them, live in them. If you are not happy within {STORE.returnDays} days of delivery, email <Mail /> with your order number and tell us whether you want:</p>
      <ul>
        <li><b>A free size exchange.</b> We ship the new size at no cost.</li>
        <li><b>A full refund</b> of the product price, to your original payment method.</li>
      </ul>
      <p>Worn and washed pairs are covered, and for hygiene reasons we do not ask you to send worn underwear back. Unworn items in original packaging may be returned to our warehouse for a refund as well; we email you the return address and a prepaid label.</p>
      <p>The guarantee covers one refund per customer per product style, so you can try each style risk-free. Shipping fees and shipping protection are refunded only if the order arrived damaged or wrong.</p>
      <h2>180-day no-hole guarantee</h2>
      <p>If a pair gets a hole or a split seam in normal wear within 180 days of delivery, email us a photo and your order number and we send a replacement pair free. It does not cover damage from bleach, high-heat drying, cuts or burns.</p>
      <h2>Wrong or damaged items</h2>
      <p>If your order arrives damaged or with the wrong item, email us within 14 days of delivery with a photo. We send the correct item free.</p>
      <h2>Refund timing</h2>
      <p>Approved refunds are issued within 2 business days. Your bank usually shows them within 5 to 10 business days.</p>
      <h2>One-click add-ons</h2>
      <p>Items added after checkout are covered by the same guarantees as the rest of your order.</p>
      <Company />
    </>
  );
}

function Terms(): ReactNode {
  return (
    <>
      <p>These terms apply to your use of {STORE.domain} and to purchases from {STORE.name}, operated by {STORE.company} ("we", "us"). By using the site or placing an order you agree to them.</p>
      <h2>Products and prices</h2>
      <p>Prices are in US dollars and include any discount shown at checkout. Pack and bundle prices are compared with the price of the same items bought as single pairs on this site. We may change prices or end promotions at any time; a sale shown with an end date ends at that date and time (Eastern).</p>
      <h2>Fabric labeling</h2>
      <p>Our fabrics are labeled by fiber content, for example viscose made from bamboo with spandex, as required by US textile labeling rules.</p>
      <h2>Orders and payment</h2>
      <p>We accept major credit and debit cards, Apple Pay and Google Pay. Payments are processed securely by {STORE.payBy} over an encrypted connection, and we never see or store your full card number. Your card is charged in US dollars at the moment you place the order. If your card was issued outside the United States, your bank may add a currency conversion or foreign transaction fee that we do not control.</p>
      <p>This store is operated by {STORE.company}, {STORE.address1}, {STORE.address2}. The charge appears on your card or bank statement as &quot;SP WEARUNFELT&quot;. If you do not recognise a charge, write to {STORE.email} before contacting your bank and we will sort it out quickly.</p>
      <p>Your order is accepted when we send the confirmation email. We may cancel an order and refund it in full if an item is out of stock, a price was clearly wrong, or the order looks fraudulent. Refunds go back to the original payment method.</p>
      <h2>Shipping, returns and guarantees</h2>
      <p>See our <a href="/policies/shipping-policy">Shipping Policy</a> and <a href="/policies/refund-policy">Returns &amp; guarantee</a> page. They form part of these terms.</p>
      <h2>Liability</h2>
      <p>To the extent permitted by law, our liability for any claim is limited to the amount you paid for the product concerned. Nothing in these terms limits rights you have under consumer protection law.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the State of {STORE.lawState}, USA.</p>
      <h2>Contact</h2>
      <Company />
    </>
  );
}

function Privacy(): ReactNode {
  return (
    <>
      <p>This policy explains what personal data {STORE.company} collects through {STORE.domain} and how we use it.</p>
      <h2>What we collect</h2>
      <ul>
        <li>Order details: name, email, shipping address, phone (optional) and what you bought.</li>
        <li>Payment details are collected and stored by {STORE.payBy}. We never see or store your full card number.</li>
        <li>Your email if you join our list.</li>
        <li>Technical data: device, browser and pages visited, through cookies, if you allow analytics and ad cookies.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To process, ship and support your order, including the guarantees.</li>
        <li>To send order emails and, if you opt in, marketing emails (unsubscribe anytime).</li>
        <li>To measure and improve our ads and site, if you accept those cookies.</li>
      </ul>
      <h2>Who we share it with</h2>
      <p>{STORE.payBy} (payments), our fulfillment warehouse and carriers (shipping), our hosting provider ({STORE.hostBy}) and, with your consent, advertising and analytics partners such as Meta. We do not sell your personal data.</p>
      <h2>Cookies</h2>
      <p>Essential cookies run the cart and checkout. Analytics and advertising cookies load only if you click Accept in the cookie banner. You can clear your choice by deleting cookies for this site.</p>
      <h2>Your rights</h2>
      <p>You can ask to see, correct or delete your data by emailing <Mail />. Residents of California and other states with privacy laws have the rights those laws give them.</p>
      <h2>Retention</h2>
      <p>We keep order records as long as tax and accounting laws require, and marketing data until you unsubscribe.</p>
      <h2>Contact</h2>
      <Company />
    </>
  );
}

export const PAGES: Record<string, { title: string; legal?: boolean; Body: () => ReactNode }> = {
  about: { title: "About us", Body: About },
  contact: { title: "Contact us", Body: Contact },
  "size-guide": { title: "Size guide", Body: SizeGuide },
  track: { title: "Track my order", Body: Track },
  shipping: { title: "Shipping Policy", legal: true, Body: Shipping },
  refund: { title: "Returns & Guarantee", legal: true, Body: Refund },
  terms: { title: "Terms of Service", legal: true, Body: Terms },
  privacy: { title: "Privacy Policy", legal: true, Body: Privacy },
  "contact-information": { title: "Contact information", legal: true, Body: ContactInfo },
};
