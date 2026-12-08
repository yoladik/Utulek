// Render testovací scény: node render.js still <out.png> [t] [query]  |  node render.js clip <out.mp4> <sekundy>
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = __dirname;
// GPU=1 → vykreslovat grafickou kartou (doma na PC, mnohem rychlejší); jinak softwarově (cloud bez GPU)
const SPUSTENI = process.env.GPU === '1'
  ? { headless: true, args: ['--use-gl=angle', '--enable-gpu', '--ignore-gpu-blocklist'] }
  : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] };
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

// Celý díl podle střihového plánu: každý záběr ve vlastní stránce, snímky do jednoho ffmpeg + zvuková stopa
async function renderPlan(planName, out) {
  const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'plan', planName + '.json')));
  const fps = plan.fps, n = Math.round(plan.delka * fps);
  const stopa = path.join(ROOT, '..', plan.stopa);
  const srv = await serve();
  const browser = await chromium.launch(SPUSTENI);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-ss', String(+(process.env.OD || 0)), '-i', stopa,
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-c:a', 'aac', '-b:a', '192k', '-shortest', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now(); let k = 0;
  const od = +(process.env.OD || 0), doo = +(process.env.DO || 1e9);   // volitelně jen výřez (sekundy)
  for (let z = 0; z < plan.zabery.length; z++) {
    const zab = plan.zabery[z];
    const k1 = Math.round(Math.min(zab.do, doo) * fps);
    if (k >= k1) continue;
    k = Math.max(k, Math.round(Math.max(zab.od, od) * fps));
    if (k >= k1) continue;
    const page = await browser.newPage({ viewport: { width: +(process.env.VW || 1080), height: +(process.env.VH || 1920) } });
    page.on('pageerror', e => console.error('PAGE ERROR:', e.message));
    page.on('console', m => { if (m.type() === 'error') console.error('PAGE:', m.text()); });
    await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?plan=${planName}&zaber=${z}`);
    await page.waitForFunction(() => window.__hotovo === true, null, { timeout: 20000 });
    const frame = await page.$('#frame');
    for (; k < k1 && k < n; k++) {
      await page.evaluate(t => window.__render(t), k / fps);
      ff.stdin.write(await frame.screenshot({ type: 'jpeg', quality: 92 }));
    }
    console.log(`záběr ${z + 1}/${plan.zabery.length} (${zab.scena}/${zab.akce}) hotov, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    await page.close();
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close(); srv.close();
  console.log(`hotovo: ${out}`);
}

(async () => {
  const [mode, out, arg3, query = ''] = process.argv.slice(2);
  if (mode === 'plan') return renderPlan(out, arg3);   // node render.js plan dil-01-yt out.mp4
  const srv = await serve();
  const browser = await chromium.launch(SPUSTENI);
  const page = await browser.newPage({ viewport: { width: +(process.env.VW || 1080), height: +(process.env.VH || 1920) } });
  page.on('console', m => { if (m.type() === 'error') console.error('PAGE:', m.text()); });
  page.on('pageerror', e => console.error('PAGE ERROR:', e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?${query}`);
  await page.waitForFunction(() => window.__hotovo === true, null, { timeout: 20000 });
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
