import { Link } from 'react-router-dom';
import { withBroker } from '../../components/BrokerPreference';

const BROKER_CARDS = [
  ['Zerodha', 'zerodha'],
  ['Angel One', 'angel'],
  ['Dhan', 'dhan'],
  ['Kotak Neo', 'kotak'],
];

/** Homepage preview of the four planned broker integrations. */
export default function BrokerIntegrationPreview({ user }) {
  return (
    <section
      className="promo-section"
      aria-label="Broker integrations preview"
      style={{ padding: '28px 16px', textAlign: 'center' }}
    >
      <h2 style={{ fontSize: 'clamp(22px,3vw,32px)', marginBottom: 18 }}>Explore Our Brokers</h2>
      <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 14 }}>
        {BROKER_CARDS.map(([name, slug]) => (
          <Link
            to={withBroker(user ? '/account' : '/register', name)}
            key={slug}
            aria-label={
              'Select ' +
              name +
              ' and continue to Orbiquant ' +
              (user ? 'account' : 'registration')
            }
            data-flow="oq-broker-onboard-v1"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '12px 16px',
              border: '1px solid #454550',
              borderRadius: 14,
              background: '#191a22',
              color: '#fff',
              fontSize: 15,
              fontWeight: 600,
              textDecoration: 'none',
              cursor: 'pointer',
            }}
          >
            <img
              src={'/broker-icons/' + slug + '.png'}
              alt={name + ' icon'}
              width="36"
              height="36"
              style={{ objectFit: 'contain', borderRadius: 6, background: '#fff' }}
              onError={(event) => {
                const img = event.currentTarget;
                if (!img.dataset.fallback) {
                  img.dataset.fallback = '1';
                  img.src = '/broker-icons/' + slug + '.svg';
                }
              }}
            />
            <span>{name}</span>
          </Link>
        ))}
      </div>
      <p style={{ fontSize: 12, opacity: 0.75, marginTop: 16 }}>
        Broker integrations are planned. Live broker connections are not available on this website.
      </p>
    </section>
  );
}
