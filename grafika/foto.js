const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [h, pad, out] of [[1350, 40, 'pravidla-fb-1080x1350.png'], [1920, 230, 'pravidla-story-1080x1920.png']]) {
    const p = await b.newPage({ viewport: { width: 1080, height: h } });
    await p.goto('file://' + __dirname + '/pravidla.html');
    await p.addStyleTag({ content: `body{--h:${h}px;--pad:${pad}px}` + (h < 1500 ? '.ferda{width:150px;height:150px;border-width:8px}h1{font-size:78px;margin-top:8px}h2{font-size:46px}.karta{margin-top:18px;padding:16px 30px}.c{font-size:40px}.r{margin:8px 0}.r .t{font-size:36px}.r .t small{font-size:24px}.pata{margin-top:16px;font-size:34px}' : '') });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    await p.screenshot({ path: out });
  }
  await b.close();
})();
