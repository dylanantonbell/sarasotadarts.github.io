// Generate plain HTML that works both on GitHub Pages and when opened from disk.
const {resolve} = require('node:path');
const {writeFileSync,readFileSync} = require('node:fs');
process.chdir(resolve(__dirname,'..'));
const {site,links,shell} = require('./parts.cjs');
const {home,directory,blindDraws} = require('./play.cjs');
const {leagues,sponsorPage,shops,gallery,contact,missing} = require('./community.cjs');
const {events,filename,calendarFile} = require('./tdls.cjs');

const pages = {
  index: ['Sarasota Darts | Venues, Blind Draws & Leagues','Find steel-tip and soft-tip darts in Sarasota, University Park, Bradenton and Punta Gorda. Compare board counts, blind draws, local leagues and shops.', home],
  bars: ['Dart Venues & Board Counts | Sarasota Darts','Search Sarasota-area dart venues by street, board type and city. Compare steel-tip and soft-tip board counts, call the bar or get directions.',directory],
  blinddraws: ['Friday & Saturday Blind Draws | Sarasota Darts','Where to join a blind draw at 8-Ball Lounge, American Legion Post 266, Ice House Pub, Fanatics and Last Call. Check sign-up times, fees and hosts.',blindDraws],
  leagues: ['Local Dart Leagues & Results | Sarasota Darts','Join Sarasota’s Tuesday traveling league, find Monday and soft-tip teams, and check TDLS dates, DartConnect schedules and standings.',leagues],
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
for (const event of events)emit(filename(event),calendarFile(event));
emit('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(links).map(key=>`  <url><loc>${site}${key==='index'?'':key+'.html'}</loc></url>`).join('\n')}
</urlset>`);
console.log(`${Object.keys(pages).length} pages and sitemap ${process.argv.includes('--check')?'up to date':'built'}.`);
