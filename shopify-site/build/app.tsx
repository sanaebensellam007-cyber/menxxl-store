import type { ReactNode } from "react";
import { Shell } from "@/store/chrome";
import Home from "@/views/home";
import ProductPage from "@/views/product";
import Collection from "@/views/collection";
import PageView from "@/views/page";

export type Route = { view: string; handle?: string };

// Shopify handles that differ from the website's URLs.
const PRODUCT_ALIAS: Record<string, string> = { "airmesh-everyday-pack": "sport-everyday-pack" };
const PAGE_ALIAS: Record<string, string> = { "about-us": "about", "contact-us": "contact", "track-order": "track", returns: "refund" };

export function App({ route }: { route: Route }): ReactNode {
  let body: ReactNode;
  if (route.view === "product") body = <ProductPage handle={PRODUCT_ALIAS[route.handle ?? ""] ?? route.handle ?? ""} />;
  else if (route.view === "collection") body = <Collection slug={route.handle === "bundles" ? "bundles" : "all"} />;
  else if (route.view === "page") body = <PageView slug={PAGE_ALIAS[route.handle ?? ""] ?? route.handle ?? ""} />;
  else body = <Home />;
  return <Shell>{body}</Shell>;
}
