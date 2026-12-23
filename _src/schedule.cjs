const {intro,esc,icon,group,site,address,mapUrl}=require('./parts.cjs');
const {events}=require('./tdls.cjs');
const venues=require('./venues.json');
const portal='https://sarasota-darts-events.immenselarch16.chatgpt.site/';

function feed(mode){
  const book={site,portal,events:mode==='calendar'?events:[],venues:venues.map(v=>({id:v.id,name:v.name,city:v.city,address:address(v),map:mapUrl(v)}))};
  return `<div class="live-events" data-schedule="${mode}">
    <script type="application/json" id="schedule-data">${JSON.stringify(book).replaceAll('<','\\u003c')}</script>
    <p class="schedule-message" role="status">Check the <a href="${group}">Sarasota Darts group</a> for updates.</p>
    <div class="schedule-list"></div>
    <noscript>Enable JavaScript for the live calendar. <a href="blinddraws.html">See usual draw nights</a> or <a href="leagues.html">check league schedules</a>.</noscript>
  </div>`;
}
function week(){
  return `<section class="wrap week" id="this-week" aria-labelledby="week-title">
    <div class="section-heading">
      <h2 id="week-title">What’s happening this week</h2>
      <div class="week-links"><a class="text-link" href="events.html">${icon('calendar')}Full calendar</a><a class="text-link" href="events.html#organizers">Post an event</a></div>
    </div>
    ${feed('week')}
  </section>`;
}
function calendarPage(){
  return `${intro("Event calendar","Find local blind draws, tournaments and league events. Times are local to Sarasota.","Upcoming dates",`<a class="save-guide" href="#organizers">${icon('calendar')}<span><strong>Post an event</strong><small>For local organizers</small></span></a>`)}
  <div class="wrap block agenda">
    <div class="section-heading"><h2>Coming up</h2><a class="text-link" href="blinddraws.html">Usual draw nights ${icon('arrow')}</a></div>
    ${feed('calendar')}
    <p class="notice">${icon('info')}<span>Check here before you leave. Saved calendar entries don’t update when a host changes or cancels an event. <a href="leagues.html#standings">View weekly league schedules</a>.</span></p>
    <section class="host-info" id="organizers">
      <div>
        <p class="frequency">For organizers</p>
        <h2>Post or update an event</h2>
        <p>Send a private Facebook message to a <a href="${group}">Sarasota Darts group</a> admin with your name and venue. Ask for an organizer link once. Save that link on your phone.</p>
        <p>Already have your link? Open it to post a date, update pots, copy an event to another night or cancel. Share only the public calendar listing with players.</p>
        <a class="text-link" href="docs/sarasota-darts-host-guide.pdf" download>${icon('download')}Save the one-page host guide (PDF)</a>
      </div>
      <div class="host-links">
        <a class="btn dark" href="${esc(portal)}">Organizer access ${icon('out')}</a>
        <a class="text-link" href="${esc(portal)}admin">Site owner sign-in</a>
      </div>
    </section>
  </div>`;
}
module.exports={feed,week,calendarPage};
