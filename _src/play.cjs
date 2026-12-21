const {group,icon,esc,img,address,directions,phone,boardList,sponsorStrip,intro,groupLink,banner} = require('./parts.cjs');
const places = require('./venues.json');
const {album,drawCover,venueImage,lightbox} = require('./photos.cjs');
const {dateStrip} = require('./tdls.cjs');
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
${sponsorStrip()}
${dateStrip()}
<section class="wrap block featured" aria-labelledby="draw-heading">
  <div class="section-heading">
    <h2 id="draw-heading">Local blind draws</h2>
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
    </div>
    <div class="choice-links">
      <a href="bars.html?type=steel">${icon('dart')}<span>Steel tip <small>${boardTotal('steel')} bristle boards</small></span>${icon('arrow')}</a>
      <a href="bars.html?type=soft">${icon('soft')}<span>Soft tip <small>${boardTotal('soft')} electronic boards</small></span>${icon('arrow')}</a>
    </div>
  </div>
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
  const tags=['steel','soft'].filter(t=>p[t]);
  if(tags.length===2)tags.push('both');
  const search=[p.name,address(p),p.aliases,p.note,p.phone];
  const drawLabel=p.draw && `${p.draw.frequency.includes('Friday')?'Friday':'Saturday'} ${p.draw.type}-tip draw`;
  if(p.draw)search.push('blind draws',p.draw.frequency,p.draw.detail);
  return `<article id="${p.id}" class="venue-row" data-types="${tags.join(' ')}" data-steel="${p.steel||0}" data-soft="${p.soft||0}" data-city="${p.city}" data-draw="${p.draw?.type||''}" data-search="${esc(search.filter(Boolean).join(' '))}">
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
    </div>
    <div class="row-actions">${directions(p,'btn pale')}${phone(p)}</div>
  </article>`;
}
function directory() {
  const cities=[...new Set(venues.map(p=>p.city))].sort();
  return `${intro('Where to play','Search by board type, address or neighborhood. Open a venue’s photos to see the space before you go.', 'Venue directory',playerGuide())}
<div class="wrap directory block">
  <form class="directory-tools" role="search" aria-label="Filter venues" hidden>
    <div class="search-input">${icon('search')}<input type="search" aria-label="Search by venue, street, city or ZIP" name="q" placeholder="Venue, street, city or ZIP" autocomplete="off"></div>
    <select name="city" aria-label="Filter by city"><option value="">All cities</option>${cities.map(c=>`<option>${c}</option>`).join('')}</select>
    ${filterButtons([['all','All boards'],['steel','Steel tip'],['soft','Soft tip'],['both','Both']],'Board type')}
    <label class="check-draw"><input type="checkbox" name="draw">Blind draws only</label>
  </form>
  <div class="result-bar"><strong role="status" aria-live="polite">${venues.length} venues · ${boardTotal('steel')} steel tip · ${boardTotal('soft')} soft tip</strong><button type="button" data-reset hidden>Clear filters</button></div>
  <div class="venue-list">
    ${venues.map(venueRow).join('\n    ')}
  </div>
  <div class="empty" hidden><h2>No venues found</h2><p>Try another name, city or board type.</p><button class="btn dark" data-reset>Show all venues</button></div>
  <p class="notice">${icon('info')}<span>Board counts come from local players and venues. Call ahead for open boards and guest access. <a href="contact.html#updates">Report a change</a>.</span></p>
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
    <div class="schedule-note">${icon('calendar')}<span>Dates can change. <a href="${group}">Check this week’s group posts</a> or call the venue.</span></div>
    <div class="event-filters" hidden>${filterButtons([['all','All draws'],['steel','Steel tip'],['soft','Soft tip']],'Filter blind draws')}</div>
  </div>
  <div class="event-list">
    ${draws.map(eventCard).join('\n    ')}
  </div>
</div>
${banner('First blind draw?', 'Bring the right type of darts and arrive before sign-up closes. Ask the host about house rules, entry fees and optional pots.', '<a class="btn primary" href="shops.html">Find a dart shop '+icon('arrow')+'</a>')}
${lightbox()}`;
}
module.exports={home,directory,blindDraws,playerGuide};
