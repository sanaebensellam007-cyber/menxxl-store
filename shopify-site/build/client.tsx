import { hydrateRoot, createRoot } from "react-dom/client";
import { App, type Route } from "./app";
import { findProduct, GIFT_TIERS, STORE } from "@/store/catalog";
import { summarize, type Line } from "@/store/pricing";
import { VARIANTS } from "./variants";

// ---- The website's API calls, answered by Shopify ----
const realFetch = window.fetch.bind(window);
async function subscribe(body: string) {
  let email = "";
  let source = "site";
  try {
    const j = JSON.parse(body) as { email?: string; source?: string };
    email = j.email ?? "";
    source = j.source ?? source;
  } catch {
    /* ignore */
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return new Response("{}", { status: 400 });
  const f = new FormData();
  f.set("form_type", "customer");
  f.set("utf8", "✓");
  f.set("contact[email]", email);
  f.set("contact[tags]", `newsletter,${source}`);
  f.set("contact[accepts_marketing]", "true");
  try {
    await realFetch("/contact#contact_form", { method: "POST", body: f, credentials: "same-origin" });
  } catch {
    /* still saved locally; never block the gift */
  }
  return new Response('{"ok":true}', { status: 200, headers: { "content-type": "application/json" } });
}
window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.pathname : input.url;
  if (url.startsWith("/api/subscribe")) return subscribe(String(init?.body ?? ""));
  if (url.startsWith("/api/sale-progress")) return Promise.resolve(new Response('{"pct":null}', { headers: { "content-type": "application/json" } }));
  return realFetch(input, init);
};

// ---- Checkout: hand the cart to Shopify ----
const CART_KEY = "mx-cart-v1";
function variantFor(l: Line): number | undefined {
  return VARIANTS[[l.handle, l.n, l.size ?? "", l.color ?? ""].join("|")];
}
function buildItems(): { items: { id: number; quantity: number }[]; welcome: boolean } {
  const state = JSON.parse(localStorage.getItem(CART_KEY) || "{}") as { lines?: Line[]; code?: string; protect?: boolean };
  const lines = (state.lines ?? []).filter((l) => !l.bump && findProduct(l.handle));
  const items: { id: number; quantity: number }[] = [];
  for (const l of lines) {
    const id = variantFor(l);
    if (id) items.push({ id, quantity: l.qty });
  }
  if (items.length === 0) return { items, welcome: false };
  const sum = summarize(lines, state.code ?? "", state.protect === true);
  if (GIFT_TIERS.some((t) => sum.subtotal >= t.min)) items.push({ id: VARIANTS["mystery-gift|1||"], quantity: 1 });
  const welcome = (state.code ?? "").trim().toUpperCase() === STORE.promoCode && sum.subtotal > 0;
  if (welcome) items.push({ id: VARIANTS["mesh-wash-bag|1||"], quantity: 1 });
  if (state.protect) items.push({ id: VARIANTS["shipping-protection|1||"], quantity: 1 });
  return { items, welcome };
}
// Keep Shopify's cart equal to the site cart, so Shopify's express buttons in the drawer charge the right items.
let synced = "";
let syncing: Promise<void> | null = null;
async function syncCart(): Promise<void> {
  const { items, welcome } = buildItems();
  const sig = JSON.stringify(items) + welcome;
  if (sig === synced) return;
  const run = async () => {
    await realFetch("/cart/clear.js", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    if (items.length) {
      const r = await realFetch("/cart/add.js", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items }) });
      if (!r.ok) throw new Error(await r.text());
    }
    if (welcome) await realFetch(`/discount/${STORE.promoCode}`, { credentials: "same-origin" });
    synced = sig;
  };
  syncing = (syncing ?? Promise.resolve()).catch(() => {}).then(run);
  return syncing;
}
(window as unknown as { ufSyncCart: typeof syncCart }).ufSyncCart = syncCart;
let syncTimer = 0;
const realSet = Storage.prototype.setItem;
Storage.prototype.setItem = function (k: string, v: string) {
  realSet.call(this, k, v);
  if (this === window.localStorage && k === CART_KEY) {
    window.clearTimeout(syncTimer);
    syncTimer = window.setTimeout(() => void syncCart().catch((e) => console.error("[unfelt] cart sync", e)), 250);
  }
};

let busy = false;
async function toCheckout() {
  if (busy) return;
  const { items, welcome } = buildItems();
  if (items.length === 0) return;
  busy = true;
  document.documentElement.classList.add("uf-busy");
  try {
    synced = "";
    await syncCart();
    window.location.href = welcome ? `/discount/${STORE.promoCode}?redirect=/checkout` : "/checkout";
  } catch (e) {
    console.error("[unfelt] checkout handoff failed", e);
    busy = false;
    document.documentElement.classList.remove("uf-busy");
    alert("Sorry, something went wrong. Please try again.");
  }
}
document.addEventListener(
  "click",
  (e) => {
    const a = (e.target as HTMLElement | null)?.closest?.("a");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (href === "/checkout" || href.startsWith("/checkout?")) {
      e.preventDefault();
      void toCheckout();
    }
  },
  true,
);

// ---- Mount ----
const el = document.getElementById("uf-root");
if (el) {
  const route: Route = { view: el.dataset.view || "home", handle: el.dataset.handle || undefined };
  if (el.dataset.ssr === "1") hydrateRoot(el, <App route={route} />, { onRecoverableError: () => {} });
  else createRoot(el).render(<App route={route} />);
  if (el.dataset.openCart === "1") {
    window.setTimeout(() => document.querySelector<HTMLButtonElement>(".mx-cartbtn")?.click(), 400);
  }
}
