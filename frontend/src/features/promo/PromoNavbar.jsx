import { Link } from 'react-router-dom';
import Brand from '../../components/Brand';

/** Primary marketing navigation with mobile menu toggle. */
export default function PromoNavbar({ user, page, menuOpen, onToggleMenu, onOpenApp }) {
  const closeMenu = () => onToggleMenu(false);

  return (
    <nav className="public-nav promo-nav">
      <Link to="/" aria-label="Go to Orbiquant home" onClick={closeMenu}>
        <Brand />
      </Link>
      <button
        className="promo-menu-toggle"
        type="button"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="promo-nav-links"
        onClick={() => onToggleMenu((value) => !value)}
      >
        {menuOpen ? '×' : '☰'}
      </button>
      <div id="promo-nav-links" className={'public-nav-links ' + (menuOpen ? 'promo-links-open' : '')}>
        <Link to="/market-watch" onClick={closeMenu}>
          Market Watch
        </Link>
        <Link to="/features" onClick={closeMenu}>
          Explore App
        </Link>
        <Link to="/brokers" onClick={closeMenu}>
          Brokers
        </Link>
        <Link
          to="/strategies"
          aria-current={page === 'strategies' ? 'page' : undefined}
          onClick={closeMenu}
        >
          Strategies
        </Link>
        <Link to="/plans" onClick={closeMenu}>
          Plans
        </Link>
        <Link to="/community" onClick={closeMenu}>
          Community
        </Link>
        <Link to={user ? '/account' : '/login'} onClick={closeMenu}>
          {user ? 'My Account' : 'Login / Sign Up'}
        </Link>
      </div>
      <button
        className="btn btn-orange btn-small promo-navbar-cta"
        onClick={() => {
          closeMenu();
          onOpenApp();
        }}
      >
        Get the App ↗
      </button>
    </nav>
  );
}
