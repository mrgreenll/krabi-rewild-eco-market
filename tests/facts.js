// The key facts section under the poster: marker strokes, the drifting ribbon of stall kinds,
// the pegged paper tags with their prices, and the photo ribbon.
// Usage: node tests/facts.js <path or url to index.html>
const { chromium } = require('playwright');
(async () => {
  const arg = process.argv[2]; if (!arg) { console.error('usage: node tests/facts.js <path|url>'); process.exit(2); }
  const url = /^https?:/.test(arg) ? arg : 'file://' + require('path').resolve(arg);
  const b = await chromium.launch(), fails = [], out = {};
  const look = async (p) => p.evaluate(() => {
    const q = s => [...document.querySelectorAll(s)];
    return { marks: q('#lead mark').length, kinds: q('#looking-list li').length, tags: q('#tags .ptag').length,
      nums: q('#tags .num').map(e => e.textContent), hidden: q('#tags .ptag').filter(e => getComputedStyle(e).opacity !== '1').length,
      photos: q('.ribbon ul:not([aria-hidden]) img').length, noAlt: q('.ribbon ul:not([aria-hidden]) img').filter(i => !i.alt).length,
      broken: q('.ribbon img').filter(i => i.complete && !i.naturalWidth).length,
      overflow: document.documentElement.scrollWidth - innerWidth,
      moving: q('.band-move,.ribbon-move,.ptag').filter(e => getComputedStyle(e).animationName !== 'none').length };
  });
  for (const [name, width, lang, reduced] of [['phone th', 390, 'th', false], ['small phone en', 320, 'en', false], ['tablet th', 800, 'th', false], ['desktop en', 1280, 'en', false], ['reduced motion th', 1280, 'th', true]]) {
    const ctx = await b.newContext({ viewport: { width, height: 800 }, reducedMotion: reduced ? 'reduce' : 'no-preference' }), p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url); await p.waitForTimeout(500);
    if (lang === 'en') { await p.click('#lang-en'); await p.waitForTimeout(200); }
    await p.locator('#tags').scrollIntoViewIfNeeded(); await p.waitForTimeout(2600);
    await p.locator('#ribbon').scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
    const r = await look(p); out[name] = r;
    const want = { marks: 4, kinds: 7, tags: 4, hidden: 0, photos: 12, noAlt: 0, broken: 0, overflow: 0 };
    for (const k in want) if (r[k] !== want[k]) fails.push(`${name}: ${k} is ${r[k]}, want ${want[k]}`);
    if (r.nums.join(' ') !== '1,200 2,000 500') fails.push(`${name}: prices read ${r.nums.join(' ')}`);
    if (reduced ? r.moving !== 0 : r.moving < 6) fails.push(`${name}: ${r.moving} moving parts`);
    if (errs.length) fails.push(`${name}: ${errs.join('; ')}`);
    await ctx.close();
  }
  await b.close();
  console.log(JSON.stringify(out, null, 1));
  console.log(fails.length ? 'FAILED\n' + fails.join('\n') : 'key facts section: all good');
  process.exit(fails.length ? 1 : 0);
})();
