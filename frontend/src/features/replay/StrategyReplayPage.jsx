import ReplayCandleChart from './ReplayCandleChart';
import { isoYesterdayInIndia, lastWeekdayISO, isValidPastISO } from './replayCalendar';
import { usePublishedReplayPnl } from './usePublishedReplayPnl';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { buildReplay, replaySessionForDate, replaySessions, replayStrategies } from './strategyReplayData';
import './strategy-replay.css';

const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const money = value => (value < 0 ? '−' : '') + '₹' + number.format(Math.abs(value));

function ReplaySession({ strategy, session, selectedDate }) {
  const replay = useMemo(() => buildReplay(strategy, session), [strategy, session]);
  // Public results are manually submitted; synthetic chart and E/X markers do not determine performance.
  const publication = usePublishedReplayPnl(selectedDate, strategy.name);
  const [cursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = replay.candles.length - 1;
  const finished = cursor === last;
  const candle = replay.candles[cursor];

  useEffect(() => {
    if (!playing || finished) return;
    const timer = window.setInterval(() => setCursor(current => Math.min(current + 1, last)), 440 / speed);
    return () => window.clearInterval(timer);
  }, [finished, last, playing, speed]);

  function seek(index) {
    setPlaying(false);
    setCursor(Math.max(0, Math.min(index, last)));
  }

  function togglePlayback() {
    if (finished) {
      setCursor(0);
      setPlaying(true);
    } else {
      setPlaying(value => !value);
    }
  }

  return (
    <div className="oq-replay-layout">
      <section className="oq-replay-panel oq-replay-workspace" aria-labelledby="replay-chart-title">
        <header className="oq-replay-chart-header">
          <div>
            <h2 id="replay-chart-title">Synthetic demo chart — not historical data</h2>
            <p>5-minute candles · {candle.date} · {candle.time} IST</p>
          </div>
          <div className="oq-replay-ohlc" aria-label="Current candle">
            {['open', 'high', 'low', 'close'].map(field => (
              <span key={field} title={field}>{field.slice(0, 1).toUpperCase()} <b>{number.format(candle[field])}</b></span>
            ))}
          </div>
        </header>
        <ReplayCandleChart candles={replay.candles} events={replay.events} cursor={cursor} number={number} />
        <div className="oq-replay-under-chart">
          <span><b className="oq-replay-legend-entry">E</b> Demo entry <b className="oq-replay-legend-exit">X</b> Demo exit</span>
          <span>Candle {cursor + 1} / {replay.candles.length}</span>
        </div>
        <input className="oq-replay-scrubber" type="range" min="0" max={last} value={cursor}
          aria-label="Replay candle" aria-valuetext={`Candle ${cursor + 1} of ${replay.candles.length}, ${candle.time} IST`}
          onChange={event => seek(Number(event.target.value))} />
        <div className="oq-replay-controls">
          <button type="button" className="oq-replay-play" onClick={togglePlayback}>
            {finished ? 'Replay again' : playing ? 'Pause' : 'Play replay'}
          </button>
          <button type="button" disabled={cursor === 0} onClick={() => seek(cursor - 1)}>Previous candle</button>
          <button type="button" disabled={finished} onClick={() => seek(cursor + 1)}>Next candle</button>
          <button type="button" onClick={() => seek(0)}>Reset</button>
          <label>Speed
            <select value={speed} onChange={event => setSpeed(Number(event.target.value))}>
              {[1, 2, 4].map(rate => <option key={rate} value={rate}>{rate}×</option>)}
            </select>
          </label>
        </div>
      </section>
      <aside className="oq-replay-sidebar">
        <section className="oq-replay-panel oq-replay-pnl" aria-labelledby="replay-pnl-title">
          <h2 id="replay-pnl-title">Historical Net Profit / Loss</h2>
          {publication.state === 'loading' ? <p role="status">Loading published result...</p> :
           publication.state === 'error' ? <p role="status">Unable to load results. Please try again.</p> :
           !publication.record ? <p role="status">No result uploaded for this strategy and date.</p> :
           publication.record.status === 'no_trade' ? <p className="oq-manual-pnl-amount">No Trade</p> :
           <p className={publication.record.net_pnl < 0 ? 'oq-manual-pnl-amount oq-manual-pnl-loss' : 'oq-manual-pnl-amount oq-manual-pnl-profit'}
             data-manual-net={publication.record.net_pnl}>{money(publication.record.net_pnl)}</p>}
          {publication.record && <p className="oq-manual-pnl-source">
            {publication.record.source === 'paper' ? 'Paper-trading result' : 'Historical backtest result'} · Manually uploaded
          </p>}
          <p className="oq-manual-pnl-disclaimer">Self-reported results, not independently verified. Past performance does not guarantee future results.</p>
          <p className="oq-manual-pnl-disclaimer">Candles and E/X Buy/Sell markers are fictional demo visuals and do not correspond to uploaded results.</p>
        </section>
      </aside>
    </div>
  );
}

export default function StrategyReplayPage() {
  const [params, setParams] = useSearchParams();
  const strategy = replayStrategies.find(item => item.id === params.get('strategy')) || replayStrategies[0];
  const scenario = replaySessions.find(item => item.id === params.get('session')) || replaySessions[0];
  const maxDate = isoYesterdayInIndia();
  const selectedDate = params.get('date') ?? lastWeekdayISO();
  const validDate = isValidPastISO(selectedDate, maxDate);
  const session = validDate ? replaySessionForDate(selectedDate, scenario.id) : null;

  function select(key, value) {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next, { replace: true });
  }

  return (
    <main className="oq-replay-page">
      <header className="promo-subpage-hero">
        <h1>Strategy <em>Replay</em></h1>
        <p>Watch illustrative candles and view manually uploaded historical Net P&L by date.</p>
        <Link className="promo-back-home" to="/strategies">← Browse strategies</Link>
      </header>
      <div className="promo-section oq-replay-content">
        <div className="oq-replay-filters">
          <label>Strategy
            <select value={strategy.id} onChange={event => select('strategy', event.target.value)}>
              {replayStrategies.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label>Choose any past date
            <input type="date" value={validDate ? selectedDate : ''} max={maxDate}
              aria-label="Choose trading date from calendar"
              onChange={event => select('date', event.target.value)} />
          </label>
          <label>Demo market pattern
            <select value={scenario.id} onChange={event => select('session', event.target.value)}>
              {replaySessions.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
            </select>
          </label>
          <p className="oq-replay-calendar-notice" role="note">
            DEMO ONLY — candles and the E/X Buy/Sell markers are fictional visuals, not the strategy's actual trades.
            Historical Net P&amp;L is taken only from manually uploaded backtest/paper results, never from demo candles.
            Missing dates show No result uploaded. Exchange holidays are not separately validated.
          </p>
        </div>
        {session ? (
          <ReplaySession key={strategy.id + '-' + selectedDate + '-' + scenario.id} strategy={strategy} session={session} selectedDate={selectedDate} />
        ) : (
          <section className="oq-replay-panel oq-replay-no-session" role="status">
            <h2>No replay for this date</h2>
            <p>Choose a valid past weekday. Weekends are non-trading days. Other exchange holidays need historical data verification.</p>
          </section>
        )}
      </div>
    </main>
  );
}
