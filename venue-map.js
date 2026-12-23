'use strict';

(()=>{
  const toggle=document.querySelector('#map-toggle');
  if(!toggle||!window.L)return;
  const section=document.querySelector('#map'),preview=section.querySelector('.pin-preview');
  const jump=section.querySelector('select'),failure=section.querySelector('.map-error');
  const places=Array.from(document.querySelectorAll('.venue-row'),row=>({
    row,id:row.id,name:row.querySelector('h2').textContent,
    point:L.latLng(...row.dataset.point.split(',').map(Number)),
    type:row.dataset.types.includes('both')?'both':row.dataset.types
  }));
  let map,markers,selected,visible=[],show=new URLSearchParams(location.search).get('map')==='1'||location.hash==='#map';
  function choose(place){
    selected=place;
    jump.value=place.id;
    const {row}=place;
    const photo=row.querySelector('.directory-image').cloneNode(true);
    photo.querySelector('img').loading='eager';
    const title=document.createElement('h3');
    const name=document.createElement('a');
    name.textContent=place.name;name.href='#'+place.id;
    title.append(name);
    const body=document.createElement('div');
    body.append(title,row.querySelector('.street').cloneNode(true),row.querySelector('.equipment').cloneNode(true),row.querySelector('.row-actions').cloneNode(true));
    preview.replaceChildren(photo,body);
    markers.eachLayer(marker=>{
      const el=marker.getElement();
      if(el)el.classList.toggle('chosen',el.dataset.venue===place.id);
    });
  }
  function fit(items=visible,limit=15){
    if(!items.length)return;
    map.fitBounds(items.map(p=>p.point),{paddingTopLeft:[53,45],paddingBottomRight:[36,42],maxZoom:limit,animate:false});
  }
  // Combine points whose hit areas would overlap. Recheck after every merge
  // because its centroid may move closer to another group.
  function paint(){
    markers.clearLayers();
    const groups=visible.map(p=>({point:p.point,items:[p]}));
    let pair;
    do{
      pair=null;
      let nearest=44;
      groups.forEach((a,i)=>groups.slice(i+1).forEach((b,j)=>{
        const d=map.project(a.point).distanceTo(map.project(b.point));
        if(d<nearest){pair=[i,i+1+j];nearest=d}
      }));
      if(pair){
        const target=groups[pair[0]],other=groups.splice(pair[1],1)[0];
        target.items.push(...other.items);
        target.point=L.latLngBounds(target.items.map(p=>p.point)).getCenter();
      }
    }while(pair);
    for(const {point,items} of groups){
      const place=items[0],many=items.length>1;
      const title=many?'Zoom to '+items.length+' venues near '+place.row.dataset.city+' — '+items.map(p=>p.name).join(', '):place.name;
      const icon=L.divIcon({
        html:many?'<span>'+items.length+'</span>':place.row.querySelector('.tags svg').outerHTML,
        className:'dart-pin '+(many?'pin-group':place.type),iconSize:[38,38],iconAnchor:[19,19]
      });
      const marker=L.marker(point,{icon,title,keyboard:true,riseOnHover:true}).addTo(markers);
      const el=marker.getElement();
      el.setAttribute('aria-label',title);
      if(many){
        marker.on('click',()=>fit(items,18));
      }else{
        el.dataset.venue=place.id;
        el.classList.toggle('chosen',place===selected);
        const display=()=>choose(place);
        marker.on('mouseover',display);
        marker.on('click',()=>{
          display();
          if(matchMedia('(max-width:880px)').matches && preview.getBoundingClientRect().bottom>innerHeight)preview.scrollIntoView({block:'nearest'});
        });
        el.addEventListener('focus',display);
      }
      el.addEventListener('keydown',event=>{
        if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();marker.fire('click')}
      });
    }
  }
  function start(){
    map=L.map('map-canvas',{scrollWheelZoom:false,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false,minZoom:8,maxZoom:18});
    const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom:19
    }).addTo(map);
    tiles.on('tileerror',()=>failure.hidden=false);
    tiles.on('load',()=>{if(section.querySelector('.leaflet-tile-loaded'))failure.hidden=true});
    markers=L.layerGroup().addTo(map);
    map.whenReady(()=>map.on('zoomend',paint));
    if(window.ResizeObserver)new ResizeObserver(()=>{if(!section.hidden)map.invalidateSize()}).observe(section.querySelector('#map-canvas'));
  }
  function refresh(){
    visible=places.filter(p=>!p.row.hidden);
    section.hidden=!show||!visible.length;
    toggle.hidden=!visible.length;
    toggle.setAttribute('aria-expanded',String(!section.hidden));
    toggle.querySelector('span').textContent=show?'Hide map':'Show map';
    if(section.hidden)return;
    if(!map)start();
    map.invalidateSize();
    jump.replaceChildren(new Option('Zoom to a venue',''),...visible.map(p=>new Option(p.name,p.id)));
    choose(visible.includes(selected)?selected:visible[0]);
    if(visible.length>1)jump.value='';
    fit();paint();
  }
  function write(){
    if(location.protocol==='file:')return;
    const url=new URL(location.href);
    if(show)url.searchParams.set('map','1');else url.searchParams.delete('map');
    url.hash='';
    history.replaceState(null,'',url);
  }
  toggle.addEventListener('click',()=>{
    show=!show;refresh();write();
    if(show)toggle.scrollIntoView({block:'start'});
  });
  jump.addEventListener('change',()=>{
    if(!jump.value){fit();return}
    choose(visible.find(p=>p.id===jump.value));
    map.setView(selected.point,16,{animate:false});
  });
  section.querySelector('#map-reset').addEventListener('click',()=>{jump.value='';fit()});
  document.querySelector('.directory-tools').addEventListener('resultschange',refresh);
  refresh();
  if(location.hash==='#map')section.scrollIntoView();
})();
