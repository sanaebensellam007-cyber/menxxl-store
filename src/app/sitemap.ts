import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/store/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const pages = ["about", "contact", "size-guide", "shipping", "refund", "terms", "privacy"];
  return [
    { url: `${site}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${site}/collections/all`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${site}/collections/bundles`, changeFrequency: "weekly", priority: 0.9 },
    ...PRODUCTS.map((p) => ({ url: `${site}/products/${p.handle}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...pages.map((s) => ({ url: `${site}/pages/${s}`, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
