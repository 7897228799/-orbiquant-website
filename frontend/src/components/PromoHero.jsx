import { Link as ReplayHeroLink } from 'react-router-dom';
import React, { useRef, useState } from 'react';
import bullScene from '../assets/trading-bull-scene.webp';
import './Hero3D.css';

const SignalIcon = ({ children }) => <span className="orb-feature-icon" aria-hidden="true">{children}</span>;

function TradingBullStage() {
  const stage = useRef(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const onMove = (event) => {
    if (!stage.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = stage.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setRotation({ x: -y * 9, y: x * 11 });
  };
  return <div className="orb-bull-stage" ref={stage} onPointerMove={onMove} onPointerLeave={() => setRotation({ x: 0, y: 0 })}>
    <div className="orb-stage-orbit orb-stage-orbit-outer" aria-hidden="true" />
    <div className="orb-stage-orbit orb-stage-orbit-inner" aria-hidden="true" />
    <div className="orb-bull-light" aria-hidden="true" />
    <div className="orb-bull-art" style={{ '--orb-rotate-x': `${rotation.x}deg`, '--orb-rotate-y': `${rotation.y}deg` }}>
      <img src={bullScene} alt="3D-style metallic charging bull with orange market lighting" draggable="false" fetchPriority="high" />
    </div>
    <div className="orb-floating-tag orb-floating-tag-top">
      <span className="orb-tag-icon">↗</span>
      <span><strong>STRATEGY FIRST</strong><small>Explore the platform</small></span>
    </div>
    <div className="orb-floating-tag orb-floating-tag-bottom">
      <span className="orb-signal-lines" aria-hidden="true"><i/><i/><i/><i/></span>
      <span><strong>DEFINED RISK</strong><small>Rules over emotion</small></span>
    </div>
    <span className="orb-stage-caption" aria-hidden="true">THE POWER OF DISCIPLINE / 001</span>
  </div>;
}

const candles = [34, 49, 40, 53, 61, 55, 69, 57, 76, 66, 83, 78, 89, 80, 96, 89];

export default function PromoHero({ onInstall }) {
  return <section id="home" className="orb-hero" aria-label="Orbiquant market intelligence app promotion">
    <div className="orb-hero-grid" aria-hidden="true" />
    <div className="orb-hero-light orb-hero-light-left" aria-hidden="true" />
    <div className="orb-hero-light orb-hero-light-right" aria-hidden="true" />
    <div className="orb-hero-shell">
      <div className="orb-hero-copy">
        <div className="orb-eyebrow"><span className="orb-eyebrow-dot"/> ORBIQUANT · MARKET INTELLIGENCE <span className="orb-eyebrow-arrow">↗</span></div>
        <h1>Market insights.<br/><span className="orb-heading-accent">One powerful</span><br/>trading app.<br/><span className="orb-heading-outline">Coming soon.</span></h1>
        <p className="orb-hero-description">Discover Orbiquant, an upcoming platform experience for Indian options traders exploring NIFTY, BANKNIFTY and SENSEX market insights. Learn about our planned rule-based options strategies, trading dashboard and risk management tools. Explore the platform preview and register your interest today. Broker authentication, live trading and subscriptions are planned for the official app after launch and required approvals.</p>
        <div className="orb-hero-actions">
          <ReplayHeroLink className="orb-primary-cta" to="/replay">Try a Strategy <span aria-hidden="true">↗</span></ReplayHeroLink>
          <a href="/market-watch" className="orb-secondary-cta"><span className="orb-play-symbol" aria-hidden="true">▶</span> See market overview</a>
        </div>
        <div className="orb-hero-proof">
          <div className="orb-proof-avatar"><span>O</span></div>
          <div className="orb-proof-copy"><strong>Get ready for Orbiquant</strong><small>Stay updated through our community channels</small></div>
        </div>
      </div>
      <div className="orb-hero-visual">
        <TradingBullStage />
      </div>
    </div>

    <div className="orb-hero-bottom">
      <div className="orb-hero-bottom-label">TRADING INTELLIGENCE <span>—</span> MADE ACCESSIBLE</div>
      <div className="orb-hero-bottom-features">
        <span><SignalIcon>⌘</SignalIcon> Strategy showcase</span>
        <span><SignalIcon>↗</SignalIcon> Market overview</span>
        <span><SignalIcon>▣</SignalIcon> App-first experience</span>
      </div>
      <div className="orb-hero-bottom-scroll"><span>SCROLL TO EXPLORE</span><span className="orb-scroll-line"/></div>
    </div>
    <div className="orb-visual-data-panel" aria-hidden="true">
      <span className="orb-panel-label">DECORATIVE CHART · NOT MARKET PRICES</span>
      <div className="orb-panel-candles">{candles.map((height, i) => <i key={i} style={{ '--orb-candle-h': `${height}%`, '--orb-index': i }} />)}</div>
    </div>
    <p className="orb-risk-note">Promotional website only. No real-money orders, broker logins or payments take place here. Trading involves risk. Decorative chart elements are not market data.</p>
  </section>;
}
