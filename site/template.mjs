import { createHash } from 'node:crypto';
import { CHAT_ENDPOINT } from './src/chat/client.js';

const THEME_SCRIPT = `try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`;
const ANALYTICS_SCRIPT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-SQ8C9ESJWG');`;

const sha256 = (script) => `'sha256-${createHash('sha256').update(script).digest('base64')}'`;
const ANALYTICS_HOSTS = 'https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com';

/** In a meta tag because GitHub Pages can't send headers. Browsers ignore frame-ancestors here. */
const CSP = [
  "default-src 'none'",
  `script-src 'self' https://www.googletagmanager.com ${sha256(THEME_SCRIPT)} ${sha256(ANALYTICS_SCRIPT)}`,
  "style-src 'self' https://fonts.googleapis.com",
  "style-src-attr 'unsafe-inline'", // star positions
  'font-src https://fonts.gstatic.com',
  `img-src 'self' ${ANALYTICS_HOSTS}`,
  `connect-src ${new URL(CHAT_ENDPOINT).origin} ${ANALYTICS_HOSTS} https://www.google.com/g/collect`, // Google's fallback
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const personSchema = (p) => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: p.name,
  jobTitle: p.experience[0].title,
  worksFor: { '@type': 'Organization', name: p.experience[0].company },
  alumniOf: p.education.filter((e) => !e.dates.includes('Present')).map((e) => ({ '@type': 'CollegeOrUniversity', name: e.school })),
  url: `${p.siteUrl}/`,
  image: `${p.siteUrl}/assets/praveen.jpg`,
  sameAs: [`https://${p.contact.linkedin}`, `https://${p.contact.github}`],
});

export const pageHtml = ({ path, body, meta, profile, version, index = true }) => `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
${index ? `<link rel="canonical" href="${profile.siteUrl}${path}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website">
<meta property="og:url" content="${profile.siteUrl}${path}">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:image" content="${profile.siteUrl}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<script>${THEME_SCRIPT}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@600&display=swap">
<link rel="stylesheet" href="/assets/app.css?v=${version}">
<script defer src="/assets/app.js?v=${version}"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-SQ8C9ESJWG"></script>
<script>${ANALYTICS_SCRIPT}</script>
<script type="application/ld+json">${JSON.stringify(personSchema(profile)).replace(/</g, '\\u003c')}</script>
</head>
<body>
<div id="root">${body}</div>
</body>
</html>
`;
