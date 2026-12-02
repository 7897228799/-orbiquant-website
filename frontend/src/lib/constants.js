/** Supported broker names, shared by registration, account and marketing pages. */
export const BROKERS = ['Zerodha', 'Angel One', 'Dhan', 'Kotak Neo'];

/** Headline indices shown on the public market watch widget. */
export const MARKET_INDICES = [
  { symbol: 'NIFTY', name: 'NIFTY 50', exchange: 'NSE' },
  { symbol: 'BANKNIFTY', name: 'BANK NIFTY', exchange: 'NSE' },
  { symbol: 'SENSEX', name: 'SENSEX', exchange: 'BSE' },
];

/** Company details shared by the footer and legal pages. */
export const COMPANY = {
  name: 'ORBIQUANT FINTECH PRIVATE LIMITED',
  cin: 'U62013MP2026PTC088579',
  supportPhone: '8103571528',
  supportEmail: 'support@orbiquant.in',
};

/** Subscription plans advertised on the preview website. */
export const PLANS = [
  {
    title: 'Free Trial',
    price: '₹0',
    caption: '7 days · paper-only evaluation',
    details: 'Explore the app experience with no real orders',
  },
  {
    title: 'Basic',
    price: '₹1,000',
    caption: 'Monthly · per broker',
    details: 'Up to 2 active strategies per broker',
  },
  {
    title: 'Pro',
    price: '₹1,500',
    caption: 'Monthly · per broker',
    details: 'Up to 4 active strategies per broker',
  },
];

/** Order in which strategies can be selected while subscribing. */
export const PLAN_STRATEGIES = ['ThetaShield', 'TrendArmor', 'Decaymax', 'SleepTight'];

/** Default plan selection: ThetaShield is mandatory in every paid plan. */
export const DEFAULT_PLAN_STRATEGIES = {
  Basic: ['ThetaShield'],
  Pro: ['ThetaShield'],
};
