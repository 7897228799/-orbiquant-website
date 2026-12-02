import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './password-recovery.css';

const requestEndpoint = '/api/auth/password/request-reset';
const confirmEndpoint = '/api/auth/password/confirm-reset';

async function submitReset(path, body) {
  let response;
  try {
    response = await fetch(path, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the server. Please try again.');
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.detail || 'Request failed. Please try again.');
  return payload;
}

export default function PasswordRecovery() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState('request');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const sendCode = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const result = await submitReset(requestEndpoint, { email });
      setMessage(result.message);
      setStep('verify');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    if (busy) return;
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.'); return;
    }
    setBusy(true); setError(''); setMessage('');
    try {
      const result = await submitReset(confirmEndpoint, {
        email, code, new_password: newPassword,
      });
      setMessage(result.message);
      setNewPassword(''); setConfirmPassword(''); setCode('');
      setStep('success');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="oq-reset-page">
      <main className="oq-reset-card">
        <Link to="/" className="oq-reset-brand">ORBIQUANT</Link>
        <span className="oq-reset-eyebrow">ACCOUNT SECURITY</span>
        <h1>Reset your password</h1>
        <p className="oq-reset-description">We'll send a one-time code to your registered email. It expires in 10 minutes.</p>

        {step === 'request' && (
          <form onSubmit={sendCode} className="oq-reset-form">
            <label>Email address
              <input type="email" required maxLength={254} autoComplete="email" value={email}
                onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </label>
            <button disabled={busy} type="submit">{busy ? 'Sending…' : 'Send reset code'}</button>
          </form>
        )}
        {step === 'verify' && (
          <form onSubmit={resetPassword} className="oq-reset-form">
            <label>Email address
              <input type="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label>6-digit email code
              <input type="text" required pattern="[0-9]{6}" inputMode="numeric" maxLength={6}
                autoComplete="one-time-code" value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} />
            </label>
            <label>New password
              <input required type="password" minLength={10} maxLength={200} autoComplete="new-password"
                value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </label>
            <label>Confirm new password
              <input required type="password" minLength={10} maxLength={200} autoComplete="new-password"
                value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </label>
            <button disabled={busy || code.length !== 6} type="submit">{busy ? 'Updating…' : 'Verify code & change password'}</button>
            <button className="oq-reset-secondary" type="button" disabled={busy} onClick={() => {
              setStep('request'); setCode(''); setError(''); setMessage('');
            }}>Request another code</button>
          </form>
        )}
        {step === 'success' && (
          <div className="oq-reset-success">
            <p>Your password has been changed. You can now log in.</p>
            <Link to="/login" className="oq-reset-signin">Sign in to ORBIQUANT</Link>
          </div>
        )}
        {error && <p role="alert" className="oq-reset-error">{error}</p>}
        {message && step !== 'success' && <p role="status" className="oq-reset-message">{message}</p>}
        <p className="oq-reset-login"><Link to="/login">Back to Login</Link></p>
      </main>
    </div>
  );
}
