// does the whole hero, button included, sit inside the first screen?
const { chromium } = require('playwright');
const shots = process.env.SHOTS_DIR;
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const sizes = [[1920, 950], [1440, 780], [1440, 900], [1366, 650], [1280, 720], [1280, 600], [1024, 700], [820, 1180], [768, 950], [600, 800], [430, 740], [414, 720], [390, 664], [390, 750], [375, 620], [375, 553], [360, 600], [360, 560], [320, 500]];
  for (const lang of ['th', 'en']) for (const [w, h] of sizes) {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce', deviceScaleFactor: 1 });
    await p.goto(/^https?:/.test(process.argv[2]) ? process.argv[2] : 'file://' + process.argv[2]); if (lang === 'en') await p.click('#lang-en'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const q = s => document.querySelector(s).getBoundingClientRect(); return { hero: Math.round(q('.hero').bottom), cta: Math.round(q('#hero-cta').bottom), u: getComputedStyle(document.querySelector('.emblem')).width, over: document.documentElement.scrollWidth - innerWidth }; });
    const fits = r.hero <= h + 1, cta = r.cta <= h - 8;
    if (!cta || r.over > 0) bad++;
    console.log(lang, w + 'x' + h, 'hero ends', r.hero, fits ? 'fits' : (cta ? 'button visible, edge below fold' : 'BUTTON CUT'), 'emblem', r.u, r.over > 0 ? 'OVERFLOW ' + r.over : '');
    if (shots && lang === 'th' && [[1440, 780], [390, 664], [1366, 650], [375, 553]].some(s => s[0] === w && s[1] === h)) await p.screenshot({ path: shots + '/fit-' + w + 'x' + h + '.png' });
    await p.close();
  }
  console.log('screens where the button is cut or the page is too wide:', bad);
  await b.close();
})();
