const { chromium } = require('playwright');
const path = require('path');
const out = (process.env.SHOTS_DIR || require('os').tmpdir()) + '/';
const url = /^https?:/.test(process.argv[2]) ? process.argv[2] : 'file://' + process.argv[2];   // a file path or a live address
// tiny 2x2 PNG for the upload test
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGP8z8Dwn4GBgYGJAQoAHxcCAk+Uzr4AAAAASUVORK5CYII=', 'base64');
(async () => {
  const b = await chromium.launch();
  const errors = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, locale: 'en-US' });
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  // the sheet is never contacted from tests: every call to the web app is answered here
  const posts = []; let mode = 'fail';
  const WALLED = !!process.env.WALLED;   // run against a copy whose own policy blocks outside connections, like the Claude preview
  await p.route(/script\.google(usercontent)?\.com/, async r => {
    posts.push(JSON.parse(r.request().postData() || '{}'));
    if (mode === 'fail') return r.abort('internetdisconnected');
    return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ok: true, ref: 'KRW27-042' }) });
  });
  // ticking a box can redraw the step and replace the input, so look the box up again before judging it
  const tick = async sel => { for (let i = 0; i < 3; i++) { await p.click(sel, { force: true }); await p.waitForTimeout(120); if (await p.isChecked(sel)) return; } throw new Error('could not tick ' + sel); };
  await p.goto(url); await p.waitForTimeout(1500);
  await p.screenshot({ path: out + '1-top.png', fullPage: true });
  // empty continue shows errors
  await p.click('#btn-next');
  const errCount = await p.locator('.err:not([hidden])').count();
  // step 1
  await p.fill('#f-brand', 'Baan Coconut Soap'); await p.fill('#f-about', 'Family coconut pancakes from Ao Nang.'); await p.fill('#f-contact', 'Mali S.'); await p.fill('#f-phone', '081 234 5678');
  await p.fill('#f-based', 'Ao Nang, Krabi'); await tick('#f-prefer-line');
  await p.setInputFiles('#f-logo', [{ name: 'l.png', mimeType: 'image/png', buffer: png }]); await p.waitForTimeout(300);
  await p.click('#btn-next');
  // step 2
  await tick('#f-category-food');
  await p.fill('#f-products', 'Coconut pancakes cooked to order, served on banana leaf.');
  await tick('#f-source-local'); await tick('#f-source-handmade'); await tick('#f-diet-halal');
  await tick('#f-priceRange-u100'); await tick('#f-priceRange-p100');
  await p.setInputFiles('#f-photos', [{ name: 'a.png', mimeType: 'image/png', buffer: png }, { name: 'b.png', mimeType: 'image/png', buffer: png }]);
  await p.waitForTimeout(400);
  await p.click('#btn-next');
  // step 3
  await p.click('#btn-next'); await p.waitForTimeout(200); console.log('days error when unticked:', JSON.stringify(await p.locator('#err-days').innerText()));
  await tick('#f-days-all');
  await tick('#f-space-s43'); await p.fill('#f-staff', '2');
  const feesNoBadge = await p.locator('#stall-fees').innerText(); await tick('#f-green25-yes'); await p.click('#f-power-appliances', { force: true });   /* choosing this redraws the step, so the old radio is replaced */
  const appliancesShown = await p.locator('[data-f="appliances"]').isVisible();
  await p.fill('#f-appliances', 'Electric griddle 1200 W'); await tick('#f-cooking-electric');
  await p.locator('.apply-grid').screenshot({ path: out + '2-step3.png' });
  await p.click('#btn-next');
  // step 4
  await tick('#f-packaging-leaf'); await p.fill('#f-story', 'Local coconuts, no plastic, leftovers go to compost.');
  await p.click('#btn-next');
  const pledgeErr = await p.locator('#err-pledges').isVisible();
  for (const k of ['p1', 'p2', 'p3', 'p4', 'p5']) await tick('#f-pledges-' + k);
  await p.click('#btn-next');
  await p.waitForTimeout(200);
  await p.locator('.apply-grid').screenshot({ path: out + '3-review.png' });
  await p.click('#btn-next');
  const consentErr = await p.locator('#err-consent').isVisible();
  await tick('#f-consent'); await p.click('#btn-next'); await p.waitForTimeout(600);
  const sendError = await p.locator('#send-error').isVisible() && await p.locator('#send-error').innerText();
  const draftKeptAfterFail = await p.evaluate(() => !!localStorage.getItem(CONFIG.storageKey));
  if (!WALLED) { mode = 'ok'; await p.click('#btn-next'); await p.waitForTimeout(600); }
  const doneText = await p.locator('.sent-panel').innerText();
  const draftClearedAfterSend = await p.evaluate(() => !localStorage.getItem(CONFIG.storageKey));
  const posted = posts[posts.length - 1] || {};
  await p.locator('.apply-grid').screenshot({ path: out + '4-done.png' });
  const row = await p.evaluate(() => JSON.stringify(buildRow()));
  const fees = await p.locator('#stall-fees').innerText(); const nPhotos = await p.evaluate(() => files.logo.length + '/' + files.photos.length);
  await p.screenshot({ path: out + '6-top-viewport.png' });
  // reload: draft restored
  await p.reload(); await p.waitForTimeout(600);
  const restored = await p.inputValue('#f-brand').catch(() => 'n/a');
  const stepAfterReload = await p.locator('.st.on .st-l').innerText();
  // mobile, Thai
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  m.on('pageerror', e => errors.push('m pageerror: ' + e.message));
  await m.goto(url); await m.click('#lang-th'); await m.waitForTimeout(1200);
  await m.screenshot({ path: out + '5-mobile-th.png', fullPage: true });
  const overflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const fonts = await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family).filter((v, i, a) => a.indexOf(v) === i));
  console.log(JSON.stringify({ sendError, draftKeptAfterFail, draftClearedAfterSend, posts: posts.length, postedRef: posted.ref, postedPhotos: (posted.photos || []).length, postedKeys: Object.keys(posted), feesNoBadge, fees, nPhotos, errCount, appliancesShown, pledgeErr, consentErr, doneText, row: JSON.parse(row), restored, stepAfterReload, overflow, fonts, errors }, null, 1));
  await b.close();
})();
