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
  // The page scrolls smoothly (to the first unanswered box after an empty Continue, and to the top of each new step).
  // A forced click skips Playwright's wait for the box to stop moving, so it lands wherever the box was a moment ago.
  // Never force: check() waits for the scroll to finish, confirms the box itself takes the click, and fails if it does not end up ticked.
  const tick = sel => p.check(sel);
  await p.goto(url); await p.waitForTimeout(1500);
  // a first visit opens in Thai, whatever the browser's language; the rest of this run reads the English wording
  const defaultLang = await p.evaluate(() => document.documentElement.lang + ' / ' + document.querySelector('#hero-cta').innerText.trim());
  const pauseButton = await p.locator('#motion-toggle').count();
  // a draft left by the older form says English without anyone having chosen it: still Thai
  await p.evaluate(() => localStorage.setItem(CONFIG.storageKey, JSON.stringify({ v: 2, state: { brand: 'Old draft' }, cur: 0, maxReached: 0, lang: 'en' })));
  await p.reload(); await p.waitForTimeout(600);
  const oldDraftLang = await p.evaluate(() => document.documentElement.lang + ' / kept answer: ' + document.querySelector('#f-brand').value);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(600);
  await p.click('#lang-en'); await p.waitForTimeout(300);
  await p.fill('#f-brand', 'x'); await p.waitForTimeout(700); await p.reload(); await p.waitForTimeout(600);
  const chosenEnglishStays = await p.evaluate(() => document.documentElement.lang);
  await p.fill('#f-brand', '');
  await p.screenshot({ path: out + '1-top.png', fullPage: true });
  // empty continue shows errors
  await p.click('#btn-next');
  const errCount = await p.locator('.err:not([hidden])').count();
  // each box only takes its own kind of answer
  const fmt = {};
  await p.fill('#f-phone', ''); await p.type('#f-phone', 'call me 08a1-234 ๕๖๗๘'); fmt.phoneKeepsDigitsOnly = await p.inputValue('#f-phone');
  await p.fill('#f-phone', '12345'); await p.locator('#f-phone').blur(); fmt.shortPhone = await p.locator('#err-phone').innerText();
  await p.fill('#f-email', 'mali@example'); await p.locator('#f-email').blur(); fmt.badEmail = await p.locator('#err-email').innerText();
  await p.fill('#f-email', 'mali@example.com'); await p.locator('#f-email').blur(); fmt.goodEmailClears = !(await p.locator('#err-email').isVisible());
  await p.fill('#f-line', 'ร้าน มะลิ'); await p.locator('#f-line').blur(); fmt.thaiLineId = await p.locator('#err-line').innerText();
  await p.fill('#f-line', '@baancoconut'); await p.locator('#f-line').blur(); fmt.goodLineClears = !(await p.locator('#err-line').isVisible());
  await p.fill('#f-contact', '12345'); await p.locator('#f-contact').blur(); fmt.numberAsName = await p.locator('#err-contact').innerText();
  fmt.stars = await p.locator('#step-host .req').count() + ' on step 1, labels: ' + (await p.locator('#step-host label .req, #step-host legend .req').evaluateAll(els => els.map(e => e.closest('[data-f]').dataset.f).join(',')));
  fmt.phoneKeyboard = await p.getAttribute('#f-phone', 'type') + '/' + await p.getAttribute('#f-phone', 'inputmode');
  // step 1
  await p.fill('#f-brand', 'Baan Coconut Soap'); await p.fill('#f-about', 'Family coconut pancakes from Ao Nang.'); await p.fill('#f-contact', 'Mali S.'); await p.fill('#f-phone', '081 234 5678');
  await p.fill('#f-based', 'Ao Nang, Krabi'); await tick('#f-prefer-line');
  await p.setInputFiles('#f-logo', [{ name: 'l.png', mimeType: 'image/png', buffer: png }]); await p.waitForTimeout(300);
  await p.click('#btn-next');
  // step 2
  await tick('#f-category-food');
  const productsStar = await p.locator('[data-f="products"] .req').count();   // want 0: the question is optional
  await p.fill('#f-products', 'Coconut pancakes cooked to order, served on banana leaf.');
  await tick('#f-source-local'); await tick('#f-source-handmade'); await tick('#f-diet-halal');
  await tick('#f-priceRange-u100'); await tick('#f-priceRange-p100');
  await p.setInputFiles('#f-photos', [{ name: 'a.png', mimeType: 'image/png', buffer: png }, { name: 'b.png', mimeType: 'image/png', buffer: png }]);
  await p.waitForTimeout(400);
  await p.click('#btn-next');
  // step 3
  await p.click('#btn-next'); await p.waitForTimeout(200); console.log('days error when unticked:', JSON.stringify(await p.locator('#err-days').innerText()));
  await tick('#f-days-all');
  await p.type('#f-staff', 'two 0x2.5'); fmt.staffKeepsDigitsOnly = await p.inputValue('#f-staff'); fmt.staffKeyboard = await p.getAttribute('#f-staff', 'inputmode');
  await tick('#f-space-s43'); await p.fill('#f-staff', '2');
  const feesNoBadge = await p.locator('#stall-fees').innerText(); await tick('#f-green25-yes'); await tick('#f-power-appliances');   /* choosing this shows the appliances box */
  const appliancesShown = await p.locator('[data-f="appliances"]').isVisible();
  await p.fill('#f-appliances', 'Electric griddle 1200 W'); await tick('#f-cooking-electric');
  await p.locator('.apply-grid').screenshot({ path: out + '2-step3.png' });
  await p.click('#btn-next');
  // step 4
  const step4 = { storyStar: await p.locator('[data-f="story"] .req').count(), demoField: await p.locator('#f-demo').count() };   // want 0 and 0
  await tick('#f-packaging-leaf'); await p.fill('#f-story', 'Local coconuts, no plastic, leftovers go to compost.');
  await p.click('#btn-next');
  const pledgeErr = await p.locator('#err-pledges').isVisible();
  const pledgeBoxes = await p.locator('[data-f="pledges"] input[type=checkbox]').count();   // want 4
  for (const k of ['p1', 'p2', 'p3', 'p4']) await tick('#f-pledges-' + k);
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
  await m.goto(url); await m.waitForTimeout(1200);   // opens in Thai by itself
  await m.screenshot({ path: out + '5-mobile-th.png', fullPage: true });
  const overflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const fonts = await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family).filter((v, i, a) => a.indexOf(v) === i));
  console.log(JSON.stringify({ pledgeBoxes, promiseSent: (posted.row || {}).Promise, productsStar, step4, demoColumnSent: 'Demo or workshop' in (posted.row || {}), defaultLang, oldDraftLang, chosenEnglishStays, pauseButton, fmt, sendError, draftKeptAfterFail, draftClearedAfterSend, posts: posts.length, postedRef: posted.ref, postedPhotos: (posted.photos || []).length, postedKeys: Object.keys(posted), feesNoBadge, fees, nPhotos, errCount, appliancesShown, pledgeErr, consentErr, doneText, row: JSON.parse(row), restored, stepAfterReload, overflow, fonts, errors }, null, 1));
  await b.close();
})();
