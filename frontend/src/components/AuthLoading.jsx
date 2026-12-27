export default function AuthLoading() {
  return (
    <div className="auth-loading" role="status" aria-live="polite">
      <div className="auth-loading-card">
        <div className="auth-loading-mark" aria-hidden="true" />
        <p>Loading SchemeSaathi…</p>
      </div>
    </div>
  );
}
