/**
 * Krabi Rewild · Eco Market 2027 — the back office.
 *
 * What it does
 *   • Receives each vendor application from the form and adds it as one row on the "Applications" tab.
 *   • Saves the vendor's logo and photos in a Drive folder and links it from their row.
 *   • Keeps a "Dashboard" tab that counts everything by itself: sizes, categories, days, money.
 *
 * Set up (about 5 minutes)
 *   1. Create a new Google Sheet. Extensions → Apps Script. Delete what is there, paste this file in, save.
 *   2. Choose the function "setup" in the toolbar and press Run. Approve the permissions Google asks for.
 *   3. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone. Copy the web-app URL.
 *   4. Put that URL in CONFIG.endpoint near the top of the script in index.html.
 */
const SHEET_NAME = 'Applications';
const DASH_NAME = 'Dashboard';
const PHOTO_FOLDER = 'Krabi Rewild Eco Market 2027 - vendor photos';
const NOTIFY_EMAIL = '';          // your address here to get an email for each new application
const SEND_CONFIRMATION = true;   // email the vendor a receipt when they gave an email address

const STATUSES = ['New', 'Approved', 'Waitlist', 'Declined'];
const TICK_COLUMNS = ['Fee paid', 'Deposit paid', 'Deposit returned', 'Green badge checked'];
const NUMBER_COLUMNS = ['Stall fee (THB)', 'Green discount (THB)', 'Fee after discount (THB)', 'Green deposit (THB)', 'Staff'];
const COLUMNS = [
  // yours to fill in as you review
  'Received', 'Reference', 'Business name', 'Status', 'Fee paid', 'Deposit paid', 'Deposit returned',
  'Green badge checked', 'Booth no.', 'Admin notes',
  // from the form
  'Category', 'Stall size', 'Days', 'Stall fee (THB)', 'Green discount (THB)', 'Fee after discount (THB)',
  'Green deposit (THB)', '2025 green vendor (claimed)',
  'Contact person', 'Phone / WhatsApp', 'LINE ID', 'Email', 'Social', 'Preferred contact', 'Based in',
  'About', 'Products', 'Product types', 'Dietary', 'Price range (THB)',
  'Staff', 'Electricity', 'Appliances', 'Cooking', 'Notes',
  'Packaging', 'Sustainable practices', 'Demo or workshop', 'Promise',
  'Photos', 'Language'
];
const CATEGORIES = ['Food', 'Drinks', 'Desserts and bakes', 'Wellness and body care', 'Arts and crafts',
  'Clothing and textiles', 'Plants and farm produce', 'Something else'];

/* ───────────── Menu and set-up ───────────── */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Eco Market')
    .addItem('Set up or repair this sheet', 'setup')
    .addItem('Rebuild dashboard', 'rebuildDashboard')
    .addToUi();
}

/** Run once. Safe to run again: it never deletes applications. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const a = ensureSheet_(ss, []);
  buildDashboard_(ss, a.headers);
  try { SpreadsheetApp.getUi().alert('Ready. Applications will arrive on the "Applications" tab and the "Dashboard" tab counts them.'); } catch (err) { /* run from the editor */ }
}

function rebuildDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  buildDashboard_(ss, ensureSheet_(ss, []).headers);
}

/* ───────────── Receiving an application ───────────── */

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.website) return json_({ ok: true, ref: d.ref });        // spam trap: bots fill the hidden field
    const row = d.row || {};
    if (!row['Business name'] || !row['Phone / WhatsApp']) throw new Error('Missing business name or phone');

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const a = ensureSheet_(ss, Object.keys(row));
    if (!ss.getSheetByName(DASH_NAME)) buildDashboard_(ss, a.headers);
    const ref = nextRef_(a.sheet, a.headers);

    const values = Object.assign({}, row, {
      'Received': new Date(),
      'Reference': ref,
      'Status': 'New',
      'Photos': savePhotos_(d.photos, ref + ' ' + row['Business name']),
      'Language': d.lang === 'th' ? 'Thai' : 'English'
    });
    a.sheet.appendRow(a.headers.map(function (h) {
      if (TICK_COLUMNS.indexOf(h) !== -1) return false;
      if (NUMBER_COLUMNS.indexOf(h) !== -1) return number_(values[h]);
      return safe_(values[h]);
    }));
    const r = a.sheet.getLastRow();
    a.sheet.getRange(r, a.headers.indexOf('Received') + 1).setNumberFormat('d mmm yyyy, hh:mm');   // appendRow resets it
    TICK_COLUMNS.forEach(function (h) { a.sheet.getRange(r, a.headers.indexOf(h) + 1).insertCheckboxes(); });

    notify_(row, ref, d.lang);
    return json_({ ok: true, ref: ref });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ ok: true, service: 'Krabi Rewild Eco Market applications' });
}

/** Finds or creates the Applications tab, and adds any column it lacks. Returns the tab and its headers. */
function ensureSheet_(ss, keys) {
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME, 0);
  let headers = sheet.getLastColumn() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String) : [];
  const missing = COLUMNS.concat(keys).filter(function (k) { return headers.indexOf(k) === -1; });
  if (missing.length) {
    headers = headers.concat(missing);
    if (sheet.getMaxColumns() < headers.length) sheet.insertColumnsAfter(sheet.getMaxColumns(), headers.length - sheet.getMaxColumns());
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    formatSheet_(sheet, headers);
  }
  return { sheet: sheet, headers: headers };
}

function formatSheet_(sheet, headers) {
  const rows = sheet.getMaxRows() - 1;
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#F4D97C');
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(3);
  headers.forEach(function (h, i) {
    const col = sheet.getRange(2, i + 1, rows, 1);
    if (h === 'Received') col.setNumberFormat('d mmm yyyy, hh:mm');
    else if (NUMBER_COLUMNS.indexOf(h) !== -1) col.setNumberFormat('#,##0');
    else if (TICK_COLUMNS.indexOf(h) === -1) col.setNumberFormat('@');   // plain text keeps phone numbers intact
  });
  const pick = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build();
  sheet.getRange(2, headers.indexOf('Status') + 1, rows, 1).setDataValidation(pick);
  sheet.setColumnWidth(headers.indexOf('Business name') + 1, 200);
}

/** KRW27-001, 002, … always one more than the highest number already on the sheet. */
function nextRef_(sheet, headers) {
  const n = sheet.getLastRow() - 1;
  let max = 0;
  if (n > 0) {
    sheet.getRange(2, headers.indexOf('Reference') + 1, n, 1).getValues().forEach(function (r) {
      const m = /(\d+)\s*$/.exec(String(r[0]));
      if (m) max = Math.max(max, Number(m[1]));
    });
  }
  return 'KRW27-' + String(max + 1).padStart(3, '0');
}

/* ───────────── Dashboard ───────────── */

function buildDashboard_(ss, headers) {
  let dash = ss.getSheetByName(DASH_NAME);
  if (!dash) dash = ss.insertSheet(DASH_NAME, 0);
  dash.getCharts().forEach(function (c) { dash.removeChart(c); });
  dash.clear();

  // a whole column of the Applications tab, below the header
  const col = function (name) {
    const i = headers.indexOf(name);
    if (i === -1) throw new Error('Missing column: ' + name);
    const L = letter_(i + 1);
    return "'" + SHEET_NAME + "'!" + L + '2:' + L;
  };
  const status = col('Status');
  const approved = ';' + status + ';"Approved"';
  const count = function (name, match) {
    return ['=COUNTIF(' + col(name) + ';"' + match + '")', '=COUNTIFS(' + col(name) + ';"' + match + '"' + approved + ')'];
  };
  const sum = function (name, extra) {
    extra = extra || '';
    return [extra ? '=SUMIFS(' + col(name) + extra + ')' : '=SUM(' + col(name) + ')', '=SUMIFS(' + col(name) + extra + approved + ')'];
  };

  const grid = [], heads = [], mark = {};
  const line = function (label, pair) { grid.push([label, pair[0], pair[1]]); return grid.length; };
  const head = function (label) { grid.push(['', '', '']); grid.push([label, 'All applications', 'Approved']); heads.push(grid.length); };

  grid.push(['Krabi Rewild · Eco Market 2027', '', '']);
  grid.push(['Counts update by themselves. Set each vendor\'s Status on the Applications tab.', '', '']);

  head('Applications');
  line('Received', ['=COUNTA(' + col('Reference') + ')', '=COUNTIF(' + status + ';"Approved")']);
  line('New, waiting for your review', ['=COUNTIF(' + status + ';"New")', '']);
  line('Waitlist', ['=COUNTIF(' + status + ';"Waitlist")', '']);
  line('Declined', ['=COUNTIF(' + status + ';"Declined")', '']);

  head('Stall size');
  mark.sizeFrom = line('2 × 2 m', count('Stall size', '2 × 2 m'));
  mark.sizeTo = line('4 × 3 m', count('Stall size', '4 × 3 m'));

  head('Category');
  CATEGORIES.forEach(function (c, i) {
    const r = line(c, count('Category', c));
    if (i === 0) mark.catFrom = r;
    mark.catTo = r;
  });

  head('Days');
  line('Friday 26', count('Days', '*Fri*'));
  line('Saturday 27', count('Days', '*Sat*'));
  line('Sunday 28', count('Days', '*Sun*'));

  head('Money (THB)');
  const due = line('Stall fees due', sum('Fee after discount (THB)'));
  const paid = line('Stall fees paid', sum('Fee after discount (THB)', ';' + col('Fee paid') + ';TRUE'));
  line('Stall fees still to collect', ['=B' + due + '-B' + paid, '=C' + due + '-C' + paid]);
  line('Green deposits you are holding', sum('Green deposit (THB)', ';' + col('Deposit paid') + ';TRUE;' + col('Deposit returned') + ';FALSE'));
  line('Vendors claiming the 2025 green badge', count('2025 green vendor (claimed)', 'Yes'));
  line('Value of those discounts', sum('Green discount (THB)'));

  head('On the ground');
  line('People working the stalls', sum('Staff'));
  line('Need power for appliances', count('Electricity', 'Yes*'));
  line('Lights and phone charging only', count('Electricity', 'Only*'));
  line('Cooking with gas', count('Cooking', 'Gas'));
  line('Cooking with charcoal', count('Cooking', 'Charcoal'));
  line('Cooking with electricity', count('Cooking', 'Electric'));
  line('Offering a demo or workshop', count('Demo or workshop', '?*'));

  head('Products');
  line('Locally sourced', count('Product types', '*Locally sourced*'));
  line('Organic', count('Product types', '*Organic*'));
  line('Handmade', count('Product types', '*Handmade*'));
  line('Upcycled', count('Product types', '*Upcycled*'));
  line('Food stalls with halal options', count('Dietary', '*Halal*'));
  line('Food stalls with vegan options', count('Dietary', '*Vegan*'));

  dash.getRange(1, 1, grid.length, 3).setValues(grid);
  dash.getRange(1, 1).setFontSize(16).setFontWeight('bold');
  dash.getRange(2, 1).setFontColor('#655C50');
  dash.getRange(3, 2, grid.length - 2, 2).setNumberFormat('#,##0').setHorizontalAlignment('right');
  heads.forEach(function (r) { dash.getRange(r, 1, 1, 3).setFontWeight('bold').setBackground('#F4D97C'); });
  dash.setColumnWidth(1, 300);
  dash.setColumnWidth(2, 130);
  dash.setColumnWidth(3, 110);
  dash.setFrozenRows(2);

  try {   // two pictures beside the numbers; the numbers do not depend on them
    dash.insertChart(dash.newChart().setChartType(Charts.ChartType.BAR)
      .addRange(dash.getRange(mark.catFrom, 1, mark.catTo - mark.catFrom + 1, 2))
      .setOption('title', 'Applications by category').setOption('legend', { position: 'none' })
      .setPosition(3, 5, 0, 0).build());
    dash.insertChart(dash.newChart().setChartType(Charts.ChartType.PIE)
      .addRange(dash.getRange(mark.sizeFrom, 1, mark.sizeTo - mark.sizeFrom + 1, 2))
      .setOption('title', 'Applications by stall size')
      .setPosition(22, 5, 0, 0).build());
  } catch (err) { /* charts are a bonus */ }
}

function letter_(n) {
  let s = '';
  while (n > 0) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = Math.floor((n - 1) / 26); }
  return s;
}

/* ───────────── Photos, email, helpers ───────────── */

/** Saves the logo and up to 5 photos in a folder for this vendor and returns the folder link. */
function savePhotos_(photos, name) {
  if (!photos || !photos.length) return '';
  const roots = DriveApp.getFoldersByName(PHOTO_FOLDER);
  const root = roots.hasNext() ? roots.next() : DriveApp.createFolder(PHOTO_FOLDER);
  const folder = root.createFolder(String(name).slice(0, 80));
  let n = 0;
  photos.slice(0, 6).forEach(function (p) {
    const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(p.data || '');
    if (!m) return;
    const ext = m[2] === 'jpeg' ? 'jpg' : m[2];
    const file = p.name === 'logo' ? 'logo.' + ext : 'photo-' + (++n) + '.' + ext;
    folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[3]), m[1], file));
  });
  return folder.getUrl();
}

function notify_(row, ref, lang) {
  try {
    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, 'New Eco Market application: ' + row['Business name'] + ' (' + ref + ')',
        Object.keys(row).filter(function (k) { return row[k]; }).map(function (k) { return k + ': ' + row[k]; }).join('\n'));
    }
    const to = String(row['Email'] || '').trim();
    if (SEND_CONFIRMATION && /^\S+@\S+\.\S+$/.test(to)) {
      const th = lang === 'th';
      MailApp.sendEmail(to,
        th ? 'ได้รับใบสมัคร Eco Market ของคุณแล้ว (' + ref + ')' : 'We received your Eco Market application (' + ref + ')',
        th ? 'ขอบคุณ ' + row['Business name'] + '\n\nเราได้รับใบสมัครออกร้านใน Eco Market เทศกาล Krabi Rewild วันที่ 26 ถึง 28 มีนาคม 2570 แล้ว\nรหัสอ้างอิงของคุณคือ ' + ref + '\n\nทีมงานอ่านทุกใบสมัครและจะติดต่อกลับไป\n\nทีมงาน Krabi Rewild'
           : 'Thank you, ' + row['Business name'] + '.\n\nWe have your application for the Eco Market at Krabi Rewild, 26 to 28 March 2027.\nYour reference is ' + ref + '.\n\nWe read every application and will be in touch.\n\nThe Krabi Rewild team');
    }
  } catch (err) { /* an email problem must not lose the application */ }
}

/**
 * Keeps typed answers exactly as typed. Left alone, Sheets reads "0812345678" as a number and drops the zero,
 * "1/2" as a date, and "=..." or "+66..." as a formula. A leading apostrophe marks the cell as text; it is not shown.
 */
function safe_(v) {
  if (v === undefined || v === null || v === '') return '';
  if (v instanceof Date || typeof v === 'boolean') return v;
  const s = String(v);
  return /^https?:\/\//.test(s) ? s : "'" + s;    // links stay clickable
}

function number_(v) {
  if (v === undefined || v === null || v === '') return '';
  const n = Number(String(v).replace(/[^\d.]/g, ''));
  return isFinite(n) ? n : '';
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
