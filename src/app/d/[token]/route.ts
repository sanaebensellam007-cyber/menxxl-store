import { db, type LinkRow } from "@/lib/db";
import { downloadUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

function gone(message: string) {
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Link unavailable</title>
<body style="font-family:system-ui,sans-serif;background:#FFFBF0;color:#0B1140;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px;text-align:center">
<div><h1 style="font-size:24px">This link is no longer available</h1><p>${message}</p><p>Need help? Reply to your order email and we will send a new link.</p></div>`;
  return new Response(html, { status: 410, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

// Private, unique download link. Each visit counts as one download and gets a 2-minute signed file URL.
export async function GET(_req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  if (!token || token.length > 100) return gone("The link is not valid.");
  const sql = await db();
  const [link] = await sql<LinkRow[]>`
    update download_links set downloads = downloads + 1, last_used_at = now()
    where token = ${token} and not revoked
      and (expires_at is null or expires_at > now())
      and (max_downloads is null or downloads < max_downloads)
    returning *`;
  if (!link) return gone("It has expired or reached its download limit.");
  const url = await downloadUrl(link.object_key, link.disposition === "inline" ? "inline" : "attachment");
  return new Response(null, { status: 302, headers: { location: url, "cache-control": "no-store", "x-robots-tag": "noindex" } });
}
