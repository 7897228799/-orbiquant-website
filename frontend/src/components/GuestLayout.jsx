import { Link } from 'react-router-dom';
import Brand from '../components/Brand';
import { COMPANY } from '../lib/constants';
import { useBrokerQuery, withBroker } from '../components/BrokerPreference';

/** Shared shell for sign-in, registration, account and legal pages. */
export default function GuestLayout({ children }) {
  const [broker] = useBrokerQuery();

  return (
    <div className="oq-user-shell">
      <header className="oq-user-nav">
        <Link to="/">
          <Brand />
        </Link>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/brokers">Brokers</Link>
          <Link to="/strategies">Strategies</Link>
          <Link to="/markets">Market</Link>
          <Link to="/performance">Performance</Link>
          <Link to={withBroker('/login', broker)}>Sign In</Link>
        </nav>
      </header>
      {children}
      <footer className="oq-auth-footer">
        © {new Date().getFullYear()} Orbiquant · Promotional access only ·{' '}
        <Link to="/privacy">Privacy & Contact Consent</Link>
        <small
          id="orbiquant-company-cin"
          style={{
            display: 'block',
            width: '100%',
            fontFamily: 'inherit',
            fontSize: '12px',
            color: 'inherit',
            opacity: 0.85,
            marginTop: '8px',
            textAlign: 'center',
            overflowWrap: 'anywhere',
          }}
        >
          CIN: {COMPANY.cin}
        </small>
      </footer>
    </div>
  );
}
