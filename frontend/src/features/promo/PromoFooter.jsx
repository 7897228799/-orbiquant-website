import { Link } from 'react-router-dom';
import Brand from '../../components/Brand';
import { COMPANY } from '../../lib/constants';

/** Marketing footer shared by every PromoLanding page. */
export default function PromoFooter({ user, onOpenApp }) {
  return (
    <footer className="promo-footer">
      <Brand compact />
      <Link to="/privacy" className="oq-privacy-link">
        Privacy & Contact Consent
      </Link>
      <Link to="/terms" className="oq-privacy-link">
        Terms & Risk Disclosure
      </Link>
      <a className="oq-privacy-link" href="tel:+918103571528">
        Customer Care: 8103571528
      </a>
      <a className="oq-privacy-link" href="mailto:support@orbiquant.in">
        support@orbiquant.in
      </a>
      <Link to={user ? '/account' : '/login'} className="oq-privacy-link">
        {user ? 'My Account' : 'Member Login'}
      </Link>
      <span>
        © {new Date().getFullYear()} Orbiquant · Preview accounts only · No orders or payments here.
        No guaranteed returns.
      </span>
      <button type="button" onClick={onOpenApp}>
        Download the app ↗
      </button>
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
  );
}
