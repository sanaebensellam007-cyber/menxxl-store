import type { CSSProperties } from "react";
// Stand-in for next/image on Shopify: a plain <img> that fills its parent, same as next/image "fill".
// Photos in the store's Files are requested at the size the screen needs (Shopify resizes and serves WebP/AVIF).
const WIDTHS = [120, 200, 320, 480, 640, 828, 1080, 1440, 1920];
export default function Image({ src, alt, sizes, priority, className, style }: { src: string; alt: string; fill?: boolean; sizes?: string; priority?: boolean; className?: string; style?: CSSProperties }) {
  const shop = src.includes("cdn.shopify.com");
  return (
    <img
      src={shop ? `${src}?width=828` : src}
      srcSet={shop ? WIDTHS.map((w) => `${src}?width=${w} ${w}w`).join(", ") : undefined}
      alt={alt}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      className={className}
      style={{ position: "absolute", height: "100%", width: "100%", inset: 0, color: "transparent", ...style }}
    />
  );
}
