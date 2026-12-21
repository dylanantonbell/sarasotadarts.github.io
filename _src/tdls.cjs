const {site,icon,esc,address,directions} = require('./parts.cjs');
const events = require('./tdls-dates.json');
const venues = require('./venues.json');
const dartConnect = {
  tdls:'https://tv.dartconnect.com/league/TuesDLS',
  mdls:'https://tv.dartconnect.com/league/MDLS',
  season:'Fall 2026',
  links:[
    ['Team standings','https://tv.dartconnect.com/league/TuesDLS/24004/standings'],
    ['Official schedule','https://my.dartconnect.com/league/schedule/TuesDLS/24004'],
    ['Match results','https://tv.dartconnect.com/league/TuesDLS/matches/24004'],
    ['Player stats','https://leaderboard.dartconnect.com/leaderboard#l-l5bk_24004_all'],
    ['Playoff standings','https://tv.dartconnect.com/league/TuesDLS/24004/ps/standings']
  ]
};
const format = (event,opts)=>new Date(event.start).toLocaleString('en-US',{timeZone:'America/New_York',...opts});
const date = event=>event.start.slice(0,10);
const time = event=>format(event,{hour:'numeric',minute:'2-digit'}).replace(':00','');
const place = event=>venues.find(venue=>venue.id===event.venue);
const filename = event=>`tdls-${event.id}.ics`;

function dateStrip(){
  if(!events.length)return '';
  return `<aside class="date-strip" data-calendar>
  <a class="wrap" href="leagues.html#tdls-dates">
    <strong>${icon('calendar')}TDLS dates</strong>
    <span class="strip-events">
      ${events.map(e=>`<span data-until="${date(e)}"><time datetime="${e.start}">${format(e,{month:'short',day:'numeric'})}</time> ${esc(e.short)}</span>`).join('\n      ')}
    </span>
    <span class="strip-details"><span>Details</span>${icon('arrow')}</span>
  </a>
</aside>`;
}
function calendar(){
  if(!events.length)return '';
  return `<section id="tdls-dates" class="league-calendar" data-calendar>
    <div class="section-heading"><h2>TDLS dates</h2><a class="text-link" href="#standings">DartConnect results ${icon('arrow')}</a></div>
    <div class="date-list">
      ${events.map(e=>{
        const p=place(e);
        if(e.venue && !p)throw Error('Unknown event venue '+e.venue);
        return `<article class="date-row" id="${e.id}" data-until="${date(e)}">
          <time class="month-day" datetime="${e.start}" aria-label="${format(e,{dateStyle:'full'})}">${format(e,{month:'short'})}<b>${format(e,{day:'numeric'})}</b></time>
          <div class="date-copy">
            <p class="frequency">${format(e,{weekday:'long',month:'short',day:'numeric',year:'numeric'})} · ${e.usualTime?'Usual start ':''}${time(e)}</p>
            <h3>${esc(e.title)}</h3>
            ${p?`<a href="bars.html#${p.id}">${esc(p.name)}</a> · ${esc(p.street)}, ${esc(p.city)}`:esc(e.detail)}
          </div>
          <div class="date-actions">
            ${p?directions(p):''}
            <a class="btn pale" download href="${filename(e)}" aria-label="Add ${esc(e.title)} to calendar">${icon('calendar')}Add to calendar</a>
          </div>
        </article>`;
      }).join('\n      ')}
    </div>
  </section>`;
}

// Calendar files use UTC instants. No end time or duration has been announced.
const icsEscape = s=>s.replaceAll('\\','\\\\').replaceAll(',','\\,').replaceAll(';','\\;').replace(/\r?\n/g,'\\n');
function fold(s) {
  const lines=[];
  let line='';
  for(const ch of s){
    if(Buffer.byteLength(line+ch)>75){lines.push(line);line=' ';}
    line+=ch;
  }
  return [...lines,line].join('\r\n');
}
function calendarFile(e){
  const start=new Date(e.start).toISOString().replace(/[-:]/g,'').replace('.000','');
  const p=place(e);
  const description=(e.usualTime?time(e)+' is the usual start time. ':'')+e.detail;
  const fields=[
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sarasota Darts//TDLS//EN','CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',`UID:tdls-${e.id}@sarasotadarts.com`,'DTSTAMP:20261221T210400Z',
    `DTSTART:${start}`,`SUMMARY:${icsEscape(e.title.startsWith('TDLS')?e.title:'TDLS '+e.title)}`,
    `DESCRIPTION:${icsEscape(description)}`,
    ...(p?[`LOCATION:${icsEscape(p.name+', '+address(p))}`]:[]),
    `URL:${site}leagues.html#${e.id}`,'END:VEVENT','END:VCALENDAR'
  ];
  return fields.map(fold).join('\r\n')+'\r\n';
}
module.exports = {dartConnect,events,calendar,dateStrip,filename,calendarFile};
