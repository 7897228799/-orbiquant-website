import { useEffect, useRef, useState } from 'react';

/** Synthetic demo candles and E/X annotations; not real strategy executions. */
export default function ReplayCandleChart({ candles, events, cursor, number }) {
  const container = useRef(null);
  const [width, setWidth] = useState(700);
  useEffect(() => {
    if (!container.current) return;
    const update = () => {
      const available = Math.floor(container.current?.clientWidth || 0);
      if (available > 0) setWidth(available);
    };
    update();
    if (!window.ResizeObserver) return;
    const observer = new window.ResizeObserver(update);
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  const revealed = candles.slice(0, cursor + 1);
  const min = Math.min(...revealed.map(candle => candle.low));
  const max = Math.max(...revealed.map(candle => candle.high));
  const pad = Math.max(8, (max - min) * 0.1);
  const low = min - pad;
  const high = max + pad;
  const chartHeight = 270;
  const top = 17;
  const bottom = 36;
  const plotWidth = Math.max(1, width - 64);
  const slot = plotWidth / candles.length;
  const candleWidth = Math.max(1.5, Math.min(slot * 0.62, 10));
  const x = i => 7 + (i + 0.5) * slot;
  const y = value => top + (high - value) / (high - low) * (chartHeight - top - bottom);
  const ticks = Array.from({ length: 4 }, (_, i) => high - (high - low) * i / 3);
  const axis = candles.length > 75 ? [0, 31, 60, candles.length - 1] : [0, 24, 48, candles.length - 1];
  const dateChange = candles.length > 75 ? x(74) + slot / 2 : null;

  return (
    <div ref={container} className="oq-replay-chart">
      <svg width="100%" height={chartHeight} viewBox={`0 0 ${width} ${chartHeight}`}
        role="img" aria-label={`Sample five-minute candlesticks through ${candles[cursor].date}, ${candles[cursor].time} IST`}>
        {ticks.map(tick => (
          <g key={tick}>
            <line x1="7" x2={plotWidth + 7} y1={y(tick)} y2={y(tick)} className="oq-replay-gridline" />
            <text x={plotWidth + 13} y={y(tick) + 4} className="oq-replay-axis">{number.format(tick)}</text>
          </g>
        ))}
        {dateChange !== null && (
          <line x1={dateChange} x2={dateChange} y1={top} y2={chartHeight - bottom}
            className="oq-replay-gridline" strokeDasharray="3 4" />
        )}
        {revealed.map((candle, i) => (
          <g key={i} className={candle.close >= candle.open ? 'oq-candle-up' : 'oq-candle-down'} data-candle={i}>
            <line x1={x(i)} x2={x(i)} y1={y(candle.high)} y2={y(candle.low)} />
            <rect x={x(i) - candleWidth / 2} y={y(Math.max(candle.open, candle.close))}
              width={candleWidth} height={Math.max(1.5, Math.abs(y(candle.open) - y(candle.close)))} rx="1" />
          </g>
        ))}
        {events.filter(event => event.index <= cursor).map(event => {
          const eventY = Math.max(12, y(candles[event.index].high) - 10);
          return (
            <g key={event.kind} className={`oq-replay-marker oq-replay-marker--${event.kind}`} data-marker={event.kind}>
              <circle cx={x(event.index)} cy={eventY} r="8" />
              <text x={x(event.index)} y={eventY + 3.2} textAnchor="middle">{event.kind === 'entry' ? 'E' : 'X'}</text>
            </g>
          );
        })}
        {axis.map((index, i) => (
          <text key={index} x={x(index)} y={chartHeight - 11}
            textAnchor={i === 0 ? 'start' : i === axis.length - 1 ? 'end' : 'middle'} className="oq-replay-axis">
            {index >= 75 ? 'Next ' : ''}{candles[index].time}
          </text>
        ))}
      </svg>
    </div>
  );
}
