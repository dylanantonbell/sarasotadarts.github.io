const {group,icon,esc,img,thumb,address,directions,phone,intro,groupLink,banner} = require('./parts.cjs');
const {stores,sponsors} = require('./places.cjs');
const {photos,photoAttrs,lightbox} = require('./photos.cjs');
const table = require('./standings.json');
const {calendar,dartConnect} = require('./tdls.cjs');
const fda = 'https://www.floridadarts.org/';
const championships = fda+'rules/4_state_team_results.pdf';
const categories = ['State Team','TDLS Teams','MDLS Teams','Blind Draws','Venues','Logos','Archive'];
const slug = category => category.toLowerCase().replaceAll(' ','-');

function leagueChannel(league,day) {
  return `<a class="league-channel" data-league="${league}" href="${dartConnect[league]}">
    ${icon('calendar')}<span><strong>${league.toUpperCase()} · ${day}</strong><span>View on DartConnect</span></span>${icon('arrow')}
  </a>`;
}

function standings() {
  return `<section id="standings" class="standings" aria-labelledby="dc-title">
    <div class="section-heading"><h2 id="dc-title">Schedules &amp; standings</h2></div>
    <p>Choose a league, then select <strong>Season Schedule</strong> on DartConnect for match times and venues. Between seasons, you can browse past results.</p>
    <div class="channel-links">
      ${leagueChannel('tdls','Tuesdays')}
      ${leagueChannel('mdls','Mondays')}
    </div>
    <p class="community-events">${icon('fb')}<span>You don’t have to play in a league to join our parties. <a href="${group}">See community events on Facebook</a>.</span></p>
    <dialog id="league-viewer" aria-labelledby="channel-title">
      <div class="channel-head">
        <strong id="channel-title"></strong>
        <a class="text-link" target="_blank" rel="noopener noreferrer">Open in new tab ${icon('out')}</a>
        <button type="button" aria-label="Close DartConnect" autofocus>${icon('close')}</button>
      </div>
      <p class="channel-help">If DartConnect asks you to sign in, choose <strong>Close Window</strong> to see the public league page.</p>
      <div class="channel-frame"></div>
    </dialog>
  </section>`;
}

function leagueArchive(){
  return `<section class="league-history" aria-label="TDLS season archive" data-nosnippet>
    <details class="archive" data-season-links>
      <summary>TDLS · ${esc(dartConnect.season)} schedule, results &amp; stats</summary>
      <div class="season-links">
        <div>${dartConnect.links.map(([label,url])=>`<a class="text-link" href="${esc(url)}">${label} ${icon('out')}</a>`).join('\n        ')}</div>
      </div>
    </details>
    <details class="archive">
    <summary>${esc(table.season)} standings · Snapshot from ${esc(table.asOf)}</summary>
    <p>Division averages &nbsp; <strong>${table.average01}</strong> ’01 &nbsp; <strong>${table.averageCricket}</strong> Cricket</p>
    <div class="scroll-table" tabindex="0" role="region" aria-label="Team standings. Scroll horizontally for all statistics.">
      <table>
        <caption class="sr-only">TDLS ${esc(table.season)} as of ${esc(table.asOf)}</caption>
        <thead><tr>${table.headers.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>
          ${table.rows.map(row=>`<tr>${row.map((cell,i)=>i===1?`<th scope="row">${esc(cell)}</th>`:`<td>${esc(cell)}</td>`).join('')}</tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>
    <p class="scroll-hint">Swipe the table to see all stats.</p>
    </details>
  </section>`;
}
function association() {
  return `<section id="fda" class="association" aria-labelledby="fda-title">
    <a class="association-logo" href="${fda}">${img('logos/florida-dart-association.webp','Florida Dart Association home','width="290" height="320"')}</a>
    <div>
      <h2 id="fda-title">Florida Dart Association</h2>
      <p>The Florida Dart Association (FDA) approves and sanctions both Sarasota steel-tip leagues, <strong>TDLS</strong> and <strong>MDLS</strong>, each year.</p>
      <div class="actions">
        <a class="text-link" href="${fda}bylaws.html">Rules &amp; bylaws ${icon('out')}</a>
        <a class="text-link" href="${fda}orgs.html">Member leagues ${icon('out')}</a>
        <a class="text-link" href="${fda}">FDA website ${icon('out')}</a>
      </div>
    </div>
  </section>`;
}
function leagues() {
  return `${intro('Local leagues','Looking for a team or a chance to sub? Post in the <a href="'+group+'">Sarasota Darts Facebook group</a> with the nights you can play and your preferred board type.', 'League nights')}
<div class="wrap block leagues">
  ${calendar()}
  ${standings()}
  <div class="grid-three leagues-grid">
    <section id="tdls" class="league">
      ${img('state-team/tdls-2024-state-team-champions.png','The TDLS team with their 2024 state championship trophies')}
      <p class="frequency">Tuesdays · Steel tip</p>
      <h2>Tuesday Dart League of Sarasota</h2>
      <p>TDLS is a traveling league. Matches usually start at <strong>7:30 PM</strong> on Tuesdays. Ask <strong>Dylan Bell</strong>, <strong>Tammie Church</strong> or <strong>Mark Adams</strong> about playing or subbing.</p>
      ${groupLink('Contact TDLS','text-link')}
      <a class="text-link" href="${dartConnect.tdls}">TDLS on DartConnect ${icon('out')}</a>
      <a class="text-link" href="docs/tdls-bylaws-2024.docx" download>${icon('download')} TDLS bylaws (DOCX)</a>
    </section>
    <section id="mdls" class="league">
      ${img('mdls-teams/mdls-winners-2022.png','The 2022 MDLS champions in front of two dartboards')}
      <p class="frequency">Mondays · Steel tip</p>
      <h2>Monday Dart League of Sarasota</h2>
      <p>MDLS offers a relaxed team night for new and experienced players. Ask for <strong>Michelle Bullock</strong> in the Sarasota Darts group to join a Monday team.</p>
      ${groupLink('Contact MDLS','text-link')}
      <a class="text-link" href="${dartConnect.mdls}">MDLS on DartConnect ${icon('out')}</a>
      <a class="text-link" href="gallery.html#mdls-teams">MDLS photos ${icon('arrow')}</a>
    </section>
    <section id="soft-tip" class="league">
      ${img('blind-draws/fanaticssofttip.png','Local players at the electronic boards at Fanatics')}
      <p class="frequency">Nights vary · Soft tip</p>
      <h2>Soft-tip leagues</h2>
      <p>Ask in the group about team openings and check with the venue for league nights and fees. You can join a PPD league before you have an average.</p>
      ${groupLink('Ask about soft tip','text-link')}
      <a class="text-link" href="bars.html?type=soft">Soft-tip venues ${icon('arrow')}</a>
      <a class="text-link" href="blinddraws.html?type=soft">Soft-tip draws ${icon('arrow')}</a>
      <a class="text-link" href="learn.html#granboard">Practice at home with GranBoard</a>
      <a class="text-link" href="learn.html#ppd">PPD leagues &amp; remote tournaments ${icon('arrow')}</a>
      <a class="text-link" href="learn.html#ppd-stats">PPD ratings &amp; handicaps</a>
    </section>
  </div>
  ${association()}
  ${leagueArchive()}
  <section class="history" id="state-team">
    <div>
      <p class="eyebrow">Florida Dart Association</p>
      <h2>Eight state titles</h2>
      <p>The Tuesday Dart League of Sarasota won the Florida State Team Championship in <strong>2010, 2011, 2014, 2015, 2016, 2018, 2023 and 2024.</strong></p>
      <p>Both Sarasota leagues competed in 2026. TDLS placed 24th with 200 points and MDLS placed 26th with 151 points.</p>
      <div class="actions"><a class="text-link" href="${championships}">State results (PDF) ${icon('out')}</a><a class="text-link" href="${fda}rules/4_state_team.pdf">State Team rules (PDF) ${icon('out')}</a><a class="text-link" href="gallery.html#state-team">Team photos ${icon('arrow')}</a></div>
    </div>
    <a class="frame" href="gallery.html#state-team">${img('state-team/tdls-states-2023.jpg','2023 TDLS State Team champions with their awards')}<span>2023 TDLS State Champions</span></a>
  </section>
</div>
${banner('Ready to join a team?', 'Tell the group which nights you can play and whether you prefer steel tip or soft tip.')}`;
}
function sponsorPage() {
  return `${intro('State Team sponsors','Thank you to Man Cave Warehouse and TriYield for supporting the Tuesday Dart League of Sarasota State Team.', 'Sarasota darts · TDLS')}
<div class="wrap block">
  <div class="sponsor-cards">
    ${sponsors.map(s=>`<section class="sponsor-profile" id="${s.id}">
      <a href="${s.url}" class="big-logo logo-${s.id}">${img(s.logo,s.name)}</a>
      <div>
        <p class="frequency">TDLS State Team sponsor</p>
        <h2>${s.name}</h2>
        <p>${s.description}</p>
        <div class="actions"><a class="text-link" href="${s.url}">Visit ${s.name} ${icon('out')}</a>${s.city?`<a class="text-link" href="shops.html#${s.id}">Store details ${icon('arrow')}</a>`:''}</div>
      </div>
    </section>`).join('\n    ')}
  </div>
  <div class="section-heading"><h2>The team they support</h2><a class="text-link" href="leagues.html#state-team">State results ${icon('arrow')}</a></div>
  <div class="grid-three team-pics">
    ${photos.filter(p=>p.category==='State Team'||p.category==='TDLS Teams').slice(0,3).map(photoCard).join('\n    ')}
  </div>
</div>
${lightbox()}`;
}
function shops() {
  return `${intro('Dart shops','Pick up supplies in Sarasota or check the shops farther south. Call ahead if you need a specific weight, thread or tip.', 'Darts & accessories')}
<div class="wrap block shop-list">
  ${stores.map(s=>`<article id="${s.id}" class="shop">
    <div class="shop-image ${s.id}">${img(s.photo,s.alt)}</div>
    <div class="shop-content">
      <p class="frequency">${s.city}${s.id==='man-cave'?' · <a href="sponsors.html#man-cave">TDLS State Team sponsor</a>':''}</p>
      <h2>${s.name}</h2>
      <p class="event-place">${icon('pin')}${esc(address(s))}</p>
      <p>${s.info}</p>
      ${s.hours?`<p class="shop-hours">${icon('clock')}${s.hours}</p>`:''}
      <div class="event-actions">${directions(s,'btn pale')}${phone(s)}<a class="text-link" href="${s.url}">Shop website ${icon('out')}</a></div>
    </div>
  </article>`).join('\n  ')}
</div>
${banner('Playing in Punta Gorda?', 'Ice House Pub also has a dart shop inside. Call the pub to check shop hours before making a trip.', '<a class="btn primary" href="bars.html#ice-house">Ice House Pub '+icon('arrow')+'</a>')}`;
}
function photoCard(item) {
  return `<a class="photo-card" ${photoAttrs(item)}><span class="photo-window"><img src="${esc(thumb(item.image))}" alt="" loading="lazy" decoding="async">${icon('expand')}</span><span class="photo-title">${esc(item.title)}</span><small${item.credit?'':' hidden'}>${esc(item.credit||'')}</small></a>`;
}
function officers() {
  return `<dl class="officers">
    <div><dt>Dylan Bell</dt><dd>President</dd></div>
    <div><dt>Tammie Church</dt><dd>Vice president &amp; treasurer</dd></div>
    <div><dt>Mark Adams</dt><dd>Secretary</dd></div>
  </dl>`;
}
function gallery() {
  const shown = categories.filter(name=>photos.some(item=>item.category===name));
  if (photos.some(p=>!shown.includes(p.category))) throw Error('Unknown gallery category');
  return `${intro('Photo gallery','See the teams, tournament nights and venues that make up the local darts community.', 'Around Sarasota')}
<div class="wrap block gallery">
  <nav class="category-links" aria-label="Photo categories">
    ${shown.map(name=>`<a href="#${slug(name)}">${name}</a>`).join('\n    ')}
  </nav>
  ${shown.map(name=>`<section id="${slug(name)}" class="photo-group">
    <h2>${name}</h2>
    <div class="photo-grid">
      ${photos.filter(item=>item.category===name).map(photoCard).join('\n      ')}
    </div>
  </section>`).join('\n  ')}
</div>
${banner('Have a photo to share?', 'Send the venue, date and photographer credit with a photo you have permission to share.', '<a class="btn primary" href="contact.html#updates">Share a photo '+icon('arrow')+'</a>')}
${lightbox()}`;
}
function contact() {
  return `${intro('Contact Sarasota Darts','Ask a question, suggest a correction or share a photo through the Sarasota Darts Facebook group.', 'Community')}
<div class="wrap block contact">
  <section id="updates" class="contact-grid">
    <div>
      <h2>Get in touch</h2>
      <p>The public group is where local players post blind draw updates, look for teammates and share league news.</p>
      <p id="officers">For Tuesday league questions, ask for a TDLS officer in the group.</p>
      ${officers()}
      <p>For Monday league (MDLS), ask for <strong>Michelle Bullock</strong>.</p>
      ${groupLink('Open Sarasota Darts')}
      <p class="fine">Facebook may ask you to sign in to read or post. For a quick board or schedule check, <a href="bars.html">call the venue directly</a>.</p>
    </div>
    <div class="updates-panel">
      <h2>Suggest an update</h2>
      <p>Running a tournament? <a href="events.html#organizers">Post or update your own dates</a>. For directory corrections, include the details below in your group message.</p>
      <ul>
        <li><strong>Venue</strong> — Name, address, board counts, indoor smoking policy, guest rules, food and loaner darts. Include the date you checked.</li>
        <li><strong>Blind draw</strong> — Location, date or usual day, sign-up time, start time and entry fee.</li>
        <li><strong>Photo</strong> — Team or venue name, date, permission to share and photographer credit.</li>
      </ul>
      <a class="text-link venue-sign" href="docs/sarasota-darts-venue-sign.pdf" download>${icon('download')}Printable venue sign (PDF)</a>
    </div>
  </section>
  ${association()}
  <section class="about">
    <h2>About the site</h2>
    <p>Dylan Bell, TDLS President, created and maintains Sarasota Darts to help players find local leagues, venues, events and shops. The site also shares team photos and tournament results.</p>
    <h2 id="legal-disclaimer-title">Website disclaimer</h2>
    <p>Sarasota Darts is an independent, community-run information site. Man Cave Warehouse and TriYield sponsor the TDLS State Team. That sponsorship does not extend to this website.</p>
    <p>Unless specifically stated, Sarasota Darts has no official affiliation with the venues, businesses, shops, leagues, tournament platforms or other organizations listed here. Dylan Bell does not own, work for or represent these venues or businesses.</p>
    <p>Listings are free. The site receives no money for listings, advertising, affiliate links or paid placements. A listing does not imply an endorsement or business relationship.</p>
    <p>Photos and information were shared for community use, created for the site or believed to be publicly available or used with permission. If you own material here and want a credit, correction or removal, contact us through the <a href="${group}">Facebook group</a> for review.</p>
    <p>Schedules, guest policies, addresses, board counts, fees and hours can change. Confirm details with the venue, league or event organizer before making plans.</p>
  </section>
</div>`;
}
function missing() {
  return `${intro('Page not found','The link may be out of date. Try the venue directory or check the blind draw schedule.', '404')}
  <div class="wrap actions block"><a class="btn dark" href="bars.html">Find a venue ${icon('arrow')}</a><a class="btn pale" href="blinddraws.html">Blind draws ${icon('arrow')}</a><a class="text-link" href="index.html">Back home ${icon('arrow')}</a></div>`;
}
module.exports={leagues,sponsorPage,shops,gallery,contact,missing};
