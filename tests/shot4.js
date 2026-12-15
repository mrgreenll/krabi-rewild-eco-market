const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 });
  await p.goto('file://' + process.argv[2]); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2000);
  await p.screenshot({ path: 'shots/p-desktop.png' });
  await p.screenshot({ path: 'shots/p-desktop-full.png', fullPage: true });
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await m.goto('file://' + process.argv[2]); await m.waitForTimeout(2000);
  await m.screenshot({ path: 'shots/p-mobile.png' });
  await m.click('#lang-th'); await m.waitForTimeout(800);
  await m.screenshot({ path: 'shots/p-mobile-th.png' });
  console.log('overflow', await m.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  await b.close();
})();
