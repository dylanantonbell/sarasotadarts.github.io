'use strict';

function showLeagueDates(now=new Date()) {
  const calendar = document.querySelector('[data-calendar]');
  if(!calendar)return;
  // Use Sarasota's calendar day even when the visitor is in another time zone.
  const parts = new Intl.DateTimeFormat('en-US',{
    timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'
  }).formatToParts(now);
  const dayPart = key=>parts.find(part=>part.type===key).value;
  const today = [dayPart('year'),dayPart('month'),dayPart('day')].join('-');
  const events = Array.from(calendar.querySelectorAll('[data-until]'));
  const next=document.querySelector('[data-after-calendar]');
  let visible=0;
  for(const event of events) {
    event.hidden=event.dataset.until<today || (!!next && visible>=2);
    if(!event.hidden)visible++;
  }
  calendar.hidden=visible===0;
  if(next)next.hidden=!calendar.hidden;
  return !calendar.hidden;
}

// A GitHub edit to one public file can refresh both pages, even before the
// next full build. Keep the current view if data is unavailable or invalid.
function setupLeagueDates() {
  const source=document.querySelector('#date-data');
  if(!source || typeof leagueCalendar==='undefined' || !/^https?:$/.test(location.protocol))return;
  const {book,events}=JSON.parse(source.textContent);
  const calendar=document.querySelector('[data-calendar]');
  const heading=calendar.querySelector('[data-date-heading]');
  const full=calendar.querySelector('.date-list');
  const list=full || calendar.querySelector('.strip-events');
  let last=JSON.stringify(events),checked=0,busy=false,downloads=[];
  async function refresh() {
    if(busy || document.hidden || Date.now()-checked<600000)return;
    busy=true;
    const urls=[];
    try {
      const response=await fetch('league-dates.json',{cache:'no-cache'});
      if(!response.ok)return;
      const next=leagueCalendar.prepare(await response.json(),book.venues);
      checked=Date.now();
      const key=JSON.stringify(next);
      if(last===key)return;
      const hrefFor=event=>{
        const file=leagueCalendar.calendarFile(event,book);
        const url=URL.createObjectURL(new Blob([file],{type:'text/calendar;charset=utf-8'}));
        urls.push(url);
        return url;
      };
      // The shared renderer escapes text and validates IDs, league names,
      // dates and venue references before updating the published markup.
      list.innerHTML=full?leagueCalendar.rows(next,book,hrefFor):leagueCalendar.strip(next);
      heading.textContent=leagueCalendar.heading(next);
      downloads.forEach(url=>URL.revokeObjectURL(url));
      downloads=urls;
      last=key;
      source.textContent=JSON.stringify({book,events:next});
      source.dispatchEvent(new CustomEvent('dateschange',{detail:next}));
      watchLeagueDates();
      if(full && location.hash && !window.scrollY)document.getElementById(location.hash.slice(1))?.scrollIntoView();
    } catch {
      if(downloads!==urls)urls.forEach(url=>URL.revokeObjectURL(url));
    } finally { busy=false; }
  }
  refresh();
  // A page left on display can pick up newly posted or corrected notices.
  window.setInterval(refresh,30*60*1000);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',event=>{if(event.persisted)refresh()});
}

// Only update local notices. No background requests to league services.
let dateTimer;
function watchLeagueDates() {
  clearTimeout(dateTimer);
  if(showLeagueDates() && !document.hidden) {
    // Refresh on minute boundaries, including midnight in Sarasota.
    dateTimer=setTimeout(watchLeagueDates,60000-Date.now()%60000+50);
  }
}

// Load a league's own unmodified public page only when a visitor opens it.
// The regular links work without scripting or on devices without dialogs.
function setupLeagueChannels() {
  const dialog=document.querySelector('#league-viewer');
  if(!dialog?.showModal)return;
  const slot=dialog.querySelector('.channel-frame');
  const title=dialog.querySelector('#channel-title');
  const direct=dialog.querySelector('a');
  for(const link of document.querySelectorAll('[data-league]')) {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',event=>{
      if(event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)return;
      event.preventDefault();
      const league=link.dataset.league.toUpperCase();
      title.textContent=league+' · DartConnect';
      direct.href=link.href;
      const page=document.createElement('iframe');
      page.title=league+' official DartConnect page';
      page.referrerPolicy='no-referrer';
      page.sandbox='allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-downloads';
      page.src=link.href;
      slot.replaceChildren(page);
      dialog.showModal();
    });
  }
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>slot.replaceChildren());
}

// Pages and photo links remain usable without JavaScript.
function setupMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const header = toggle.closest('header');
  const menu = header.querySelector('nav');
  const mobile = matchMedia('(max-width: 880px)');
  const expanded = () => toggle.getAttribute('aria-expanded') === 'true';
  function setMenu(open) {
    toggle.setAttribute('aria-expanded',String(open));
  }
  function syncSize() {
    toggle.hidden = !mobile.matches;
    setMenu(false);
  }
  syncSize();
  mobile.addEventListener('change',syncSize);
  toggle.addEventListener('click',()=>setMenu(!expanded()));
  menu.addEventListener('click',()=>setMenu(false));
  document.addEventListener('click',event=>{
    if(expanded() && !header.contains(event.target)) setMenu(false);
  });
  header.addEventListener('focusout',event=>{
    if(event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  document.addEventListener('keydown',event=>{
    if(expanded() && event.key==='Escape') {
      setMenu(false);
      toggle.focus();
    }
  });
}

function normalizeVenue(value) {
  const abbreviations = {road:'rd',street:'st',avenue:'ave',drive:'dr',trail:'trl',boulevard:'blvd',parkway:'pkwy'};
  return value.toLowerCase()
    .replace(/\b(?:interstate|i)[\s-]*(\d+)\b/g,'i$1')
    .replace(/\b(?:u\.?s\.?|us highway)[\s-]*(\d+)\b/g,'us$1')
    .replace(/\b(?:eight|8)[\s-]*ball\b/g,'8ball').replace(/['’]/g,'')
    .replace(/\b(road|street|avenue|drive|trail|boulevard|parkway)\b/g,word=>abbreviations[word])
    .replace(/[^a-z0-9]+/g,' ').trim();
}

// A mixed venue can host a draw on just one of its board types.
// "Both" describes the venue. The steel and soft choices follow the draw
// when a player asks for draws or searches by draw night.
function venueFilter(query,type,drawOnly) {
  const words=normalizeVenue(query)
    .replace(/\b(?:(?:no|non) ?smoking|smoke ?free)\b/g,'smokefree')
    .replace(/\b(?:indoor smoking|smoking (?:allowed|indoors))\b/g,'smoking')
    .replace(/\b(steel|soft) *tips?\b/g,'$1')
    .replace(/\bbristle\b/g,'steel').replace(/\belectronic\b/g,'soft')
    .replace(/\b(?:blind *)?draws?\b/g,'draw').replace(/\b(friday|saturday)s\b/g,'$1')
    .split(' ').filter(word=>word&&!/^(?:darts?|(?:dart)?boards?|tips?|at|in|on|and)$/.test(word));
  const draws=drawOnly || words.some(word=>['blind','draw','friday','saturday'].includes(word));
  const matches=data=>{
    if(draws && !data.draw)return false;
    const boards=data.types.split(' ');
    const offers=key=>draws && key!=='both'?data.draw===key:boards.includes(key);
    if(type!=='all'&&!offers(type))return false;
    const text=normalizeVenue(data.search || '').replaceAll(' ','');
    return words.every(word=>['steel','soft','both'].includes(word)?offers(word):text.includes(word));
  };
  // Keep totals the same whether the player types a board type or taps it.
  const requested=['steel','soft'].filter(key=>type===key || words.includes(key));
  return {matches,summaryType:requested.length===1?requested[0]:'all'};
}

function setupFilters() {
  const controls = document.querySelector('.directory-tools, .event-filters');
  if (!controls) return;
  const types = Array.from(controls.querySelectorAll('[data-type]'));
  const rows = Array.from(document.querySelectorAll('[data-types]'));
  const directory = controls.matches('form');
  const query = controls.querySelector('[name=q]');
  const city = controls.querySelector('[name=city]');
  const draw = controls.querySelector('[name=draw]');
  const count = document.querySelector('.result-bar [role=status]');
  const empty = document.querySelector('.empty');
  const clear = document.querySelector('.result-bar [data-reset]');
  let type = 'all';
  controls.hidden=false;
  function update(writeURL=true) {
    const {matches,summaryType} = venueFilter(query?.value || '',type,draw?.checked);
    let visible = 0, steel = 0, soft = 0;
    for (const button of types) button.setAttribute('aria-pressed',String(button.dataset.type===type));
    for (const row of rows) {
      row.hidden = !matches(row.dataset) || !!(city?.value && city.value!==row.dataset.city);
      if(!row.hidden && directory) {
        visible++;
        steel+=Number(row.dataset.steel);
        soft+=Number(row.dataset.soft);
      }
    }
    if(directory) {
      const totals = [`${visible} ${visible===1?'venue':'venues'}`];
      if(steel && summaryType!=='soft')totals.push(`${steel} steel tip`);
      if(soft && summaryType!=='steel')totals.push(`${soft} soft tip`);
      count.textContent = totals.join(' · ');
      clear.hidden = !query.value && !city.value && !draw.checked && type === 'all';
      empty.hidden = visible>0;
    }
    controls.dispatchEvent(new CustomEvent('resultschange',{detail:{type}}));
    // Shareable URLs, without adding a history entry on each keystroke.
    if(writeURL && location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.hash='';
      for(const key of ['type','q','city','draw'])url.searchParams.delete(key);
      if(type!=='all') url.searchParams.set('type',type);
      if(query?.value.trim()) url.searchParams.set('q',query.value.trim());
      if(city?.value) url.searchParams.set('city',city.value);
      if(draw?.checked) url.searchParams.set('draw','1');
      history.replaceState(null,'',url);
    }
  }
  function readFilters() {
    const params = new URLSearchParams(location.search);
    type = types.some(button=>button.dataset.type===params.get('type')) ? params.get('type') : 'all';
    if(directory) {
      query.value = params.get('q') || '';
      city.value = params.get('city') || '';
      if(city.selectedIndex<0)city.selectedIndex=0;
      draw.checked = params.get('draw')==='1';
    }
    update(false);
    const target = rows.find(row=>'#'+row.id===location.hash);
    if(target) {
      if(target.hidden) {
        type='all';
        if(directory)controls.reset();
        update(false);
      }
      target.scrollIntoView({block:'start'});
    }
  }
  types.forEach(button=>button.addEventListener('click',()=>{
    type=button.dataset.type;
    update();
  }));
  if(directory) {
    controls.addEventListener('submit',event=>{event.preventDefault();update()});
    query.addEventListener('input',()=>update());
    city.addEventListener('change',()=>update());
    draw.addEventListener('change',()=>update());
    document.querySelectorAll('[data-reset]').forEach(button=>button.addEventListener('click',()=>{
      controls.reset();
      type='all';
      update();
      query.focus();
    }));
  }
  readFilters();
  window.addEventListener('popstate',readFilters);
  window.addEventListener('pageshow',event=>{if(event.persisted)readFilters()});
}

function setupDrawLinks() {
  if(!/^https?:$/.test(location.protocol))return;
  for(const button of document.querySelectorAll('[data-copy]')) {
    const link = new URL('#'+button.dataset.copy,location.href);
    link.search = '';
    const status = button.querySelector('[role=status]');
    let timeout;
    button.hidden = false;
    button.addEventListener('click',async()=>{
      try {
        await navigator.clipboard.writeText(link.href);
        status.textContent = 'Link copied';
        clearTimeout(timeout);
        timeout = setTimeout(()=>{status.textContent = 'Copy link'},2200);
      } catch {
        // Some in-app browsers disable clipboard writes. Let the player copy manually.
        const field = document.createElement('input');
        field.readOnly = true;
        field.value = link.href;
        field.className = 'draw-url';
        field.setAttribute('aria-label','Select and copy this draw link');
        button.replaceWith(field);
        field.select();
      }
    });
  }
}

// Preserve the original upload + JSON workflow. The prebuilt cards also work
// offline and when a connection to the gallery file fails.
async function refreshGallery() {
  const gallery = document.querySelector('.gallery');
  if(!gallery || !/^https?:$/.test(location.protocol))return;
  const template = gallery.querySelector('.photo-card');
  if(!template)return;
  let data;
  try {
    const response = await fetch('gallery-data.json',{cache:'no-cache'});
    if(!response.ok)return;
    data = await response.json();
  } catch { return; }
  if(!Array.isArray(data) || !data.length || !data.every(item=>item &&
    typeof item.title==='string' && typeof item.caption==='string' &&
    typeof item.category==='string' && typeof item.image==='string' &&
    /^img\/(?:[a-z0-9_-]+\/)*[a-z0-9 _.-]+\.(?:jpe?g|png|webp|avif|gif)$/i.test(item.image)))return;
  let changed = false;
  for(const section of gallery.querySelectorAll('.photo-group')) {
    const group = data.filter(item=>item.category===section.querySelector('h2').textContent);
    const grid = section.querySelector('.photo-grid');
    const cards = Array.from(grid.children);
    if(group.length===cards.length && group.every((item,i)=>
      item.image===cards[i].getAttribute('href') && item.title===cards[i].querySelector('.photo-title').textContent &&
      ['caption','credit','source','view','venue'].every(key=>(item[key]||'')===(cards[i].dataset[key]||''))))continue;
    const images = new Map(cards.map(card=>[card.getAttribute('href'),card.querySelector('img').getAttribute('src')]));
    const fresh = group.map(item=>{
      const card = template.cloneNode(true);
      card.href = item.image;
      for(const key of ['caption','credit','source','view','venue']) {
        if(typeof item[key]==='string' && item[key])card.dataset[key]=item[key];
        else delete card.dataset[key];
      }
      card.querySelector('img').src = images.get(item.image) || item.image;
      card.querySelector('.photo-title').textContent = item.title;
      const byline=card.querySelector('small');
      byline.textContent=card.dataset.credit||'';
      byline.hidden=!byline.textContent;
      return card;
    });
    grid.replaceChildren(...fresh);
    gallery.querySelector(`.category-links [href="#${section.id}"]`).hidden = section.hidden = !group.length;
    changed = true;
  }
  if(changed && location.hash && window.scrollY===0)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

function setupPhotos() {
  const viewer = document.querySelector('#viewer');
  if (!viewer || !viewer.showModal) return;
  const photo = viewer.querySelector('.viewer-stage img');
  const title = viewer.querySelector('.viewer-title');
  const caption = viewer.querySelector('.viewer-caption');
  const credit = viewer.querySelector('.viewer-credit');
  const place = viewer.querySelector('.viewer-place');
  const retry = viewer.querySelector('.viewer-retry');
  const strip = viewer.querySelector('.viewer-strip');
  const prev = viewer.querySelector('.viewer-prev');
  const next = viewer.querySelector('.viewer-next');
  const close = viewer.querySelector('.viewer-close');
  let items=[], active=0, venue='', swipe;

  function show(index) {
    active = (index+items.length)%items.length;
    const item = items[active];
    const info = item.dataset;
    retry.hidden = true;
    photo.hidden = false;
    photo.alt = info.caption;
    photo.src = item.href;
    const name = venue || item.querySelector('.photo-title').textContent;
    title.textContent = items.length>1 ? `${name} · ${active+1} of ${items.length}` : name;
    caption.textContent = info.caption;
    credit.replaceChildren();
    if(info.credit && info.source?.startsWith('https://')) {
      const link=document.createElement('a');
      link.href=info.source;
      link.target='_blank';
      link.rel='noopener noreferrer';
      link.textContent=info.credit;
      link.setAttribute('aria-label',`${info.credit} (photo source, opens in a new tab)`);
      credit.append(link);
    } else credit.textContent=info.credit || 'Sarasota Darts collection';
    // Gallery visitors can go straight to the listing for this photo.
    place.hidden=!!venue || !info.venue || !/^[a-z0-9-]+$/.test(info.venue);
    if(place.hidden)place.removeAttribute('href');
    else place.href='bars.html#'+info.venue;
    for(const [i,button] of Array.from(strip.children).entries()){
      button.setAttribute('aria-pressed',String(i===active));
    }
  }
  function prepareStrip() {
    strip.replaceChildren();
    strip.hidden=!venue || items.length<2;
    if(strip.hidden)return;
    for(const [i,item] of items.entries()) {
      const button=document.createElement('button');
      button.type='button';
      button.setAttribute('aria-label',`${item.dataset.view}, photo ${i+1} of ${items.length}`);
      const image=document.createElement('img');
      image.src=item.dataset.thumb || item.querySelector('img').src;
      image.alt='';
      const label=document.createElement('span');
      label.textContent=item.dataset.view;
      button.append(image,label);
      button.addEventListener('click',()=>show(i));
      strip.append(button);
    }
  }
  document.addEventListener('click',event=>{
    const link = event.target.closest('[data-photo]');
    if(!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)return;
    const album=link.closest('[data-album]');
    // Venue albums include hidden views of the same room. The gallery
    // and Sponsors share ordinary photo cards, scoped to the current page.
    items=album ? Array.from(album.querySelectorAll('[data-photo]')) :
      Array.from(document.querySelectorAll('.photo-card[data-photo]')).filter(a=>!a.closest('[hidden]'));
    if(!items.includes(link))return;
    event.preventDefault();
    venue=album?.dataset.album || '';
    prev.hidden=next.hidden=items.length<2;
    prepareStrip();
    show(items.indexOf(link));
    viewer.showModal();
    viewer.scrollTop=0;
  });
  viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close()});
  photo.addEventListener('error',()=>{
    const item=items[active];
    if(!item || !viewer.open || !photo.complete || !photo.hasAttribute('src'))return;
    // A preview may already be cached on a phone with a weak connection.
    // Offer it once and leave another full-size request up to the player.
    const preview=item.dataset.thumb || item.querySelector('img')?.src;
    retry.hidden=false;
    if(photo.src===item.href && preview && new URL(preview,document.baseURI).href!==item.href) {
      photo.src=preview;
      retry.textContent='Showing preview · Retry full photo';
    } else {
      photo.hidden=true;
      retry.textContent='Photo unavailable · Try again';
    }
  });
  retry.addEventListener('click',()=>{
    show(active);
    close.focus({preventScroll:true});
  });
  close.addEventListener('click',()=>viewer.close());
  prev.addEventListener('click',()=>show(active-1));
  next.addEventListener('click',()=>show(active+1));
  viewer.addEventListener('keydown',event=>{
    if(event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    show(active+(event.key==='ArrowRight'?1:-1));
  });
  photo.addEventListener('touchstart',event=>{
    swipe=event.touches.length===1?event.touches[0]:null;
  },{passive:true});
  photo.addEventListener('touchcancel',()=>{swipe=null});
  photo.addEventListener('touchend',event=>{
    if(!swipe)return;
    const dx=event.changedTouches[0].clientX-swipe.clientX;
    const dy=event.changedTouches[0].clientY-swipe.clientY;
    swipe=null;
    if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.5)show(active+(dx<0?1:-1));
  },{passive:true});
  viewer.addEventListener('close',()=>{
    swipe=null;
    photo.removeAttribute('src');
    strip.replaceChildren();
    credit.replaceChildren();
    items=[];
  });
}

watchLeagueDates();
setupLeagueDates();
window.addEventListener('pageshow',event=>{if(event.persisted)watchLeagueDates()});
document.addEventListener('visibilitychange',watchLeagueDates);
setupLeagueChannels();
setupMenu();
setupFilters();
setupDrawLinks();
setupPhotos();
refreshGallery();
