// Generate plain HTML that works both on GitHub Pages and when opened from disk.
const {resolve} = require('node:path');
const {writeFileSync,readFileSync,existsSync} = require('node:fs');
process.chdir(resolve(__dirname,'..'));
const {site,links,shell} = require('./parts.cjs');
const {home,directory,blindDraws} = require('./play.cjs');
const {learn}=require('./learn.cjs');
const {calendarPage}=require('./schedule.cjs');
const {leagues,sponsorPage,shops,gallery,contact,missing} = require('./community.cjs');
const {events,filename,calendarFile} = require('./tdls.cjs');

const pages = {
  events: ['Local Darts Calendar | Sarasota Darts','Check dated blind draws, local tournaments, entry fees, optional pots and league events in the Sarasota area. Organizers can post and update their own dates.',calendarPage],
  learn: ['New to Darts? A Beginner’s Guide | Sarasota Darts','Try steel-tip or soft-tip darts in Sarasota. Learn 501, Cricket, blind draws and etiquette, follow PDCTV and join PPD remote leagues and tournaments.',learn],
  index: ['Sarasota Darts | Venues, Blind Draws & Leagues','Find steel-tip and soft-tip darts in Sarasota, University Park, Bradenton and Punta Gorda. Compare board counts, blind draws, local leagues and shops.', home],
  bars: ['Dart Venues & Board Counts | Sarasota Darts','Find darts in Sarasota by street, board type or city. See entrances and dart areas, compare steel-tip and soft-tip board counts, call or get directions.',directory],
  blinddraws: ['Friday & Saturday Blind Draws | Sarasota Darts','Where to join a blind draw at 8-Ball Lounge, American Legion Post 266, Ice House Pub, Fanatics and Last Call. Check sign-up times, fees and hosts.',blindDraws],
  leagues: ['TDLS & MDLS Schedules, Standings & Leagues | Sarasota Darts','Open official TDLS and MDLS DartConnect schedules and standings. Join Sarasota’s steel-tip and soft-tip leagues or find Florida Dart Association rules.',leagues],
  shops: ['Dart Shops & Supplies | Sarasota Darts','Find local darts, flights, shafts, barrels, dartboards and accessories in Sarasota, North Port and Cape Coral.',shops],
  gallery: ['Photo Gallery | Sarasota Darts','Local team photos, Florida champions, blind draws, dart venues and more from the Sarasota Darts community.',gallery],
  sponsors: ['TDLS State Team Sponsors | Sarasota Darts','Thank you to Man Cave Warehouse and TriYield for sponsoring the Tuesday Dart League of Sarasota State Team.',sponsorPage],
  contact: ['Contact & Updates | Sarasota Darts','Contact Sarasota Darts to report board counts, suggest venues, send a photo, ask about leagues or update a blind draw.', contact],
  '404': ['Page Not Found | Sarasota Darts','Follow the links to find Sarasota dart venues, league information and blind draws.',missing]
};
function emit(path,text) {
  const clean=text.replaceAll('\r\n','\n').replace(/[ \t]+$/gm,'').trimEnd()+'\n';
  if(process.argv.includes('--check')){
    if(readFileSync(path,'utf8').replaceAll('\r\n','\n')!==clean) throw Error(`Stale ${path}. Run node _src/build.cjs`);
  }else{
    writeFileSync(path,path.endsWith('.ics')?clean.replaceAll('\n','\r\n'):clean);
  }
}
for (const [key,[title,desc,make]] of Object.entries(pages)) emit(key+'.html',shell(key,title,desc,make()));
for (const event of events) {
  // Retain DTSTAMP on unchanged downloads so rebuilds are reproducible.
  const file=filename(event);
  const previous=existsSync(file)?readFileSync(file,'utf8').replaceAll('\r\n','\n'):'';
  const stamp=previous.match(/^DTSTAMP:(\d{8}T\d{6}Z)$/m)?.[1];
  const unchanged=stamp && calendarFile(event,stamp).replaceAll('\r\n','\n')===previous;
  emit(file,calendarFile(event,unchanged?stamp:undefined));
}
emit('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(links).map(key=>`  <url><loc>${site}${key==='index'?'':key+'.html'}</loc></url>`).join('\n')}
</urlset>`);
console.log(`${Object.keys(pages).length} pages and sitemap ${process.argv.includes('--check')?'up to date':'built'}.`);
