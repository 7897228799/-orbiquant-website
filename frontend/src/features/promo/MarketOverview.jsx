import { useEffect, useState } from 'react';
import { MARKET_INDICES } from '../../lib/constants';
import TradingViewTape from './TradingViewTape';

/**
 * Public market watch section.
 * Real values appear only through an authorised public-display feed.
 */
export default function MarketOverview({ onInstall }) {
  const [data, setData] = useState({ quotes: [], feed_status: 'loading', source: null });
  const [localTicks, setLocalTicks] = useState({});
  const [localFeedStatus, setLocalFeedStatus] = useState('Private stream not connected');
  const [tickClock, setTickClock] = useState(Date.now());
  const onLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);

  useEffect(() => {
    const id = setInterval(() => setTickClock(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!onLocalhost) return;

    let mounted = true;
    let socket;
    let retryTimer;
    let reconnect = 0;
    let requireLogin = false;

    const connect = () => {
      if (!mounted || requireLogin) return;
      setLocalFeedStatus('Connecting to Angel One…');
      socket = new WebSocket(
        `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/local/angel/stream`,
      );

      socket.onmessage = (event) => {
        let tick;
        try {
          tick = JSON.parse(event.data);
        } catch {
          return;
        }
        if (!mounted) return;
        if (tick.status === 'connected') {
          setLocalFeedStatus('Angel One connected · waiting for ticks');
          reconnect = 0;
        }
        if (
          tick.symbol &&
          typeof tick.price === 'number' &&
          Number.isFinite(tick.price) &&
          tick.price > 0
        ) {
          setLocalTicks((previous) => ({
            ...previous,
            [tick.symbol]: { ...tick, local_received_ms: Date.now() },
          }));
          setLocalFeedStatus('Angel One private live ticks');
        }
        if (tick.error) {
          setLocalFeedStatus(tick.error);
          if (tick.status === 'reauth_required') requireLogin = true;
        }
      };
      socket.onerror = () => {
        if (mounted) setLocalFeedStatus('Broker stream connection failed');
      };
      socket.onclose = () => {
        if (!mounted || requireLogin) return;
        setLocalFeedStatus('Stream disconnected · retrying');
        reconnect = Math.min(reconnect + 1, 5);
        retryTimer = setTimeout(connect, Math.min(30000, 3000 * Math.pow(2, reconnect - 1)));
      };
    };

    connect();
    return () => {
      mounted = false;
      clearTimeout(retryTimer);
      if (socket) socket.close();
    };
  }, [onLocalhost]);

  useEffect(() => {
    let active = true;
    let timer;

    async function load() {
      try {
        const response = await fetch('/api/public/markets', { cache: 'no-store' });
        if (!response.ok) throw new Error('feed unavailable');
        const payload = await response.json();
        if (active) setData(payload);
      } catch {
        if (active) setData({ quotes: [], feed_status: 'unavailable', source: null });
      }
    }

    load();
    timer = setInterval(load, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const quotes = MARKET_INDICES.map((market) => {
    const publicQuote = (data.quotes || []).find((quote) => quote.symbol === market.symbol) || {};
    const tick = onLocalhost ? localTicks[market.symbol] : null;
    const fresh =
      tick && tick.local_received_ms && tickClock - tick.local_received_ms < 90000;

    return {
      ...market,
      ...publicQuote,
      ...(tick
        ? {
            price: tick.price,
            status: fresh ? 'private_live' : 'stale_private',
            asof: tick.received_at,
            change_percent: null,
          }
        : {}),
    };
  });

  const anyQuotes = quotes.some((quote) => quote.price != null);

  return (
    <section className="promo-section promo-market" id="market">
      <div className="promo-section-header">
        <div>
          <span className="promo-kicker">MARKET WATCH · INFORMATION ONLY</span>
          <h2>
            Stay close to the <em>market.</em>
          </h2>
          <p>
            Real values appear only through a licensed, authorised public-display data feed. NSE and
            BSE market hours and data delay vary by provider.
          </p>
        </div>
        <div className={'promo-market-state ' + (anyQuotes ? 'has-feed' : '')}>
          <span className="promo-state-dot" />
          {onLocalhost
            ? Object.keys(localTicks).length
              ? 'ANGEL ONE · LIVE FEED'
              : 'ANGEL ONE · ' + localFeedStatus
            : anyQuotes
              ? 'FEED AVAILABLE'
              : 'AWAITING AUTHORISED FEED'}
        </div>
      </div>
      <TradingViewTape quotes={quotes} />
      <div className="promo-tickers">
        {quotes.map((quote) => {
          const ready = quote.price != null;
          const pct = quote.change_percent;
          return (
            <button
              type="button"
              key={quote.symbol}
              className="promo-ticker"
              onClick={onInstall}
              aria-label={`${quote.name}, ${ready ? quote.price : 'feed unavailable'}. Open app download prompt`}
            >
              <div className="promo-ticker-top">
                <strong>{quote.name}</strong>
                <span>{quote.exchange}</span>
              </div>
              <div className={'promo-ticker-price ' + (!ready ? 'missing' : '')}>
                {ready
                  ? new Intl.NumberFormat('en-IN', {
                      maximumFractionDigits: 2,
                      minimumFractionDigits: 2,
                    }).format(quote.price)
                  : '— — —'}
              </div>
              {ready ? (
                <div className={'promo-ticker-change ' + (pct >= 0 ? 'up' : 'down')}>
                  {pct != null ? `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%` : '—'} ·{' '}
                  {quote.status === 'private_live'
                    ? 'ANGEL ONE · LIVE'
                    : quote.status === 'stale_private'
                      ? 'STALE · LAST RECEIVED TICK'
                      : quote.status === 'delayed'
                        ? 'DELAYED'
                        : 'LATEST QUOTE'}
                </div>
              ) : (
                <div className="promo-ticker-unavailable">Live feed not connected</div>
              )}
              {ready && quote.asof && (
                <small>
                  As of{' '}
                  {new Date(quote.asof).toLocaleString('en-IN', {
                    timeZone: 'Asia/Kolkata',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                  })}{' '}
                  IST
                </small>
              )}
              <div className="promo-card-action">Explore in the app ↗</div>
            </button>
          );
        })}
      </div>
      <div className="promo-feed-footnote">
        {onLocalhost
          ? 'Authorised personal-use feed. Angel One quotes are not licensed for public redistribution; exchange hours and broker permissions apply.'
          : anyQuotes
            ? `Source: ${data.source || 'Authorised feed'} · Quote availability and delays depend on licensed provider.`
            : 'No prices are fabricated. Public market-display licence and feed connection are required before genuine live values can appear.'}
      </div>
    </section>
  );
}
