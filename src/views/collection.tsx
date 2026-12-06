"use client";
import { useState } from "react";
import { ADDONS, BOXERS, BUNDLES, SALE, fromPrice, saleActive, type Product } from "../store/catalog";
import { Guarantee, ProductCard, SaleClock, TrustStrip, useNow } from "../store/sections";

type Sort = "featured" | "low" | "high";
const price = (p: Product) => (p.kind === "bundle" ? p.tiers[0].price : fromPrice(p));

export default function Collection({ slug }: { slug: string }) {
  const now = useNow(60_000);
  const sale = now > 0 && saleActive(now);
  const [sort, setSort] = useState<Sort>("featured");
  const base = slug === "bundles" ? BUNDLES : [...BOXERS, ...BUNDLES, ...ADDONS];
  const items = sort === "featured" ? base : [...base].sort((a, b) => (sort === "low" ? price(a) - price(b) : price(b) - price(a)));
  return (
    <main>
      <section className="mx-colhead">
        <div className="mx-wrap">
          <p className="mx-crumbs"><a href="/">Home</a><span>/</span>{slug === "bundles" ? "Bundle & Save" : "Shop all"}</p>
          <h1 className="mx-h1">{slug === "bundles" ? "Bundle & Save" : "Shop all"}</h1>
          <p>{slug === "bundles" ? "More pairs, a lower price per pair, free shipping and a free wash bag on the bigger kits." : "AirMesh and Everyday bamboo boxers in S to 3XL, plus socks and care."}</p>
          {sale && <div className="mx-colsale"><span><b>{SALE.label}:</b> {SALE.headline} on AirMesh packs. Ends in</span><SaleClock compact /></div>}
        </div>
      </section>
      <section className="mx-sec mx-sec-tight">
        <div className="mx-wrap">
          <div className="mx-toolbar">
            <span>{items.length} products</span>
            <label>Sort by
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                <option value="featured">Featured</option>
                <option value="low">Price, low to high</option>
                <option value="high">Price, high to low</option>
              </select>
            </label>
          </div>
          <div className="mx-grid3">{items.map((p, i) => <ProductCard key={p.handle} p={p} priority={i < 3} />)}</div>
        </div>
      </section>
      <TrustStrip />
      <Guarantee />
    </main>
  );
}
