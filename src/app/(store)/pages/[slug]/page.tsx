import type { Metadata } from "next";
import PageView from "@/views/page";

const TITLES: Record<string, string> = {
  about: "About us",
  contact: "Contact us",
  "size-guide": "Size guide",
  track: "Track my order",
  shipping: "Shipping Policy",
  refund: "Returns & Guarantee",
  terms: "Terms of Service",
  privacy: "Privacy Policy",
};
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(TITLES).map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: TITLES[slug], alternates: { canonical: `/pages/${slug}` } };
}
export default async function Page({ params }: Props) {
  return <PageView slug={(await params).slug} />;
}
