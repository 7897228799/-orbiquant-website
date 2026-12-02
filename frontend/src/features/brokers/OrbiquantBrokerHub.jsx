import React, { useMemo, useState } from 'react';
import './orbiquant-broker-hub.css';

// Presentation component for a FUTURE server-authorized admin page.
// It intentionally does NOT accept, store or transmit API secrets.
// Do not mount this as a public admin page until server-side authorization exists.
const PROVIDERS = [
  { id: 'zerodha', name: 'Zerodha', docs: 'https://kite.trade/docs/connect/v3/user/', renewal: 'Daily access-token renewal / authorized login' },
  { id: 'angel-one', name: 'Angel One', docs: 'https://smartapi.angelone.in/docs', renewal: 'Session / refresh-token authentication' },
  { id: 'dhan', name: 'Dhan', docs: 'https://dhanhq.co/docs/v2/authentication/', renewal: '24-hour access token; supported renewal flow' },
  { id: 'kotak-neo', name: 'Kotak Neo', docs: 'https://www.kotakneo.com/support/what-are-the-changes-in-the-new-apis-is-there-a-migration-guide/', renewal: 'TOTP + MPIN session; consumer key is separate' },
];
export default function OrbiquantBrokerHub({ authorized = false, selected = null, onSelect }) {
  const [draft, setDraft] = useState(selected || '');
  const chosen = useMemo(() => PROVIDERS.find(x => x.id === draft), [draft]);
  if (!authorized) return <div className="oqb-denied" role="alert">Broker admin requires server-authorized access.</div>;
  return <section className="oqb-page">
    <header><span className="oqb-kicker">ORBIQUANT / ADMIN</span><h1>Data Broker Connections</h1>
      <p>Select a future historical-data provider. Selecting does not connect an account.</p></header>
    <div className="oqb-grid">{PROVIDERS.map(p => <article className={'oqb-card' + (draft === p.id ? ' is-selected' : '')} key={p.id}>
      <div className="oqb-title"><h2>{p.name}</h2><span className="oqb-status">Not connected</span></div>
      <p>{p.renewal}</p>
      <button type="button" onClick={() => setDraft(p.id)}>Choose provider</button>
      <a href={p.docs} target="_blank" rel="noreferrer noopener">Official API docs</a>
    </article>)}</div>
    <footer>{chosen ? <p>Selected for setup: <strong>{chosen.name}</strong>. No token supplied or tested.</p> : <p>No provider selected.</p>}
      <button type="button" disabled={!chosen || !onSelect} onClick={() => onSelect(chosen.id)}>Save preferred broker via secure backend</button>
      <p className="oqb-warning">No live orders. Data permissions and historical coverage must be verified before showing real backtest results.</p>
    <div style={{fontSize:"12px",color:"inherit",opacity:0.85,marginTop:"8px",textAlign:"center",overflowWrap:"anywhere"}}>CIN: U62013MP2026PTC088579</div></footer>
  </section>;
}