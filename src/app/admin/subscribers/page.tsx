import { db } from "@/lib/db";
import { AdminNav, fmtDate } from "../nav";

export const dynamic = "force-dynamic";

export default async function Subscribers() {
  const sql = await db();
  const rows = await sql<{ email: string; source: string | null; created_at: Date }[]>`select * from subscribers order by created_at desc limit 2000`;
  return (
    <>
      <AdminNav on="subscribers" />
      <main className="ad-main">
        <h1>Email subscribers ({rows.length})</h1>
        <p className="ad-note">From the 15% off popup and the footer signup. Copy these into your email tool (Klaviyo, Omnisend...) to send them emails.</p>
        <div className="ad-wrap">
          <table className="ad-table">
            <thead><tr><th>Email</th><th>Where</th><th>Date</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.email}><td>{r.email}</td><td>{r.source}</td><td>{fmtDate(r.created_at)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
