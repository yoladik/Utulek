const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const varianty = [
    [1350, 'pravidla-fb-1080x1350.png', '--pad:34px;--fs:140px;--h1:84px;--gap:16px;--ct:40px;--rp:9px;--rt:36px;--rs:24px'],
    [1920, 'pravidla-story-1080x1920.png', '--pad:200px;--fs:200px;--h1:100px;--gap:26px;--ct:44px;--rp:14px;--rt:40px;--rs:27px'],
  ];
  for (const [h, out, v] of varianty) {
    const p = await b.newPage({ viewport: { width: 1080, height: h } });
    await p.goto('file://' + __dirname + '/pravidla.html');
    await p.addStyleTag({ content: `body{--h:${h}px;${v}}` });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    await p.screenshot({ path: out });
  }
  await b.close();
})();
