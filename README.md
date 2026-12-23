# Sarasota Darts

[www.sarasotadarts.com](https://www.sarasotadarts.com/) is a community guide to darts along Florida’s Gulf Coast. Players can search the [venue directory](https://www.sarasotadarts.com/bars.html), check [blind draws](https://www.sarasotadarts.com/blinddraws.html) and [join a league](https://www.sarasotadarts.com/leagues.html).

## Updating the site

The site runs on GitHub Pages. The HTML and sitemap are generated locally. Use Node.js 22 or 24 for the commands below. No package installation is needed.

| To change | Edit |
| --- | --- |
| Venue, board count, address, phone or draw | [`_src/venues.json`](_src/venues.json) |
| Map coordinates and pin interactions | [`_src/locations.cjs`](_src/locations.cjs) and [`venue-map.js`](venue-map.js) |
| Beginner’s guide and player resources | [`_src/learn.cjs`](_src/learn.cjs) |
| Event calendar, organizer instructions and seven-day homepage list | [`_src/schedule.cjs`](_src/schedule.cjs) and [`events.js`](events.js) |
| Shops and TDLS State Team sponsors | [`_src/places.cjs`](_src/places.cjs) |
| TDLS standings and snapshot date | [`_src/standings.json`](_src/standings.json) |
| Confirmed TDLS or MDLS parties, opening nights and other notices | [`league-dates.json`](league-dates.json) |
| Public DartConnect channels and archived season links | [`_src/tdls.cjs`](_src/tdls.cjs) |
| League contacts, photo gallery template, shops, sponsors or disclaimer | [`_src/community.cjs`](_src/community.cjs) |
| Homepage, directory and draw layouts | [`_src/play.cjs`](_src/play.cjs) |
| Navigation, footer, Facebook link and shared markup | [`_src/parts.cjs`](_src/parts.cjs) |
| Page titles and descriptions | [`_src/build.cjs`](_src/build.cjs) |
| Appearance or interactive behavior | [`style.css`](style.css) and [`site.js`](site.js) |
| Gallery photos, credits, venue albums and covers | [`gallery-data.json`](gallery-data.json) and [`_src/photos.cjs`](_src/photos.cjs) |
| Search data, site icons and link previews | [`_src/search.cjs`](_src/search.cjs), [`_src/parts.cjs`](_src/parts.cjs) and [`site.webmanifest`](site.webmanifest) |

The public pages read a change to `league-dates.json` directly. For other changes, or to refresh the static copy of the dates, run these commands from the repository folder.

```sh
node _src/build.cjs
node _src/check.cjs
git diff --check
git status --short
```

Open `index.html` to review the site locally. For sharing buttons and live gallery updates, preview through a local HTTP server. Commit the data, images, source files and generated pages together. A push to `main` publishes the site. Check the public pages after GitHub Pages finishes building.

The checker verifies page generation, JavaScript syntax, local files and fragments, board counts, draw types, phone numbers, directions, gallery credits, date expiry, calendar files, search data, icons and sitemap coverage. Open third-party links in a browser to check their current content.

## Venues and draws

- Keep each venue’s `id` stable. Players share URLs such as [Post 266](https://www.sarasotadarts.com/blinddraws.html#post-266). Use a different ID for each branch of a pub.
- Use the street and unit number, city, ZIP and a ten-digit phone formatted as `941-555-0100`. The same fields supply directions, search and tap-to-call links.
- Enter the number of bristle boards as `steel` and electronic boards as `soft`. Omit a type when there are none. Counts update on the homepage and with the directory filters. Use `aliases` for neighborhoods and familiar alternate names.
- A venue with a `draw` appears on the blind draws page. Confirm the board type, frequency, times, entry and extras with the host. Schedules at 8-Ball and Post 266 can change. Avoid calculating future dates from a typical two-week interval.
- Players can search by board type, venue, address, draw night or named host. With **Blind draws only** on, Steel tip and Soft tip refer to the draw itself. **Both** still means the venue has both kinds of boards.
- The three featured draws on the homepage come from `featured` in `_src/play.cjs`. Update that selection before removing a featured venue or its draw.
- For closures, move historical gallery photos to `Archive`, remove `venue` and `cover` from them, then remove the venue from the active list. Check any associated events first.
- Use the [Sarasota Darts group](https://www.facebook.com/groups/1084653745684918/) for announcements and contact. Publish personal contact details only with permission. When updating results, include the season and the date of the standings.

## Schedules and announcements

### Posting a blind draw or tournament

The [one-page host guide](docs/sarasota-darts-host-guide.pdf) is safe to share with organizers. It contains no private links.

1. Ask the organizer to send their public name and venue to a [Facebook group](https://www.facebook.com/groups/1084653745684918/) admin privately. There is no automatic approval email.
2. The owner opens [Organizer access](https://sarasota-darts-events.immenselarch16.chatgpt.site/admin) on a phone or computer, signs in with the owner’s ChatGPT account, and selects the host’s venues. Allow a custom address only for a host who needs it.
3. Choose **Create private link**, copy it immediately and send it to that host privately. Anyone who has it can edit that organizer’s events. **Replace link** invalidates an old link and preserves dates. **Revoke access** disables posting and hides that host’s listings.
4. The host opens their saved link, picks a date, previews the listing and publishes it. **Copy to new date** is a shortcut for the next confirmed draw. Recheck the pot totals each time. Hosts can also edit, cancel and reopen dates. They need neither a GitHub account nor a ChatGPT account.
5. Share the public [calendar](https://www.sarasotadarts.com/events.html) or a public event link. Keep organizer links out of group posts, screenshots, and this repository. An imported calendar file is a snapshot, so check the site again on the day.

GitHub Pages reads the organizer service’s public events and combines them with league announcements. The separate Sarasota Darts organizer project handles access, validation and storage. Keep the venue IDs in its `app/venues.json` synchronized with this directory. To change the service URL, edit the portal URL in `_src/schedule.cjs` and update the owner guide.

The homepage covers today through the next six dates in Sarasota time, with up to four listings and a link to the rest. Events stay up through the end of their local date. A cancellation remains visible until then. Typical draw nights are reference information only. The site never infers a confirmed date from a recurring schedule.

On Blind Draws, each usual-night card links to the next host listing for that venue and board type. The listing supplies its own sign-up time, start and entry fee. Earlier cancellations stay visible. With no matching listing, the card shows its usual schedule. The venue directory also accepts host names in search.

When revising the beginner’s guide, check the [BullShooter rating rules](https://www.bullshooterlive.com/ranking-and-skill-rating-rules/), [PPD league rules](https://www.dartstoc.com/RWDTOC/RemoteLeagueRules.aspx) and [DRT rules](https://www.dartstoc.com/RWDTOC/DRTRules.aspx) separately. A board rating, a league handicap, tournament caps and All-Star points serve different purposes.

### League announcements

The [TDLS](https://tv.dartconnect.com/league/TuesDLS) and [MDLS](https://tv.dartconnect.com/league/MDLS) buttons open the leagues’ current public DartConnect channels on demand. The links work across seasons. Look for **Season Schedule** once the league publishes it. An empty channel between seasons is normal. The Fall 2026 direct links and standings snapshot are in the archive. No league credentials belong in the repository.

### Announce a party or opening night

1. Confirm the date with the organizer. The [Facebook group](https://www.facebook.com/groups/1084653745684918/) is a separate announcements channel. Its posts are not imported.
2. [Edit the date list on GitHub](https://github.com/dylanantonbell/sarasotadarts.github.io/edit/main/league-dates.json). Copy an existing entry inside the square brackets. Separate entries with a comma. Keep IDs stable if you are correcting an event.
3. Choose `TDLS` or `MDLS` for `league`. Set a unique `id` such as `summer-2027-party`. Use lowercase letters, digits and hyphens. Give the event a full `title`, a brief `short` label for the homepage, a local `start` in `YYYY-MM-DDTHH:mm` format and a `detail` for the calendar. For 6 p.m. on January 9, 2027, use `2027-01-09T18:00`. The site handles Sarasota daylight saving time.
4. For a fixed location, use a `venue` ID from [the venue list](_src/venues.json). For a traveling match, omit the venue and explain how to confirm the location in `detail`. The public page and calendar both show this note. Add `"usualTime": true` for a typical start time.
5. Commit the date list to `main`. After GitHub Pages publishes it, check the [homepage](https://www.sarasotadarts.com/) and [Leagues](https://www.sarasotadarts.com/leagues.html). Test the calendar download. Existing calendar entries on a player’s device do not update when a date changes.

The homepage shows the next two notices. Leagues shows all upcoming notices. Each stays visible through midnight at the end of its Sarasota date. When none remain, the homepage links to both public schedules. To clear all notices, save `[]`.

The public pages check the list at load and periodically when visible. The full build also produces HTML and downloadable calendar files that work offline. If the online file is invalid or unavailable, the page keeps its last usable copy. If a correction does not appear, check commas, duplicate IDs, venue IDs and date formats. A full build and check will also flag data issues. Keep previously shared calendar files available.

## Adding a gallery photo

1. Save an approved image with a descriptive lowercase filename under `img/blind-draws/`, `img/tdls-teams/`, `img/mdls-teams/`, `img/venues/`, `img/state-team/` or `img/logos/`.
2. Add an entry to the array in `gallery-data.json`. Choose one of `State Team`, `TDLS Teams`, `MDLS Teams`, `Blind Draws`, `Venues`, `Logos` or `Archive`. Provide the photographer or publishing source in `credit` and a public HTTPS link in `source` when known. Use approved photos and keep a record of permissions.
3. For a current venue, include its `venue` ID and a short `view` name such as `Boards`, `Entrance` or `Inside`. Mark exactly one photo for each active venue with `"cover": true`. A clear current view of the dartboards is the best choice. These fields also control the directory and draw albums.
4. The online gallery can pick up new files and JSON entries immediately in existing categories. Run the build and checks above to refresh the offline copy, links and thumbnails. The large image opens when a player selects the thumbnail.

```json
{
  "title": "Post 266 hall",
  "category": "Venues",
  "image": "img/venues/alpost266-interior.jpg",
  "caption": "The stage in the hall at American Legion Post 266.",
  "venue": "post-266",
  "view": "Stage"
}
```

An optional optimized preview goes in `img/thumbs/` with the same base name and a `.webp` extension. Use unique base names across folders. If you replace a photo, update the matching preview or use a new filename.

## Printed and offline guides

The [printable venue sign](docs/sarasota-darts-venue-sign.pdf) links to the current directory and draw listings. Both codes also work as buttons. The [player guide](docs/sarasota-darts-player-guide.pdf) is a dated, two-page copy with phone numbers, directions, league contacts and both board types. Neither file needs to change for a new party or season date.

When you change `_src/venues.json`, the next build hides the player guide link on both pages. Publish the updated venue information right away. To restore the download, replace the PDF after reviewing its addresses, board counts, draw times, links and QR codes. Check sponsors and league contacts as well. Set the issue month in `playerGuide()` in [the page source](_src/play.cjs) and update `printed` with the output of this command, then rebuild and check the pages.

```sh
node -p "require('node:crypto').createHash('sha256').update(JSON.stringify(require('./_src/venues.json'))).digest('hex')"
```

## Selected references and credits

- [Ice House Pub](https://www.theicehousepub.com/darts/darts-at-the-icehouse) publishes its own draw details. The pub is in Punta Gorda, across the river from Port Charlotte.
- Enlarged photos link to public sources where available, including [UTC Sarasota](https://utcsarasota.com/places/dine/scullers-draft-house/) and [PaddyWagon Fruitville Commons](https://www.paddywagonirishpub.com/fruitville-commons). [Florida American Legion](https://www.floridalegion.org/findpost/southwestern-area/district-8/post266-2/) lists the public Post 266 contact.
- The [Florida Dart Association logo](https://www.floridadarts.org/pictures/fda.png) links to the association. Its [member list](https://www.floridadarts.org/orgs.html) includes both TDLS and MDLS. See the [rules and bylaws](https://www.floridadarts.org/bylaws.html).
- [Florida Dart Association championship results](https://www.floridadarts.org/rules/4_state_team_results.pdf) are the source for state titles and placements.
- [Man Cave Warehouse](https://www.themancavewarehouse.com/) and [TriYield](https://www.triyield.com/) sponsor the TDLS State Team. Business logos belong to their respective owners.
- The homepage dart close-up is an AI-generated illustration. The venue and team photos show actual locations and players.
- Barlow Condensed and DM Sans are served locally under the [Barlow](fonts/Barlow-OFL.txt) and [DM Sans](fonts/DM-OFL.txt) open font licenses.
- The optional map uses [Leaflet 1.9.4](vendor/leaflet/LICENSE) with [OpenStreetMap](https://www.openstreetmap.org/copyright) tiles. The directory and directions remain usable without tiles. Pin positions are approximate, based on county address records, Census street matches and local address references. Check the street and unit number before moving a pin.
