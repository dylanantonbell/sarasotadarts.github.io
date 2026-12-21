// Run from any folder. Local checks do not contact third-party websites.
const {readFileSync,readdirSync,statSync} = require('node:fs');
const {resolve} = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
process.chdir(resolve(__dirname,'..'));
execFileSync(process.execPath,['_src/build.cjs','--check'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','site.js']);
const {site,links,address} = require('./parts.cjs');
const places = require('./venues.json');
const {stores}=require('./places.cjs');
const {events,filename}=require('./tdls.cjs');
const gallery = require('../gallery-data.json');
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
  for(const m of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) check(m[1],page);
  for(const m of html.matchAll(/<meta [^>]*content="(https:[^"]+)"/g)) check(m[1],page);
  for(const m of html.matchAll(/\ssrcset="([^"]+)"/g)) for (const candidate of m[1].split(','))check(candidate.trim().split(/\s+/)[0],page);
  if(page!=='404.html') {
    const url=site+(page==='index.html'?'':page);
    assert.ok(html.includes(`rel="canonical" href="${url}"`));
    assert.ok(read('sitemap.xml').includes(`<loc>${url}</loc>`),`Absent in sitemap ${page}`);
  }
}
for(const match of read('style.css').matchAll(/url\(['"]?([^'")]+)['"]?\)/g))check(match[1],'style.css');
for(const match of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g))check(match[1],'sitemap.xml');
assert.equal(read('CNAME').trim(),new URL(site).hostname);
assert.ok(read('robots.txt').includes(site+'sitemap.xml'));
for(const p of [...places,...stores]){
  assert.ok(maps.has(address(p)),`Missing directions for ${p.name}`);
  assert.ok(phoneNumbers.has('+1'+p.phone.replaceAll('-','')),`Missing phone link for ${p.name}`);
}
for(const p of places) {
  assert.match(p.id,/^[a-z0-9-]+$/);
  assert.ok(ids['bars.html'].has(p.id),p.name);
  assert.ok(p.photo || (p.preview && p.credit && p.source),`Missing photo or source for ${p.name}`);
  assert.ok(p.soft||p.steel,`No board count for ${p.name}`);
  for(const t of ['steel','soft']) if(t in p)assert.ok(Number.isInteger(p[t])&&p[t]>0);
  if(p.draw) {
    assert.ok(p[p.draw.type],`Draw uses the wrong board type at ${p.name}`);
    assert.ok(ids['blinddraws.html'].has(p.id),p.name);
    assert.ok(pages['blinddraws.html'].includes(`data-copy="${p.id}"`));
    assert.ok(p.draw.frequency && p.draw.detail,`Missing draw description for ${p.name}`);
  }
}
for(const item of gallery) {
  assert.ok(item.title && item.category && item.caption);
  check(item.image,'gallery.html');
  assert.ok(pages['gallery.html'].includes(`href="${item.image}"`));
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
console.log(`${events.length} calendar downloads checked in Sarasota local time.`);
const total=t=>places.reduce((n,p)=>n+(p[t]||0),0);
console.log(`${places.length} venues, ${total('steel')} steel, ${total('soft')} soft, ${places.filter(p=>p.draw).length} draws, ${gallery.length} gallery entries.`);
console.log(`${referenced.size} local files, ${anchors} internal fragment references, ${maps.size} directions, ${phoneNumbers.size} phone links. No missing targets.`);
console.log(`${outbound.size} distinct external URLs in the markup. Verify third-party availability separately.`);
