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
      <a href="#granboard" class="text-link">Play at home with GranBoard</a>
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
  <section id="granboard" class="lessons">
    <div class="section-heading"><h2>From home to league night</h2></div>
    <div class="learn-pair">
      <article><p class="frequency">At home</p><h3>Play on a GranBoard</h3>
        <p>Practice soft tip at home on a GranBoard. Connect it to the <strong>GranDarts</strong> app on your phone or tablet via Bluetooth. A free GRAN account tracks your stats and match history. Play solo, take turns with a friend or challenge someone online.</p>
        <a href="https://www.gran-darts.com/grandartsapp/app" class="text-link">Get GranDarts ${icon('out')}</a>
        <a href="https://www.gran-darts.com/granboard/compare" class="text-link">Compare boards ${icon('out')}</a>
        <h3>Try a free tournament</h3>
        <p>On <a href="https://tournament.gran-darts.com/search">GranTournament</a>, filter by <strong>Board Type</strong>. Pick 155 for the 15.5-inch GranBoard dash or 3s, or 132 for the 13.2-inch GranBoard 132. Look for a public event marked <strong>Free</strong> and check the start time and rating limits.</p>
      </article>
      <article id="ppd"><p class="frequency">At a venue</p><h3>Join a BullShooter league</h3>
        <p>Ask a <a href="bars.html?type=soft">local venue</a> if a team needs a substitute. Find out which BullShooter boards you can use for <a href="https://www.dartstoc.com/">Partners Promoting Darts (PPD)</a>. In remote leagues and Daily Remote Tournaments (DRTs), you can play opponents at other venues.</p>
        <a href="https://www.dartstoc.com/RWDTOC/LeagueSignupGrid.aspx" class="text-link">League sign-up ${icon('out')}</a>
        <a href="https://www.dartstoc.com/RWDTOC/DRTNewPlayerGuide.aspx" class="text-link">DRT guide ${icon('out')}</a>
        <a href="https://www.dartstoc.com/RWDTOC/drts.aspx" class="text-link">DRT calendar ${icon('out')}</a>
        <h3>What counts toward bigger events?</h3>
        <p>PPD remote league matches and DRTs earn All-Star ranking points. Home games on GranBoard don’t count. <a href="https://www.dartstoc.com/RWDTOC/Nationals.aspx">PPD Nationals</a> and <a href="https://www.dartstoc.com/RWDTOC/allstar.aspx">All-Star Triples</a> each have their own match or game requirements. <a href="https://www.dartstoc.com/RWDTOC/PlayerEligibilitySearch.aspx">Check your eligibility</a> before entering.</p>
      </article>
    </div>
    <details open><summary>A 21-dart Cricket warm-up at home</summary><p>Throw three darts at 20, then three at 19. Work down to 15 and finish with three at the bull. Count one point for each dart that hits its intended target. Try to beat your score out of 21 next time.</p></details>
  </section>
  <section id="ppd-stats" class="lessons">
    <div class="section-heading"><h2>Your first PPD league</h2></div>
    <p>You can <a href="https://www.dartstoc.com/PPDPlayer/RegisterNewPlayer.aspx">create a PPD account</a> and join a league before you have an average. Choose <strong>New Player</strong> if you’re starting fresh. If you’ve played for a PPD vendor, look up your existing stats first.</p>
    <details open><summary>What are the 10 BullShooter games for?</summary>
      <p><a href="https://www.bullshooterlive.com/ranking-and-skill-rating-rules/">BullShooter Live</a> calculates a skill rating after <strong>10 qualifying games</strong>. Sign in at the board and look for ranked games such as Cricket 200. Share those stats with your captain to help estimate your starting level. PPD keeps its own averages.</p>
    </details>
    <details><summary>How does my league handicap change?</summary>
      <p>A handicap can give one side a head start in points or marks. At sign-up your captain uses PPD’s <strong>Best-Known</strong> stats if available. Otherwise, use the new-player minimum or a higher estimate if you already throw above it.</p>
      <p>In a handicapped PPD remote league, your roster stats apply for the first three weeks. If you’re off the roster, your Best-Known stats apply when available. From <strong>week four</strong>, your results in that league determine your handicap. See the <a href="https://www.dartstoc.com/RWDTOC/RemoteLeagueRules.aspx">PPD league rules</a>.</p>
    </details>
    <details><summary>How do I get a Cricket average for tournaments?</summary>
      <p>Play <strong>four qualifying matches in the same league</strong>, with at least three qualifying Cricket games in each match. Another way to establish your marks per round (MPR) is to throw <strong>120 Cricket darts</strong> in no-cap DRTs. See <a href="https://www.dartstoc.com/RWDTOC/LeagueCommonQuestions.aspx">PPD’s new-player questions</a>.</p>
    </details>
    <details><summary>Can I play a DRT without a rating?</summary>
      <p>Yes. Start with a no-cap DRT. You’ll need a BullShooter account and a PPD account. Add your BullShooter player code to your PPD profile and review the <a href="https://www.dartstoc.com/RWDTOC/DRTRules.aspx">DRT registration requirements</a> before entering.</p>
      <p>A cap limits how high a player’s or team’s rating can be. Capped DRTs use your Best-Known Cricket MPR, the highest of your qualifying PPD averages. An average converted from ’01 games won’t qualify.</p>
    </details>
  </section>
  <section id="resources" class="host-info">
    <div><p class="frequency">Steel tip</p><h2>Follow the pros</h2>
      <p>Follow Luke Littler and the rest of the Professional Darts Corporation tour. Check PDCTV for highlights and live matches. Some coverage requires a subscription or depends on your location.</p>
    </div>
    <div class="host-links">
      <a href="https://www.pdc.tv/" class="text-link">PDC scores &amp; news ${icon('out')}</a>
      <a href="https://www.pdc.tv/live" class="text-link">Watch PDCTV ${icon('out')}</a>
    </div>
  </section>
</div>
${banner('Need a hand?', 'Ask a local player about equipment, practice nights or your first draw.',groupLink('Sarasota Darts group'))}`;
}
module.exports={learn};
