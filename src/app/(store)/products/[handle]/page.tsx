import type { Metadata } from "next";
export const revalidate = 3600;
import { notFound } from "next/navigation";
import { PRODUCTS, findProduct } from "@/store/catalog";
import ProductPage from "@/views/product";

type Props = { params: Promise<{ handle: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ handle: p.handle }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = findProduct((await params).handle);
  if (!p) return {};
  return {
    title: p.name,
    description: p.blurb,
    alternates: { canonical: `/products/${p.handle}` },
    openGraph: { images: [p.images[0].src] },
  };
}
export default async function Page({ params }: Props) {
  const { handle } = await params;
  if (!findProduct(handle)) notFound();
  return <ProductPage handle={handle} />;
}
