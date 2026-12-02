import PlanStrategySelector from './PlanStrategySelector';
import { BROKERS, PLANS } from '../../lib/constants';

/** Homepage/pricing plan grid with strategy selector and Razorpay checkout. */
export default function PlansSection({
  selectedBroker,
  onBrokerChange,
  planStrategies,
  onPlanStrategiesChange,
  busy,
  onStartCheckout,
  onInstall,
}) {
  return (
    <section className="promo-section promo-plans" id="plans">
      <div className="promo-section-header">
        <div>
          <span className="promo-kicker">SIMPLE PLANS</span>
          <h2>
            One platform. <em>Three plans.</em>
          </h2>
          <p>
            Choose a broker and pay securely. Subscription activates only after Razorpay confirms
            captured payment.
          </p>
        </div>
      </div>
      <label style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '0 0 20px', flexWrap: 'wrap' }}>
        Subscription broker:
        <select
          value={selectedBroker}
          onChange={(event) => onBrokerChange(event.target.value)}
          style={{ padding: 10, borderRadius: 8 }}
        >
          {BROKERS.map((broker) => (
            <option key={broker}>{broker}</option>
          ))}
        </select>
      </label>
      <div className="promo-prices">
        {PLANS.map((plan, index) => (
          <article
            className={'promo-plan ' + (index === 2 ? 'promo-plan-featured' : '')}
            key={plan.title}
          >
            <span className="promo-plan-label">
              {index === 2 ? 'POPULAR PLAN' : index === 0 ? 'EXPLORE' : 'FOR ACTIVE USERS'}
            </span>
            <h3>{plan.title}</h3>
            <div className="promo-plan-price">{plan.price}</div>
            <span>{plan.caption}</span>
            <p>{plan.details}</p>

            {(plan.title === 'Basic' || plan.title === 'Pro') && (
              <PlanStrategySelector
                plan={plan.title}
                selected={planStrategies[plan.title] || []}
                onChange={(update) =>
                  onPlanStrategiesChange((current) => ({
                    ...current,
                    [plan.title]:
                      typeof update === 'function'
                        ? update(current[plan.title] || [])
                        : update,
                  }))
                }
              />
            )}

            <button
              className="promo-plan-btn"
              type="button"
              disabled={
                busy ||
                (plan.title === 'Basic' && (planStrategies.Basic || []).length === 0) ||
                (plan.title === 'Pro' && (planStrategies.Pro || []).length === 0)
              }
              onClick={() =>
                plan.title === 'Free Trial'
                  ? onInstall()
                  : onStartCheckout({
                      ...plan,
                      selectedStrategies: planStrategies[plan.title] || [],
                    })
              }
            >
              {busy
                ? 'Please wait…'
                : plan.title === 'Free Trial'
                  ? 'Explore free trial'
                  : 'Pay securely with Razorpay'}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
