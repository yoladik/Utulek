// Grafika přes obraz podle střihového plánu: titulky po slovech, háček, panel stavu, ceník, karty A/B, závěr.
import { PLAN } from './plan.js';
import { pruzina, Penize, kc } from './hud.js';

const frame = document.getElementById('frame');
const caption = document.getElementById('caption');
const panel = document.getElementById('panel');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const el = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; frame.appendChild(d); return d; };

const css = document.createElement('style');
css.textContent = `
  .caption { display: flex; flex-wrap: wrap; justify-content: center; align-content: flex-start; column-gap: 34px; font-size: 112px !important; padding: 0 40px; }
  .caption .slovo { display: inline-block; }
  .caption .slovo.ted { color: #ffd23f; }
  .hacek { position: absolute; left: 40px; right: 40px; top: 300px; text-align: center; font: 128px/1.02 Anton, sans-serif; color: #fff;
           -webkit-text-stroke: 16px #1b1b1b; paint-order: stroke fill; }
  .hacek .hl, .konec-text .hl { color: #ffd23f; }
  .cenik { position: absolute; left: 50px; display: flex; align-items: center; gap: 22px; padding: 14px 40px 14px 18px; border-radius: 70px;
           color: #fff; font: 64px Anton, sans-serif; box-shadow: 0 10px 0 rgba(0,0,0,.25); transform-origin: left center; white-space: nowrap; }
  .cenik .ik { width: 96px; height: 96px; border-radius: 50%; background: #fff; display: grid; place-items: center; font-size: 58px; }
  .cenik b { color: #ffe27a; font-weight: 400; }
  .ab { position: absolute; top: 330px; width: 440px; height: 520px; border-radius: 44px; color: #fff; text-align: center;
        box-shadow: 0 14px 0 rgba(0,0,0,.28); border: 8px solid #fff; transform-origin: center; }
  .ab .pismeno { font: 250px/1 Anton, sans-serif; margin-top: 30px; -webkit-text-stroke: 12px #1b1b1b; paint-order: stroke fill; }
  .ab .co { font: 70px/1.05 Anton, sans-serif; margin-top: 10px; -webkit-text-stroke: 8px #1b1b1b; paint-order: stroke fill; }
  .mince { position: absolute; left: 350px; top: 250px; width: 380px; height: 380px; border-radius: 50%;
           background: radial-gradient(circle at 35% 30%, #fff6b8 0%, #ffd23f 35%, #e9a91a 70%, #b97d0c 100%);
           border: 14px solid #a86f08; box-shadow: inset 0 0 0 10px #f5c542, 0 16px 0 rgba(0,0,0,.3);
           display: grid; place-items: center; color: #8a5a00; text-align: center; }
  .mince .c { font: 230px/0.8 Anton, sans-serif; text-shadow: 0 4px 0 #fff2a8; }
  .mince .k { font: 70px/1 Anton, sans-serif; margin-top: -10px; }
  .paprsky { position: absolute; left: 190px; top: 90px; width: 700px; height: 700px; border-radius: 50%;
             background: repeating-conic-gradient(rgba(255,240,150,.85) 0deg 10deg, rgba(255,240,150,0) 10deg 22deg);
             -webkit-mask: radial-gradient(circle, #000 25%, transparent 70%); mask: radial-gradient(circle, #000 25%, transparent 70%); }
  .razitko { position: absolute; left: 0; right: 0; top: 560px; margin: 0 auto; width: 640px; text-align: center; padding: 6px 0 14px;
             font: 120px/1 Anton, sans-serif; color: #e5302b; border: 14px solid #e5302b; border-radius: 26px; background: rgba(255,255,255,.85); }
  .vyhra { position: absolute; left: 290px; top: 330px; width: 500px; height: 560px; border-radius: 44px; background: #2e6fd0; border: 8px solid #fff;
           color: #fff; text-align: center; box-shadow: 0 14px 0 rgba(0,0,0,.28); }
  .vyhra .pismeno { font: 260px/1 Anton, sans-serif; margin-top: 30px; -webkit-text-stroke: 12px #1b1b1b; paint-order: stroke fill; }
  .vyhra .co { font: 76px/1.05 Anton, sans-serif; -webkit-text-stroke: 8px #1b1b1b; paint-order: stroke fill; }
  .razitko2 { position: absolute; left: 0; right: 0; margin: 0 auto; width: 720px; text-align: center; padding: 6px 0 14px;
              font: 104px/1 Anton, sans-serif; color: #e5302b; border: 14px solid #e5302b; border-radius: 26px; background: rgba(255,255,255,.9); }
  .bublina { position: absolute; display: flex; align-items: center; gap: 14px; padding: 14px 28px 14px 18px; background: #fff; border: 7px solid #1b1b1b;
             border-radius: 60px; font: 46px Anton, sans-serif; color: #1b1b1b; box-shadow: 0 10px 0 rgba(0,0,0,.25); white-space: nowrap; }
  .bublina i { font-style: normal; font-size: 80px; line-height: 1; }
  .bublina::after { content: ''; position: absolute; bottom: -26px; left: 60px; border: 18px solid transparent; border-top: 22px solid #1b1b1b; }
  .vydaj { position: absolute; right: 50px; top: 175px; padding: 8px 24px; border-radius: 40px; background: #e5484d; color: #fff;
           font: 50px Anton, sans-serif; text-align: right; box-shadow: 0 6px 0 rgba(0,0,0,.25); transform-origin: right top; }
  .vydaj small { display: block; font: 26px Anton, sans-serif; opacity: .9; }
  .zatmeni { position: absolute; inset: 0; background: rgba(15, 18, 25, .55); }
  .konec-text { position: absolute; left: 0; right: 0; top: 1000px; text-align: center; font: 112px/1.05 Anton, sans-serif; color: #fff;
                -webkit-text-stroke: 14px #1b1b1b; paint-order: stroke fill; }
`;
document.head.appendChild(css);

// --- titulky: skupiny po max. 3 slovech, konec skupiny u interpunkce
const skupiny = [];
if (PLAN) {
  let akt = [];
  PLAN.slova.forEach((s, i) => {
    akt.push(s);
    const dalsi = PLAN.slova[i + 1];
    if (akt.length >= 3 || /[.,!?…:]$/.test(s.text) || !dalsi || dalsi.replika !== s.replika) { skupiny.push(akt); akt = []; }
  });
}
let posledniSkupina = null;
function titulky(t) {
  let g = null;
  for (let i = 0; i < skupiny.length; i++) {
    const s = skupiny[i], dalsi = skupiny[i + 1];
    const konec = Math.min(dalsi ? dalsi[0].t0 : Infinity, s[s.length - 1].t1 + 0.5);
    if (t >= s[0].t0 - 0.03 && t < konec) { g = s; break; }
  }
  if (!g) { caption.style.opacity = 0; return; }
  if (g !== posledniSkupina) {
    caption.innerHTML = g.map(s => `<span class="slovo">${s.text.replace(/[,:]$/, '')}</span>`).join('');
    posledniSkupina = g;
  }
  [...caption.children].forEach((sp, i) => sp.classList.toggle('ted', t >= g[i].t0 && (i === g.length - 1 || t < g[i + 1].t0)));
  caption.style.opacity = 1;
  caption.style.transform = `scale(${(0.85 + 0.15 * pruzina(clamp((t - g[0].t0) / 0.25))).toFixed(3)})`;
}

// --- prvky podle plánu
const prvky = [];
let kasaPenize = null;
const odecty = [];
for (const h of PLAN ? PLAN.hud : []) {
  if (h.typ === 'banner') {
    const d = el('hacek', h.text);
    prvky.push(t => {
      const p = t - h.od, z = clamp((t - h.do) / 0.25);
      d.style.opacity = p < 0 || z >= 1 ? 0 : 1 - z;
      d.style.transform = `scale(${(pruzina(clamp(p / 0.4)) * (1 + 0.2 * z)).toFixed(3)}) rotate(-3deg)`;
    });
  } else if (h.typ === 'panel') {
    document.getElementById('rows').innerHTML = Object.entries(h.data).map(([k, v]) => {
      const c = v <= 2 ? '#e5484d' : v <= 5 ? '#f5b82e' : '#46c25a';
      return `<div class="row"><span>${k.toUpperCase()}</span><div class="bar"><i style="width:${Math.max(4, v * 10)}%;background:${c}"></i></div><span class="val">${v}/10</span></div>`;
    }).join('');
    const radky = [...document.getElementById('rows').children];
    prvky.push(t => {
      for (const [k, [z0, z1]] of Object.entries(h.zmena || {})) {        // animovaná změna hodnoty (např. Budova 1 → 2)
        const i = Object.keys(h.data).indexOf(k); if (i < 0) continue;
        const q = clamp((t - h.zmena_t[k]) / 0.6), v = z0 + (z1 - z0) * q;
        const r = radky[i], c = v <= 2 ? '#e5484d' : v <= 5 ? '#f5b82e' : '#46c25a';
        r.querySelector('i').style.width = Math.max(4, v * 10) + '%'; r.querySelector('i').style.background = q > 0.5 ? '#46c25a' : c;
        r.querySelector('.val').textContent = (q >= 1 ? z1 : z0) + '/10';
        r.style.transform = q > 0 && q < 1 ? `scale(${1 + 0.08 * Math.sin(q * Math.PI)})` : '';
      }
      const p = clamp((t - h.od) / 0.35), z = clamp((t - h.do) / 0.3);
      panel.style.display = t >= h.od && z < 1 ? 'block' : 'none';
      panel.style.transform = `translateX(${(-700 * (1 - pruzina(p)) - 700 * z).toFixed(0)}px)`;
    });
  } else if (h.typ === 'cenik') {
    h.polozky.forEach((p, i) => {
      const d = el('cenik', `<div class="ik">${p.ikona}</div>${p.text} <b>= ${p.castka} Kč</b>`);
      d.style.background = p.barva; d.style.top = `${300 + i * 150}px`;
      prvky.push(t => {
        const q = t - p.t, z = clamp((t - h.do) / 0.3);
        d.style.opacity = q < 0 || z >= 1 ? 0 : 1;
        d.style.transform = `scale(${(pruzina(clamp(q / 0.4)) * (1 - z)).toFixed(3)}) rotate(${i % 2 ? 2 : -2}deg)`;
      });
    });
  } else if (h.typ === 'mince') {
    const pap = el('paprsky'), m = el('mince', `<div><div class="c">${h.text}</div><div class="k">Kč</div></div>`), raz = el('razitko', h.razitko);
    prvky.push(t => {
      const q = t - h.t, z = clamp((t - h.do + 0.35) / 0.35);
      const vid = q >= 0 && z < 1;
      [pap, m, raz].forEach(e => { e.style.display = vid ? 'block' : 'none'; });
      if (!vid) return;
      // pád s odrazem + točení kolem svislé osy, pak lehké vznášení
      const p = clamp(q / 0.42);
      let y = -700 * (1 - p) * (1 - p);
      if (q > 0.42) y = -Math.abs(Math.sin((q - 0.42) * 9)) * 60 * Math.exp(-(q - 0.42) * 6) + Math.sin(q * 3) * 6;
      const spin = q < 0.9 ? Math.cos(q * 20) : 1;
      m.style.transform = `translateY(${y.toFixed(0)}px) scaleX(${(0.15 + 0.85 * Math.abs(spin)).toFixed(3)}) scale(${(1 - 0.6 * z).toFixed(3)})`;
      m.style.opacity = 1 - z;
      // paprsky se roztočí po dopadu
      const r = clamp((q - 0.42) / 0.3);
      pap.style.opacity = (r * (1 - z)).toFixed(3);
      pap.style.transform = `rotate(${(q * 40).toFixed(1)}deg) scale(${(0.5 + 0.5 * pruzina(r)).toFixed(3)})`;
      // razítko PRODÁNO! bouchne
      const s = q - 0.8;
      raz.style.opacity = s < 0 ? 0 : 1 - z;
      raz.style.transform = `scale(${(s < 0 ? 3 : 1 + 2 * Math.max(0, 1 - s / 0.12) ** 2).toFixed(3)}) rotate(-10deg) translateY(${(z * -80).toFixed(0)}px)`;
    });
  } else if (h.typ === 'penize') {
    const pen = new Penize({ start: h.start, od: h.zacatek || 0, zdroje: h.zdroje });
    kasaPenize = pen;
    prvky.push(t => pen.render(t));
  } else if (h.typ === 'odecet') {                 // průběžné výdaje: kasa klesne + vyletí červený štítek „−X Kč popis“
    const d = el('vydaj', `−${kc(h.castka)}<small>${h.popis || ''}</small>`);
    const blizko = odecty.filter(o => Math.abs(o.t - h.t) < 1.6).length;      // štítky blízko sebe pod sebou
    d.style.top = (175 + (blizko % 3) * 135) + 'px';
    odecty.push({ t: h.t, castka: h.castka });
    prvky.push(t => {
      const q = t - h.t;
      d.style.opacity = q < 0 || q > 1.6 ? 0 : Math.min(1, (1.6 - q) / 0.4);
      d.style.transform = `translateY(${(Math.max(0, q) * 12).toFixed(0)}px) scale(${pruzina(clamp(q / 0.3)).toFixed(3)})`;
    });
  } else if (h.typ === 'vyhra') {
    const d = el('vyhra', `<div class="pismeno">${h.pismeno}</div><div class="co">${h.text}</div>`);
    const r = el('razitko2', h.razitko); r.style.top = '760px';
    prvky.push(t => {
      const q = t - h.t, z = clamp((t - h.do) / 0.3), vid = q >= 0 && z < 1;
      d.style.opacity = r.style.opacity = 0;
      if (!vid) return;
      d.style.opacity = 1 - z;
      d.style.transform = `scale(${(pruzina(clamp(q / 0.4)) * (1 - 0.4 * z)).toFixed(3)}) rotate(-3deg)`;
      const s2 = q - 0.6;
      r.style.opacity = s2 < 0 ? 0 : 1 - z;
      r.style.transform = `scale(${(s2 < 0 ? 3 : 1 + 2 * Math.max(0, 1 - s2 / 0.12) ** 2).toFixed(3)}) rotate(-8deg)`;
    });
  } else if (h.typ === 'prani') {
    const pozice = [[70, 330], [560, 430], [110, 560], [580, 690], [140, 820]];
    const bubliny = h.polozky.map((p, i) => { const d = el('bublina', `<i>${p.emoji}</i>${p.jmeno}`); d.style.left = pozice[i % 5][0] + 'px'; d.style.top = pozice[i % 5][1] + 'px'; return d; });
    const r = h.razitko ? el('razitko2', h.razitko.text) : null; if (r) r.style.top = '600px';
    prvky.push(t => {
      const z = clamp((t - h.do) / 0.3);
      h.polozky.forEach((p, i) => {
        const q = t - p.t, d = bubliny[i];
        d.style.opacity = q < 0 || z >= 1 ? 0 : 1;
        d.style.transform = `scale(${(pruzina(clamp(q / 0.35)) * (1 - z)).toFixed(3)}) rotate(${i % 2 ? 3 : -3}deg) translateY(${(Math.sin(t * 2 + i) * 6).toFixed(1)}px)`;
      });
      if (r) {
        const s2 = t - h.razitko.t;
        r.style.opacity = s2 < 0 || z >= 1 ? 0 : 1;
        r.style.transform = `scale(${(s2 < 0 ? 3 : 1 + 2 * Math.max(0, 1 - s2 / 0.12) ** 2).toFixed(3)}) rotate(-8deg)`;
      }
    });
  } else if (h.typ === 'ab' || h.typ === 'konec') {
    const zat = h.typ === 'konec' ? el('zatmeni') : null;
    const txt = h.typ === 'konec' ? el('konec-text', h.text) : null;
    const karty = ['a', 'b'].map((k, i) => {
      const d = el('ab', `<div class="pismeno">${k.toUpperCase()}</div><div class="co">${h[k]}</div>`);
      d.style.left = i ? '580px' : '60px'; d.style.background = i ? '#f0872a' : '#2e6fd0';
      return d;
    });
    prvky.push(t => {
      const z = clamp((t - h.do) / 0.3);
      const casy = h.typ === 'ab' ? [h.ta, h.tb] : [h.od + 0.1, h.od + 0.3];
      karty.forEach((d, i) => {
        const q = t - casy[i];
        d.style.opacity = q < 0 || z >= 1 ? 0 : 1;
        const kyv = h.typ === 'konec' ? Math.sin((t - h.od) * 5 + i * 2) * 3 : (i ? 3 : -3);
        d.style.transform = `scale(${(pruzina(clamp(q / 0.45)) * (1 - z)).toFixed(3)}) rotate(${kyv.toFixed(2)}deg)`;
      });
      if (zat) zat.style.opacity = clamp((t - h.od) / 0.3) * (1 - z);
      if (txt) {
        const q = t - h.od - 0.5;
        txt.style.opacity = q < 0 ? 0 : 1;
        txt.style.transform = `scale(${pruzina(clamp(q / 0.4)).toFixed(3)})`;
      }
    });
  }
}

export function hud(t) {
  titulky(t);
  // na konci (závěrečná karta) titulky schovat
  const konec = PLAN && PLAN.hud.find(h => h.typ === 'konec');
  if (konec && t >= konec.od) caption.style.opacity = 0;
  for (const f of prvky) f(t);
  if (kasaPenize && odecty.length) {                 // kasa = připsané mince − dosavadní výdaje (plynule)
    const kasa = document.querySelector('.kasa-cislo');
    const minus = odecty.reduce((a, o) => a + o.castka * clamp((t - o.t) / 0.6), 0);
    kasa.textContent = kc(kasaPenize.posledni - minus);
    const akt = odecty.some(o => t >= o.t && t < o.t + 0.6);
    kasa.style.color = akt ? '#ff8a80' : '';
  }
}
