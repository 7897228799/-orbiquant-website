import { Link } from 'react-router-dom';

/** Registration call-to-action shown on the homepage. */
export default function RegistrationBanner({ user }) {
  return (
    <div className="oq-reg-banner">
      <div>
        <span className="promo-kicker">BE PART OF THE ORBIQUANT COMMUNITY</span>
        <h2>
          Register now. <em>Stay informed.</em>
        </h2>
        <p>
          Keep your contact preference and broker interests in one account. Optional launch
          notifications—no trading on this site.
        </p>
      </div>
      <div className="oq-reg-actions">
        <Link to={user ? '/account' : '/register'} className="oq-cta">
          {user ? 'Open My Account' : 'Create Free Account'} ↗
        </Link>
        <Link to={user ? '/account' : '/login'} className="oq-outline">
          {user ? 'Manage Preferences' : 'Already a member? Login'}
        </Link>
      </div>
    </div>
  );
}
