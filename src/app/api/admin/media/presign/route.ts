import { NextResponse } from "next/server";
import { keyFor, uploadUrl } from "@/lib/storage";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { filename?: string; contentType?: string };
  if (!body.filename) return NextResponse.json({ error: "Missing file name" }, { status: 400 });
  try {
    const key = keyFor(body.filename);
    return NextResponse.json({ key, url: await uploadUrl(key, body.contentType ?? "application/octet-stream") });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Storage error" }, { status: 500 });
  }
}
