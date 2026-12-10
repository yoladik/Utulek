// HUD efekty nad 3D scénou (DOM ve #frame), vše deterministicky podle času t.
//  - titulky(t, [[od, 'TEXT'], ...])      přepínání titulků s „pop“ efektem
//  - Penize({start, od, do, zdroje})       mince letí do KASY a počítadlo naskakuje
//  - Banner                                velký nápis přes obraz (např. NOVÝ OBYVATEL!)
const frame = document.getElementById('frame');
const kasaPill = document.getElementById('kasa');
const kasaCislo = document.querySelector('.kasa-cislo');
const caption = document.getElementById('caption');

const css = document.createElement('style');
css.textContent = `
  .letici { position: absolute; left: 0; top: 0; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 50%;
            background: radial-gradient(circle at 35% 35%, #fff0a8, #f2b51f 65%); border: 5px solid #b97d0c;
            display: grid; place-items: center; color: #8a5a00; font: 30px Anton, sans-serif; box-shadow: 0 6px 0 rgba(0,0,0,.25); }
  .zdroj { position: absolute; left: 0; top: 0; padding: 12px 30px; border-radius: 50px; color: #fff; font: 58px Anton, sans-serif;
           white-space: nowrap; transform-origin: center; box-shadow: 0 8px 0 rgba(0,0,0,.25); -webkit-text-stroke: 0; }
  .zdroj b { color: #ffe27a; font-weight: 400; }
  .banner { position: absolute; left: 0; right: 0; top: 330px; text-align: center; font: 150px Anton, sans-serif; color: #ffd23f;
            -webkit-text-stroke: 16px #1b1b1b; paint-order: stroke fill; letter-spacing: 2px; }
`;
document.head.appendChild(css);

const ease = x => 1 - Math.pow(1 - x, 3);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// pružný nástup 0 → 1 s překmitem
export const pruzina = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3);
export const kc = n => Math.round(n).toLocaleString('cs-CZ').replace(/\s/g, ' ') + ' Kč';

function stred(el) {
  const f = frame.getBoundingClientRect(), r = el.getBoundingClientRect();
  return { x: r.left - f.left + r.width / 2, y: r.top - f.top + r.height / 2 };
}

// ---------------------------------------------------------------- titulky
let posledniTitulek = null;
export function titulky(t, seznam) {
  let akt = null;
  for (const s of seznam) if (t >= s[0]) akt = s;
  if (!akt) { caption.style.opacity = 0; return; }
  if (akt !== posledniTitulek) { caption.innerHTML = akt[1]; posledniTitulek = akt; }
  const s = 0.6 + 0.4 * pruzina(clamp((t - akt[0]) / 0.35));
  caption.style.opacity = 1;
  caption.style.transform = `scale(${s.toFixed(3)})`;
}

// ---------------------------------------------------------------- peníze do kasy
// zdroje: [{ text: 'LAJKY', castka: 1200, barva: '#e5484d', x, y, minci: 6 }]
export class Penize {
  constructor({ start = 0, od = 0, zdroje }) {
    this.start = start; this.od = od;
    this.cil = stred(kasaPill.querySelector('.coin'));
    this.zdroje = zdroje.map((z, i) => {
      const el = document.createElement('div');
      el.className = 'zdroj';
      el.style.background = z.barva;
      el.innerHTML = `${z.text} <b>+${kc(z.castka)}</b>`;
      el.style.opacity = 0;
      frame.appendChild(el);
      const t0 = start + i * 0.45;
      const n = z.minci || 6;
      const mince = [];
      for (let k = 0; k < n; k++) {
        const m = document.createElement('div');
        m.className = 'letici'; m.textContent = 'Kč'; m.style.opacity = 0;
        frame.appendChild(m);
        // každá mince nese díl částky, poslední dorovná zaokrouhlení
        mince.push({ el: m, t0: t0 + 0.25 + k * 0.09, dur: 0.75 + (k % 3) * 0.06, hodnota: z.castka / n, ox: (k % 3 - 1) * 40, oy: (k % 2) * 30 });
      }
      return { ...z, el, t0, mince };
    });
    this.vse = this.zdroje.flatMap(z => z.mince);
    this.celkem = this.zdroje.reduce((a, z) => a + z.castka, 0);
    this.konec = Math.max(...this.vse.map(m => m.t0 + m.dur));
    kasaCislo.textContent = kc(od);
  }
  render(t) {
    let pripsano = 0, posledniDopad = -99;
    for (const z of this.zdroje) {
      const p = t - z.t0;
      const zmiz = clamp((t - (z.t0 + 1.6)) / 0.3);
      z.el.style.opacity = p < 0 ? 0 : (1 - zmiz).toFixed(3);
      const s = pruzina(clamp(p / 0.4)) * (1 - zmiz * 0.3);
      const w = z.el.offsetWidth;
      z.el.style.transform = `translate(${z.x - w / 2}px, ${z.y - 40 - zmiz * 60}px) scale(${s.toFixed(3)}) rotate(${z.rot || 0}deg)`;
      for (const m of z.mince) {
        const q = (t - m.t0) / m.dur;
        if (q < 0 || q >= 1) { m.el.style.opacity = 0; }
        else {
          const e = ease(q);
          const sx = z.x + m.ox, sy = z.y + m.oy;
          const x = sx + (this.cil.x - sx) * e;
          const y = sy + (this.cil.y - sy) * e - Math.sin(q * Math.PI) * 150;   // oblouk
          const sc = 1.2 - 0.5 * q;
          m.el.style.opacity = 1;
          m.el.style.transform = `translate(${x}px, ${y}px) scale(${sc.toFixed(3)}) rotate(${(q * 540).toFixed(0)}deg)`;
        }
        if (q >= 1) { pripsano += m.hodnota; posledniDopad = Math.max(posledniDopad, m.t0 + m.dur); }
      }
    }
    const hotovo = t >= this.konec;
    this.posledni = this.od + (hotovo ? this.celkem : pripsano);      // aktuální stav (odečty řeší hudplan)
    kasaCislo.textContent = kc(this.posledni);
    const odDopadu = t - posledniDopad;
    const puls = odDopadu >= 0 && odDopadu < 0.25 ? 0.12 * (1 - odDopadu / 0.25) : 0;
    kasaPill.style.transform = `scale(${(1 + puls).toFixed(3)})`;
    kasaPill.style.transformOrigin = 'right center';
    kasaCislo.style.color = puls > 0 ? '#fff6b0' : '';
  }
}

// ---------------------------------------------------------------- velký nápis
export class Banner {
  constructor(text, start, konec) {
    this.el = document.createElement('div');
    this.el.className = 'banner'; this.el.innerHTML = text; this.el.style.opacity = 0;
    frame.appendChild(this.el);
    this.start = start; this.konec = konec;
  }
  render(t) {
    const p = t - this.start, z = clamp((t - this.konec) / 0.25);
    if (p < 0 || z >= 1) { this.el.style.opacity = 0; return; }
    const s = pruzina(clamp(p / 0.45)) * (1 + z * 0.3);
    this.el.style.opacity = (1 - z).toFixed(3);
    this.el.style.transform = `scale(${s.toFixed(3)}) rotate(${(-4 + Math.sin(p * 6) * 1.5).toFixed(2)}deg)`;
  }
}
