// Festival app check: opens festival-app in a phone-sized browser and walks through it like a visitor.
// Usage: node tests/app.js "$PWD/festival-app"
// The programme sheet is answered here in place of the real one, so nothing is fetched from Google.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const dir = process.argv[2], shots = process.env.SHOTS_DIR;
const TYPES = { html: 'text/html', js: 'text/javascript', png: 'image/png', jpg: 'image/jpeg', webmanifest: 'application/manifest+json', css: 'text/css' };
let bad = 0;
const ok = (pass, what) => { if (!pass) bad++; console.log((pass ? 'ok   ' : 'FAIL ') + what); };

(async () => {
  const net = { stuck: false, extra: '', held: [] };   // stuck: a crowded signal, requests are taken and never answered; extra: a later edit to data.js
  const srv = http.createServer((q, r) => {
    if (net.stuck) { net.held.push(q.socket); return; }
    const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(dir) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' });
    r.end(/data\.js$/.test(f) ? fs.readFileSync(f, 'utf8') + net.extra : fs.readFileSync(f));
  }).listen(0);
  const base = 'http://localhost:' + srv.address().port + '/';
  const b = await chromium.launch();
  const errs = [];
  const open = async (url, opts = {}, setup) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: 'en-GB', serviceWorkers: 'block' }, opts));
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    if (setup) await setup(p);
    await p.goto(url); await p.waitForSelector('#tabs a'); await p.waitForTimeout(400);
    return p;
  };
  const tab = async (p, v) => { await p.click(`#tabs a[data-v="${v}"]`); await p.waitForTimeout(250); };
  const count = (p, sel) => p.locator(sel).count();

  // 1. the content file itself
  let p = await open(base + '?preview=1');
  const data = await p.evaluate(() => window.REWILD);
  const zoneIds = data.zones.map(z => z.id);
  const badItems = data.programme.items.filter(i => !zoneIds.includes(i.zone) || !/^\d\d:\d\d$/.test(i.start) || !/^\d\d:\d\d$/.test(i.end) || i.end <= i.start || ![1, 2, 3].includes(i.day) || !i.title.en || !i.title.th);
  ok(badItems.length === 0, `programme entries are complete (${data.programme.items.length} entries, ${badItems.length} with a problem)`);
  ok(data.zones.every(z => z.name.en && z.name.th && z.blurb.en && z.blurb.th && z.at), 'every zone has a name, a description in both languages and a map position');
  ok(data.places.every(x => x.name.en && x.name.th && x.at[0] >= 0 && x.at[0] <= 100 && x.at[1] >= 0 && x.at[1] <= 100), 'every map pin has a name in both languages and sits on the map');

  // 2. preview: the example programme, with the clock set to Saturday afternoon
  ok(await count(p, '.preview') === 1, 'preview strip is shown in preview mode');
  ok(await count(p, '.view-home .ev .tag:not(.soon)') > 0, 'Today shows what is on now');
  await tab(p, 'schedule');
  ok(await count(p, '.view-schedule .ev') > 5, 'Programme lists the day');
  ok(await p.evaluate(() => { const e = document.querySelector('.view-schedule .ev:not(.past)'); const r = e.getBoundingClientRect(); return r.top > 0 && r.top < innerHeight; }), 'Programme opens at the current time');
  await p.click('[data-act="mode"][data-v="music"]'); await p.waitForTimeout(200);
  const music = await p.evaluate(() => [...document.querySelectorAll('.view-schedule .ev .at')].map(e => e.textContent));
  ok(music.length > 0 && music.every(t => /Cave Stage/.test(t)), 'Music & shows lists only performances');
  await p.click('.view-schedule .heart'); await p.click('[data-act="mode"][data-v="mine"]'); await p.waitForTimeout(200);
  ok(await count(p, '.view-schedule .ev') === 1, 'a saved session appears in My plan');
  await p.reload(); await p.waitForSelector('#tabs a'); await tab(p, 'schedule'); await p.click('[data-act="mode"][data-v="mine"]'); await p.waitForTimeout(200);
  ok(await count(p, '.view-schedule .ev') === 1, 'My plan is still there after closing and reopening');
  await tab(p, 'map');
  ok(await count(p, '.pin') >= 15, 'Map shows the zones and facilities');
  await p.click('.pin[data-pin="cave-stage"]'); await p.waitForTimeout(300);
  ok(await p.locator('#sheet').evaluate(d => d.open) && /Cave Stage/.test(await p.locator('#sheet-title').textContent()), 'tapping a zone on the map opens it');
  await p.click('#sheet [data-act="close"]');
  await tab(p, 'merch'); ok(await count(p, '.item') > 0, 'Merch shows items');
  await tab(p, 'info'); ok(await count(p, '.card') >= 6, 'Info shows hours, directions, tickets, what to bring');
  if (shots) for (const v of ['home', 'schedule', 'map', 'merch', 'info']) { await tab(p, v); await p.screenshot({ path: `${shots}/app-${v}.png` }); }
  await p.click('[data-act="lang"][data-v="th"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.documentElement.lang === 'th' && /[ก-๙]/.test(document.querySelector('#tabs').textContent)), 'switches to Thai');

  // 3. public mode: nothing marked sample may reach a visitor
  p = await open(base + '?preview=0');
  let n = await count(p, '.ev'); await tab(p, 'schedule'); n += await count(p, '.ev'); await tab(p, 'merch'); n += await count(p, '.item');
  ok(n === 0 && await count(p, '.preview') === 0, 'public mode hides every example entry and the preview strip');

  // 4. a programme kept in a Google Sheet (answered here, not by Google)
  const csv = 'Day,Start,End,Zone,Spot,Type,Title EN,Title TH,With,Note EN,Note TH,Hide\n' +
    'Fri,9:00,10:00,Mind & Body Garden,Stardome,Yoga,"Yoga, slow and easy",โยคะ,A teacher,,,\n' +
    '27,18:30,19:30,Cave Stage,,Music,Evening band,วงดนตรี,,,,\n' +
    '3,7:00 PM,8:30 PM,Film for Change,,Film,Film night,ฉายหนัง,,,,\n' +
    'Sat,10:00,11:00,Sharing Stage,,Talk,Hidden talk,ซ่อน,,,,yes\n';
  p = await open(base + '?preview=0', {}, async pg => {
    await pg.route('**/data.js', async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()) + '\nwindow.REWILD.programmeCsv="https://sheet.invalid/programme.csv";' }); });
    await pg.route('https://sheet.invalid/**', r => r.fulfill({ status: 200, contentType: 'text/csv', headers: { 'access-control-allow-origin': '*' }, body: csv }));
  });
  await p.waitForTimeout(400);
  const got = await p.evaluate(() => { const out = []; for (const d of [0, 1, 2]) { document.querySelector(`#tabs a[data-v="schedule"]`).click(); document.querySelector(`[data-act="day"][data-v="${d}"]`).click(); out.push([...document.querySelectorAll('.view-schedule .ev')].map(e => e.innerText.replace(/\s+/g, ' ').trim())); } return out; });
  ok(got[0].length === 1 && /09:00 10:00 Yoga, slow and easy A teacher Mind & Body Garden · Stardome/.test(got[0][0]), 'sheet: Friday row read, with commas, the spot and the teacher');
  ok(got[1].length === 1 && /18:30 19:30 Evening band Cave Stage/.test(got[1][0]), 'sheet: a date in the Day column works, and hidden rows stay hidden');
  ok(got[2].length === 1 && /19:00 20:30 Film night Earth School · Film for Change/.test(got[2][0]), 'sheet: 12-hour times and a spot named in the Zone column work');

  // 5. My plan survives edits to the programme
  const head = 'ID,Day,Start,End,Zone,Spot,Type,Title EN,Title TH,With,Note EN,Note TH,Hide\n';
  let plan = head +
    'y1,Fri,9:00,10:00,Mind & Body Garden,Stardome,Yoga,Morning yoga,โยคะ,,,,\n' +
    ',Fri,11:00,12:00,Sharing Stage,,Talk,Morning talk,เสวนา,,,,\n' +
    ',Fri,13:00,14:00,Earth School,,Workshop,Seed class,เมล็ดพันธุ์,,,,\n';
  p = await open(base + '?preview=0', {}, async pg => {
    await pg.route('**/data.js', async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()) + '\nwindow.REWILD.programmeCsv="https://sheet.invalid/plan.csv";' }); });
    await pg.route('https://sheet.invalid/**', r => r.fulfill({ status: 200, contentType: 'text/csv', headers: { 'access-control-allow-origin': '*' }, body: plan }));
  });
  await p.waitForTimeout(400); await tab(p, 'schedule'); await p.click('[data-act="day"][data-v="0"]'); await p.waitForTimeout(200);
  for (let i = 0; i < 3; i++) await p.locator('.view-schedule .heart').nth(i).click();
  plan = head +
    'y1,Fri,15:00,16:00,Cave Stage,,Yoga,Sunset yoga,โยคะ,,,,\n' +              // has an ID: time, place and name all changed
    ',Fri,11:30,12:30,Sharing Stage,,Talk,Morning talk,เสวนา,,,,\n' +           // no ID: moved half an hour
    ',Fri,11:00,12:00,Cave Stage,,Music,Something new,ใหม่,,,,\n';              // new, and Seed class is gone
  await p.reload(); await p.waitForSelector('#tabs a'); await p.waitForTimeout(500);
  await tab(p, 'schedule'); await p.click('[data-act="day"][data-v="0"]'); await p.click('[data-act="mode"][data-v="mine"]'); await p.waitForTimeout(200);
  const mine = await p.evaluate(() => [...document.querySelectorAll('.view-schedule .ev')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
  ok(mine.some(x => /15:00 16:00 Sunset yoga/.test(x)), 'my plan: a session with an ID stays saved when its time, place and name change');
  ok(mine.some(x => /11:30 12:30 Morning talk/.test(x)), 'my plan: a session without an ID stays saved when its time moves');
  ok(mine.length === 2, 'my plan: a cancelled session leaves, and nothing unrelated is added (' + mine.length + ' saved)');

  // 6. a crowded signal: the guide opens from the copy on the phone, and offers a newer one when it arrives
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-GB' });
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errs.push(String(e)));
    await pg.goto(base + '?preview=1'); await pg.waitForSelector('#tabs a');
    await pg.evaluate(() => navigator.serviceWorker.ready.then(() => new Promise(r => { const go = () => navigator.serviceWorker.controller ? r() : setTimeout(go, 50); go(); })));
    await pg.reload(); await pg.waitForSelector('#tabs a'); await pg.waitForTimeout(500);
    ok(await pg.locator('#fresh').isHidden(), 'no update bar when nothing has changed');
    net.stuck = true;
    const t0 = Date.now(); let opened = true;
    await pg.reload({ timeout: 4000 }).then(() => pg.waitForSelector('.view-home .ev', { timeout: 2000 })).catch(() => { opened = false; });
    ok(opened, 'opens from the saved copy while the network hangs' + (opened ? ' (' + (Date.now() - t0) + ' ms)' : ''));
    net.stuck = false; net.held.forEach(s => s.destroy()); await pg.waitForTimeout(800);   // let the browser's own retries of the hung requests finish first
    net.extra = '\nwindow.REWILD.edited = true;';
    await pg.reload(); await pg.waitForSelector('#tabs a');
    const bar = await pg.waitForSelector('#fresh:not([hidden])', { timeout: 4000 }).then(() => true, () => false);
    ok(bar && !(await pg.evaluate(() => window.REWILD.edited)), 'after an edit, the saved copy still opens first and the update bar appears');
    if (bar) { await pg.click('#fresh-b'); await pg.waitForSelector('#tabs a'); await pg.waitForTimeout(500); }
    ok(await pg.evaluate(() => window.REWILD.edited === true) && await pg.locator('#fresh').isHidden(), 'tapping the bar shows the edited guide, and the bar goes');
    net.extra = ''; await ctx.close();
  }

  // 7. no sideways scrolling on any screen size
  let wide = 0;
  for (const [w, h] of [[320, 568], [360, 640], [390, 844], [430, 932], [768, 1024], [1280, 800]]) for (const lang of ['en', 'th']) {
    p = await open(base + '?preview=1', { viewport: { width: w, height: h }, locale: lang === 'th' ? 'th-TH' : 'en-GB' });
    for (const v of ['home', 'schedule', 'map', 'merch', 'info']) { await tab(p, v); const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) { wide++; console.log('     too wide:', w + 'px', lang, v, '+' + over); } }
    await p.context().close();
  }
  ok(wide === 0, 'no screen scrolls sideways, 320px to desktop, in both languages');
  ok(errs.length === 0, 'no errors in the browser' + (errs.length ? ': ' + errs.join(' | ') : ''));
  console.log(bad ? `\n${bad} check(s) failed` : '\nall festival app checks passed');
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
