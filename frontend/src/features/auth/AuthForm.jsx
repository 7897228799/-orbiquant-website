import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GuestLayout from '../../components/GuestLayout';
import {
  BrokerPreferenceSelect,
  savePreferredBroker,
  useBrokerQuery,
  withBroker,
} from '../../components/BrokerPreference';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

/** Combined sign-in / registration form used by the preview website. */
export default function AuthForm({ mode }) {
  const [broker, setBroker] = useBrokerQuery();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [optIn, setOptIn] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const register = mode === 'register';

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    const cleanPhone = phone.replace(/[\s()-]/g, '');

    try {
      const data = await api(`/api/auth/${register ? 'register' : 'login'}`, {
        method: 'POST',
        body: JSON.stringify(
          register
            ? { name, email, phone: cleanPhone, password, contact_opt_in: optIn }
            : { identifier: email.trim(), password },
        ),
      });
      if (broker) savePreferredBroker(data.user?.id, broker);
      setUser(data.user);
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <GuestLayout>
      <div className="oq-auth-grid oq-auth-grid--bull">
        <aside className="oq-auth-art">
          <span className="oq-kicker">THE ORBIQUANT EXPERIENCE</span>
          <h2>
            Step into a <em>smarter</em> market experience.
          </h2>
          <p>
            Follow product updates, preview brokers and explore strategies. Live trading remains
            unavailable on this website.
          </p>
        </aside>
        <main className="oq-auth-panel">
          <span className="oq-kicker">{register ? 'CREATE YOUR PROFILE' : 'WELCOME BACK'}</span>
          <h1>{register ? 'Join Orbiquant' : 'Sign in to Orbiquant'}</h1>
          <p>
            {register
              ? 'Create an account with your email and mobile number.'
              : 'Sign in using your registered email or mobile number.'}
          </p>
          <form onSubmit={submit} className="oq-form">
            <BrokerPreferenceSelect broker={broker} onChange={setBroker} disabled={busy} />
            {register && (
              <label>
                Your name
                <input
                  required
                  minLength="2"
                  maxLength="100"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Full name"
                />
              </label>
            )}
            {register && (
              <label>
                Mobile number
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength="16"
                  pattern="(?:\+91)?[6-9][0-9]{9}"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="10-digit mobile number"
                />
                <small>India (+91). Enter 10 digits.</small>
              </label>
            )}
            <label>
              {register ? 'Email address' : 'Email or mobile number'}
              <input
                required
                type="text"
                autoComplete="username"
                maxLength="254"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={register ? 'you@example.com' : 'Email address or +91 mobile'}
              />
            </label>
            <label>
              Password
              <input
                required
                type="password"
                minLength={register ? 10 : undefined}
                maxLength="200"
                autoComplete={register ? 'new-password' : 'current-password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={register ? 'Minimum 10 characters' : 'Your password'}
              />
            </label>
            {register && (
              <label className="oq-check">
                <input
                  type="checkbox"
                  checked={optIn}
                  onChange={(event) => setOptIn(event.target.checked)}
                />
                <span>
                  <b>Yes, Orbiquant may contact me</b> by email about the app launch, product
                  updates and relevant offers. Optional; I can withdraw consent any time.
                </span>
              </label>
            )}
            {error && (
              <div role="alert" className="oq-auth-error">
                {error}
              </div>
            )}
            <button className="oq-cta" disabled={busy} type="submit">
              {busy ? 'Please wait…' : register ? 'Create My Account ↗' : 'Sign In ↗'}
            </button>
          </form>
          {!register && (
            <div className="oq-switch">
              <Link to="/forgot-password">Forgot password?</Link>
            </div>
          )}
          <div className="oq-switch">
            {register ? 'Already have an account?' : 'New to Orbiquant?'}{' '}
            <Link to={withBroker(register ? '/login' : '/register', broker)}>
              {register ? 'Sign in' : 'Create account'}
            </Link>
          </div>
          <small className="oq-disclaimer">
            No broker credentials, live orders or payments are collected here. Accounts do not imply
            any broker connection. <Link to="/privacy">Privacy notice</Link>.
          </small>
        </main>
      </div>
    </GuestLayout>
  );
}
