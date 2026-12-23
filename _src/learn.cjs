const {intro,icon,img,banner,groupLink}=require('./parts.cjs');
// A close-up of the 20, with adjacent 5 and 1 for orientation.
function scoring(){
  const sector=(r,fill)=>`<path fill="${fill}" d="M0 0 L${-r*.15643} ${-r*.98769} A${r} ${r} 0 0 1 ${r*.15643} ${-r*.98769} Z"/>`;
  const wedges=[5,20,1].map((n,i)=>{
    const page=i===1?'#202526':'#fff1d5',ring=i===1?'#c63641':'#087452';
    return `<g transform="rotate(${18*(i-1)})">
      ${sector(165,ring)}${sector(155,page)}${sector(105,ring)}${sector(95,page)}
      <text y="-172" fill="white" stroke="none" text-anchor="middle" font-size="19">${n}</text>
    </g>`;
  }).join('');
  const labels=[[98,44,44,'Double','40'],[98,73,73,'Single','20'],[98,104,104,'Triple','60'],[109,199,164,'Outer bull','25'],[98,204,205,'Bullseye','50']];
  return `<figure class="scoring">
    <svg viewBox="0 0 360 230" role="img" aria-label="The 20 wedge. Double 20 scores 40 on the outer ring. A single scores 20. Triple 20 scores 60 on the inner ring. The outer bull scores 25 and the bullseye 50.">
      <g transform="translate(98 204)" stroke="#c6c6b7" stroke-width="1">
        ${wedges}<circle r="16" fill="#087452"/><circle r="7" fill="#c63641"/>
      </g>
      ${labels.map(([x,y,end,title,value])=>`<path d="M${x} ${y} H147 L189 ${end} H200" stroke="#082b26" fill="none" stroke-width="4"/>
        <path d="M${x} ${y} H147 L189 ${end} H200" stroke="#ffdf83" fill="none" stroke-width="1.6"/>
        <circle cx="${x}" cy="${y}" r="3.4" fill="#ffdf83" stroke="#082b26"/>
        <text x="210" y="${end+5}" fill="white">${title}</text><text x="340" y="${end+5}" fill="#ffdf83" text-anchor="end">${value}</text>`).join('')}
    </svg>
    <figcaption><h3>Reading the board</h3>
      <p>Look for the 20 at the top. Both wide black areas score 20. The thin outer ring doubles it to 40. The thin inner ring triples it to 60, the most you can score with one dart.</p>
      <p>In steel tip, the outer bull scores 25 and the center scores 50. Some electronic games count both as 50. Check the settings before you play.</p>
    </figcaption>
  </figure>`;
}
function learn(){
  return `${intro('New to darts?', 'You can start with three darts and a friend, or come to a blind draw on your own. Here’s how to pick a board and play your first game.', 'A local player’s guide')}
<div class="wrap block learn">
  <div class="section-heading"><h2>Pick a board</h2><a href="bars.html?map=1#map" class="text-link">${icon('pin')}Venue map</a></div>
  <div class="learn-pair">
    <article>
      <figure>${img('venues/ice-house-players.webp','Players taking turns along the wall of steel-tip boards at Ice House Pub')}<figcaption>Ice House Pub · Punta Gorda</figcaption></figure>
      <h3>Steel tip</h3>
      <p>Metal points stick in a bristle board. You or a scorekeeper record the points on a scoreboard, paper or a tablet. Ask someone to walk you through your first turn.</p>
      <a href="bars.html?type=steel" class="text-link">Find steel-tip boards ${icon('arrow')}</a>
    </article>
    <article>
      <figure>${img('blind-draws/fanaticssofttip.png','Players at the BullShooter boards at Fanatics in Bradenton')}<figcaption>Fanatics · Bradenton</figcaption></figure>
      <h3>Soft tip</h3>
      <p>Plastic tips fit the holes in an electronic board. The machine keeps score. Bring spare tips and ask how much each game costs before you start.</p>
      <a href="bars.html?type=soft" class="text-link">Find soft-tip boards ${icon('arrow')}</a>
    </article>
  </div>
  <section id="first-night" class="lessons">
    <div class="section-heading"><h2>Your first night out</h2></div>
    <div class="grid-three">
      <div><h3>Just want to practice?</h3><p><a href="bars.html">Call the venue</a> to ask when boards are free, whether they lend darts and if there’s a guest policy. Bring a set of three matching darts if you have one.</p></div>
      <div><h3>Going solo?</h3><p>At a <a href="blinddraws.html">blind draw</a>, the host pairs players at random. Arrive before sign-up, introduce yourself and ask which games you’ll play. You can skip optional pots.</p></div>
      <div><h3>Looking for a team?</h3><p>Tell the <a href="contact.html#updates">Sarasota Darts group</a> your preferred nights and board type. Ask to substitute if you want to try a <a href="leagues.html">league</a> before joining a team.</p></div>
    </div>
  </section>
  <section class="lessons" id="games">
    <div class="section-heading"><h2>How to play</h2></div>
    <p>Stand behind the throw line, also called the oche. Take up to three throws per turn. Add the points from all three darts to get your score for the turn.</p>
    ${scoring()}
    <details open><summary>501 · Count down to zero</summary><p>Start at 501 and subtract each turn’s score. In double-out games, hit exactly zero with a double. With 40 left, aim for double 20. If you go below zero, leave one or reach zero without a double, your turn ends and your score returns to what it was before that turn. Check the finish rule before you play.</p></details>
    <details><summary>Cricket · Close the numbers</summary><p>In standard Cricket, hit 20 through 15 and the bull three times each, in any order. A double counts twice and a triple three times. Once you close a number, more hits on it score points until your opponent closes it too. Close all seven targets with at least as many points as your opponent to win.</p></details>
    <details><summary>Etiquette at the line</summary><p>Wait until the lane is clear. Stay behind the thrower, keep quiet while they aim and let them collect their darts. Check your score before pulling your own darts. Ask your partner if they’d like advice before offering it.</p></details>
    <details><summary>What are side pots and Super Shoot?</summary><p>The entry fee gets you into the draw. Added money increases the prize pool. Side pots are optional contests. A high out rewards a big finish, while a mystery out uses a drawn target. A 50/50 raffle splits ticket proceeds. Super Shoot rules and ticket prices vary by host. Check the <a href="events.html">event listing</a> or ask before buying in.</p></details>
    <details><summary>A quick practice game</summary><p>Start on 1. Each time you hit your target, move to the next number. Work up to 20, then finish on the bull. Count your turns and try to beat your total next time.</p></details>
    <details><summary>Setting up a steel-tip board at home</summary><p>Hang the board with 20 at the top and the center of the bull 5 ft 8 in above the floor. Find the spot on the floor directly below the front of the board. Measure 7 ft 9¼ in straight out from there to mark your throw line.</p></details>
  </section>
  <section id="resources" class="lessons">
    <div class="section-heading"><h2>Watch or play online</h2></div>
    <div class="learn-pair">
      <article><p class="frequency">Steel tip</p><h3>Follow the pros</h3>
        <p>Follow Luke Littler and the rest of the Professional Darts Corporation tour. Check PDCTV for highlights and live matches. Some coverage requires a subscription or depends on your location.</p>
        <a href="https://www.pdc.tv/" class="text-link">PDC scores &amp; news ${icon('out')}</a>
        <a href="https://www.pdc.tv/live" class="text-link">Watch PDCTV ${icon('out')}</a>
      </article>
      <article id="ppd"><p class="frequency">Soft tip</p><h3>Partners Promoting Darts</h3>
        <p><a href="https://www.dartstoc.com/">PPD</a> offers remote leagues and Daily Remote Tournaments (DRTs). Ask the venue whether its BullShooter board is eligible for your event. Check the player guide before registering.</p>
        <a href="https://www.dartstoc.com/RWDTOC/LeagueSignupGrid.aspx" class="text-link">League sign-up ${icon('out')}</a>
        <a href="https://www.dartstoc.com/RWDTOC/DRTNewPlayerGuide.aspx" class="text-link">DRT guide ${icon('out')}</a>
        <a href="https://www.dartstoc.com/RWDTOC/drts.aspx" class="text-link">DRT calendar ${icon('out')}</a>
      </article>
    </div>
  </section>
</div>
${banner('Need a hand?', 'Ask a local player about equipment, practice nights or your first draw.',groupLink('Sarasota Darts group'))}`;
}
module.exports={learn};
