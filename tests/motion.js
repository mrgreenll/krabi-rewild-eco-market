const { chromium } = require('playwright');
const f = 'file://' + process.argv[2];
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 860 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(f); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  const rot = () => p.evaluate(() => [...document.querySelectorAll('.hero .fl')].map(e => getComputedStyle(e).rotate));
  const a = await rot(); await p.screenshot({ path: 'shots/m-1.png' }); await p.waitForTimeout(4000); const c = await rot(); await p.screenshot({ path: 'shots/m-2.png' });
  console.log('rotation t0', a.join(' '), '| t+4s', c.join(' '));
  console.log('motes', await p.evaluate(() => document.querySelectorAll('#motes i').length), 'label', await p.getAttribute('#motion-toggle', 'aria-label'));
  await p.click('#motion-toggle'); const d1 = await rot(); await p.waitForTimeout(1500); const d2 = await rot();
  console.log('paused holds still:', JSON.stringify(d1) === JSON.stringify(d2), 'label', await p.getAttribute('#motion-toggle', 'aria-label'));
  await p.reload(); await p.waitForTimeout(800);
  console.log('pause remembered after reload:', await p.evaluate(() => document.documentElement.classList.contains('still')));
  await p.click('#lang-th'); console.log('th label', await p.getAttribute('#motion-toggle', 'aria-label'));
  await p.click('#motion-toggle'); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('#apply').scrollIntoView()); await p.waitForTimeout(600);
  console.log('hero paused when scrolled away:', await p.evaluate(() => document.querySelector('.hero').classList.contains('away')));
  // reduced motion
  const c2 = await b.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } }); const q = await c2.newPage(); await q.goto(f); await q.waitForTimeout(800);
  console.log('reduced motion: motes', await q.evaluate(() => document.querySelectorAll('#motes i').length), 'button visible', await q.isVisible('#motion-toggle'), 'anim', await q.evaluate(() => getComputedStyle(document.querySelector('.hero .f1')).animationName));
  for (const w of [320, 360, 390]) { const m = await b.newPage({ viewport: { width: w, height: 800 } }); await m.goto(f); await m.waitForTimeout(600);
    console.log('width', w, 'overflow', await m.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'top bar fits', await m.evaluate(() => { const t = document.querySelector('.top').getBoundingClientRect(), k = document.querySelector('.top-tools').getBoundingClientRect(), br = document.querySelector('.brandline').getBoundingClientRect(); return k.right <= t.right + 1 && br.right < k.left; }));
    if (w === 320) await m.screenshot({ path: 'shots/m-320.png', clip: { x: 0, y: 0, width: 320, height: 300 } }); await m.close(); }
  console.log('errors', errs); await b.close();
})();
