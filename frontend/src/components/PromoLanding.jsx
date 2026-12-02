import { useEffect, useState } from 'react';
import PromoHero from './PromoHero';
import StrategiesPage from './StrategiesPage';
import StrategyReplayPage from '../features/replay/StrategyReplayPage';
import PromoNavbar from '../features/promo/PromoNavbar';
import BrokerIntegrationPreview from '../features/promo/BrokerIntegrationPreview';
import MarketOverview from '../features/promo/MarketOverview';
import PlansSection from '../features/promo/PlansSection';
import FeaturesSection from '../features/promo/FeaturesSection';
import CommunitySection from '../features/promo/CommunitySection';
import RegistrationBanner from '../features/promo/RegistrationBanner';
import SubpageHero from '../features/promo/SubpageHero';
import AppCtaSection from '../features/promo/AppCtaSection';
import PromoFooter from '../features/promo/PromoFooter';
import StoreModal from '../features/promo/StoreModal';
import { EMPTY_CONFIG } from '../features/promo/promoData';
import { usePromoMotion } from '../features/promo/usePromoMotion';
import { DEFAULT_PLAN_STRATEGIES } from '../lib/constants';
import { apiUrl } from '../lib/api';

/** Marketing shell for the homepage and every public content page. */
export default function PromoLanding({ user, page = 'home' }) {
  usePromoMotion();

  const [config, setConfig] = useState(EMPTY_CONFIG);
  const [modal, setModal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedBroker, setSelectedBroker] = useState('Zerodha');
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [planStrategies, setPlanStrategies] = useState(DEFAULT_PLAN_STRATEGIES);

  const isHome = page === 'home';
  const isStandalonePage = page === 'strategies' || page === 'replay';
  const showPlans = page === 'plans' || isHome;

  useEffect(() => {
    let active = true;
    fetch(apiUrl('/api/public/config'))
      .then((response) => (response.ok ? response.json() : EMPTY_CONFIG))
      .then((payload) => {
        if (active) setConfig(payload);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function startRazorpayCheckout(plan) {
    if (!user) {
      window.location.href = '/login';
      return;
    }
    if (paymentBusy) return;

    setPaymentBusy(true);
    setMessage('');

    try {
      const response = await fetch(apiUrl('/api/payments/order'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: plan.title, broker: selectedBroker }),
      });
      const order = await response.json();
      if (!response.ok) throw new Error(order.detail || 'Order creation failed');

      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = resolve;
          script.onerror = () => reject(new Error('Razorpay Checkout failed to load'));
          document.body.appendChild(script);
        });
      }

      const checkout = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        order_id: order.order_id,
        name: 'Orbiquant',
        description: plan.title + ' / ' + selectedBroker + ' / 30 days',
        prefill: { name: order.name, email: order.email },
        theme: { color: '#e99b35' },
        handler: async (result) => {
          try {
            const verifyResponse = await fetch(apiUrl('/api/payments/verify'), {
              method: 'POST',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(result),
            });
            const data = await verifyResponse.json();
            if (!verifyResponse.ok) throw new Error(data.detail || 'Verification failed');
            setMessage(
              data.plan +
                ' activated for ' +
                data.broker +
                ' until ' +
                new Date(data.expires_at).toLocaleDateString('en-IN'),
            );
          } catch {
            setMessage(
              'Payment received; verification pending. Contact support with payment ID ' +
                result.razorpay_payment_id,
            );
          }
        },
        modal: {
          ondismiss: () => setMessage('Checkout closed. Subscription not activated.'),
        },
      });

      checkout.on('payment.failed', (event) =>
        setMessage(event.error?.description || 'Payment failed'),
      );
      checkout.open();
    } catch (error) {
      setMessage(error.message || 'Unable to start payment');
    } finally {
      setPaymentBusy(false);
    }
  }

  const openAppPrompt = () => setModal(true);
  const noWhatsApp = () => setMessage('WhatsApp Channel link will be added before launch.');
  const noTelegram = () => setMessage('Telegram link will be added before launch.');

  return (
    <div className="landing promo-landing">
      <div className="promo-top-strip">
        <span>ORBIQUANT</span>
        <span className="promo-no-trades">NO TRADING ON THIS WEBSITE</span>
      </div>

      <PromoNavbar
        user={user}
        page={page}
        menuOpen={menuOpen}
        onToggleMenu={setMenuOpen}
        onOpenApp={openAppPrompt}
      />

      {isHome && (
        <div id="top">
          <PromoHero onInstall={openAppPrompt} />
        </div>
      )}

      {isHome && <BrokerIntegrationPreview user={user} />}

      {page === 'strategies' && <StrategiesPage />}
      {page === 'replay' && <StrategyReplayPage />}

      {!isHome && !isStandalonePage && <SubpageHero page={page} />}

      {isHome && <RegistrationBanner user={user} />}

      {page === 'community' && (
        <CommunitySection telegramUrl={config.telegram_url} onMissingTelegram={noTelegram} />
      )}

      {page === 'market' && <MarketOverview onInstall={openAppPrompt} />}

      {page === 'features' && <FeaturesSection onOpenApp={openAppPrompt} />}

      {showPlans && (
        <PlansSection
          selectedBroker={selectedBroker}
          onBrokerChange={setSelectedBroker}
          planStrategies={planStrategies}
          onPlanStrategiesChange={setPlanStrategies}
          busy={paymentBusy}
          onStartCheckout={startRazorpayCheckout}
          onInstall={openAppPrompt}
        />
      )}

      {(isHome || page === 'features') && <AppCtaSection onOpenApp={openAppPrompt} />}

      <PromoFooter user={user} onOpenApp={openAppPrompt} />

      <div className="promo-floating-app">
        <button type="button" onClick={openAppPrompt}>
          ▶ &nbsp; Download App
        </button>
      </div>

      {message && (
        <div role="status" className="promo-toast">
          <span>{message}</span>
          <button onClick={() => setMessage('')} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}

      <StoreModal open={modal} onClose={() => setModal(false)} playUrl={config.play_store_url} />
    </div>
  );
}
