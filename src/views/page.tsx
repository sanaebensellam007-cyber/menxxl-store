"use client";
import { STORE } from "@/store/catalog";
import { PAGES } from "@/store/legal";

export default function PageView({ slug }: { slug: string }) {
  const page = PAGES[slug];
  if (!page) {
    return (
      <main className="mx-page">
        <div className="mx-wrap mx-prose">
          <h1>Page not found</h1>
          <p><a href="/">Back to the shop</a></p>
        </div>
      </main>
    );
  }
  const { Body } = page;
  return (
    <main className="mx-page">
      <div className="mx-wrap mx-prose">
        <p className="mx-crumbs"><a href="/">Home</a> / {page.title}</p>
        <h1>{page.title}</h1>
        {page.legal && <p className="mx-updated">Last updated: {STORE.updated}</p>}
        <Body />
      </div>
    </main>
  );
}
