// Admin session cookie: "<expiry>.<signature>". Uses Web Crypto so it also runs in middleware.
export const ADMIN_COOKIE = "lw_admin";
const DAY = 86_400;

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET || "";
  if (s.length < 16) throw new Error("ADMIN_SESSION_SECRET must be at least 16 characters");
  return s;
}

async function sign(value: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function newSessionCookie(days = 7) {
  const exp = Math.floor(Date.now() / 1000) + days * DAY;
  return { value: `${exp}.${await sign(`admin:${exp}`)}`, maxAge: days * DAY };
}

export async function validSession(cookie: string | undefined) {
  if (!cookie) return false;
  const [exp, sig] = cookie.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  try {
    const expected = await sign(`admin:${exp}`);
    if (expected.length !== sig.length) return false;
    let diff = 0;
    for (let i = 0; i < sig.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
    return diff === 0;
  } catch {
    return false;
  }
}
