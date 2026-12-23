const {group,icon,esc,img,address,directions,phone,boardList,sponsorStrip,intro,groupLink,banner} = require('./parts.cjs');
const places = require('./venues.json');
const {album,drawCover,venueImage,lightbox} = require('./photos.cjs');
const {dateStrip} = require('./tdls.cjs');
const {feed,week}=require('./schedule.cjs');
const pins=require('./locations.cjs');
const {createHash} = require('node:crypto');
const byId = id=>places.find(p=>p.id===id);
const featured = ['8-ball','post-266','ice-house'].map(byId);
const venues = [...places].sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}));
const draws = [...featured,...venues.filter(v=>v.draw && !featured.includes(v))];
const boardTotal = type => venues.reduce((sum,p)=>sum+(p[type]||0),0);

// Show the offline handout only while its venue and draw data still match.
// The download is a dated snapshot. Updating the online listings takes priority.
function playerGuide(data=places) {
  const printed='7fc360388817c0c6b605592a69f5df302dd7382bfa491446f9d270653342b129';
  const current=createHash('sha256').update(JSON.stringify(data)).digest('hex');
  if(printed!==current)return '';
  return `
    <a class="save-guide" href="docs/sarasota-darts-player-guide.pdf" download>
      ${icon('download')}<span><strong>Save player guide</strong><small>PDF · 2 pages · Dec 2026</small></span>
    </a>`;
}

function preview(p) {
  const d=p.draw;
  return `<article class="draw-preview">
    ${drawCover(p)}
    <div class="preview-copy">
      <p class="frequency">${esc(d.frequency)}</p>
      <h3><a href="blinddraws.html#${p.id}">${esc(p.name)} ${icon('arrow')}</a></h3>
      <p class="small-meta"><span>${icon('pin')}${p.city}</span><span>${icon('clock')}${d.time ? d.time+' start' : 'Call for time'}</span>${d.fee?`<span>${d.fee} entry</span>`:''}</p>
    </div>
  </article>`;
}
function drawCredit(venue) {
  const [cover]=album(venue);
  const credit=esc(cover.credit || 'Sarasota Darts collection');
  return `<div><dt>${esc(venue.name)}</dt><dd>${cover.source?`<a href="${esc(cover.source)}">${credit}</a>`:credit}</dd></div>`;
}
function home() {
  return `<section class="hero">
  <img class="hero-photo" src="img/bullseye.webp" srcset="img/bullseye-small.webp 960w, img/bullseye.webp 1880w" sizes="(max-width: 700px) 115vw, 78vw" alt="" width="1880" height="836" fetchpriority="high">
  <div class="wrap hero-inner">
    <p class="eyebrow">Florida’s Gulf Coast</p>
    <h1>Play darts<br>in <em>Sarasota</em></h1>
    <p class="hero-desc">Find steel-tip and soft-tip boards, join a blind draw or play in a local league.</p>
    <div class="actions">
      <a class="btn primary" href="bars.html">${icon('pin')}Find a venue</a>
      <a class="btn outline" href="blinddraws.html">${icon('calendar')}Blind draws</a>
    </div>
  </div>
</section>
${week()}
${dateStrip()}
${sponsorStrip()}
<section class="wrap block featured" aria-labelledby="draw-heading">
  <div class="section-heading">
    <h2 id="draw-heading">Usual draw nights</h2>
    <a class="text-link" href="blinddraws.html">All blind draws ${icon('arrow')}</a>
  </div>
  <div class="grid-three">
    ${featured.map(preview).join('\n    ')}
  </div>
  <div class="draw-notes">
    <p class="notice">${icon('info')}<span>Dates can change. Check the <a href="${group}">Sarasota Darts Facebook group</a> before heading out.</span></p>
    <details class="archive draw-credits">
      <summary>Photo credits</summary>
      <dl>${featured.map(drawCredit).join('\n        ')}</dl>
    </details>
  </div>
</section>
<section class="home-venues">
  <div class="wrap choice">
    <div>
      <p class="eyebrow">${venues.length} venues · Bradenton to Punta Gorda</p>
      <h2>Where to play</h2>
      <p>Compare board counts, get directions and call ahead to see what’s open for practice.</p>
      <a class="text-link map-home-link" href="bars.html?map=1#map">${icon('pin')}Explore the venue map</a>
    </div>
    <div class="choice-links">
      <a href="bars.html?type=steel">${icon('dart')}<span>Steel tip <small>${boardTotal('steel')} bristle boards</small></span>${icon('arrow')}</a>
      <a href="bars.html?type=soft">${icon('soft')}<span>Soft tip <small>${boardTotal('soft')} electronic boards</small></span>${icon('arrow')}</a>
    </div>
  </div>
</section>
<section class="wrap welcome">
  <div class="play-shots">
    ${img('venues/ice-house-players.webp','Players at the steel-tip boards at Ice House Pub')}
    ${img('blind-draws/fanaticssofttip.png','Soft-tip darts at Fanatics in Bradenton')}
  </div>
  <div><h2>New to darts?</h2><p>Learn 501 and Cricket, <a href="learn.html#granboard">practice at home with GranBoard</a> or find out what to expect at your first blind draw.</p>
  <a class="text-link" href="learn.html">Start with the beginner’s guide ${icon('arrow')}</a></div>
</section>
<section class="wrap block around" aria-labelledby="community-heading">
  <div class="section-heading"><h2 id="community-heading">Around the leagues</h2></div>
  <div class="local-grid">
    <a href="gallery.html#state-team" class="local-photo">${img('state-team/tdls-2024-state-team-champions.png','TDLS players and trophies after winning the 2024 Florida state title')}<span>2024 TDLS State Champions ${icon('arrow')}</span></a>
    <div class="local-links">
      <a href="leagues.html">${icon('trophy')}<span><strong>Local leagues</strong>League nights, DartConnect and standings</span>${icon('arrow')}</a>
      <a href="shops.html">${icon('bag')}<span><strong>Dart shops</strong>Boards, flights and replacement parts</span>${icon('arrow')}</a>
      <a href="gallery.html">${icon('photo')}<span><strong>Photo gallery</strong>Teams, draw nights and venues</span>${icon('arrow')}</a>
    </div>
  </div>
</section>`;
}
function filterButtons(options,label) {
  return `<div class="segments" role="group" aria-label="${label}">${options.map(([key,value])=>`<button type="button" data-type="${key}" aria-pressed="${key==='all'}">${value}</button>`).join('')}</div>`;
}
function venueRow(p) {
  const info={
    'post-30':'<a href="https://www.floridalegion.org/findpost/southwestern-area/district-8/post30/">Florida Legion (2024)</a> lists smoking allowed. Call to confirm.',
    rendezvous:'Players have reported indoor smoking. Call to confirm the current policy.',
    fanatics:'Visitors have reported indoor smoking. Call to confirm before you go.',
    linksters:'<a href="https://www.linkstersvenice.com/south-sarasota">Linksters</a> lists smoke-free indoor seating and a smoking patio.',
    'ice-house':'Food available. The Saturday draw is adults only.',
    'post-266':'<a href="https://www.floridalegion.org/findpost/southwestern-area/district-8/post266-2/">Florida Legion (2022)</a> lists no smoking. Call to confirm guest access and current policy.'
  }[p.id];
  const tags=['steel','soft'].filter(t=>p[t]);
  if(tags.length===2)tags.push('both');
  const search=[p.name,address(p),p.aliases,p.note,p.phone];
  if(['post-266','linksters'].includes(p.id))search.push('smokefree');
  if(['post-30','rendezvous','fanatics'].includes(p.id))search.push('smoking');
  const drawLabel=p.draw && `${p.draw.frequency.includes('Friday')?'Friday':'Saturday'} ${p.draw.type}-tip draw`;
  if(p.draw)search.push('blind draws',p.draw.frequency,p.draw.detail);
  if(p.draw?.detail.includes('Tammie Church'))search.push('Tammy Church');
  return `<article id="${p.id}" class="venue-row" data-point="${pins[p.id].join(',')}" data-types="${tags.join(' ')}" data-steel="${p.steel||0}" data-soft="${p.soft||0}" data-city="${p.city}" data-draw="${p.draw?.type||''}" data-search="${esc(search.filter(Boolean).join(' '))}">
    <div class="venue-info">
      ${venueImage(p)}
      <div>
        <h2>${esc(p.name)}</h2>
        <p class="street">${esc(p.street)}<br>${p.city}, FL ${p.zip}</p>
      </div>
    </div>
    <div class="equipment">
      ${boardList(p)}
      ${p.draw?`<a class="draw-link" aria-label="${drawLabel} at ${esc(p.name)}" href="blinddraws.html#${p.id}">${icon('calendar')}${drawLabel} ${icon('chevron')}</a>`:''}
      ${p.note?`<p class="note">${esc(p.note)}</p>`:''}
      ${info?`<p class="note">${info}</p>`:''}
    </div>
    <div class="row-actions">${directions(p,'btn pale')}${phone(p)}</div>
  </article>`;
}
function directory() {
  const cities=[...new Set(venues.map(p=>p.city))].sort();
  return `${intro('Where to play','Search by city or board type, explore the map or open a photo to see the room before you go.', 'Venue directory',playerGuide())}
<div class="wrap directory block">
  <form class="directory-tools" role="search" aria-label="Filter venues" hidden>
    <div class="search-input">${icon('search')}<input type="search" aria-label="Search by venue, host, street, city or ZIP" name="q" placeholder="Venue, host, city or ZIP" autocomplete="off"></div>
    <select name="city" aria-label="Filter by city"><option value="">All cities</option>${cities.map(c=>`<option>${c}</option>`).join('')}</select>
    ${filterButtons([['all','All boards'],['steel','Steel tip'],['soft','Soft tip'],['both','Both']],'Board type')}
    <label class="check-draw"><input type="checkbox" name="draw">Blind draws only</label>
  </form>
  <div class="result-bar"><strong role="status" aria-live="polite">${venues.length} venues · ${boardTotal('steel')} steel tip · ${boardTotal('soft')} soft tip</strong><button type="button" data-reset hidden>Clear filters</button>
    <button class="btn dark" id="map-toggle" aria-controls="map" aria-expanded="false" hidden>${icon('pin')}<span>Show map</span></button>
  </div>
  <section id="map" aria-label="Venue map" hidden>
    <div class="map-tools">
      <label><span class="sr-only">Zoom to venue</span><select id="map-venue"></select></label>
      <button type="button" class="btn pale" id="map-reset">${icon('expand')}Fit results</button>
      <div class="key"><span>Steel tip</span><span>Soft tip</span><span>Both</span></div>
    </div>
    <div class="map-split">
      <div id="map-canvas" role="region" aria-label="Map of filtered venues"></div>
      <div class="pin-preview" aria-live="polite" aria-atomic="true"></div>
    </div>
    <p class="map-error" hidden>Street map unavailable. Choose a venue above or use the list below for directions.</p>
    <p class="map-help">Select a number to zoom in. Hover over or tap a pin for details. Pins are approximate. <a href="#venue-list">Go to list</a></p>
  </section>
  <div class="venue-list" id="venue-list">
    ${venues.map(venueRow).join('\n    ')}
  </div>
  <div class="empty" hidden><h2>No venues found</h2><p>Try another name, city or board type.</p><button class="btn dark" data-reset>Show all venues</button></div>
  <p class="notice">${icon('info')}<span>Search for <a href="bars.html?q=smoke-free">smoke-free</a> or <a href="bars.html?q=smoking">reported indoor smoking</a>. Policies can change. Call to confirm, especially where no policy is listed. <a href="contact.html#updates">Report a change</a>.</span></p>
</div>
${lightbox()}`;
}
function eventCard(p) {
  const d=p.draw;
  return `<article id="${p.id}" class="event-row" data-types="${d.type}">
    ${venueImage(p,true)}
    <div class="event-info">
      <p class="frequency">${esc(d.frequency)}</p>
      <h2>${esc(p.name)}</h2>
      <p class="event-place">${icon('pin')}<a class="address" href="bars.html#${p.id}">${esc(address(p))}</a></p>
      <div class="draw-dates" hidden></div>
      <dl class="facts">
        ${d.signup ? `<div><dt>Sign-up</dt><dd>${d.signup}</dd></div>` : ''}
        <div><dt>Start</dt><dd>${d.time || 'Call to confirm'}</dd></div>
        <div><dt>Entry</dt><dd>${d.fee || 'Ask the post'}</dd></div>
      </dl>
      <p>${esc(d.detail)} ${esc(d.extra)}</p>
      <div class="event-actions">
        ${directions(p,'btn pale')}${phone(p)}
        ${d.source?`<a class="text-link" href="${d.source}">Pub details ${icon('out')}</a>`:''}
        <button type="button" class="text-link" data-copy="${p.id}" aria-label="Copy link to ${esc(p.name)} blind draw" hidden>${icon('copy')}<span role="status">Copy link</span></button>
      </div>
    </div>
  </article>`;
}
function blindDraws() {
  return `${intro('Blind draws','No partner needed. Sign up on your own and the organizer draws partners at random. All times are local.', 'Friday & Saturday darts',playerGuide())}
<div class="wrap block events">
  <div class="draw-tools">
    <div class="schedule-note">${icon('calendar')}<span>Check the draw calendar first. If a date is missing, <a href="${group}">ask in the group</a> or call the venue.</span></div>
    <div class="event-filters" hidden>${filterButtons([['all','All draws'],['steel','Steel tip'],['soft','Soft tip']],'Filter blind draws')}</div>
  </div>
  <div class="section-heading"><h2>Draw calendar</h2><a href="events.html#organizers" class="text-link">Post an event</a></div>
  ${feed('draws')}
  <div class="section-heading"><h2>Usual draw nights</h2><a class="text-link" href="events.html">Full calendar ${icon('arrow')}</a></div>
  <div class="event-list">
    ${draws.map(eventCard).join('\n    ')}
  </div>
</div>
${banner('First blind draw?', 'Bring the right type of darts and arrive before sign-up closes. Ask the host about house rules, entry fees and optional pots.', '<a class="btn primary" href="learn.html#first-night">Read the beginner’s guide</a>')}
${lightbox()}`;
}
module.exports={home,directory,blindDraws,playerGuide};
