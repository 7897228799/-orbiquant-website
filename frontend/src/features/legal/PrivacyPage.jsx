import { Link } from 'react-router-dom';
import GuestLayout from '../../components/GuestLayout';
import { COMPANY } from '../../lib/constants';

/** Privacy, consent and company registration information. */
export default function PrivacyPage() {
  return (
    <GuestLayout>
      <main className="oq-privacy">
        <span className="oq-kicker">PRIVACY & CONTACT CHOICES</span>
        <h1>How your details are used</h1>
        <p className="oq-company-registration">
          <strong>{COMPANY.name}</strong>
          <br />
          CIN: {COMPANY.cin}
        </p>
        <p>
          Orbiquant's promotional website accepts your name, email, mobile number, and a password to
          create an account. It stores only a password hash, never your original password. You can
          optionally select brokers you are interested in.
        </p>
        <p>
          Marketing contact is <b>opt-in</b>. We use an opted-in email only for Orbiquant app updates
          and related product information. You can opt out or delete your account from My Account. We
          don't collect broker passwords, API tokens, trade data, orders or payment details on this
          site.
        </p>
        <p>
          Password recovery is available by a one-time email link when email delivery is configured.
          Do not use a password you use elsewhere. For privacy enquiries, use the official contact
          details when published.
        </p>
        <Link to="/register">Back to registration ↗</Link>
      </main>
    </GuestLayout>
  );
}
