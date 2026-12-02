import { useState } from 'react';
import { Link } from 'react-router-dom';
import GuestLayout from '../../components/GuestLayout';
import { api } from '../../lib/api';

/** Live-site password recovery form: sends a secure reset link by email. */
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const data = await api('/api/auth/password/forgot', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setMessage(data.message || 'If the account exists, a reset link has been sent.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <GuestLayout>
      <div className="oq-auth-grid">
        <aside className="oq-auth-art">
          <span className="oq-kicker">ACCOUNT SECURITY</span>
          <h2>
            Recover your <em>Orbiquant</em> account.
          </h2>
          <div className="oq-auth-art-bull" aria-hidden="true" />
        </aside>
        <main className="oq-auth-panel">
          <span className="oq-kicker">PASSWORD HELP</span>
          <h1>Forgot password?</h1>
          <p>Enter your registered email address. We will send a secure reset link.</p>
          <form className="oq-form" onSubmit={submit}>
            <label>
              Email address
              <input
                required
                type="email"
                maxLength="254"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
            </label>
            {error && (
              <div className="oq-auth-error" role="alert">
                {error}
              </div>
            )}
            {message && (
              <div className="oq-alert" role="status">
                {message}
              </div>
            )}
            <button className="oq-cta" disabled={busy}>
              {busy ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
          <div className="oq-switch">
            <Link to="/login">Back to Sign In</Link>
          </div>
        </main>
      </div>
    </GuestLayout>
  );
}
