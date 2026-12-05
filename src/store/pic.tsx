import Image from "next/image";

/** Responsive photo that fills its parent (the parent sets the size and aspect ratio). */
export function Pic({ src, alt, sizes = "100vw", priority = false, className, fit = "cover" }: { src: string; alt: string; sizes?: string; priority?: boolean; className?: string; fit?: "cover" | "contain" }) {
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={className} style={{ objectFit: fit }} />;
}
