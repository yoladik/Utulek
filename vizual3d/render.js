// Render testovací scény: node render.js still <out.png> [t] [query]  |  node render.js clip <out.mp4> <sekundy>
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = __dirname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.json': 'application/json' };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}

(async () => {
  const [mode, out, arg3, query = ''] = process.argv.slice(2);
  const srv = await serve();
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('console', m => { if (m.type() === 'error') console.error('PAGE:', m.text()); });
  page.on('pageerror', e => console.error('PAGE ERROR:', e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?${query}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
  const frame = await page.$('#frame');

  if (mode === 'still') {
    const t0 = Date.now();
    await page.evaluate(t => window.__render(t), parseFloat(arg3 || '4'));
    await frame.screenshot({ path: out });
    console.log(`still ${out} (${Date.now() - t0} ms)`);
  } else {
    const fps = 30, n = Math.round(parseFloat(arg3 || '4') * fps);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let i = 0; i < n; i++) {
      await page.evaluate(t => window.__render(t), i / fps);
      ff.stdin.write(await frame.screenshot({ type: 'jpeg', quality: 92 }));
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log(`clip ${out}: ${n} snímků za ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  await browser.close();
  srv.close();
})();
