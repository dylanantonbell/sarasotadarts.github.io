const {existsSync,readFileSync} = require('node:fs');
const {createHash} = require('node:crypto');
const {basename, extname} = require('node:path');
const {sponsors} = require('./places.cjs');
const {searchData}=require('./search.cjs');

const group = 'https://www.facebook.com/groups/1084653745684918/';
const site = 'https://www.sarasotadarts.com/';
// Keep cached styles and scripts in sync with each GitHub Pages release.
function versioned(path) {
  const content=readFileSync(path,'utf8').replaceAll('\r\n','\n');
  return path+'?v='+createHash('sha256').update(content).digest('hex').slice(0,10);
}
const links = {
  index: 'Home', bars: 'Venues', blinddraws: 'Blind Draws', events: 'Calendar', leagues: 'Leagues', learn: 'New to Darts',
  shops: 'Shops', gallery: 'Gallery', sponsors: 'Sponsors', contact: 'Contact'
};
const svg = {
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  out: '<path d="M6 18 18 6H7m11 0v11"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M7 14h1m3 0h1m3 0h1m-9 3.5h1m3 0h1"/>',
  team: '<circle cx="9" cy="8" r="4"/><path d="M2 21v-1a7 6 0 0 1 14 0v1m0-17a4 4 0 0 1 0 8m2 3a5 5 0 0 1 4 5v1"/>',
  trophy: '<path d="M6 3h12v6a6 6 0 1 1-12 0V3Zm0 2H2v2a5 5 0 0 0 5 5m11-7h4v2a5 5 0 0 1-5 5M12 15v5m-5 1h10"/>',
  fb: '<path fill="currentColor" stroke="none" d="M24 12A12 12 0 1 0 10 23.83v-8.36H7v-3.49h3V9.3c0-3.04 1.77-4.8 4.55-4.8 1.32 0 2.69.25 2.69.25v2.98h-1.52c-1.52 0-2 .98-2 1.93v2.32H17l-.52 3.49h-2.76v8.4A12 12 0 0 0 24 12Z"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  phone: '<path d="M5 3h3l2 5-2.5 2a15 15 0 0 0 6.5 6.5l2-2.5 5 2v3a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
  route: '<path d="m21 3-7.5 18-2.6-8-8-2.6L21 3Z"/>',
  dart: '<path d="m3 21 4-4m0-1 6-6 2 2-6 6-2-2Zm7-5 2-2m0 0V5l5-3-1 4 3-1-3 4h-4Z"/>',
  soft: '<path d="M14 2 4 14h7l-1 8 10-12h-7l1-8Z"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.5"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 4V3H3v13h1"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  bag: '<path d="M4 7h16l1 14H3L4 7Zm5 2V6a3 3 0 0 1 6 0v3"/>',
  photo: '<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m5 20 10-10 6 6"/>'
};

function icon(name) {
  if (!svg[name]) throw new Error(`Unknown icon ${name}`);
  return `<svg class="icon i-${name}" viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${svg[name]}</svg>`;
}
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function thumb(file) {
  const path = 'img/thumbs/' + basename(file, extname(file)) + '.webp';
  return existsSync(path) ? path : file;
}
function img(file, alt, attrs='') {
  const src = 'img/' + file;
  if (!existsSync(src)) throw new Error(`Missing original ${src}`);
  return `<img src="${esc(thumb(src))}" alt="${esc(alt)}" loading="lazy" decoding="async"${attrs ? ' '+attrs : ''}>`;
}
const address = p => `${p.street}, ${p.city}, FL ${p.zip}`;
const mapUrl = p => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address(p))}`;
function directions(p, cls='text-link') {
  return `<a class="${cls}" href="${esc(mapUrl(p))}" aria-label="Directions to ${esc(p.name)}">${icon('route')}Directions</a>`;
}
function phone(p, label, cls='text-link') {
  const digits = p.phone.replaceAll('-','');
  if(!/^\d{10}$/.test(digits)) throw Error('Invalid phone for '+p.name);
  const number = `(${digits.slice(0,3)}) ${digits.slice(3,6)}-${digits.slice(6)}`;
  return `<a class="${cls}" aria-label="Call ${esc(p.name)} at ${number}" href="tel:+1${digits}">${icon('phone')}${label || number}</a>`;
}
function boardType(type, count) {
  const name = type === 'steel' ? 'Steel tip' : 'Soft tip';
  return `<span class="tag ${type}">${icon(type==='steel'?'dart':'soft')}${count ? `${count} ${name.toLowerCase()}` : name}</span>`;
}
function boardList(p) {
  return `<span class="tags">${['steel','soft'].filter(type=>p[type]).map(type=>boardType(type,p[type])).join('')}</span>`;
}
function brand() {
  return `<a class="brand" aria-label="Sarasota Darts home" href="index.html"><img src="img/sarasota-mark.svg" alt="" width="46" height="46"><span>Sarasota <b>Darts</b></span></a>`;
}
function sponsorStrip() {
  return `<section class="sponsor-band" aria-labelledby="sponsor-title">
  <div class="wrap sponsors-row">
    <h2 id="sponsor-title">${icon('trophy')}<span>TDLS State Team <strong>Sponsors</strong></span></h2>
    <div class="sponsor-logos">
${sponsors.map(s=>`      <a href="${esc(s.url)}" class="logo-${s.id}">${img(s.logo,s.name)}</a>`).join('\n')}
    </div>
    <a class="text-link" href="sponsors.html">Meet our sponsors ${icon('arrow')}</a>
  </div>
</section>`;
}
function intro(title, sub, kicker,action='') {
  return `<div class="page-intro"><div class="wrap${action?' intro-action':''}">
    <p class="eyebrow">${esc(kicker)}</p>
    <h1>${esc(title)}</h1>
    <p class="lead">${sub}</p>${action}
  </div></div>`;
}
function groupLink(label='Facebook group',cls='btn primary') {
  return `<a class="${cls}" href="${group}">${icon('fb')}${label}${icon('out')}</a>`;
}
function banner(title, desc, link=groupLink('Visit the group')) {
  return `<aside class="community wrap"><div><h2>${title}</h2><p>${desc}</p></div>${link}</aside>`;
}
function shell(key, title, desc, main) {
  const current = key === 'index' ? '' : `${key}.html`;
  const is404 = key === '404';
  const preview=site+'img/sarasota-darts-share.jpg';
  const previewAlt='Sarasota Darts · Venues, blind draws and leagues on Florida’s Gulf Coast';
  const menu = Object.entries(links).map(([id,name]) => `<a href="${id}.html"${key===id?' aria-current="page"':''}>${name}</a>`).join('\n      ');
  return `<!doctype html>
<!-- Built by _src/build.cjs. Edit the source and rebuild with Node. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${is404 ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${site}${current}">
  <meta name="robots" content="max-image-preview:large">`}
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#092c27">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Sarasota Darts">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${site}${current}">
  <meta property="og:locale" content="en_US">
  <meta property="og:image" content="${preview}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${previewAlt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${preview}">
  <meta name="twitter:image:alt" content="${previewAlt}">
  <link rel="icon" href="favicon.ico" sizes="16x16 24x24 32x32 48x48 64x64 128x128 256x256">
  <link rel="icon" href="favicon-96x96.png" type="image/png" sizes="96x96">
  <link rel="apple-touch-icon" href="apple-touch-icon.png" sizes="180x180">
  <link rel="manifest" href="site.webmanifest">
  ${is404?'':searchData({key,title,desc,url:site+current,site,group,links})}
  <link rel="preload" href="fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="fonts/barlow-condensed-800-italic.woff2" as="font" type="font/woff2" crossorigin>
  ${key==='bars'?'<link rel="stylesheet" href="vendor/leaflet/leaflet.css">':''}
  <link rel="stylesheet" href="${versioned('style.css')}">
  ${['index','leagues'].includes(key)?'<noscript><style>[data-calendar] { display: none } [data-after-calendar][hidden] { display: block !important }</style></noscript>':''}
  ${['index','leagues','events','blinddraws'].includes(key)?`<script src="${versioned('league-calendar.js')}" defer></script>`:''}
  <script src="${versioned('site.js')}" defer></script>
  ${key==='bars'?`<script src="vendor/leaflet/leaflet.js" defer></script><script src="${versioned('venue-map.js')}" defer></script>`:''}
  ${['index','events','blinddraws'].includes(key)?`<script src="${versioned('events.js')}" defer></script>`:''}
</head>
<body class="page-${key}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header" id="top">
  <div class="wrap header-row">
    ${brand()}
    <button type="button" class="menu-toggle" aria-controls="navigation" aria-expanded="false" hidden>Menu ${icon('menu')}${icon('close')}</button>
    <nav id="navigation" aria-label="Main navigation">
      ${menu}
      ${groupLink('Sarasota Darts group','mobile-group')}
    </nav>
    ${groupLink('Facebook group','header-group')}
  </div>
</header>
<main id="main" tabindex="-1">
${main}
</main>
${['index','sponsors','404'].includes(key)?'':sponsorStrip()}
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-top">
      <div>${brand()}<p>Independent, community-run guide to darts in Sarasota and along Florida’s Gulf Coast.</p></div>
      <nav aria-label="Footer">${menu}</nav>
      <div class="footer-social">
        ${groupLink('Sarasota Darts group','text-link')}
        <a class="text-link" href="contact.html#updates">Suggest an update ${icon('arrow')}</a>
      </div>
    </div>
    <div class="footer-base">
      <span>© Sarasota Darts · TDLS</span>
      <a href="contact.html#legal-disclaimer-title">Website disclaimer</a>
    </div>
  </div>
</footer>
</body>
</html>
`.replace(/(href|src)="(?!#|https?:|tel:|\/)/g, match=>is404 ? match+'/' : match);
}
module.exports = {group,site,links,icon,esc,thumb,img,address,mapUrl,directions,phone,boardType,boardList,sponsorStrip,intro,groupLink,banner,shell};
