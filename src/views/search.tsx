"use client";
import { useState } from "react";
import { PRODUCTS, type Product } from "../store/catalog";
import { ProductCard } from "../store/sections";

const text = (p: Product) => [p.name, p.short, p.kind, ...(p.colors ?? []).map((c) => c.label)].join(" ").toLowerCase();

export default function Search({ initial }: { initial: string }) {
  const [q, setQ] = useState(initial);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const items = words.length ? PRODUCTS.filter((p) => words.every((w) => text(p).includes(w))) : [];
  return (
    <main>
      <section className="mx-colhead">
        <div className="mx-wrap">
          <p className="mx-crumbs"><a href="/">Home</a><span>/</span>Search</p>
          <h1 className="mx-h1">Search</h1>
          <form className="mx-search" action="/search" role="search">
            <input name="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" autoFocus maxLength={80} />
            <button type="submit">Search</button>
          </form>
        </div>
      </section>
      <section className="mx-sec mx-sec-tight">
        <div className="mx-wrap">
          {words.length === 0 ? (
            <p>Type what you are looking for, or <a href="/collections/all">shop all products</a>.</p>
          ) : items.length === 0 ? (
            <p>No results for "{q}". Try another word, or <a href="/collections/all">shop all products</a>.</p>
          ) : (
            <>
              <div className="mx-toolbar"><span>{items.length} {items.length === 1 ? "result" : "results"} for "{q}"</span></div>
              <div className="mx-grid3">{items.map((p, i) => <ProductCard key={p.handle} p={p} priority={i < 3} />)}</div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
