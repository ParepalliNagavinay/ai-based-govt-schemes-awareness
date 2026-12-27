export default function AccessDenied() {
  return (
    <main className="auth-page">
      <div className="wrap" style={{padding: '80px 0', textAlign: 'center', maxWidth: 520}}>
        <div className="kicker">Restricted</div>
        <h1 className="page-title">Access denied</h1>
        <p className="subtext">This area is limited to verified administrators. Your citizen account cannot open admin pages.</p>
        <p style={{marginTop: 24}}>
          <a className="btn primary" href="#/home">Back to homepage</a>
        </p>
      </div>
    </main>
  );
}
