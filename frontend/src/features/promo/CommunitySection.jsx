import { Link } from 'react-router-dom';
import { ExternalLink } from './ExternalLink';
import { TelegramIcon, WhatsAppIcon } from './PromoIcons';

/** Community and support strip shown on /community. */
export default function CommunitySection({ telegramUrl, onMissingTelegram }) {
  return (
    <>
      <section className="promo-join-strip" id="community">
        <div className="promo-join-copy">
          <span className="promo-kicker">STAY CONNECTED</span>
          <h2>
            Join the Orbiquant <em>community</em>
          </h2>
          <p>
            For customer care call 8103571528 or email support@orbiquant.in. Join our Telegram
            community for updates.
          </p>
        </div>
        <div className="promo-social-actions">
          <a
            className="promo-social-btn promo-whatsapp"
            href="https://wa.me/918103571528"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Orbiquant on WhatsApp"
          >
            <WhatsAppIcon /> <span>WhatsApp · Chat with us ↗</span>
          </a>
          <ExternalLink
            className="promo-social-btn promo-telegram"
            href={telegramUrl}
            onMissing={onMissingTelegram}
          >
            <TelegramIcon /> <span>Join Telegram ↗</span>
          </ExternalLink>
        </div>
      </section>
      <div className="oq-care-details">
        <a href="tel:+918103571528">Customer Care: 8103571528</a>
        <a href="mailto:support@orbiquant.in">Email: support@orbiquant.in</a>
        <Link to="/terms">Terms &amp; Risk Disclosure</Link>
      </div>
    </>
  );
}
