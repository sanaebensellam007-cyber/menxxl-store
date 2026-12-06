import { renderToString } from "react-dom/server";
import { writeFileSync, mkdirSync } from "node:fs";
import { App } from "./app";
import { PRODUCTS, SIZES } from "@/store/catalog";
import { VARIANTS } from "./variants";

const out = process.argv[2];
mkdirSync(out, { recursive: true });
const routes: [string, string, string?][] = [
  ["home", "home"],
  ...PRODUCTS.map((p) => [`p-${p.handle}`, "product", p.handle] as [string, string, string]),
  ["c-all", "collection", "all"],
  ["c-bundles", "collection", "bundles"],
  ...["about", "contact", "size-guide", "track", "shipping", "refund", "terms", "privacy"].map((s) => [`pg-${s}`, "page", s] as [string, string, string]),
];
for (const [key, view, handle] of routes) {
  const html = renderToString(<App route={{ view, handle }} />);
  writeFileSync(`${out}/${key}.html`, html);
  console.log(key, html.length);
}
// Check that every sellable option on the website has a Shopify variant.
const missing: string[] = [];
for (const p of PRODUCTS) {
  for (const t of p.tiers) {
    const sizes = p.sized ? [...SIZES] : [""];
    const colors = p.colors?.length ? p.colors.map((c) => c.key) : [""];
    for (const s of sizes) for (const c of colors) {
      const k = [p.handle, t.n, s, c].join("|");
      if (!VARIANTS[k]) missing.push(k);
    }
  }
}
console.log("missing variants:", missing.length, missing.slice(0, 10));
