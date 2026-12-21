const {site,icon,address,mapUrl} = require('./parts.cjs');
const {prepare,heading,strip,rows,filename,calendarFile} = require('../league-calendar.js');
const venues = require('./venues.json');
const events = prepare(require('../league-dates.json'),venues);
const book={
  site,calendar:icon('calendar'),route:icon('route'),
  venues:venues.map(v=>({id:v.id,name:v.name,location:v.street+', '+v.city,address:address(v),map:mapUrl(v)}))
};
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

// Keep the original HTML and calendar files as an offline fallback. The
// browser can also use dates published by editing league-dates.json alone.
function dateData(full) {
  const data={events,book:full?book:{venues:venues.map(v=>({id:v.id}))}};
  return `<script type="application/json" id="date-data">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>`;
}
function dateStrip(){
  return `<aside class="date-strip" data-calendar data-nosnippet${events.length?'':' hidden'}>
  <a class="wrap" href="leagues.html#tdls-dates">
    <strong>${icon('calendar')}<span data-date-heading>${heading(events)}</span></strong>
    <span class="strip-events">${strip(events)}</span>
    <span class="strip-details"><span>Details</span>${icon('arrow')}</span>
  </a>
</aside>
<aside class="date-strip" data-after-calendar${events.length?' hidden':''}>
  <a class="wrap" href="leagues.html#standings">
    <strong>${icon('calendar')}League schedules</strong>
    <span class="strip-events">TDLS &amp; MDLS on DartConnect</span>
    <span class="strip-details"><span>View schedules</span>${icon('arrow')}</span>
  </a>
</aside>
${dateData(false)}`;
}
function calendar(){
  return `<section id="tdls-dates" class="league-calendar" data-calendar data-nosnippet${events.length?'':' hidden'}>
    <div class="section-heading"><h2 data-date-heading>${heading(events)}</h2><a class="text-link" href="#standings">TDLS &amp; MDLS schedules ${icon('arrow')}</a></div>
    <div class="date-list">
      ${rows(events,book)}
    </div>
  </section>
  ${dateData(true)}`;
}
module.exports = {dartConnect,events,calendar,dateStrip,filename,calendarFile:(e,stamp)=>calendarFile(e,book,stamp)};
