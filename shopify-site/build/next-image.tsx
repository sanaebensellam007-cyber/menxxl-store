import type { CSSProperties } from "react";
// Stand-in for next/image on Shopify: a plain <img> that fills its parent, same as next/image "fill".
export default function Image({ src, alt, sizes, priority, className, style }: { src: string; alt: string; fill?: boolean; sizes?: string; priority?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <img
      src={src}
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
