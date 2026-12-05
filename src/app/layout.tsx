import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Fraunces, Manrope } from "next/font/google";
import { IMG } from "@/media";
import "./site.css";

const display = Fraunces({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display", display: "swap" });
const body = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-body", display: "swap" });

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "MENXXL: bamboo viscose boxer briefs that stay put", template: "%s | MENXXL" },
  description: "Soft bamboo viscose boxer briefs with a 6\" leg that stays down and a waistband that never rolls. Packs from $9.25 a pair, free US shipping over $50, 45-day perfect fit guarantee.",
  openGraph: { type: "website", siteName: "MENXXL", images: [IMG.heroWide] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#111214" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} style={{ colorScheme: "light" }}>
      <body>{children}</body>
    </html>
  );
}
