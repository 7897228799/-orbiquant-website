import { useState } from 'react';
import { Link } from 'react-router-dom';
import GuestLayout from '../../components/GuestLayout';
import { api } from '../../lib/api';

/** Token-based password reset page reached from the reset email link. */
export default function ResetPasswordPage() {
  const token = new URLSearchParams(window.location.search).get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const data = await api('/api/auth/password/reset', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      setMessage(data.message || 'Password updated. Please sign in.');
      setPassword('');
      setConfirm('');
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
            Set a new <em>password.</em>
          </h2>
          <div className="oq-auth-art-bull" aria-hidden="true" />
        </aside>
        <main className="oq-auth-panel">
          <span className="oq-kicker">SECURE RESET</span>
          <h1>Reset password</h1>
          <p>Choose a new password with at least 10 characters.</p>
          <form className="oq-form" onSubmit={submit}>
            <label>
              New password
              <input
                required
                type="password"
                minLength="10"
                maxLength="200"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <label>
              Confirm password
              <input
                required
                type="password"
                minLength="10"
                maxLength="200"
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
              />
            </label>
            {!token && <div className="oq-auth-error">Reset token missing. Request a new link.</div>}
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
            <button className="oq-cta" disabled={busy || !token}>
              {busy ? 'Updating…' : 'Update password'}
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
