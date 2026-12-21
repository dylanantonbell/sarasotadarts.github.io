# Sarasota Darts

[www.sarasotadarts.com](https://www.sarasotadarts.com/) is a community guide to darts along Florida’s Gulf Coast. Players can search the [venue directory](https://www.sarasotadarts.com/bars.html), check [blind draws](https://www.sarasotadarts.com/blinddraws.html) and [join a league](https://www.sarasotadarts.com/leagues.html).

## Updating the site

The site runs on GitHub Pages. The HTML and sitemap are generated locally. Use Node.js 22 or 24 for the commands below. No package installation is needed.

| To change | Edit |
| --- | --- |
| Venue, board count, address, phone or draw | [`_src/venues.json`](_src/venues.json) |
| Shops and TDLS State Team sponsors | [`_src/places.cjs`](_src/places.cjs) |
| TDLS standings and snapshot date | [`_src/standings.json`](_src/standings.json) |
| Confirmed parties and season starts | [`_src/tdls-dates.json`](_src/tdls-dates.json) |
| DartConnect channel and season links | [`_src/tdls.cjs`](_src/tdls.cjs) |
| League contacts, photo gallery template, shops, sponsors or disclaimer | [`_src/community.cjs`](_src/community.cjs) |
| Homepage, directory and draw layouts | [`_src/play.cjs`](_src/play.cjs) |
| Navigation, footer, Facebook link and shared markup | [`_src/parts.cjs`](_src/parts.cjs) |
| Page titles and descriptions | [`_src/build.cjs`](_src/build.cjs) |
| Appearance or interactive behavior | [`style.css`](style.css) and [`site.js`](site.js) |
| Gallery photo list | [`gallery-data.json`](gallery-data.json) |

After editing, run these commands from the repository folder.

```sh
node _src/build.cjs
node _src/check.cjs
git diff --check
git status --short
```

Open `index.html` to review the site locally. For sharing buttons and live gallery updates, preview through a local HTTP server. Commit the data, images, source files and generated pages together. A push to `main` publishes the site. Check the public pages after GitHub Pages finishes building.

The checker verifies page generation, JavaScript syntax, local files and fragments, board counts, draw types, phone numbers, directions, gallery entries, canonical URLs and sitemap coverage. Open third-party links in a browser to check their current content.

## Venues and draws

- Keep each venue’s `id` stable. Players share URLs such as [Post 266](https://www.sarasotadarts.com/blinddraws.html#post-266). Use a different ID for each branch of a pub.
- Use the street and unit number, city, ZIP and a ten-digit phone formatted as `941-555-0100`. The same fields supply directions, search and tap-to-call links.
- Enter the number of bristle boards as `steel` and electronic boards as `soft`. Omit a type when there are none. Counts update on the homepage and with the directory filters. Use `aliases` for neighborhoods and familiar alternate names.
- A venue with a `draw` appears on the blind draws page. Confirm the board type, frequency, times, entry and extras with the host. Schedules at 8-Ball and Post 266 can change. Avoid calculating future dates from a typical two-week interval.
- The three featured draws on the homepage come from `featured` in `_src/play.cjs`. Update that selection before removing a featured venue or its draw.
- For closures, move historical gallery photos to `Archive` and remove the venue from the active list.
- Use the [Sarasota Darts group](https://www.facebook.com/groups/1084653745684918/) for announcements and contact. Publish personal contact details only with permission. When updating results, include the season and the date of the standings.

## TDLS calendar and DartConnect

When a new season is posted, open the public [TDLS channel](https://tv.dartconnect.com/league/TuesDLS) while signed out. In `_src/tdls.cjs`, update the season label and paste the published links for that season. Keep the main channel link so players can find newer and older seasons. An organizer dashboard link requires special access.

For a confirmed event, add a row to `_src/tdls-dates.json`. Keep the ID unique. Use the local date, time and Florida UTC offset (`-05:00` in winter or `-04:00` during daylight saving time). Set `venue` to an existing venue ID for a fixed address. Leave it out for a traveling league and tell players how to confirm the venue. Use `usualTime` when the time is typical. The build creates an iCalendar file for each event. Commit these files with the updated pages.

The homepage and league notices hide after the local event day in browsers with JavaScript. The downloadable files keep working for previously shared URLs. Keep unconfirmed blind draws in the regular venue data.

## Adding a gallery photo

1. Save an approved image with a descriptive lowercase filename under `img/blind-draws/`, `img/tdls-teams/`, `img/mdls-teams/`, `img/venues/`, `img/state-team/` or `img/logos/`.
2. Add an entry to the array in `gallery-data.json`. Choose one of `State Team`, `TDLS Teams`, `MDLS Teams`, `Blind Draws`, `Venues`, `Logos` or `Archive`. Include the photographer’s credit when provided.
3. The online gallery can pick up new files and JSON entries immediately in existing categories. Run the build and checks above to refresh the offline copy, links and thumbnails. The large image opens when a player selects the thumbnail.

```json
{
  "title": "Post 266 hall",
  "category": "Venues",
  "image": "img/venues/alpost266-interior.jpg",
  "caption": "The stage in the hall at American Legion Post 266."
}
```

An optional optimized preview goes in `img/thumbs/` with the same base name and a `.webp` extension. Use unique base names across folders. If you replace a photo, update the matching preview or use a new filename.

## Selected references and credits

- [Ice House Pub](https://www.theicehousepub.com/darts/darts-at-the-icehouse) publishes its own draw details. The pub is in Punta Gorda, across the river from Port Charlotte.
- Directory thumbnails link to their sources at [UTC Sarasota](https://utcsarasota.com/places/dine/scullers-draft-house/) and [PaddyWagon Fruitville Commons](https://www.paddywagonirishpub.com/fruitville-commons). [Florida American Legion](https://www.floridalegion.org/findpost/southwestern-area/district-8/post266-2/) lists the public Post 266 contact.
- [Florida Dart Association championship results](https://www.floridadarts.org/rules/4_state_team_results.pdf) are the source for state titles and placements.
- [Man Cave Warehouse](https://www.themancavewarehouse.com/) and [TriYield](https://www.triyield.com/) sponsor the TDLS State Team. Business logos belong to their respective owners.
- The homepage dart close-up is an AI-generated illustration. The venue and team photos show actual locations and players.
- Barlow Condensed and DM Sans are served locally under the [Barlow](fonts/Barlow-OFL.txt) and [DM Sans](fonts/DM-OFL.txt) open font licenses.
