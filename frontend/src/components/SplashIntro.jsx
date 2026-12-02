import { useEffect, useState } from 'react';
import Brand from '../components/Brand';

/**
 * Cinematic intro shown on every full page load.
 * A "seen" flag is intentionally not persisted.
 */
export default function SplashIntro() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), 2250);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="oq-intro" aria-label="Orbiquant loading" role="status">
      <div className="oq-intro-grid" aria-hidden="true" />
      <div className="oq-intro-halo" aria-hidden="true" />
      <div className="oq-intro-logo">
        <Brand />
        <span>MARKET INTELLIGENCE · DISCIPLINE FIRST</span>
      </div>
      <div className="oq-intro-trace" aria-hidden="true" />
    </div>
  );
}
