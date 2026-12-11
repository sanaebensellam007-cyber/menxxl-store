import type { Metadata } from "next";
import Search from "@/views/search";

export const metadata: Metadata = { title: "Search", robots: { index: false } };
type Props = { searchParams: Promise<{ q?: string }> };

export default async function Page({ searchParams }: Props) {
  return <Search initial={String((await searchParams).q ?? "").slice(0, 80)} />;
}
