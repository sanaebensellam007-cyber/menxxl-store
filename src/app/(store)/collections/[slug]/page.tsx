import type { Metadata } from "next";
export const revalidate = 3600;
import { notFound } from "next/navigation";
import Collection from "@/views/collection";

const TITLES: Record<string, { title: string; description: string }> = {
  all: { title: "Shop all", description: "Bamboo viscose boxer briefs, sport boxers, socks and bundles." },
  bundles: { title: "Bundle & Save", description: "Boxer brief bundles: more pairs, lower price per pair, free shipping." },
};
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(TITLES).map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = TITLES[(await params).slug];
  return t ? { title: t.title, description: t.description, alternates: { canonical: `/collections/${(await params).slug}` } } : {};
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!TITLES[slug]) notFound();
  return <Collection slug={slug} />;
}
