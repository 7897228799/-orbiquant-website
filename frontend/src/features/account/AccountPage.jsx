import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GuestLayout from '../../components/GuestLayout';
import { AccountBrokerPreference, savePreferredBroker } from '../../components/BrokerPreference';
import { BROKERS } from '../../lib/constants';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

/** Signed-in preview account: contact preferences and broker interests. */
export default function AccountPage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const save = async (path, body) => {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const data = await api(path, { method: 'PATCH', body: JSON.stringify(body) });
      setUser(data.user);
      setMessage('Preferences saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (
      !window.confirm('Delete your Orbiquant promo account and contact details permanently?')
    ) {
      return;
    }
    setBusy(true);
    try {
      await api('/api/auth/account', { method: 'DELETE' });
      savePreferredBroker(user.id, '');
      setUser(null);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const brokerList = user.broker_interests || [];

  return (
    <GuestLayout>
      <main className="oq-dashboard">
        <div className="oq-dash-heading">
          <div>
            <span className="oq-kicker">YOUR PREVIEW ACCOUNT</span>
            <h1>
              Welcome, <em>{user.name}</em>
            </h1>
            <p>
              Manage your interests and communication preference. Market trades are not available
              here.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/', { replace: true });
            }}
            className="oq-quiet"
          >
            Sign out ↗
          </button>
        </div>
        <div className="oq-profile-grid">
          <section className="oq-glass">
            <span className="oq-kicker">ACCOUNT DETAILS</span>
            <h2>{user.email}</h2>
            <p>Mobile: {user.phone || 'Not added'} · Demo website account</p>
            <div className="oq-divider" />
            <label className="oq-check">
              <input
                type="checkbox"
                checked={user.contact_opt_in}
                disabled={busy}
                onChange={(event) =>
                  save('/api/auth/contact-preference', { contact_opt_in: event.target.checked })
                }
              />
              <span>
                <b>Allow launch and product emails</b>
                <small>Optional; uncheck whenever you want to stop marketing contact.</small>
              </span>
            </label>
          </section>
          <section className="oq-glass">
            <span className="oq-kicker">BROKER INTEREST</span>
            <h2>Choose your brokers</h2>
            <AccountBrokerPreference key={user.id} userId={user.id} />
            <div className="oq-divider" />
            <p>
              For future product updates only. Selecting a broker does not connect your trading
              account.
            </p>
            <div className="oq-broker-choices">
              {BROKERS.map((broker) => (
                <label key={broker} className="oq-broker-choice">
                  <input
                    type="checkbox"
                    checked={brokerList.includes(broker)}
                    disabled={busy}
                    onChange={(event) =>
                      save('/api/auth/broker-interests', {
                        brokers: event.target.checked
                          ? [...brokerList, broker]
                          : brokerList.filter((item) => item !== broker),
                      })
                    }
                  />
                  {broker}
                </label>
              ))}
            </div>
          </section>
        </div>
        {(error || message) && (
          <div className={'oq-alert ' + (error ? 'oq-danger' : '')} role="status">
            {error || message}
          </div>
        )}
        <div className="oq-dashboard-cta">
          <div>
            <strong>Want broker connection and strategy features?</strong>
            <span>They will open through the official app when supported and approved.</span>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link className="oq-cta" to="/brokers">
              Explore Brokers ↗
            </Link>
            <Link className="oq-cta" to="/performance">
              Performance Statistics ↗
            </Link>
            <Link className="oq-cta" to="/markets">
              Market Explorer ↗
            </Link>
          </div>
        </div>
        <button type="button" disabled={busy} className="oq-delete" onClick={remove}>
          Delete my promo account & contact details
        </button>
      </main>
    </GuestLayout>
  );
}
