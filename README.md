# Krabi Rewild · Eco Market vendor registration

The vendor application form for the Eco Market at the Krabi Rewild festival, 26 to 28 March 2027, Spirit Mountain, Chong Pli.

| Folder | What it is |
|---|---|
| `vendor-form/` | The form vendors fill in. One page (`index.html`) plus its images. Published to GitHub Pages on every push to `main`. |
| `back-office/` | `Code.gs`, the Google Apps Script behind the vendor Google Sheet. It receives each application, saves the photos to Drive and keeps the Dashboard tab counted. It is pasted into the sheet by hand; pushing here does not update the sheet. |
| `tests/` | Browser checks run before each change goes out. They answer in place of the sheet, so they never add rows to it. |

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
