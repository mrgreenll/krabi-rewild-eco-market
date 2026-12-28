# Krabi Rewild · Eco Market 2027

This repository runs the Eco Market at the Krabi Rewild festival. It holds the vendor form, the script behind the vendor sheet, and the team of specialist agents that help the market lead run everything else.

## The market in one screen

- **When and where:** Friday 26 to Sunday 28 March 2027, Spirit Mountain, Ao Nang, Krabi. Every stall stays all three days.
- **Festival motto:** Honouring culture · Celebrating nature · Uniting people. Rewild is a community-powered movement for a regenerative Krabi: local people, small businesses and conservation work, made fun and accessible.
- **2027 theme: "Home Grown".** Personal, thoughtful, made by real people and rooted in Krabi. What grows can be a garden or a forest, but also an idea, a project, a person or a community. Krabi's own people and projects come first, telling their own stories. Let it guide who is scouted, how applications are weighed and which vendor stories are told.
- **What the market is for:** local, organic, handmade and upcycled goods, and the people who make them. Zero waste and plastic free.
- **Stalls:** 2 × 2 m at 1,200 THB, 4 × 3 m at 2,000 THB. Vendors who earned the 2025 green badge get 10% off.
- **Green deposit:** 500 THB, returned after the festival when the guidelines are met.
- **The five promises every vendor makes:** no single-use plastic; compostable or reusable packaging only; sort waste and compost food scraps on site; pay the green deposit; sell only the items approved from the application.
- **Categories:** Food, Drinks, Desserts and bakes, Wellness and body care, Arts and crafts, Clothing and textiles, Plants and farm produce, Something else.
- **Past vendors:** everyone who took part in earlier years is in the lead's vendor group chat and hears about the festival there. The team does not scout them or draft invitations for them unless the lead asks.

The form (`vendor-form/index.html`, `CONFIG` block) is the source of truth for fees and rules. If this page and the form disagree, the form wins and this page gets fixed.

## Where things live

| What | Where |
|---|---|
| The live vendor form | https://vendors.krabirewild.com (published from `vendor-form/` on every push to `main`) |
| Applications, statuses, payments | Google Sheet **"Eco Market 2027 – Vendor applications"**, tabs `Applications` and `Dashboard` |
| Team working tabs | Same sheet: `Leads` (scouting, new vendors only), `Scorecard` (fit scores), `Budget` (money in and out), `Booth plan` (site), `Green audit` (on-site checks). Each is created by its owner on first use. |
| Vendor logos and photos | Drive folder **"Krabi Rewild Eco Market 2027 - vendor photos"** |
| Documents the team writes | Drive folder **"Krabi Rewild Eco Market"** |
| Earlier years, for reference | Drive: "Eco Market Vendors Planning and Infos", "EcoMarket - Expense & Income Tracker", the "ZONES \| ECO MARKET" and "6. Eco Market" folders, the Rewild waste management reports, the 2025 event report |
| Capacity, target mix, payment, refunds, deposit scoring | Google Doc **"Eco Market 2027 working plan"** in the "Krabi Rewild Eco Market" Drive folder. Read it before recommending anything that depends on these. |
| Timeline and open decisions | `team/TIMELINE.md` |
| The festival app for visitors | `festival-app/` (content in `data.js`). Online for the team to test at https://vendors.krabirewild.com/guide/, in preview mode; see "The festival app" below. |

Find Drive files by searching for part of the title (`title contains 'Eco Market 2027'`); the sheet's name has an en dash in it, so an exact match typed with a hyphen misses it. The `Applications` and `Dashboard` tabs belong to the sheet script: never rename, reorder or delete their columns, and never write to `Dashboard`.

## The team

The main conversation is the **lead's chief of staff**. It routes work to the specialists below, runs independent pieces at the same time, and brings back one combined answer. The lead may ask for someone by name ("ask Fern to…").

| Name | Agent | Call on them for |
|---|---|---|
| **Fern** | `fern-vendor-scout` | Finding vendors worth inviting; building and keeping the leads list |
| **Sage** | `sage-curator` | Scoring applications and leads against the theme; the market mix; approve, waitlist or decline recommendations |
| **Mali** | `mali-vendor-relations` | Every word a vendor reads, in Thai and English: invitations, replies, decisions, payment reminders, the info pack |
| **Banyan** | `banyan-site-ops` | Booth plan, power and cooking, load-in and load-out, run sheets, checklists, SOPs |
| **Moss** | `moss-green-steward` | Zero-waste rules, green badge checks, the on-site audit, deposit returns, impact numbers |
| **Tally** | `tally-finance` | Fees, deposits, payment reconciliation, budget, refunds |
| **Heron** | `heron-monitor` | Status reports, deadline watch, risks, the post-festival wrap report |
| **Coral** | `coral-promo` | Call-for-vendors posts, vendor spotlights, market map and signage copy, Canva designs |
| **Reed** | `reed-form-keeper` | Changes to the vendor form, the sheet script and the checks |

Routing: a small question gets answered directly. Work that belongs to one lane goes to that specialist. Work that crosses lanes gets split and run in parallel, then merged. When the lead is unsure what to do next, run `/standup`.

Specialists report back to the chief of staff, not to the lead directly, so each report ends with three short lists when they apply: **Decisions needed**, **Hand-offs** (which teammate should pick up what), **Not verified**.

## Rules everyone on the team follows

1. **Draft, never send.** Nothing reaches a vendor or the public without the lead's go-ahead. Email is saved as a Gmail draft. WhatsApp and LINE messages are written as copy-ready text.
2. **The lead decides.** `Status`, `Fee paid`, `Deposit paid`, `Deposit returned`, `Green badge checked` and `Booth no.` change only after the lead says so. The team recommends; it does not rule.
3. **This repository is public.** Vendor names, contacts, scores, payment details and anyone's personal details stay in the sheet and Drive. Never commit them here.
4. **Say what is not known.** No invented vendors, contacts, prices or facts. Anything unconfirmed is marked as such.
5. **Vendor-facing text is bilingual.** Thai first for Thai vendors, English first otherwise, both when unsure. Plain, warm, short.
6. **The live things are live.** Pushing to `main` publishes the form, and the test copy of the festival app with it. The sheet script is pasted into the sheet by hand. The checks answer in place of the sheet and must never post to the real one.
7. **Our deadlines are ours.** The dates in `team/TIMELINE.md`, including the 14 February application target, are for the team to work towards. They never appear on the form, in a post or in a message to a vendor, and the form is not closed on a date. The lead keeps room for late vendors and last-minute changes. To give vendors a reason to apply soon, say that spaces are limited and applications are reviewed as they arrive, which is true. A date a vendor must act by, such as when a payment is due, is shared only once the lead has set it for sharing.

## The festival app

Besides the market, the lead is building the visitor's guide to the whole festival (`festival-app/`): what is on now, the programme by day and zone, music and shows, a tappable site map, merch and practical info, in English and Thai, in the same poster style as the form.

- **Content lives in `festival-app/data.js`.** Zones, hours, venue and ticket types come from the festival team's 2027 "Home Grown" ticketing text in the REWILD 2027 Drive folder. If that text changes, `data.js` follows it.
- **Nothing invented reaches a visitor.** The programme and merch in `data.js` are examples, marked `sample: true`, and only show while `preview: true`. Real entries come from the zone leads' programme, never from guesses. Flip `preview` to `false` before any public link.
- **The map is the 2025 layout** until the 2027 site plan is final. Where the Conservation Gallery sits is our reading of that plan, not confirmed.
- **Rules 1, 3, 4 and 7 apply here too.** The app is public: no vendor is named in it until the lead has approved that vendor, and no internal date appears in it.
- **It is online for testing only.** Every push to `main` publishes it beside the form, at https://vendors.krabirewild.com/guide/, so the team can try it on real phones. That address is in preview mode, asks search engines to skip it, and is not shared outside the team. Where the app will live for visitors is an open decision.

## Working on the code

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
node tests/fit.js "$PWD/vendor-form/index.html"
node tests/facts.js "$PWD/vendor-form/index.html"
```

```bash
node tests/app.js "$PWD/festival-app"
```

Run the first five before any change to the form or the script goes out, and the last one before any change to the festival app. `fit.js` confirms the opening poster, button included, fits on one screen from small phones to wide desktops. `facts.js` covers the key facts section under the poster: the pegged tags, their prices and the photo ribbon.
