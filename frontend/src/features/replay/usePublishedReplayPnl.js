import { useEffect, useState } from 'react';

/** Loads the user's manually published, self-reported historical P&L. */
export function usePublishedReplayPnl(selectedDate, strategyName) {
  const [publication, setPublication] = useState({ state: 'loading', record: null });
  useEffect(() => {
    let cancelled = false;
    setPublication({state: 'loading', record: null});
    fetch('/data/orbiquant-daily-pnl.json', {cache: 'no-store'})
      .then(async response => {
        if (!response.ok || !(response.headers.get('content-type') || '').includes('json')) return {records: []};
        return response.json();
      })
      .then(payload => {
        if (cancelled) return;
        const rows = Array.isArray(payload.records) ? payload.records : [];
        const record = rows.find(x => x?.date === selectedDate &&
          x?.strategy?.toLowerCase() === strategyName.toLowerCase() &&
          (x.status === 'no_trade' ||
            (x.status === 'result' && typeof x.net_pnl === 'number' && Number.isFinite(x.net_pnl))));
        setPublication({state: 'ready',record:record || null});
      })
      .catch(() => { if (!cancelled) setPublication({state: 'error',record:null}); });
    return () => {cancelled=true};
  }, [selectedDate, strategyName]);
  return publication;
}
