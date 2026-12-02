import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import SplashIntro from '../components/SplashIntro';
import RouteTransition from '../components/RouteTransition';
import AppRoutes from './AppRoutes';
import '../styles.css';
import '../promo.css';
import '../account.css';

/** Root application component. */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SplashIntro />
        <AppRoutes />
        <RouteTransition />
      </AuthProvider>
    </BrowserRouter>
  );
}
