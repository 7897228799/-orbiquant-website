export const replayBrokeragePerOrder = 24;

export const replayStrategies = [
  { id: 'thetashield', name: 'ThetaShield', entry: 3, exit: 14, orders: 8,
    entryNote: 'The sample opens during the morning strategy window.' },
  { id: 'trendarmor', name: 'TrendArmor', entry: 8, exit: 21, orders: 4,
    entryNote: 'The sample opens after the opening range has formed.' },
  { id: 'decaymax', name: 'Decaymax', entry: 11, exit: 25, orders: 8,
    entryNote: 'The sample opens during the morning window of an illustrative expiry session.' },
  { id: 'sleeptight', name: 'SleepTight', entry: 70, exit: 79, orders: 4,
    entryNote: 'The sample opens before the close and carries into the next demo session.' },
];

export const replaySessions = [
  { id: 'trending', title: 'Trending day', date: '13 Nov 2026', nextDate: '16 Nov 2026', seed: 6,
    trades: {
      thetashield: [-420, 'Risk exit', 'The trending move went against the market-neutral example.'],
      trendarmor: [1620, 'Target exit', 'The trend followed through and the sample reached its planned target.'],
      decaymax: [520, 'Time exit', 'The example closed at the end of its demo window.'],
      sleeptight: [880, 'Next-session exit', 'The overnight example closed after a favourable opening move.'],
    } },
  { id: 'sideways', title: 'Sideways day', date: '16 Nov 2026', nextDate: '17 Nov 2026', seed: 17,
    trades: {
      thetashield: [1060, 'Target exit', 'The range held and the sample took its planned gain.'],
      trendarmor: [70, 'Time exit', 'Follow-through stalled, so the example closed at its scheduled exit.'],
      decaymax: [845, 'Time exit', 'The example booked its sample gain at the scheduled time.'],
      sleeptight: [110, 'Next-session exit', 'The overnight example closed after a small opening move.'],
    } },
  { id: 'loss', title: 'Loss day', date: '17 Nov 2026', nextDate: '18 Nov 2026', seed: 28,
    trades: {
      thetashield: [-1130, 'Risk exit', 'A sharp move out of the sample range triggered the scripted risk exit.'],
      trendarmor: [-840, 'Risk exit', 'The move reversed and the sample exited after the failed follow-through.'],
      decaymax: [-1260, 'Risk exit', 'An adverse move triggered the example risk exit.'],
      sleeptight: [-740, 'Next-session risk exit', 'The opening gap went against the overnight example.'],
    } },
];

const barsPerSession = 75;

function timeAt(index) {
  const minutes = (9 * 60 + 15) + (index % barsPerSession + 1) * 5;
  const hour = String(Math.floor(minutes / 60)).padStart(2, '0');
  const minute = String(minutes % 60).padStart(2, '0');
  return hour + ':' + minute;
}

function demoMove(session, bar) {
  if (session === 'trending') return bar * 3.1 + Math.sin(bar / 3) * 9;
  if (session === 'sideways') return Math.sin(bar / 3) * 31 + Math.cos(bar / 6) * 12;
  return Math.min(bar * 1.1, 16) - Math.max(0, bar - 13) * 3.35 + Math.sin(bar / 3) * 8;
}

export function buildReplay(strategy, session) {
  const total = strategy.id === 'sleeptight' ? barsPerSession + 6 : barsPerSession;
  let previousClose = 24400;
  const candles = Array.from({ length: total }, (_, index) => {
    const nextDay = index >= barsPerSession;
    const gap = nextDay ? { trending: 38, sideways: 12, loss: -51 }[session.id] : 0;
    const open = previousClose + (index === barsPerSession ? gap : 0);
    const ripple = Math.sin(index * 2.3 + session.seed) * 6;
    const close = Math.round(24400 + session.seed + demoMove(session.id, index) + ripple + gap);
    const high = Math.max(open, close) + 4 + (index % 5);
    const low = Math.min(open, close) - (4 + (index % 4));
    previousClose = close;
    return { open, close, high, low, time: timeAt(index), date: nextDay ? session.nextDate : session.date };
  });
  const [gross, exitTitle, exitNote] = session.trades[strategy.id];
  const brokerage = strategy.orders * replayBrokeragePerOrder;
  const events = [
    { index: strategy.entry, kind: 'entry', title: 'Simulated entry', note: strategy.entryNote },
    { index: strategy.exit, kind: 'exit', title: exitTitle, note: exitNote },
  ];
  return { candles, events, gross, brokerage, net: gross - brokerage, orders: strategy.orders };
}

// ORBIQUANT_CALENDAR_REPLAY_DATA_V1
// A calendar date changes the label of an ILLUSTRATIVE session, NOT historical data.
// No live, historical, or expired-options feed is involved in this demo.
function displayDemoDate(iso) {
  return new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC'
  });
}

function nextDemoWeekday(iso) {
  const day = new Date(iso + 'T12:00:00Z');
  do {
    day.setUTCDate(day.getUTCDate() + 1);
  } while (day.getUTCDay() === 0 || day.getUTCDay() === 6);
  // This does not use an exchange-holiday calendar.
  return day.toISOString().slice(0, 10);
}

export function replaySessionForDate(iso, scenarioId) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const parsed = new Date(iso + 'T12:00:00Z');
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== iso) return null;
  if (parsed.getUTCDay() === 0 || parsed.getUTCDay() === 6) return null;
  const scenario = replaySessions.find(item => item.id === scenarioId) || replaySessions[0];
  const seed = Number(iso.replace(/-/g, '')) % 41;
  return {
    ...scenario,
    date: displayDemoDate(iso),
    nextDate: displayDemoDate(nextDemoWeekday(iso)),
    seed: scenario.seed + seed,
    synthetic: true,
  };
}
