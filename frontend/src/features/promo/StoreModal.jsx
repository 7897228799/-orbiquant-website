import { useEffect } from 'react';

/** App-store download prompt shown when a visitor taps an app CTA. */
export default function StoreModal({ open, onClose, playUrl }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="promo-modal-scrim"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="promo-modal" role="dialog" aria-modal="true" aria-labelledby="promo-modal-title">
        <button type="button" className="promo-close" aria-label="Close download prompt" onClick={onClose}>
          ×
        </button>
        <span className="promo-modal-orbit" aria-hidden="true">
          ◎
        </span>
        <span className="promo-kicker">THE ORBIQUANT APP</span>
        <h2 id="promo-modal-title">
          Everything happens <em>in the app.</em>
        </h2>
        <p>
          Strategies, broker connections, subscriptions and trading will be available through the
          official Orbiquant app after launch and any required approvals. This website is for
          information only.
        </p>
        {playUrl ? (
          <a className="promo-store-link" target="_blank" rel="noopener noreferrer" href={playUrl}>
            <span>▶</span>
            <span>
              <small>GET IT ON</small>
              <strong>Google Play</strong>
            </span>
          </a>
        ) : (
          <div className="promo-not-yet">
            <strong>App coming to Google Play</strong>
            <span>
              Store listing is not published/linked yet. Check our community channels for launch
              updates.
            </span>
          </div>
        )}
        <button type="button" className="promo-modal-later" onClick={onClose}>
          Continue exploring website
        </button>
      </div>
    </div>
  );
}
