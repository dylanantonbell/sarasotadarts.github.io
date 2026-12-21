const {esc,icon,thumb,boardType}=require('./parts.cjs');
const photos=require('../gallery-data.json');
const order={'Boards':0,'Soft tip':0,'Steel tip':0,'Entrance':1,'Outside':2,'In play':3,'Wall':4,'Inside':5,'Room':6,'Bar':7,'Earlier':20};

// One record supplies the gallery, venue listing and draw. Keep alternate
// views out of the initial image requests on long directory pages.
function album(venue) {
  const items=photos.filter(item=>item.venue===venue.id);
  if(!items.length)throw Error(`No photos for ${venue.id}`);
  return items.sort((a,b)=>Number(!!b.cover)-Number(!!a.cover) || (order[a.view]??10)-(order[b.view]??10));
}

function photoAttrs(item) {
  const fields=['caption','view','credit','source','venue'].filter(key=>item[key])
    .map(key=>`data-${key}="${esc(item[key])}"`).join(' ');
  return `href="${esc(item.image)}" data-photo ${fields}`;
}

function venueImage(venue,draw=false) {
  const [first,...others]=album(venue);
  const count=others.length+1;
  const label=count===1?'View photo':`${count} photos`;
  const views=[first,...others].map(item=>item.view).join(', ');
  return `<div class="${draw?'event-photo':'directory-image'}" data-album="${esc(venue.name)}">
        <a class="album-cover" ${photoAttrs(first)} aria-label="View ${count===1?'photo':label} of ${esc(venue.name)} — ${esc(views)}" title="${esc(views)}">
          <img src="${esc(thumb(first.image))}" alt="${esc(first.caption)}" loading="lazy" decoding="async">
          ${draw?boardType(venue.draw.type):''}
          <span class="photo-count">${icon('photo')}${label}</span>
        </a>
        ${others.map(item=>`<a hidden ${photoAttrs(item)} data-thumb="${esc(thumb(item.image))}">${esc(item.view)}</a>`).join('\n        ')}
      </div>`;
}

function drawCover(venue) {
  const [cover]=album(venue);
  return `<div class="cover">
      <img src="${esc(thumb(cover.image))}" alt="" loading="lazy" decoding="async">
      ${boardType(venue.draw.type)}
    </div>`;
}

function lightbox() {
  return `<dialog id="viewer" aria-label="Photo viewer">
  <div class="viewer-shell">
    <button class="viewer-close" type="button" aria-label="Close photo" autofocus>${icon('close')}</button>
    <button class="viewer-prev" type="button" aria-label="Previous photo">${icon('chevron')}</button>
    <figure>
      <div class="viewer-stage"><img alt=""></div>
      <figcaption aria-live="polite" aria-atomic="true">
        <strong class="viewer-title"></strong>
        <span class="viewer-caption"></span>
        <span class="viewer-credit"></span>
        <button type="button" class="viewer-retry" hidden>Retry full photo</button>
        <a class="viewer-place" hidden>${icon('pin')}Board counts &amp; directions ${icon('arrow')}</a>
      </figcaption>
    </figure>
    <button class="viewer-next" type="button" aria-label="Next photo">${icon('chevron')}</button>
    <div class="viewer-strip" role="group" aria-label="Choose a venue photo" hidden></div>
  </div>
</dialog>`;
}
module.exports={photos,album,photoAttrs,venueImage,drawCover,lightbox};
