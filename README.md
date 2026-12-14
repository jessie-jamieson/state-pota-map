# Maryland POTA year in review

A single-page recap of Parks on the Air activity across all 186 Maryland parks in 2026:
headline numbers, a tilted 3D map that builds the year up month by month, top parks,
charts by month, weekday and mode, activator and hunter leaderboards, US and world
heatmaps of where hunters are, records, a sortable table of every park, and a personal
year in review for any callsign.

The data is a snapshot of the public POTA API (`api.pota.app`) taken on 14 December 2026.
The page does not update itself.

## View it

The page loads `entries.json` and `shapes.json` with `fetch`, so it needs a web server
rather than opening the file directly:

```sh
cd site
python3 -m http.server 8000
# then open http://localhost:8000
```

Fonts and nothing else come from a CDN (Google Fonts). Everything else is in `site/`.

## What is in here

| Path | What it is |
|---|---|
| `site/index.html` | The page: markup, styles and all the logic |
| `site/entries.json` | Every 2026 activation log filed from Maryland: 6,210 rows of park, callsign, day of year, CW, digital and phone contacts |
| `site/parks.js` | The 186 park references with names and coordinates |
| `site/hunters.js` | Hunter totals by state, country and callsign (all-time) |
| `site/map.js` | Maryland outline and county borders as SVG paths |
| `site/shapes.json` | US state and world country shapes for the heatmaps |
| `data/raw/` | The activation logs as extracted, with per-park checksums, plus the hunter list |
| `data/check/` | The first, aggregated pull, kept only so `build.js` can cross-check against it |
| `scripts/` | The one-off scripts that turned the raw data into `site/` |

## How the numbers are counted

- An **activation** is one callsign's UTC day at one park with 10 or more contacts.
  With a mode filter on, it needs 10 contacts in the selected modes.
- **Contacts count once per park.** A spot that lies inside several references at once
  earns an activation, and its contacts, for each.
- Eleven references cross state lines (the C&O Canal, the Appalachian Trail and other
  trails). Only logs filed from `US-MD` are counted for those.
- **Filters** cover mode, day of week, date, park and operator. The API publishes one
  summary per activator, park and UTC day, so band and time of day are not available.
- **Hunter figures are all-time**, not 2026. The API gives a top-10 hunter list per park
  with no dates. The page sums those lists across the 175 parks wholly in Maryland.
- **Hunter locations**: countries come from the callsign prefix. US states come from the
  location or grid square on each hunter's POTA profile (279 callsigns) or, where the
  profile gives none, the state on their FCC licence via callook.info (87 callsigns).
  One callsign has neither.

## Rebuilding

```sh
npm install
node scripts/mk.js            # site/map.js from us-atlas
python3 scripts/check.py      # verify data/raw against its checksums
node scripts/build.js         # site/entries.json, site/parks.js, hunter lookup in site/hunters.js
```

`scripts/hunt.mjs` classified hunters by state and built `site/shapes.json`. It is kept
for reference but will not run as committed: it reads each hunter's free-text profile
location, and that file is deliberately left out of the repository because some profiles
include street addresses. `data/raw/hunters.txt` holds callsign, contacts and park counts
only.

Refreshing the data means pulling `/location/parks/US-MD` and
`/park/activations/{ref}?count=all` for each park again, then re-encoding the logs in the
format `data/raw/c*.txt` uses (`ref#count.contacts|callIndex:dayCcwDdigitalPphone,...`).

## Licence

MIT. See `LICENSE`. The activation data comes from the public POTA API and map shapes from the us-atlas and world-atlas packages.
