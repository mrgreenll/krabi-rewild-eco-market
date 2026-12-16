const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const lang of ['en', 'th']) for (const ht of [900, 640]) for (const w of [320, 360, 390, 430, 480, 560, 561, 600, 680, 768, 820, 900, 1000, 1060, 1061, 1180, 1181, 1280, 1440, 1700]) {
    const p = await b.newPage({ viewport: { width: w, height: ht }, reducedMotion: 'reduce' });
    await p.goto('file://' + process.argv[2]); if (lang === 'en') await p.click('#lang-en');   /* the page opens in Thai */ await p.waitForTimeout(500);
    const hits = await p.evaluate(() => {
      const r = e => e.getBoundingClientRect(), out = [];
      const fl = [...document.querySelectorAll('.hero .fl')].filter(e => getComputedStyle(e).display !== 'none');
      const tx = [...document.querySelectorAll('.hero .word, .hero .lang, #motto span, .hero h1 span, .hero .when, #hero-cta, .emblem img')];
      for (const f of fl) for (const t of tx) { const a = r(f), c = r(t), m = 2;
        if (a.left < c.right - m && a.right > c.left + m && a.top < c.bottom - m && a.bottom > c.top + m) out.push(f.className + ' x ' + (t.getAttribute('class') || t.id || t.tagName) + ' ' + (t.textContent || '').slice(0, 14)); }
      return out; });
    if (hits.length) { bad++; console.log(lang, w + 'x' + ht, hits.join(' | ').replace(/\s+/g, ' ')); }
    if ([390, 600, 820, 1280].includes(w) && lang === 'en') await p.screenshot({ path: `shots/o-${w}.png`, clip: { x: 0, y: 0, width: w, height: Math.min(900, 520) } });
    await p.close();
  }
  console.log('widths with overlaps:', bad); await b.close();
})();
