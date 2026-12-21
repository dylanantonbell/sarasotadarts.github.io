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
  for(const event of events)event.hidden = event.dataset.until<today;
  calendar.hidden = events.every(event=>event.hidden);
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
  const abbreviations = {road:'rd',street:'st',avenue:'ave',drive:'dr',trail:'trl',boulevard:'blvd',parkway:'pkwy'};
  const normalize = value => value.toLowerCase()
    .replace(/eight\s*ball/g,'8ball').replace(/['’]/g,'')
    .replace(/\b(road|street|avenue|drive|trail|boulevard|parkway)\b/g,word=>abbreviations[word])
    .replace(/[^a-z0-9]+/g,' ').trim();
  const searchText = rows.map(row=>normalize(row.dataset.search || '').replaceAll(' ',''));
  let type = 'all';
  controls.hidden=false;
  function update(writeURL=true) {
    const terms = normalize(query?.value || '').split(' ');
    let visible = 0, steel = 0, soft = 0;
    for (const button of types) button.setAttribute('aria-pressed',String(button.dataset.type===type));
    for (const [index,row] of rows.entries()) {
      const matchesType = type === 'all' || row.dataset.types.split(' ').includes(type);
      const matchesPlace = !directory || (
        terms.every(term=>searchText[index].includes(term)) &&
        (!city.value || city.value === row.dataset.city) &&
        (!draw.checked || row.dataset.draw === 'true')
      );
      row.hidden = !(matchesType && matchesPlace);
      if(!row.hidden && directory) {
        visible++;
        steel+=Number(row.dataset.steel);
        soft+=Number(row.dataset.soft);
      }
    }
    if(directory) {
      const totals = [`${visible} ${visible===1?'venue':'venues'}`];
      if(steel && type!=='soft')totals.push(`${steel} steel tip`);
      if(soft && type!=='steel')totals.push(`${soft} soft tip`);
      count.textContent = totals.join(' · ');
      clear.hidden = !query.value && !city.value && !draw.checked && type === 'all';
      empty.hidden = visible>0;
    }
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
      item.image===cards[i].getAttribute('href') && item.title===cards[i].lastElementChild.textContent &&
      item.caption===cards[i].dataset.caption))continue;
    const images = new Map(cards.map(card=>[card.getAttribute('href'),card.querySelector('img').getAttribute('src')]));
    const fresh = group.map(item=>{
      const card = template.cloneNode(true);
      card.href = item.image;
      card.dataset.caption = item.caption;
      card.querySelector('img').src = images.get(item.image) || item.image;
      card.lastElementChild.textContent = item.title;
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
  const photo = viewer.querySelector('img');
  const text = viewer.querySelector('figcaption');
  const prev = viewer.querySelector('.viewer-prev');
  const next = viewer.querySelector('.viewer-next');
  const close = viewer.querySelector('.viewer-close');
  let items=[], active=0;
  function show(index) {
    active = (index+items.length)%items.length;
    const item = items[active];
    photo.alt=item.querySelector('img').alt || item.textContent.trim();
    photo.src=item.href;
    text.textContent=`${item.dataset.caption} (${active+1} of ${items.length})`;
    prev.hidden=next.hidden=items.length<2;
  }
  document.addEventListener('click',event=>{
    const link = event.target.closest('[data-photo]');
    if(!link)return;
    if(event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)return;
    event.preventDefault();
    items=Array.from(document.querySelectorAll('[data-photo]')).filter(a=>!a.closest('[hidden]'));
    show(items.indexOf(link));
    viewer.showModal();
  });
  viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close()});
  close.addEventListener('click',()=>viewer.close());
  prev.addEventListener('click',()=>show(active-1));
  next.addEventListener('click',()=>show(active+1));
  viewer.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft')show(active-1);
    if(event.key==='ArrowRight')show(active+1);
  });
  viewer.addEventListener('close',()=>{
    photo.removeAttribute('src');
    text.textContent='';
  });
}

showLeagueDates();
window.addEventListener('pageshow',event=>{if(event.persisted)showLeagueDates()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)showLeagueDates()});
setupMenu();
setupFilters();
setupDrawLinks();
setupPhotos();
refreshGallery();
