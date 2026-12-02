// Generate route-specific HTML metadata from the Vite-built SPA shell.
// Preserves the exact React bundle, CSS, markup and app behavior.
const fs = require('node:fs');
const path = require('node:path');
const dist = path.join(__dirname, '..', 'dist');
const baseFile = path.join(dist, 'index.html');
if (!fs.existsSync(baseFile)) throw new Error('dist/index.html missing; run npm run build first');
const base = fs.readFileSync(baseFile, 'utf8');
const pages = [
  {slug:'', title:'Orbiquant | Official Website & Trading App Preview', description:'Explore Orbiquant platform features, NIFTY, BANKNIFTY and SENSEX market information, options strategy concepts and risk awareness for Indian traders.'},
  {slug:'market-watch', title:'Market Watch | NIFTY, BANKNIFTY & SENSEX | Orbiquant', description:'Explore the Orbiquant market watch experience for NIFTY, BANKNIFTY and SENSEX, with market information and clear data availability notices.'},
  {slug:'features', title:'Orbiquant Features | Strategy & Market Tools', description:'Explore Orbiquant platform features, strategy concepts, market views, account previews and information for Indian options traders.'},
  {slug:'brokers', title:'Supported Brokers Preview | Orbiquant', description:'Learn about broker integrations planned or displayed by Orbiquant. Check the platform for current availability and connection status.'},
  {slug:'plans', title:'Orbiquant Plans | Subscription Options', description:'Explore Orbiquant subscription plan information, available capabilities and limitations. Verify current availability before subscribing.'},
  {slug:'community', title:'Orbiquant Community | Updates & Support', description:'Find Orbiquant community updates, help channels and official announcements about the platform.'}
];
const escapeAttr = (v) => String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function replaceHead(html, page) {
  // Remove any prior homepage metadata before adding route-specific metadata.
  html = html.replace(/<title\b[^>]*>[\s\S]*?<\/title\s*>/gi, '');
  html = html.replace(/<meta\b[^>]*\bname\s*=\s*["'](?:description|twitter:card|twitter:title|twitter:description)["'][^>]*>/gi, '');
  html = html.replace(/<meta\b[^>]*\bproperty\s*=\s*["']og:[^"']+["'][^>]*>/gi, '');
  html = html.replace(/<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>/gi, '');
  const url = 'https://orbiquant.in/' + page.slug;
  const tags = [
    `<title>${escapeAttr(page.title)}</title>`,
    `<meta name="description" content="${escapeAttr(page.description)}"/>`,
    `<link rel="canonical" href="${escapeAttr(url)}"/>`,
    '<meta property="og:type" content="website"/>',
    `<meta property="og:title" content="${escapeAttr(page.title)}"/>`,
    `<meta property="og:description" content="${escapeAttr(page.description)}"/>`,
    `<meta property="og:url" content="${escapeAttr(url)}"/>`,
    '<meta property="og:site_name" content="Orbiquant"/>',
    '<meta name="twitter:card" content="summary"/>'
  ].join('\n');
  if (!html.includes('</head>')) throw new Error('HTML </head> not found');
  return html.replace('</head>', tags + '\n</head>');
}
for (const p of pages) {
  const output = path.join(dist, p.slug ? p.slug + '.html' : 'index.html');
  fs.writeFileSync(output, replaceHead(base, p), 'utf8');
  console.log('SEO:', p.slug ? '/' + p.slug : '/', '->', path.basename(output));
}
