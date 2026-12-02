import { Link } from 'react-router-dom';
import { SUBPAGE_COPY } from './promoData';

/** Heading block used by the secondary marketing pages. */
export default function SubpageHero({ page }) {
  const copy = SUBPAGE_COPY[page];

  return (
    <header className="promo-subpage-hero">
      <span className="promo-kicker">ORBIQUANT · EXPLORE</span>
      <h1>{copy.title}</h1>
      <p>{copy.description}</p>
      <Link className="promo-back-home" to="/">
        ← Back to Home
      </Link>
    </header>
  );
}
