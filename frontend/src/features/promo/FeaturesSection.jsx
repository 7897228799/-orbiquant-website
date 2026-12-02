const FEATURES = [
  ['01', 'Strategy Library', 'ThetaShield, TrendArmor, Decaymax and SleepTight'],
  ['02', 'Your Broker Connections', 'Zerodha · Angel One · Dhan · Kotak Neo'],
  ['03', 'Market Dashboard', 'NIFTY · BANKNIFTY · SENSEX market watch'],
  ['04', 'Orders & Positions', 'Execution tracking inside the approved app'],
  ['05', 'Risk Controls', 'Limits, stop controls and account-specific settings'],
  ['06', 'Plans & Subscription', 'Your selected plan managed within the app'],
];

/** Feature grid shown on /features and linked from the homepage. */
export default function FeaturesSection({ onOpenApp }) {
  return (
    <section className="promo-section promo-features" id="features">
      <div className="promo-section-header">
        <div>
          <span className="promo-kicker">APP-FIRST TRADING EXPERIENCE</span>
          <h2>
            All your tools. <em>Inside the app.</em>
          </h2>
          <p>
            Explore Orbiquant, a platform preview for Indian options traders interested in NIFTY,
            BANKNIFTY and SENSEX market insights. Discover planned strategy tools including
            ThetaShield, TrendArmor, Decaymax and SleepTight, alongside broker integration previews
            for Zerodha, Angel One, Dhan and Kotak Neo. Account registration is available for
            preview; live trading, broker connections and paid subscriptions are not available on
            this website.
          </p>
        </div>
      </div>
      <div className="promo-feature-grid">
        {FEATURES.map(([index, title, subtitle]) => (
          <button
            type="button"
            className="promo-feature-card"
            key={index}
            onClick={onOpenApp}
          >
            <span className="promo-feature-index">{index}</span>
            <h3>{title}</h3>
            <p>{subtitle}</p>
            <span className="promo-feature-cta">Open in app ↗</span>
          </button>
        ))}
      </div>
    </section>
  );
}
