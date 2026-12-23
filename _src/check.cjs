// Run from any folder. Local checks do not contact third-party websites.
const {readFileSync,readdirSync,statSync} = require('node:fs');
const {resolve} = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {runInNewContext} = require('node:vm');
process.chdir(resolve(__dirname,'..'));
execFileSync(process.execPath,['_src/build.cjs','--check'],{stdio:'inherit'});
for(const script of ['site.js','league-calendar.js','events.js','venue-map.js'])execFileSync(process.execPath,['--check',script]);
const {site,links,address} = require('./parts.cjs');
const places = require('./venues.json');
const {stores}=require('./places.cjs');
const {events,filename,dartConnect}=require('./tdls.cjs');
const gallery = require('../gallery-data.json');
const {album}=require('./photos.cjs');
const {playerGuide}=require('./play.cjs');
const read = file=>readFileSync(file,'utf8');
const pages = Object.fromEntries([...Object.keys(links),'404'].map(name=>[name+'.html',read(name+'.html')]));
const referenced = new Set(), outbound = new Set(), phoneNumbers = new Set(), maps = new Set();
const paths = new Set(readdirSync('.', {recursive:true}).map(p=>p.replaceAll('\\','/')));
const ids = {};
let anchors=0;
function check(path, page) {
  assert.ok(path&&path!=='#',`Missing link in ${page}`);
  const url=new URL(path.replaceAll('&amp;','&'),site+page);
  if (url.protocol==='tel:'){
    assert.match(url.pathname,/^\+1\d{10}$/);
    phoneNumbers.add(url.pathname);
    return;
  }
  if(url.protocol==='mailto:') {
    assert.match(url.pathname,/^\S+@\S+\.\S+$/);
    return;
  }
  assert.equal(url.protocol,'https:',`Unexpected URL ${path}`);
  if(url.origin!==new URL(site).origin) {
    outbound.add(url.href);
    if(url.hostname==='www.google.com'&&url.pathname==='/maps/dir/'){
      assert.equal(url.searchParams.get('api'),'1');
      maps.add(url.searchParams.get('destination'));
    }
    return;
  }
  const relative=decodeURIComponent(url.pathname.slice(1)||'index.html');
  assert.ok(paths.has(relative),`File missing or wrong capitalization: ${page} → ${relative}`);
  assert.ok(statSync(relative).size>0,`Empty ${relative}`);
  referenced.add(relative);
  if(url.hash){
    anchors++;
    assert.ok(ids[relative]?.has(decodeURIComponent(url.hash.slice(1))),`Unknown fragment: ${page} → ${path}`);
  }
}
for(const [page,html] of Object.entries(pages)){
  const values=Array.from(html.matchAll(/\sid="([^"]*)"/g),m=>m[1]);
  ids[page]=new Set(values);
  assert.equal(values.length,ids[page].size,`${page} contains a duplicate ID`);
  assert.equal((html.match(/<h1[\s>]/g)||[]).length,1,`${page} needs a single h1`);
  assert.match(html,/<meta name="description" content="[^"]+"/);
  assert.doesNotMatch(html,/(?:undefined|\[object Object\]|null<\/)/,`Missing data in ${page}`);
  for(const image of html.matchAll(/<img\b[^>]*>/g)) assert.match(image[0],/\balt="/,`Missing alt attribute ${page}`);
}
for (const [page,html] of Object.entries(pages)){
  for(const m of html.matchAll(/\s(?:href|src|data-thumb|data-source)="([^"]*)"/g)) check(m[1],page);
  for(const m of html.matchAll(/<meta [^>]*content="(https:[^"]+)"/g)) check(m[1],page);
  for(const m of html.matchAll(/\ssrcset="([^"]+)"/g)) for (const candidate of m[1].split(','))check(candidate.trim().split(/\s+/)[0],page);
  if(page!=='404.html') {
    const url=site+(page==='index.html'?'':page);
    assert.ok(html.includes(`rel="canonical" href="${url}"`));
    assert.ok(read('sitemap.xml').includes(`<loc>${url}</loc>`),`Absent in sitemap ${page}`);
    assert.ok(html.includes(`property="og:url" content="${url}"`));
    assert.ok(html.includes(`property="og:image" content="${site}img/sarasota-darts-share.jpg"`));
    assert.ok(html.includes('rel="icon" href="favicon-96x96.png"'));
    assert.ok(html.includes('rel="manifest" href="site.webmanifest"'));
    const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1]||'{}');
    assert.equal(schema['@context'],'https://schema.org',page);
    const graph=schema['@graph'];
    const entry=graph.find(item=>item['@id']===url+'#webpage');
    assert.equal(entry?.url,url,page);
    if(entry.primaryImageOfPage)check(entry.primaryImageOfPage.url,page);
    if(page==='index.html'){
      assert.equal(graph.find(item=>item['@type']==='WebSite')?.url,site);
      const logo=graph.find(item=>item['@type']==='Organization')?.logo;
      assert.equal(logo?.url,site+'img/logos/sarasota-darts.png');
      check(logo.url,page);
    }else{
      assert.deepEqual(entry.breadcrumb.itemListElement.map(row=>row.item),[site,url]);
    }
    if(page==='bars.html'){
      const list=entry.mainEntity;
      assert.equal(list.numberOfItems,places.length);
      assert.equal(list.itemListElement.length,places.length);
      for(const place of places) {
        const row=list.itemListElement.find(row=>row.item.url===url+'#'+place.id)?.item;
        assert.equal(row?.name,place.name);
        assert.equal(row.address.streetAddress,place.street);
        assert.equal(row.address.postalCode,place.zip);
        assert.equal(row.image,site+album(place)[0].image);
        check(row.url,page);
        check(row.image,page);
      }
    }
  }else assert.ok(html.includes('name="robots" content="noindex"'));
}
function checkPng(buffer,size) {
  assert.equal(buffer.toString('hex',0,8),'89504e470d0a1a0a');
  assert.deepEqual([buffer.readUInt32BE(16),buffer.readUInt32BE(20)],[size,size]);
}
const manifest=JSON.parse(read('site.webmanifest'));
assert.equal(manifest.start_url,'/');
assert.deepEqual(manifest.icons.map(entry=>entry.sizes).sort(),['192x192','512x512']);
for(const item of manifest.icons) {
  check(item.src,'site.webmanifest');
  checkPng(readFileSync(item.src.slice(1)),parseInt(item.sizes,10));
}
checkPng(readFileSync('favicon-96x96.png'),96);
checkPng(readFileSync('apple-touch-icon.png'),180);
const favicon=readFileSync('favicon.ico');
const sizes=[16,24,32,48,64,128,256];
assert.equal(favicon.readUInt16LE(2),1);
assert.equal(favicon.readUInt16LE(4),sizes.length);
for(const [i,size] of sizes.entries()){
  const record=6+16*i;
  const offset=favicon.readUInt32LE(record+12);
  const length=favicon.readUInt32LE(record+8);
  assert.equal(favicon[record]||256,size);
  assert.ok(offset+length<=favicon.length);
  checkPng(favicon.subarray(offset,offset+length),size);
}
for(const match of read('style.css').matchAll(/url\(['"]?([^'")]+)['"]?\)/g))check(match[1],'style.css');
for(const match of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g))check(match[1],'sitemap.xml');
assert.equal(read('CNAME').trim(),new URL(site).hostname);
assert.ok(read('robots.txt').includes(site+'sitemap.xml'));
const guide=playerGuide();
for(const page of ['bars.html','blinddraws.html']){
  assert.equal(pages[page].includes('href="docs/sarasota-darts-player-guide.pdf"'),!!guide);
}
assert.equal(playerGuide([...places,{id:'new-venue'}]),'','Do not advertise an outdated guide');
if(!guide)console.warn('Player guide link is hidden until the PDF is refreshed to match the venue data.');
for(const file of ['docs/sarasota-darts-host-guide.pdf','docs/sarasota-darts-venue-sign.pdf',...(guide?['docs/sarasota-darts-player-guide.pdf']:[])]){
  assert.equal(readFileSync(file).toString('ascii',0,5),'%PDF-');
}
for(const p of [...places,...stores]){
  assert.ok(maps.has(address(p)),`Missing directions for ${p.name}`);
  assert.ok(phoneNumbers.has('+1'+p.phone.replaceAll('-','')),`Missing phone link for ${p.name}`);
}
for(const p of places) {
  assert.match(p.id,/^[a-z0-9-]+$/);
  assert.ok(ids['bars.html'].has(p.id),p.name);
  const images=album(p);
  assert.equal(images.filter(item=>item.cover).length,1,`Choose one cover for ${p.name}`);
  assert.equal(new Set(images.map(item=>item.image)).size,images.length,`Repeated photo at ${p.name}`);
  for(const page of ['bars.html',...(p.draw?['blinddraws.html']:[])]) {
    const block=pages[page].split(`<article id="${p.id}"`)[1]?.split('</article>')[0];
    assert.ok(block?.includes('data-album='),`Missing album for ${p.name} in ${page}`);
    assert.equal((block.match(/ data-photo\b/g)||[]).length,images.length);
    for(const image of images)assert.ok(block.includes(`href="${image.image}"`),`Missing ${image.image} on ${page}`);
  }
  assert.ok(p.soft||p.steel,`No board count for ${p.name}`);
  for(const t of ['steel','soft']) if(t in p)assert.ok(Number.isInteger(p[t])&&p[t]>0);
  if(p.draw) {
    assert.ok(p[p.draw.type],`Draw uses the wrong board type at ${p.name}`);
    assert.ok(ids['blinddraws.html'].has(p.id),p.name);
    assert.ok(pages['blinddraws.html'].includes(`data-copy="${p.id}"`));
    assert.ok(p.draw.frequency && p.draw.detail,`Missing draw description for ${p.name}`);
  }
}
assert.equal(new Set(gallery.map(item=>item.image)).size,gallery.length,'Repeated image in gallery');
for(const [page,html] of Object.entries(pages)){
  const openers=html.match(/<a [^>]*\bdata-photo\b[^>]*>/g)||[];
  if(!openers.length)continue;
  assert.ok(ids[page].has('viewer') && html.includes('class="viewer-retry"'),`Missing viewer controls on ${page}`);
  if(['sponsors.html','gallery.html'].includes(page)){
    assert.ok(openers.every(a=>a.includes('class="photo-card"')),`Unreachable photo card on ${page}`);
  }
}
assert.ok(pages['sponsors.html'].includes('class="photo-card"'),'The team section should have photos');
for(const item of gallery) {
  assert.ok(item.title && item.category && item.caption);
  if(item.venue)assert.ok(item.view && places.some(p=>p.id===item.venue),`Missing view or venue for ${item.title}`);
  if(item.source)assert.ok(item.credit && item.source.startsWith('https://'),`Missing credit or secure source for ${item.title}`);
  check(item.image,'gallery.html');
  assert.ok(pages['gallery.html'].includes(`href="${item.image}"`));
}
for(const id of ['tdls','mdls']){
  assert.ok(pages['leagues.html'].includes(`data-league="${id}" href="${dartConnect[id]}"`));
  assert.ok(!new URL(dartConnect[id]).pathname.match(/\/\d+\/?$/),'Main link should follow the active season');
}
assert.doesNotMatch(pages['leagues.html'],/<iframe\b/,'Only load DartConnect when requested');
for(const page of ['leagues.html','contact.html']) {
  assert.ok(ids[page].has('fda'));
  for(const path of ['','orgs.html','bylaws.html'])assert.ok(pages[page].includes(`href="https://www.floridadarts.org/${path}"`));
}
const dates=require('../league-calendar.js');
const schedule=require('../events.js');
const points=require('./locations.cjs');
assert.deepEqual(Object.keys(points).sort(),places.map(p=>p.id).sort());
assert.equal(new Set(Object.values(points).map(String)).size,places.length);
for(const [id,[lat,lng]] of Object.entries(points)){
  assert.ok(lat>26.8&&lat<27.65&&lng>-82.8&&lng<-81.9,'Check the pin location for '+id);
  assert.ok(pages['bars.html'].includes('id="'+id+'" class="venue-row" data-point="'+lat+','+lng+'"'));
}
for(const [ext,expected] of Object.entries({
  css:'p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=',js:'20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='
})){
  const contents=readFileSync('vendor/leaflet/leaflet.'+ext);
  assert.equal(require('node:crypto').createHash('sha256').update(contents).digest('base64'),expected,'Verify the Leaflet distribution against leafletjs.com');
}
function checkPublicCalendar(){
  const books=['index','events','blinddraws'].map(page=>{
    const html=pages[page+'.html'];
    assert.doesNotMatch(html,/#key=|localhost|127\.0\.0\.1/);
    const book=JSON.parse(html.match(/<script type="application\/json" id="schedule-data">([^<]+)<\/script>/)[1]);
    assert.deepEqual(book.venues.map(v=>v.id),places.map(p=>p.id));
    assert.equal(book.site,site);
    assert.ok(book.portal.startsWith('https://')&&book.portal.endsWith('/'));
    return book;
  });
  const calendar=books[1];
  assert.ok(books.every(b=>b.portal===calendar.portal));
  assert.deepEqual(calendar.events,JSON.parse(JSON.stringify(events)));
  assert.equal(schedule.day(new Date('2027-01-01T04:59:59Z')),'2026-12-31');
  assert.equal(schedule.day(new Date('2027-01-01T05:00:00Z')),'2027-01-01');
  assert.equal(schedule.weekEnd('2026-12-27'),'2027-01-02');
  assert.equal(schedule.weekEnd('2027-03-11'),'2027-03-17');
  assert.equal(schedule.weekEnd('2027-11-05'),'2027-11-11');
  const data={kind:'Blind draw',title:'',date:'2027-03-14',signup:'19:30',time:'20:00',board:'Steel tip',venue:'8-ball',fee:'10',unit:'per person',
    pots:[{kind:'Super Shoot',pot:'250',ticket:'2',deal:'3 for $5'},{kind:'High out',pot:'',ticket:'1',deal:''}],
    age:'21+',access:'Ask the venue',smoking:'Ask the venue',notes:'Bring darts, flights; check in.'};
  const item={id:'b74d5261-b4aa-496b-8e00-382a200f0caa',host:'Test host',status:'scheduled',updated:'2027-03-12T16:01:07Z',data};
  const make=details=>schedule.fromHost({...item,data:{...data,...details}},calendar.venues);
  const draw=make({});
  assert.equal(draw.location.name,places.find(p=>p.id===data.venue).name);
  assert.equal(draw.start,'2027-03-14T20:00:00-04:00');
  assert.equal(draw.fee,'Entry $10 per person');
  assert.equal(draw.signup,'Sign-up 7:30 PM');
  assert.deepEqual(draw.summary,[['Sign-up','7:30 PM'],['Start','8 PM'],['Entry','$10 per person']]);
  assert.deepEqual(make({time:'21:15',signup:'',fee:'0'}).summary,[['Start','9:15 PM'],['Entry','Free']]);
  assert.deepEqual(make({signup:'18:30',fee:'12.50',unit:'per team'}).summary,[['Sign-up','6:30 PM'],['Start','8 PM'],['Entry','$12.50 per team']]);
  assert.equal(make({signup:''}).signup,'');
  assert.ok(make({pots:[{kind:'Added money'}]}).facts.includes('Added money · Amount not listed'));
  assert.ok(make({pots:[{kind:'Added money',deal:'Bar adds $5 per player'}]}).facts.includes('Added money · Bar adds $5 per player'));
  assert.deepEqual(draw.facts.slice(0,4),['Sign-up 7:30 PM',draw.fee,'Super Shoot · $250 pot · $2 per ticket · 3 for $5','High out · $1 buy-in']);
  assert.ok(!draw.facts.includes('Ask the venue'));
  assert.ok(schedule.dateText(draw.start,true).includes('2027'));
  assert.equal(make({fee:'0'}).fee,'Free entry');
  assert.throws(()=>make({time:'02:30'}));
  assert.throws(()=>make({venue:'other'}));
  assert.throws(()=>schedule.fromHost({...item,id:'invalid'},calendar.venues));
  const custom=make({venue:'other',name:'Community hall',address:'123 Main St, Sarasota, FL'});
  assert.equal(new URL(custom.location.map).searchParams.get('destination'),custom.location.address);
  const cancelled=schedule.fromHost({...item,status:'cancelled'},calendar.venues);
  assert.ok(cancelled.cancelled);
  assert.deepEqual(schedule.filter([cancelled],'2027-03-14','week'),[cancelled]);
  const last=make({date:'2027-03-20',board:'Soft tip'});
  const next=make({date:'2027-03-21',kind:'Tournament'});
  const old=make({date:'2027-03-13'});
  const mix=[last,old,next,draw];
  assert.deepEqual(schedule.filter(mix,'2027-03-14','week'),[draw,last]);
  assert.deepEqual(schedule.filter(mix,'2027-03-14','calendar'),[draw,last,next]);
  assert.deepEqual(schedule.filter(mix,'2027-03-14','draws','steel'),[draw]);
  assert.deepEqual(schedule.filter(mix,'2027-03-14','draws','soft'),[last]);
  const both=make({date:'2027-03-22',board:'Both'});
  const dates=[cancelled,last,next,both,make({date:'2027-03-23'})];
  assert.deepEqual(schedule.venueDates(dates,'8-ball','steel'),[cancelled,both]);
  assert.deepEqual(schedule.venueDates(dates,'8-ball','soft'),[last]);
  assert.deepEqual(schedule.venueDates(dates,'post-266','soft'),[]);
  assert.deepEqual(schedule.venueDates([cancelled],'8-ball','steel'),[cancelled]);
  const ics=schedule.calendar(draw,calendar);
  assert.ok(ics.includes('DTSTART:20270315T000000Z'));
  assert.ok(ics.split('\r\n').every(s=>Buffer.byteLength(s)<=75));
  const unfolded=ics.replaceAll('\r\n ','');
  assert.ok(unfolded.includes('Bring darts\\, flights\\; check in.'));
  assert.ok(unfolded.includes('URL:'+site+'events.html#event-'+item.id));
  assert.ok(!unfolded.includes(calendar.portal));
}
checkPublicCalendar();
console.log('Map pins, local dates, host listings, filters, cancellations and calendar files checked.');
check('league-dates.json','index.html');
for(const page of ['index.html','leagues.html']){
  const data=JSON.parse(pages[page].match(/<script type="application\/json" id="date-data">([^<]+)<\/script>/)[1]);
  assert.deepEqual(data.events,JSON.parse(JSON.stringify(events)));
  assert.deepEqual(data.book.venues.map(p=>p.id),places.map(p=>p.id));
}
const example={league:'MDLS',id:'2027-july',title:'Summer & fall <teams>',short:'Opening night',start:'2027-07-12T19:30',detail:'See your captain.',venue:'post-266'};
const [summer]=dates.prepare([example],places);
assert.equal(summer.start,'2027-07-12T19:30:00-04:00');
assert.equal(dates.heading([summer]),'MDLS dates');
assert.equal(dates.heading([summer,{league:'TDLS'}]),'League dates');
const book=JSON.parse(pages['leagues.html'].match(/<script type="application\/json" id="date-data">([^<]+)<\/script>/)[1]).book;
const preview=dates.rows([summer],book);
assert.ok(preview.includes('Summer &amp; fall &lt;teams&gt;'));
assert.ok(preview.includes('bars.html#post-266'));
assert.ok(preview.includes('See your captain.'),'Meeting notes should remain visible alongside a venue.');
assert.ok(dates.rows([{...summer,detail:'Meet at <board 1> & sign in.'}],book).includes('Meet at &lt;board 1&gt; &amp; sign in.'));
assert.ok(preview.includes('mdls-2027-july.ics'));
assert.ok(dates.calendarFile(summer,book).includes('DTSTART:20270712T233000Z'));
assert.throws(()=>dates.prepare([example,example],places));
for(const change of [{start:'2027-02-29T12:00'},{start:'2027-03-14T02:30'},{start:'2027-11-07T01:30'},{venue:'unknown'},{id:'id /?'},{league:'unknown'}]){
  assert.throws(()=>dates.prepare([{...example,...change}],places));
}
for (const event of events) {
  assert.ok(ids['leagues.html'].has(event.id));
  assert.ok(pages['index.html'].includes(`datetime="${event.start}"`));
  assert.match(event.start,/^\d{4}-\d\d-\d\dT\d\d:\d\d:00-0[45]:00$/);
  const start=new Date(event.start);
  assert.equal(start.toLocaleDateString('sv-SE',{timeZone:'America/New_York'}),event.start.slice(0,10));
  assert.equal(start.toLocaleTimeString('en-GB',{timeZone:'America/New_York'}),event.start.slice(11,19));
  const raw=read(filename(event));
  assert.ok(raw.endsWith('END:VCALENDAR\r\n'));
  assert.ok(raw.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
  const unwrapped=raw.replaceAll('\r\n ','');
  assert.ok(unwrapped.includes('DTSTART:'+start.toISOString().replace(/[-:]/g,'').replace('.000','')));
  assert.ok(unwrapped.includes('SUMMARY:')&&unwrapped.includes('UID:'));
  if(event.venue)assert.ok(unwrapped.includes(places.find(p=>p.id===event.venue).street));
  for (const match of unwrapped.matchAll(/^URL:([^\r\n]+)/gm))check(match[1],filename(event));
}
// Exercise the actual browser script across local midnights, tab suspension
// and the spring clock change. The sample dates are independent of live events.
function checkInteractions(){
  let instant=Date.parse('2027-01-10T04:59:59.000Z'),pending;
  const rows=['2027-01-09','2027-01-12'].map(until=>({dataset:{until}}));
  const calendar={querySelectorAll:()=>rows},after={hidden:true};
  const noop=()=>{},listeners={};
  const empty={addEventListener:noop,querySelector:()=>empty};
  const toggle={addEventListener:noop,closest:()=>empty,setAttribute:noop};
  const selectors={'.menu-toggle':toggle,'[data-calendar]':calendar,'[data-after-calendar]':after};
  const document={
    hidden:false,querySelector:key=>selectors[key]||null,
    addEventListener:(event,callback)=>{listeners[event]=callback}
  };
  const zone={
    document,window:{addEventListener:noop},matchMedia:()=>empty,location:{protocol:'file:'},
    Date:class extends Date {
      constructor(...args){super(...(args.length?args:[instant]))}
      static now(){return instant}
    },
    setTimeout:(callback,delay)=>{pending={callback,delay};return 1},
    clearTimeout:()=>{pending=undefined}
  };
  runInNewContext(read('site.js'),zone);
  // Check the actual row attributes used by the search box and the buttons.
  const directory=pages['bars.html'];
  const match=(...params)=>zone.venueFilter(...params).matches;
  assert.equal(zone.venueFilter('soft tip blind draws','all',false).summaryType,'soft');
  assert.equal(zone.venueFilter('','steel',true).summaryType,'steel');
  assert.equal(zone.venueFilter('','both',true).summaryType,'all');
  for(const venue of places){
    const attrs=directory.split(`<article id="${venue.id}"`)[1].split('>')[0];
    const row=Object.fromEntries(Array.from(attrs.matchAll(/data-([a-z]+)="([^"]*)"/g),m=>[m[1],m[2]]));
    assert.equal(row.draw,venue.draw?.type||'');
    for(const name of ['Tammie Church','Tammy Church','Mark Adams']){
      assert.equal(match(name,'all',false)(row),venue.id===(name==='Mark Adams'?'8-ball':'post-266'),name);
    }
    assert.ok(match(venue.name,'all',false)(row),venue.name);
    assert.equal(match('blind draws','all',false)(row),!!venue.draw,venue.name);
    for(const word of ['smoke-free','no smoking','nonsmoking','non-smoking']){
      assert.equal(match(word,'all',false)(row),['post-266','linksters'].includes(venue.id),venue.name);
    }
    assert.equal(match('indoor smoking','all',false)(row),['post-30','rendezvous','fanatics'].includes(venue.id),venue.name);
    assert.equal(match('','both',false)(row),!!(venue.steel&&venue.soft),venue.name);
    for(const type of ['steel','soft']){
      assert.equal(match(type+' tip','all',false)(row),!!venue[type],venue.name);
      assert.equal(match('',type,true)(row),venue.draw?.type===type,venue.name);
      assert.equal(match(type+'-tip blind draw','all',false)(row),venue.draw?.type===type,venue.name);
      if(venue.draw)assert.equal(match('',type,false)({types:venue.draw.type}),venue.draw.type===type);
    }
  }
  const mixed={types:'steel soft both',draw:'soft',search:'Parkway blind draws Saturday'};
  assert.ok(match('Saturday electronic boards','all',false)(mixed));
  assert.ok(match('Pkwy','both',true)(mixed));
  assert.ok(!match('Saturday steel','all',false)(mixed));
  assert.ok(!match('Fridays','all',false)(mixed));
  const nearHighway={types:'steel',search:'Interstate 75 US-41'};
  const digitsInPhone={types:'soft',search:'House of darts 941-555-0075'};
  for(const name of ['I-75','I75','Interstate 75','US-41','US 41','U.S. 41']){
    assert.ok(match(name,'all',false)(nearHighway));
    assert.ok(!match(name,'all',false)(digitsInPhone));
  }
  assert.deepEqual(rows.map(e=>e.hidden),[false,false]);
  assert.equal(after.hidden,true);
  assert.ok(pending.delay>=1000 && pending.delay<2000);
  instant+=pending.delay;
  pending.callback();
  assert.deepEqual(rows.map(e=>e.hidden),[true,false]);
  assert.equal(calendar.hidden,false);
  document.hidden=true;
  listeners.visibilitychange();
  assert.equal(pending,undefined);
  instant=Date.parse('2027-01-13T05:00:00Z');
  document.hidden=false;
  listeners.visibilitychange();
  assert.deepEqual(rows.map(e=>e.hidden),[true,true]);
  assert.equal(calendar.hidden,true);
  assert.equal(after.hidden,false);
  assert.equal(pending,undefined);
  rows[1].dataset.until='2027-03-14';
  assert.equal(zone.showLeagueDates(new Date('2027-03-15T03:59:59Z')),true);
  assert.equal(zone.showLeagueDates(new Date('2027-03-15T04:00:00Z')),false);
}
checkInteractions();
console.log('Venue searches and board filters match each venue and draw.');
console.log(`${events.length} calendar downloads, Sarasota date expiry, search data and site icons checked.`);
const total=t=>places.reduce((n,p)=>n+(p[t]||0),0);
console.log(`${places.length} venues, ${total('steel')} steel, ${total('soft')} soft, ${places.filter(p=>p.draw).length} draws, ${gallery.length} gallery entries.`);
console.log(`${referenced.size} local files, ${anchors} internal fragment references, ${maps.size} directions, ${phoneNumbers.size} phone links. No missing targets.`);
console.log(`${outbound.size} distinct external URLs in the markup. Verify third-party availability separately.`);
