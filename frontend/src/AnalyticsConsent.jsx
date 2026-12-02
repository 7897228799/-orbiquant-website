import React from 'react';

const ID = 'G-YMRE4HW23Q';
const KEY = 'orbiquant_analytics_choice';

function startAnalytics() {
  if (window.__orbiquantGAStarted) return;
  window.__orbiquantGAStarted = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };

  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  window.gtag('consent', 'update', {
    analytics_storage: 'granted'
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(script);

  window.gtag('js', new Date());
  window.gtag('config', ID);
}

export default function AnalyticsConsent() {
  const [choice, setChoice] = React.useState(() => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  });
  const [open, setOpen] = React.useState(!choice);

  React.useEffect(() => {
    if (choice === 'accepted') startAnalytics();
  }, [choice]);

  function choose(value) {
    try {
      localStorage.setItem(KEY, value);
    } catch {}
    const wasAccepted = choice === 'accepted';
    setChoice(value);
    setOpen(false);
    if (wasAccepted && value === 'rejected') {
      window.location.reload();
    }
  }

  return (
    <>
      {open && (
        <div role="dialog" aria-label="Analytics preferences"
          style={{
            position: 'fixed', bottom: 16, left: 16, right: 16,
            zIndex: 99999, maxWidth: 520, margin: '0 auto',
            padding: 18, borderRadius: 14,
            background: '#14151c', color: '#fff',
            border: '1px solid #e87924',
            boxShadow: '0 8px 30px #0008',
            fontFamily: 'Arial, sans-serif',
            fontSize: 14, lineHeight: 1.5
          }}>
          <strong style={{fontSize: 17}}>
            Orbiquant Analytics Preferences
          </strong>
          <p>
            We use optional Google Analytics to understand
            website visits and improve our pages.
            You can accept or reject analytics.
          </p>
          <a href="/privacy"
            style={{color: '#ffab62', display: 'inline-block', marginBottom: 12}}>
            Privacy Notice
          </a>
          <div style={{display: 'flex', gap: 10, flexWrap: 'wrap'}}>
            <button type="button" onClick={() => choose('accepted')}
              style={{
                background: '#f58220', color: '#111',
                border: 0, borderRadius: 8, padding: '11px 18px',
                fontWeight: 700, cursor: 'pointer'
              }}>
              Accept Analytics
            </button>
            <button type="button" onClick={() => choose('rejected')}
              style={{
                background: '#252632', color: 'white',
                border: '1px solid #777', borderRadius: 8,
                padding: '11px 18px', cursor: 'pointer'
              }}>
              Reject Analytics
            </button>
          </div>
        </div>
      )}
      {!open && (
        <button type="button" onClick={() => setOpen(true)}
          style={{
            position: 'fixed', bottom: 8, left: 8,
            zIndex: 99998, borderRadius: 8,
            padding: '6px 9px', fontSize: 11,
            background: '#191a22', color: '#fff',
            border: '1px solid #555', cursor: 'pointer'
          }}>
          Analytics Settings
        </button>
      )}
    </>
  );
}