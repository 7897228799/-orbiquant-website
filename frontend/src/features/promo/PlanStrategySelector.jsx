import { PLAN_STRATEGIES } from '../../lib/constants';

/**
 * Strategy picker shown on paid plans.
 * ThetaShield is mandatory; Basic allows 2 strategies total and Pro allows 4.
 */
export default function PlanStrategySelector({ plan, selected, onChange }) {
  const limit = plan === 'Pro' ? 4 : 2;

  function toggleStrategy(name) {
    onChange((current) => {
      if (name === 'ThetaShield') return current;
      if (current.includes(name)) {
        return current.filter((item) => item !== name);
      }
      if (current.length >= limit) return current;
      return [...current, name];
    });
  }

  return (
    <div
      style={{
        marginTop: '18px',
        padding: '16px',
        border: '1px solid rgba(245,158,11,.35)',
        borderRadius: '12px',
        background: 'rgba(245,158,11,.06)',
      }}
    >
      <div style={{ fontWeight: 800, marginBottom: '8px' }}>Select Your Strategies</div>
      <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '12px' }}>
        Select up to {limit} strategies ({selected.length}/{limit} selected)
      </div>

      {PLAN_STRATEGIES.map((name) => (
        <label
          key={name}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '9px 0',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          <input
            type="checkbox"
            checked={name === 'ThetaShield' || selected.includes(name)}
            disabled={name === 'ThetaShield' || (!selected.includes(name) && selected.length >= limit)}
            onChange={() => toggleStrategy(name)}
          />
          <span>{name}</span>
        </label>
      ))}
    </div>
  );
}
