export default function NotFound() {
  return (
    <main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 24, background: "#F5F2EC", color: "#111214", fontFamily: "var(--font-body), system-ui, sans-serif", textAlign: "center" }}>
      <div>
        <h1 style={{ fontSize: 28, margin: "0 0 8px" }}>Page not found</h1>
        <p style={{ margin: "0 0 18px" }}>The page you are looking for does not exist or has moved.</p>
        <a href="/" style={{ padding: "10px 18px", borderRadius: 999, background: "#111214", color: "#fff", fontWeight: 700, textDecoration: "none" }}>Back to the shop</a>
      </div>
    </main>
  );
}
