import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { email?: string; source?: string };
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  const sql = await db();
  await sql`insert into subscribers (email, source) values (${email}, ${String(body.source ?? "").slice(0, 40)}) on conflict (email) do nothing`;
  return NextResponse.json({ ok: true });
}
