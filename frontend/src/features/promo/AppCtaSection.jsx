/** Closing app call-to-action. */
export default function AppCtaSection({ onOpenApp }) {
  return (
    <section className="promo-app-cta">
      <span className="promo-kicker">THE NEXT CHAPTER OF ORBIQUANT</span>
      <h2>
        Markets move fast.
        <br />
        <em>Be app-ready.</em>
      </h2>
      <p>
        Get launch information from our channels and discover the full platform when the mobile app
        is available.
      </p>
      <button className="promo-cta-button" type="button" onClick={onOpenApp}>
        Get Orbiquant on Google Play ↗
      </button>
    </section>
  );
}
