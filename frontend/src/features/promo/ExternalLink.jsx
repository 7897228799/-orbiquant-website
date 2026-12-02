/** External link rendered as a button, with a graceful missing-link handler. */
export function ExternalLink({ href, onMissing, children, className }) {
  return (
    <button
      type="button"
      className={className || 'promo-social-btn'}
      onClick={() => (href ? window.open(href, '_blank', 'noopener,noreferrer') : onMissing())}
    >
      {children}
    </button>
  );
}
