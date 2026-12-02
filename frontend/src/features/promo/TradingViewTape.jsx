/** Compact index strip shared with the three large market cards. */
export default function TradingViewTape({ quotes }) {
  const fmt = (value) =>
    new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);

  return (
    <div className="promo-tv-panel">
      <div className="promo-tv-caption">ORBIQUANT · INDEX MARKET WATCH · ANGEL ONE</div>
      <div className="promo-index-strip">
        {quotes.map((quote) => {
          const available = typeof quote.price === 'number' && Number.isFinite(quote.price);
          const stale = quote.status === 'stale_private';
          return (
            <div className="promo-index-strip-item" key={quote.symbol}>
              <div className="promo-index-strip-name">
                {quote.name}
                <span>{quote.exchange}</span>
              </div>
              <strong className="promo-index-strip-price">
                {available ? fmt(quote.price) : '— — —'}
              </strong>
              <small className={stale ? 'promo-index-stale' : 'promo-index-status'}>
                {!available
                  ? 'Feed unavailable'
                  : stale
                    ? 'STALE · LAST TICK'
                    : quote.status === 'private_live'
                      ? 'ANGEL ONE · LIVE'
                      : quote.status === 'delayed'
                        ? 'DELAYED'
                        : 'LATEST QUOTE'}
              </small>
            </div>
          );
        })}
      </div>
      <small>
        Private authorised broker feed for personal testing. Public exchange-data redistribution
        requires separate permissions.
      </small>
    </div>
  );
}
