import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './strategies-page.css';

const capitalBuffer = '₹45,000–₹50,000';

const strategies = [
  {
    name: 'ThetaShield',
    tagline: 'Market-Neutral 0DTE Income Engine',
    categories: ['0DTE', 'Delta Neutral', 'Defined Risk'],
    market: 'Sideways, range-bound or low-volatility sessions.',
    execution: '9:30–9:45 AM IST',
    capitalNote: 'Hedge-first margin benefit varies by broker.',
  },
  {
    name: 'TrendArmor',
    tagline: '15M ORB Breakout Shield',
    categories: ['Momentum', 'Directional', 'Hedged'],
    market: 'Strong trends, opening range breakouts or one-sided markets.',
    execution: 'After 9:45 AM IST, once the 15-minute range breaks.',
  },
  {
    name: 'Decaymax',
    tagline: 'Expiry Day High-Decay Fly',
    categories: ['Expiry Special', 'High Theta', 'Capped Wings'],
    market: 'NIFTY and SENSEX expiry-day sessions.',
    execution: '10:00–11:30 AM IST on expiry day',
  },
  {
    name: 'SleepTight',
    tagline: 'Multiday Swing & Positional Harbor',
    categories: ['Positional', 'Overnight', '3:10 PM Setup'],
    market: 'High-conviction trends with potential for a next-day gap up or gap down.',
    execution: '3:10 PM IST, shortly before market close.',
  },
];

export default function StrategiesPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Trading Strategies | Orbiquant';
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <main>
      <header className="promo-subpage-hero">
        <h1>Trading <em>strategies</em></h1>
        <p>ThetaShield is required in Basic and Pro. Basic includes up to 2 strategies and Pro includes up to 4.</p>
        <Link className="promo-back-home" to="/">← Back to Home</Link>
      </header>
      <div className="promo-section oq-strategies-grid">
        {strategies.map(({ name, tagline, categories, market, execution, capitalNote }) => (
          <article className="oq-strategy-card" key={name}>
            <header>
              <h2>{name}</h2>
              <p>{tagline}</p>
              <ul className="oq-strategy-categories" aria-label="Strategy categories" role="list">
                {categories.map(category => <li key={category}>{category}</li>)}
              </ul>
            </header>
            <dl>
              <div>
                <dt>Market Condition</dt>
                <dd>{market}</dd>
              </div>
              <div>
                <dt>Execution Time</dt>
                <dd>{execution}</dd>
              </div>
              <div className="oq-strategy-capital">
                <dt>Capital Buffer</dt>
                <dd>
                  <strong>{capitalBuffer}</strong>
                  {capitalNote && <small>{capitalNote}</small>}
                </dd>
              </div>
            </dl>
            <Link className="oq-cta oq-strategy-replay-link" to={"/replay?strategy=" + name.toLowerCase()} aria-label={"Try " + name + " replay"}>Try Replay</Link>
          </article>
        ))}
      </div>
    </main>
  );
}
