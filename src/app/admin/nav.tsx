export function AdminNav({ on }: { on: "orders" | "media" | "subscribers" }) {
  return (
    <header className="ad-top">
      <b>MENXXL admin</b>
      <a href="/admin" data-on={on === "orders"}>Orders</a>
      <a href="/admin/media" data-on={on === "media"}>Media &amp; links</a>
      <a href="/admin/subscribers" data-on={on === "subscribers"}>Subscribers</a>
      <a href="/" target="_blank" rel="noreferrer">View store</a>
      <form action="/api/admin/logout" method="post">
        <button type="submit">Sign out</button>
      </form>
    </header>
  );
}

export const fmtDate = (d: Date | string | null) =>
  d ? new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" }) : "";
