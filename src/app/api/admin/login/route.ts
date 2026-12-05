import { timingSafeEqual, createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, newSessionCookie } from "@/lib/admin-session";

const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export async function POST(req: Request) {
  const form = await req.formData();
  const password = String(form.get("password") ?? "");
  const expected = process.env.ADMIN_PASSWORD ?? "";
  const url = new URL("/admin", req.url);
  if (expected.length < 10 || !same(password, expected)) {
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.redirect(new URL("/admin/login?error=1", req.url), 303);
  }
  const res = NextResponse.redirect(url, 303);
  const c = await newSessionCookie();
  res.cookies.set(ADMIN_COOKIE, c.value, { httpOnly: true, secure: url.protocol === "https:", sameSite: "lax", path: "/", maxAge: c.maxAge });
  return res;
}
