# Krabi Rewild · Eco Market

The vendor application form for the Eco Market at the Krabi Rewild festival, 26 to 28 March 2027, Spirit Mountain, Chong Pli, and the team of agents that helps run the market.

| Folder | What it is |
|---|---|
| `vendor-form/` | The form vendors fill in. One page (`index.html`) plus its images. Published to GitHub Pages on every push to `main`. |
| `festival-app/` | The festival guide for visitors: what is on now, the programme by day and zone, music and shows, a site map, merch and practical info, in English and Thai. One page (`index.html`), its content (`data.js`) and images. Published beside the form at `/guide/` for the team to test, in preview mode; not yet announced to visitors. |
| `back-office/` | `Code.gs`, the Google Apps Script behind the vendor Google Sheet. It receives each application, saves the photos to Drive and keeps the Dashboard tab counted. It is pasted into the sheet by hand; pushing here does not update the sheet. |
| `tests/` | Browser checks run before each change goes out. They answer in place of the sheet, so they never add rows to it. |
| `.claude/agents/` | The Eco Market team: nine specialist agents (scouting, curation, vendor relations, site operations, green rules, finance, monitoring, promotion, the form). `CLAUDE.md` lists who does what and the rules they share. |
| `team/` | `TIMELINE.md`, the proposed timeline to the festival and the decisions still open. |

## Changing the form

Edit `vendor-form/index.html` and push to `main`. The site updates in about a minute.

Fees, the deposit and the sheet's web-app address are in the `CONFIG` block near the top of the script in `index.html`.

## Running the checks

```bash
node tests/check.js "$PWD/vendor-form/index.html"
```

```bash
node tests/overlap.js "$PWD/vendor-form/index.html"
```

```bash
node tests/sheet-script/harness.js "$PWD/back-office/Code.gs"
```

```bash
node tests/app.js "$PWD/festival-app"
```

## The festival app

Everything a visitor reads is in `festival-app/data.js`: festival facts, the six zones, the map pins, the programme, merch and notices. `index.html` only draws it.

- **Preview mode.** While `preview: true` in `data.js`, the app shows the example programme and merch with a banner saying so, and a clock you can drag to see the festival "live". Set it to `false` before the link is public: anything still marked `sample: true` is then hidden and visitors see "coming soon".
- **The programme** can be typed into `data.js`, or kept in a Google Sheet: publish the sheet's programme tab to the web as CSV and paste the link into `programmeCsv`. Columns: ID, Day, Start, End, Zone, Spot, Type, Title EN, Title TH, With, Note EN, Note TH, Hide.
- **My plan and the ID column.** A visitor's saved sessions are kept on their own phone, as a list of session IDs; there are no accounts and nothing is sent anywhere. Give each row a short ID that never changes (`y1`, `cave-fri-3`) and the session stays in people's plans however its time, zone or title is edited. A row without an ID is still found again after an edit when it is the one session that day matching on two of start time, zone and title; change more than that and it drops out of people's plans. In `data.js` the same thing is an `id` on the entry.
- **The map** is drawn from the 2025 working plan. Pins are positions in percent in `data.js`. To use a designed map instead, save it as `festival-app/img/map.jpg` (3:2) and add `mapImage: "img/map.jpg"` to `data.js`; the pins sit on top.
- **Crowded or no signal.** Once opened on real hosting, the app opens straight from the copy saved on the phone and fetches a newer one behind the scenes (`sw.js`). When `index.html` or `data.js` has changed, the open page shows a bar offering the new version; otherwise it arrives the next time the app is opened. The programme sheet is fetched on every open and does not wait for any of this. Bump `VERSION` in `sw.js` when files are added or renamed.
