import { Navigate, Route, Routes } from 'react-router-dom';
import PromoLanding from '../components/PromoLanding';
import PerformanceDashboard from '../components/PerformanceDashboard';
import PrivateMarketExplorer from '../components/PrivateMarketExplorer';
import ForgotPasswordPage from '../features/auth/ForgotPasswordPage';
import AuthForm from '../features/auth/AuthForm';
import ResetPasswordPage from '../features/auth/ResetPasswordPage';
import Protected from '../features/auth/Protected';
import AccountPage from '../features/account/AccountPage';
import BrokersPage from '../features/brokers/BrokersPage';
import PrivacyPage from '../features/legal/PrivacyPage';
import { useAuth } from '../context/AuthContext';

/** Application route table. */
export default function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<PromoLanding key="home" user={user} />} />
      <Route path="/market-watch" element={<PromoLanding key="market" user={user} page="market" />} />
      <Route path="/features" element={<PromoLanding key="features" user={user} page="features" />} />
      <Route path="/plans" element={<PromoLanding key="plans" user={user} page="plans" />} />
      <Route path="/community" element={<PromoLanding key="community" user={user} page="community" />} />
      <Route path="/strategies" element={<PromoLanding key="strategies" user={user} page="strategies" />} />
      <Route path="/replay" element={<PromoLanding key="replay" user={user} page="replay" />} />
      <Route path="/login" element={<AuthForm mode="login" />} />
      <Route path="/register" element={<AuthForm mode="register" />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        path="/account"
        element={
          <Protected>
            <AccountPage />
          </Protected>
        }
      />
      <Route path="/brokers" element={<BrokersPage />} />
      <Route
        path="/performance"
        element={
          <Protected>
            <PerformanceDashboard />
          </Protected>
        }
      />
      <Route
        path="/markets"
        element={
          <Protected>
            <PrivateMarketExplorer />
          </Protected>
        }
      />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
