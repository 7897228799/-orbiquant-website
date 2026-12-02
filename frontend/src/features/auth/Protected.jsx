import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBrokerQuery, withBroker } from '../../components/BrokerPreference';

/** Redirects unauthenticated visitors to the sign-in page. */
export default function Protected({ children }) {
  const [broker] = useBrokerQuery();
  const { user, loading } = useAuth();

  if (loading) return <div className="oq-auth-wait">Loading account…</div>;

  return user ? children : <Navigate to={withBroker('/login', broker)} replace />;
}
