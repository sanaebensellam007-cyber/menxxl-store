import { useEffect, useRef } from "react";
import type { Line } from "@/store/pricing";
import { VARIANTS } from "./variants";

// Shopify's own express buttons (Shop Pay, Apple Pay, Google Pay...), rendered by Liquid outside the React root
// and moved in here. Product page: the "Buy it now" form for the chosen pack/size. Cart drawer: the cart's wallet buttons.
export function ExpressPay({ lines, clearCart }: { lines?: Line[]; clearCart?: () => void; code?: string; protect?: boolean; label?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const isCart = typeof clearCart === "function";
  const l = lines?.[0];
  const variant = l ? VARIANTS[[l.handle, l.n, l.size ?? "", l.color ?? ""].join("|")] : undefined;
  useEffect(() => {
    const src = document.getElementById(isCart ? "uf-cart-express-src" : "uf-express-src");
    const node = src?.firstElementChild as HTMLElement | null;
    if (!src || !node || !box.current) return;
    if (!isCart) {
      const input = node.querySelector<HTMLInputElement>('input[name="id"]');
      if (!input || !variant) return;
      input.value = String(variant);
      input.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      void (window as unknown as { ufSyncCart?: () => Promise<void> }).ufSyncCart?.();
    }
    box.current.appendChild(node);
    return () => {
      src.appendChild(node);
    };
  }, [isCart, variant]);
  return <div className="mx-xpay uf-xpay" ref={box} />;
}
