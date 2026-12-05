"use client";
import type { Offer } from "@/store/catalog";

export type PublicOrder = {
  number: string;
  status: string;
  email: string | null;
  lines: { name: string; qty: number; total: number; label: string }[];
  gifts: string[];
  subtotal: number;
  discount: number;
  protection: number;
  shipping: number;
  total: number;
  upsells: { title: string; amount: number }[];
  taken: { step: number; status: string }[];
  downloads: { label: string; url: string; expires: string | null }[];
  plan: { offer: Offer; downsell?: Offer }[];
};

export async function fetchOrder(token: string): Promise<PublicOrder | null> {
  const res = await fetch(`/api/order?t=${encodeURIComponent(token)}`, { cache: "no-store" });
  return res.ok ? ((await res.json()) as PublicOrder) : null;
}

export const usd = (cents: number) => `$${(cents / 100).toFixed(2)}`;
