export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="ad-login">
      <form action="/api/admin/login" method="post">
        <h1>MENXXL admin</h1>
        {error && <p className="ad-err">That password is not right.</p>}
        <label className="ad-form">
          <span>Password</span>
          <input type="password" name="password" required autoFocus autoComplete="current-password" />
        </label>
        <button className="ad-btn" type="submit">Sign in</button>
      </form>
    </div>
  );
}
