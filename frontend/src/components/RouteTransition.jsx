import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const pageTitles = {
  '/': 'Orbiquant | Official Website & Trading App Preview',
  '/market-watch': 'Market Watch | NIFTY, BANKNIFTY & SENSEX | Orbiquant',
  '/features': 'Orbiquant Features | Strategy & Market Tools',
  '/brokers': 'Supported Brokers Preview | Orbiquant',
  '/plans': 'Orbiquant Plans | Subscription Options',
  '/community': 'Orbiquant Community | Updates & Support',
  '/strategies': 'Trading Strategies | Orbiquant',
  '/replay': 'Strategy Replay | Orbiquant',
  '/login': 'Sign In | Orbiquant',
  '/register': 'Create Account | Orbiquant',
  '/account': 'My Account | Orbiquant',
  '/forgot-password': 'Forgot Password | Orbiquant',
  '/reset-password': 'Reset Password | Orbiquant',
  '/privacy': 'Privacy & Contact Choices | Orbiquant',
  '/markets': 'Market Explorer | Orbiquant',
  '/performance': 'Performance | Orbiquant',
};

export default function RouteTransition() {
  const { key, pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef(pathname);
  const [transitionKey, setTransitionKey] = useState(null);

  useLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (navigationType !== 'POP' && !hash) window.scrollTo(0, 0);
    setTransitionKey(key);
  }, [hash, key, navigationType, pathname]);

  useEffect(() => {
    document.title = pageTitles[pathname.replace(/\/+$/, '') || '/'] || pageTitles['/'];
  }, [pathname]);

  return transitionKey === null
    ? null
    : <div key={transitionKey} className="oq-route-transition" aria-hidden="true" />;
}
