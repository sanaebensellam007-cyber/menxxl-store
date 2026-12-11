import type { Metadata } from "next";
import PageView from "@/views/page";

// Store policies live at /policies/<name>, the address shoppers and payment partners expect.
const POLICIES: Record<string, { page: string; title: string }> = {
  "shipping-policy": { page: "shipping", title: "Shipping Policy" },
  "refund-policy": { page: "refund", title: "Returns & Guarantee" },
  "terms-of-service": { page: "terms", title: "Terms of Service" },
  "privacy-policy": { page: "privacy", title: "Privacy Policy" },
  "contact-information": { page: "contact-information", title: "Contact information" },
};
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: POLICIES[slug]?.title, alternates: { canonical: `/policies/${slug}` } };
}
export default async function Page({ params }: Props) {
  return <PageView slug={POLICIES[(await params).slug].page} />;
}
