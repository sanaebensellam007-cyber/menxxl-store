import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import { IMG } from "@/media";
import "./site.css";

const display = Newsreader({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-body", display: "swap" });

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Unfelt: bamboo boxers you forget you're wearing", template: "%s | Unfelt" },
  description: "Soft bamboo viscose boxers with breathable mesh, a leg that stays put and a waistband that never rolls. Packs from $9.25 a pair, free US shipping over $50, 45-day perfect fit guarantee.",
  openGraph: { type: "website", siteName: "Unfelt", images: [IMG.heroWide] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0f1d2b" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} style={{ colorScheme: "light" }}>
      <body>{children}</body>
    </html>
  );
}
