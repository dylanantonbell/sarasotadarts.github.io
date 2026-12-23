'use strict';

// A week means today and the next six Sarasota dates. Advance calendar days,
// not 24-hour intervals, so an out-of-town visitor sees the same dates.
const schedule=(()=>{
  const clock=typeof module==='undefined'?leagueCalendar:require('./league-calendar.js');
  const zone='America/New_York';
  const day=(date=new Date())=>date.toLocaleDateString('sv-SE',{timeZone:zone});
  function weekEnd(today){
    const date=new Date(today+'T12:00:00Z');
    date.setUTCDate(date.getUTCDate()+6);
    return day(date);
  }
  const fmt=(date,options)=>new Date(date).toLocaleString('en-US',{timeZone:zone,...options});
  const dateText=(start,year=false)=>fmt(start,{weekday:'short',month:'short',day:'numeric',year:year?'numeric':undefined});
  const time=start=>fmt(start,{hour:'numeric',minute:'2-digit'}).replace(':00','');
  const price=value=>'$'+Number(value).toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(Number(value))?0:2,maximumFractionDigits:2});
  function potText(p){
    if(p.kind==='Added money'&&!p.pot&&!p.deal&&!p.ticket)return 'Added money · Amount not listed';
    const cost=p.kind==='Super Shoot'||p.kind==='50/50 raffle'?' per ticket':' buy-in';
    return [p.kind,p.pot&&price(p.pot)+(p.kind==='Added money'?' added':' pot'),p.ticket&&price(p.ticket)+cost,p.deal].filter(Boolean).join(' · ');
  }
  function fromHost(item,venues){
    const {id,status,data:e,updated,host}=item;
    if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id)||!['scheduled','cancelled'].includes(status)||
      !Number.isFinite(Date.parse(updated))||!Array.isArray(e.pots)||!host)throw Error('Invalid host listing');
    const venue=venues.find(v=>v.id===e.venue);
    if(!venue && (e.venue!=='other'||!e.address||!e.name))throw Error('Missing venue');
    const location=venue||{name:e.name,address:e.address,map:'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(e.address)};
    const start=clock.localStart(e.date+'T'+e.time);
    const entry=Number(e.fee)?price(e.fee)+' '+e.unit:'Free';
    const fee=entry==='Free'?'Free entry':'Entry '+entry;
    const signupTime=e.signup?time(clock.localStart(e.date+'T'+e.signup)):'';
    const signup=signupTime?'Sign-up '+signupTime:'';
    const summary=[['Sign-up',signupTime],['Start',time(start)],['Entry',entry]].filter(([,value])=>value);
    const facts=[signup,fee,...e.pots.map(potText),...[e.smoking,e.age,e.access].filter(x=>x!=='Ask the venue'),e.notes].filter(Boolean);
    return {id:'event-'+id,host,updated,cancelled:status==='cancelled',title:e.title||e.kind,kind:e.kind,location,
      board:e.board,signup,fee,start,facts,summary,venue:e.venue};
  }
  function fromLeague(event,venues){
    return {...event,location:venues.find(p=>p.id===event.venue),facts:[event.detail],kind:event.league};
  }
  const matchesDraw=(e,type)=>e.kind==='Blind draw'&&(type==='all'||e.board==='Both'||e.board.toLowerCase().startsWith(type));
  function filter(events,today,mode,type='all'){
    const last=mode==='week'&&weekEnd(today);
    return events.filter(e=>{
      const date=e.start.slice(0,10);
      if(date<today)return false;
      if(mode==='week')return date<=last;
      if(mode==='draws')return matchesDraw(e,type);
      return true;
    }).sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
  }
  const link=e=>e.league?'leagues.html#'+e.id:'events.html#'+e.id;
  // The usual-night cards describe a specific board type. Only attach dated
  // listings for that draw, including any cancellation before the next draw.
  function venueDates(rows,venue,type){
    const dates=[];
    for(const e of rows){
      if(e.venue!==venue||!matchesDraw(e,type))continue;
      dates.push(e);
      if(!e.cancelled)break;
    }
    return dates;
  }
  function calendar(e,book){
    if(e.league)return clock.calendarFile(e,book);
    const {utc,icsEscape,fold}=clock;
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sarasota Darts//Calendar//EN','BEGIN:VEVENT',
      'UID:'+e.id+'@sarasotadarts.com','DTSTAMP:'+utc(new Date(e.updated)),
      'DTSTART:'+utc(new Date(e.start)),'SUMMARY:'+icsEscape(e.title+' at '+e.location.name),
      'LOCATION:'+icsEscape(e.location.name+', '+e.location.address),
      'DESCRIPTION:'+icsEscape([e.board,'Hosted by '+e.host,...e.facts].join('\n')),
      'URL:'+book.site+link(e),'END:VEVENT','END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
  }
  return {day,weekEnd,fromHost,fromLeague,filter,venueDates,link,calendar,fmt,dateText,time};
})();
if(typeof module!=='undefined')module.exports=schedule;

function setupSchedule(){
  const root=document.querySelector('[data-schedule]');
  if(!root)return;
  const mode=root.dataset.schedule,book=JSON.parse(document.querySelector('#schedule-data').textContent);
  const list=root.querySelector('.schedule-list'),message=root.querySelector('.schedule-message');
  const group=message.querySelector('a').cloneNode(true);
  const {day,weekEnd,filter,dateText,time,fmt,link}=schedule;
  const compact=mode!=='calendar';
  let hostEvents=[],leagueEvents=mode==='week'?JSON.parse(document.querySelector('#date-data').textContent).events:book.events;
  let type=document.querySelector('.event-filters [aria-pressed=true]')?.dataset.type||'all';
  let unavailable=false,loading=true,active=false,last=0,rendered='',initial=true,downloads=[];
  function elem(tag,text,cls){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  }
  function anchor(text,href,cls='text-link'){
    const a=elem('a',text,cls);a.href=href;return a;
  }
  function card(e){
    const row=elem('article',null,'listing'+(e.cancelled?' cancelled':''));
    if(!compact)row.id=e.id;
    const date=elem('time',dateText(e.start,mode!=='week'));date.dateTime=e.start;
    date.append(elem('b',(e.usualTime?'Usually ':'')+time(e.start)+(e.signup&&!e.cancelled?' start':'')));
    const body=elem('div');
    const name=e.title+(e.location?' · '+e.location.name:'');
    const title=elem('h3');
    if(compact||e.league)title.append(anchor(name,link(e),'event-name'));
    else title.textContent=name;
    const status=e.cancelled?'Cancelled':e.league?e.league:'Host confirmed';
    const subtitle=[status,e.board,e.title!==e.kind&&!e.league&&e.kind,compact&&e.location?.city].filter(Boolean);
    body.append(elem('p',subtitle.join(' · '),'frequency'),title);
    if(compact&&e.host){
      const info=[!e.cancelled&&e.signup,!e.cancelled&&e.fee,e.host].filter(Boolean);
      body.append(elem('p',info.join(' · '),'listing-info'));
    }
    if(!compact){
      if(e.location)body.append(e.location.id?anchor(e.location.address,'bars.html#'+e.location.id,'address'):elem('p',e.location.address));
      if(!e.cancelled){
        const facts=elem('ul');
        for(const line of e.facts)facts.append(elem('li',line));
        body.append(facts);
      }
      if(e.host)body.append(elem('p',e.host+' · Updated '+fmt(e.updated,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+' ET','host-note'));
    }
    const actions=elem('div',null,'listing-actions');
    if(compact){
      const details=anchor(e.cancelled?'View cancellation':'View details',link(e));
      details.setAttribute('aria-label',details.textContent+' for '+name+' on '+dateText(e.start,true));
      actions.append(details);
    }else{
      if(!e.cancelled){
        const url=URL.createObjectURL(new Blob([schedule.calendar(e,book)],{type:'text/calendar;charset=utf-8'}));
        downloads.push(url);
        const save=anchor('Add to calendar',url,'btn pale');
        save.setAttribute('aria-label','Add to calendar: '+name+' on '+dateText(e.start,true));
        save.download=e.id+'.ics';actions.append(save);
        if(e.location)actions.append(anchor('Directions',e.location.map));
      }
      if(!e.league){
        const share=elem('button','Copy link','text-link');share.type='button';
        share.addEventListener('click',async()=>{
          const url=new URL(link(e),location.href).href;
          try{await navigator.clipboard.writeText(url);share.textContent='Link copied';setTimeout(()=>share.textContent='Copy link',2200)}
          catch{window.prompt('Copy event link',url)}
        });
        actions.append(share);
      }
    }
    row.append(date,body,actions);
    return row;
  }
  function showVenueDates(rows){
    for(const box of document.querySelectorAll('.event-row .draw-dates')){
      const venue=box.closest('.event-row');
      const dates=schedule.venueDates(rows,venue.id,venue.dataset.types);
      box.hidden=!dates.length;
      box.replaceChildren(...dates.map(e=>{
        const label=(e.cancelled?'Cancelled':'Host confirmed')+' · '+dateText(e.start,true);
        return anchor(label,link(e),e.cancelled?'cancelled':'confirmed');
      }));
      const next=dates.find(e=>!e.cancelled);
      if(next){
        const facts=elem('dl',null,'facts');
        for(const [label,value] of next.summary){
          const pair=elem('div');
          pair.append(elem('dt',label),elem('dd',value));
          facts.append(pair);
        }
        box.append(facts);
      }
    }
  }
  function render(){
    const today=day();
    const dated=leagueEvents.map(e=>schedule.fromLeague(e,book.venues)).concat(hostEvents);
    const rows=filter(dated,today,mode,type);
    const key=JSON.stringify([today,rows,unavailable,loading,type]);
    if(key===rendered)return;
    rendered=key;
    downloads.forEach(url=>URL.revokeObjectURL(url));downloads=[];
    const range=mode==='week'?dateText(today+'T12:00Z')+' – '+dateText(weekEnd(today)+'T12:00Z')+' · ':'';
    message.replaceChildren();
    if(unavailable){
      message.append(range+(hostEvents.length?'Some organizer dates are unavailable. ':'Organizer dates unavailable. ')+'Check the ',group,' or call the venue.');
    }else if(loading){
      message.textContent=range+'Checking dates…';
    }else if(mode==='calendar'&&location.hash.startsWith('#event-')&&!rows.some(e=>'#'+e.id===location.hash)){
      message.textContent='That event has passed or is no longer listed.';
    }else if(!rows.length){
      message.append(range+(mode==='draws'?'No '+(type==='all'?'':type+'-tip ')+'draw dates confirmed yet. ':'No confirmed events yet. '));
      if(mode==='week')message.append(anchor('See usual draw nights','#draw-heading',''));
      else message.append('Check the ',group,'.');
    }else if(mode==='week')message.textContent=range+'Sarasota time';
    else if(mode==='draws')message.textContent='Times and fees below apply to the dates shown.';
    message.hidden=!message.textContent;
    list.replaceChildren(...(mode==='week'?rows.slice(0,4):rows).map(card));
    if(mode==='draws')showVenueDates(rows);
    if(mode==='week'&&rows.length>4)list.append(anchor('All '+rows.length+' events this week','events.html'));
    if(!loading&&initial){
      if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'});
      initial=false;
    }
  }
  async function get(url){
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),9000);
    try{
      const r=await fetch(url,{cache:'no-cache',credentials:'omit',signal:ctrl.signal});
      if(!r.ok)throw Error('Calendar unavailable');
      return await r.json();
    }finally{clearTimeout(timer)}
  }
  async function refresh(){
    if(document.hidden||active||Date.now()-last<30000)return;
    active=true;
    const [feed,dates]=await Promise.allSettled([get(book.portal+'api/events'),mode==='calendar'?get('league-dates.json'):null]);
    hostEvents=[];
    unavailable=!Array.isArray(feed.value?.events);
    if(!unavailable)for(const item of feed.value.events){
      try{hostEvents.push(schedule.fromHost(item,book.venues))}
      catch{unavailable=true}
    }
    if(dates.value){
      try{leagueEvents=leagueCalendar.prepare(dates.value,book.venues)}catch{/* Keep the last valid league notices. */}
    }
    loading=false;last=Date.now();active=false;render();
  }
  document.querySelector('.event-filters')?.addEventListener('resultschange',event=>{type=event.detail.type;render()});
  if(mode==='week')document.querySelector('#date-data').addEventListener('dateschange',event=>{leagueEvents=event.detail;render()});
  if(mode==='calendar')window.addEventListener('hashchange',()=>{rendered='';render()});
  render();
  if(location.protocol==='file:'){loading=false;unavailable=true;render();return}
  refresh();
  setInterval(()=>{if(!document.hidden){render();if(Date.now()-last>120000)refresh()}},30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();refresh()}});
  window.addEventListener('pageshow',e=>{if(e.persisted){render();refresh()}});
}
if(typeof document!=='undefined')setupSchedule();
