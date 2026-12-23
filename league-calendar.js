'use strict';

// The static build and browsers use the same renderer. Only the date list
// changes between builds. Addresses and icons come from the published site.
const leagueCalendar=(()=>{
  const zone='America/New_York';
  const format=(event,opts)=>new Date(event.start).toLocaleString('en-US',{timeZone:zone,...opts});
  const day=event=>event.start.slice(0,10);
  const time=event=>format(event,{hour:'numeric',minute:'2-digit'}).replace(':00','');
  const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const filename=e=>`${e.league.toLowerCase()}-${e.id}.ics`;
  const utc=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');

  // Accept Sarasota wall time. Require an explicit offset for a repeated
  // hour during fall-back and reject nonexistent times during spring-forward.
  function localStart(value) {
    const match=/^(\d{4}-\d\d-\d\dT\d\d:\d\d)(?::00)?(-0[45]:00)?$/.exec(value);
    if(!match)throw Error('Use YYYY-MM-DDTHH:mm for the Sarasota start time');
    const options=match[2]?[match[2]]:['-04:00','-05:00'];
    const candidates=options.map(offset=>match[1]+':00'+offset).filter(start=>{
      const date=new Date(start);
      return Number.isFinite(date.valueOf()) &&
        date.toLocaleDateString('sv-SE',{timeZone:zone})===start.slice(0,10) &&
        date.toLocaleTimeString('en-GB',{timeZone:zone})===start.slice(11,19);
    });
    if(candidates.length!==1)throw Error('Invalid or ambiguous Sarasota time '+value);
    return candidates[0];
  }
  function prepare(list,venues) {
    if(!Array.isArray(list))throw Error('Expected an array of league dates');
    const ids=new Set();
    return list.map(row=>{
      if(!row || !['TDLS','MDLS'].includes(row.league))throw Error('Choose TDLS or MDLS');
      const {id,league,title,venue,short,detail,usualTime}=row;
      if(typeof id!=='string'|| !/^[a-z0-9-]*\d[a-z0-9-]*$/.test(id)||ids.has(id))throw Error('Use a unique ID containing a year');
      ids.add(id);
      if(![title,short||title,detail].every(s=>typeof s==='string'&&s.trim()))throw Error('Incomplete event '+id);
      if(venue && !venues.some(p=>p.id===venue))throw Error('Unknown venue '+venue);
      return {id,league,title,short:short||title,start:localStart(row.start),venue,detail,usualTime:usualTime===true};
    }).sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
  }

  const icsEscape=s=>s.replaceAll('\\','\\\\').replaceAll(',','\\,').replaceAll(';','\\;').replace(/\r\n?|\n/g,'\\n');
  function fold(s) {
    const lines=[],encoder=new TextEncoder();
    let line='',bytes=0;
    for(const ch of s) {
      const size=encoder.encode(ch).length;
      if(bytes+size>75){lines.push(line);line=' ';bytes=1}
      line+=ch;
      bytes+=size;
    }
    return [...lines,line].join('\r\n');
  }
  function calendarFile(e,book,stamp=utc(new Date())) {
    const p=book.venues.find(v=>v.id===e.venue);
    const title=e.title.startsWith(e.league)?e.title:e.league+' '+e.title;
    const description=(e.usualTime?time(e)+' is the usual start time. ':'')+e.detail;
    const fields=[
      'BEGIN:VCALENDAR','VERSION:2.0',`PRODID:-//Sarasota Darts//${e.league}//EN`,'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',`UID:${e.league.toLowerCase()}-${e.id}@sarasotadarts.com`,`DTSTAMP:${stamp}`,
      `DTSTART:${utc(new Date(e.start))}`,`SUMMARY:${icsEscape(title)}`,`DESCRIPTION:${icsEscape(description)}`,
      ...(p?[`LOCATION:${icsEscape(p.name+', '+p.address)}`]:[]),
      `URL:${book.site}leagues.html#${e.id}`,'END:VEVENT','END:VCALENDAR'
    ];
    return fields.map(fold).join('\r\n')+'\r\n';
  }

  function heading(events) {
    return new Set(events.map(e=>e.league)).size===1?events[0].league+' dates':'League dates';
  }
  function strip(events) {
    const mixed=heading(events)==='League dates';
    return events.map(e=>`<span data-until="${day(e)}"><time datetime="${e.start}">${format(e,{month:'short',day:'numeric'})}</time> ${mixed?e.league+' · ':''}${esc(e.short)}</span>`).join('\n      ');
  }
  function rows(events,book,hrefFor=filename) {
    const mixed=heading(events)==='League dates';
    return events.map(e=>{
      const p=book.venues.find(v=>v.id===e.venue);
      const place=p?`<p><a href="bars.html#${esc(p.id)}">${esc(p.name)}</a> · ${esc(p.location)}</p>`:'';
      const map=p?`<a class="text-link" href="${esc(p.map)}" aria-label="Directions to ${esc(p.name)}">${book.route}Directions</a>`:'';
      return `<article class="date-row" id="${e.id}" data-until="${day(e)}">
          <time class="month-day" datetime="${e.start}" aria-label="${format(e,{dateStyle:'full'})}">${format(e,{month:'short'})}<b>${format(e,{day:'numeric'})}</b></time>
          <div class="date-copy">
            <p class="frequency">${mixed?e.league+' · ':''}${format(e,{weekday:'long',month:'short',day:'numeric',year:'numeric'})} · ${e.usualTime?'Usual start ':''}<span>${time(e)}</span></p>
            <h3>${esc(e.title)}</h3>
            ${place}<p>${esc(e.detail)}</p>
          </div>
          <div class="date-actions">
            ${map}
            <a class="btn pale" download="${filename(e)}" href="${esc(hrefFor(e))}" aria-label="Add ${esc(e.title)} to calendar">${book.calendar}Add to calendar</a>
          </div>
        </article>`;
    }).join('\n      ');
  }
  return {prepare,filename,calendarFile,heading,strip,rows,localStart,fold,icsEscape,utc};
})();
if(typeof module!=='undefined')module.exports=leagueCalendar;
