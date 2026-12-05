import { revalidatePath } from "next/cache";
import { db, type LinkRow } from "@/lib/db";
import { deleteFile, listFiles, storageReady, type StoredFile } from "@/lib/storage";
import { newToken } from "@/lib/tokens";
import { AdminNav, fmtDate } from "../nav";
import { Uploader } from "./upload";

export const dynamic = "force-dynamic";

async function createLink(form: FormData) {
  "use server";
  const key = String(form.get("key") ?? "");
  if (!key) return;
  const hours = Number(form.get("hours") ?? 0);
  const max = Number(form.get("max") ?? 0);
  const label = String(form.get("label") ?? "").slice(0, 200) || null;
  const disposition = form.get("disposition") === "inline" ? "inline" : "attachment";
  const expires = hours > 0 ? new Date(Date.now() + hours * 3_600_000) : null;
  const sql = await db();
  await sql`insert into download_links (token, object_key, label, disposition, expires_at, max_downloads)
            values (${newToken()}, ${key}, ${label}, ${disposition}, ${expires}, ${max > 0 ? Math.floor(max) : null})`;
  revalidatePath("/admin/media");
}

async function revokeLink(form: FormData) {
  "use server";
  const sql = await db();
  await sql`update download_links set revoked = true where id = ${String(form.get("id"))}`;
  revalidatePath("/admin/media");
}

async function removeFile(form: FormData) {
  "use server";
  const key = String(form.get("key") ?? "");
  if (!key) return;
  await deleteFile(key);
  const sql = await db();
  await sql`update download_links set revoked = true where object_key = ${key}`;
  revalidatePath("/admin/media");
}

const size = (n: number) => (n > 1e9 ? `${(n / 1e9).toFixed(1)} GB` : n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);

function linkState(l: LinkRow) {
  if (l.revoked) return "revoked";
  if (l.expires_at && new Date(l.expires_at) < new Date()) return "expired";
  if (l.max_downloads !== null && l.downloads >= l.max_downloads) return "expired";
  return "active";
}

export default async function Media() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const ready = storageReady();
  let files: StoredFile[] = [];
  let error = "";
  if (ready) {
    try {
      files = await listFiles();
    } catch (err) {
      error = err instanceof Error ? err.message : "Could not reach file storage";
    }
  }
  const sql = await db();
  const links = await sql<LinkRow[]>`select * from download_links where order_id is null order by created_at desc limit 300`;
  return (
    <>
      <AdminNav on="media" />
      <main className="ad-main">
        <h1>Media &amp; private links</h1>
        {!ready && <p className="ad-err">File storage is not connected yet. Add the S3_* settings (Cloudflare R2) in Vercel, then redeploy.</p>}
        {error && <p className="ad-err">{error}</p>}
        <section className="ad-card">
          <h2>Upload files</h2>
          <p className="ad-note">PDFs, videos, images, zips. Files are private: nobody can open them without a link you create below, or a buyer link made automatically for digital products.</p>
          {ready && <Uploader />}
        </section>
        <section className="ad-card">
          <h2>Files ({files.length})</h2>
          <div className="ad-wrap">
            <table className="ad-table">
              <thead><tr><th>File</th><th>Size</th><th>Uploaded</th><th>Make a unique link</th><th /></tr></thead>
              <tbody>
                {files.length === 0 && <tr><td colSpan={5} className="ad-note">No files yet.</td></tr>}
                {files.map((f) => (
                  <tr key={f.key}>
                    <td className="ad-code">{f.key}</td>
                    <td>{size(f.size)}</td>
                    <td>{fmtDate(f.modified)}</td>
                    <td>
                      <form action={createLink} className="ad-bar" style={{ margin: 0 }}>
                        <input type="hidden" name="key" value={f.key} />
                        <input name="label" placeholder="Label (optional)" style={{ width: 140 }} />
                        <select name="hours" defaultValue="168">
                          <option value="1">1 hour</option>
                          <option value="24">1 day</option>
                          <option value="168">7 days</option>
                          <option value="720">30 days</option>
                          <option value="0">Never expires</option>
                        </select>
                        <input name="max" type="number" min="0" placeholder="Max uses" style={{ width: 95 }} />
                        <select name="disposition" defaultValue="attachment">
                          <option value="attachment">Download</option>
                          <option value="inline">View in browser</option>
                        </select>
                        <button className="ad-btn" type="submit">Create link</button>
                      </form>
                    </td>
                    <td>
                      <form action={removeFile}>
                        <input type="hidden" name="key" value={f.key} />
                        <button className="ad-btn danger" type="submit">Delete</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ad-note">To sell a file as a digital product, copy its name into src/lib/digital.ts next to the product.</p>
        </section>
        <section className="ad-card">
          <h2>Your links</h2>
          <div className="ad-wrap">
            <table className="ad-table">
              <thead><tr><th>Link</th><th>File</th><th>Uses</th><th>Expires</th><th>Status</th><th /></tr></thead>
              <tbody>
                {links.length === 0 && <tr><td colSpan={6} className="ad-note">No links yet.</td></tr>}
                {links.map((l) => {
                  const st = linkState(l);
                  return (
                    <tr key={l.id}>
                      <td><span className="ad-code">{site}/d/{l.token}</span>{l.label && <><br />{l.label}</>}</td>
                      <td className="ad-code">{l.object_key}</td>
                      <td>{l.downloads}/{l.max_downloads ?? "∞"}</td>
                      <td>{l.expires_at ? fmtDate(l.expires_at) : "Never"}</td>
                      <td><span className="ad-pill" data-s={st}>{st}</span></td>
                      <td>
                        {st === "active" && (
                          <form action={revokeLink}>
                            <input type="hidden" name="id" value={l.id} />
                            <button className="ad-btn danger" type="submit">Revoke</button>
                          </form>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}
