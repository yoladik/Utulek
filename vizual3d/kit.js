// Útulek za 1 Kč – sdílená stavebnice: styly, materiály, kvádry, postavy a zvířata.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const _q = new URLSearchParams(location.search);
const W = +(_q.get('w') || 1080), H = +(_q.get('h') || 1920);   // jiný formát (banner) přes ?w=&h=
const params = new URLSearchParams(location.search);
// styl: kostky (původní test) | oble (měkké, pastelové) | toon (kreslené s obrysy)
const STYL = params.get('styl') || 'stred1';   // zvolený styl seriálu: stred1
const OBLE = STYL !== 'kostky';
// nastavení stylů: zaoblení hran, kulaté detaily, sytost barev, materiál
const NASTAVENI = {
  kostky: { zaobleni: 0,    maxR: 0,    kule: false, sytost: 0,    svetlost: 0,    drsnost: 0.85, plosky: true },
  kostky2:{ zaobleni: 0,    maxR: 0,    kule: false, sytost: 0.06, svetlost: 0.02, drsnost: 0.8,  plosky: true },
  stred1: { zaobleni: 0.12, maxR: 0.12, kule: false, sytost: 0.06, svetlost: 0.02, drsnost: 0.75, plosky: false },
  stred2: { zaobleni: 0.2,  maxR: 0.2,  kule: true,  sytost: 0.08, svetlost: 0.03, drsnost: 0.7,  plosky: false },
  oble:   { zaobleni: 0.32, maxR: 0.35, kule: true,  sytost: 0.12, svetlost: 0.04, drsnost: 0.55, plosky: false },
  toon:   { zaobleni: 0.32, maxR: 0.35, kule: true,  sytost: 0.12, svetlost: 0.04, drsnost: 0.55, plosky: false },
}[STYL];

// nálada světla: 'kontrast' (výchozí – o kousek tmavší, víc kontrastu) | 'puvodni'
const NALADA = {
  puvodni:  { expozice: 1.05, okoli: 1.0,  vypln: 1.0,  filtr: 'none' },
  kontrast: { expozice: 0.92, okoli: 0.7,  vypln: 0.65, filtr: 'contrast(1.15) saturate(1.08)' },
}[params.get('nalada') || 'kontrast'];

export { THREE, STYL, OBLE, NASTAVENI, NALADA, W, H, params };

export function vytvorRenderer() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = NALADA.expozice;
  renderer.domElement.style.filter = NALADA.filtr;
  document.getElementById('stage').appendChild(renderer.domElement);
  return renderer;
}

// --- pomocníci
const mats = {};
const toonGradient = (() => {
  const d = new Uint8Array([90, 170, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const outlineMat = new THREE.MeshBasicMaterial({ color: '#2b1d16', side: THREE.BackSide });
function veselejsi(color) {
  const c = new THREE.Color(color);
  c.offsetHSL(0, NASTAVENI.sytost, NASTAVENI.svetlost);
  return c;
}
export function mat(color) {
  if (!mats[color]) {
    const c = veselejsi(color);
    mats[color] = STYL === 'toon' ? new THREE.MeshToonMaterial({ color: c, gradientMap: toonGradient })
      : new THREE.MeshStandardMaterial({ color: c, roughness: NASTAVENI.drsnost, flatShading: NASTAVENI.plosky });
  }
  return mats[color];
}
const sphereGeo = new THREE.SphereGeometry(0.5, 24, 16);
function geometrie(w, h, d) {
  if (!OBLE || NASTAVENI.zaobleni === 0) return { geo: new THREE.BoxGeometry(w, h, d), scale: null };
  // malé detaily (oči, nos, knoflíky) -> elipsoidy, zbytek -> zaoblené kvádry
  if (NASTAVENI.kule && Math.max(w, h, d) <= 0.3) return { geo: sphereGeo, scale: [w, h, Math.max(d, 0.02)] };
  const r = Math.min(NASTAVENI.maxR, Math.min(w, h, d) * NASTAVENI.zaobleni);
  return { geo: new RoundedBoxGeometry(w, h, d, 3, r), scale: null };
}
export function box(parent, w, h, d, color, x, y, z, rx = 0, ry = 0, rz = 0, opts = {}) {
  const { geo, scale } = geometrie(w, h, d);
  const m = new THREE.Mesh(geo, opts.material || mat(color));
  if (scale) m.scale.set(...scale);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = opts.stin !== false; m.receiveShadow = true;
  if (STYL === 'toon' && opts.obrys !== false && Math.max(w, h, d) > 0.3) {
    const o = new THREE.Mesh(geo, outlineMat);
    const t = 0.035;
    const [sw, sh, sd] = scale || [w, h, d];
    o.scale.set((sw + 2 * t) / sw, (sh + 2 * t) / sh, (sd + 2 * t) / sd);
    if (scale) o.scale.set(1 + 2 * t / sw, 1 + 2 * t / sh, 1 + 2 * t / sd);
    o.castShadow = false;
    m.add(o);
  }
  parent.add(m);
  return m;
}
export function group(parent, x = 0, y = 0, z = 0, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g;
}
export function textTexture(lines, { w = 512, h = 192, bg = '#f4e7c6', fg = '#5a3a1a', font = 'Anton' } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#8a5a2b'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => {
    g.font = `${l.size}px ${font}`;
    g.fillStyle = l.color || fg;
    g.fillText(l.text, w / 2, l.y);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function mulberry(a) {
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// ---------------------------------------------------------------- postavy

// HONZA (hlavní hrdina). vzhled: barvy a doplňky, viz HONZA_VARIANTY.
export const HONZA_VARIANTY = {
  A: { nazev: 'A – Kluk od vedle', mikina: '#f0872a', klokanka: '#d8701a', kalhoty: '#3d5a8a', boty: '#f4f4f4', vlasy: '#6b4226', cepice: 'ksiltovka', cepiceBarva: '#2e6fd0' },
  B: { nazev: 'B – Rozcuch', mikina: '#2fae8f', klokanka: '#23907a', kalhoty: '#3b3f4a', boty: '#f4f4f4', vlasy: '#c46a2b', cepice: null, ucesek: 'rozcuch', pihy: true },
  C: { nazev: 'C – Kutil', mikina: '#e5484d', klokanka: '#c43a3f', kalhoty: '#4a6fa5', boty: '#6b4226', vlasy: '#3a2a20', cepice: 'kulich', cepiceBarva: '#f5b82e', laclace: '#4a6fa5', opasek: true },
  D: { nazev: 'D – Brejlouš', mikina: '#f5c542', klokanka: '#dca92a', kalhoty: '#2f4a6b', boty: '#e5484d', vlasy: '#2a1d16', cepice: null, ucesek: 'ofina', bryle: true },
  // --- mixy A + C
  E: { nazev: 'E – Áčko v laclácích', mikina: '#f0872a', klokanka: '#d8701a', kalhoty: '#3d5a8a', boty: '#f4f4f4', vlasy: '#6b4226', cepice: 'ksiltovka', cepiceBarva: '#2e6fd0', laclace: '#3d5a8a' },
  F: { nazev: 'F – Kutil s kšiltem dozadu', mikina: '#e5484d', klokanka: '#c43a3f', kalhoty: '#4a6fa5', boty: '#6b4226', vlasy: '#3a2a20', cepice: 'ksiltovka', cepiceBarva: '#2e6fd0', ksiltDozadu: true, laclace: '#4a6fa5', opasek: true },
  G: { nazev: 'G – Stavbyvedoucí', mikina: '#f0872a', klokanka: '#d8701a', kalhoty: '#3d5a8a', boty: '#6b4226', vlasy: '#6b4226', cepice: 'helma', cepiceBarva: '#f5c542', vesta: '#c6f03a' },
  H: { nazev: 'H – Bandana', mikina: '#2f4a6b', klokanka: '#253c58', kalhoty: '#7a5a3a', boty: '#6b4226', vlasy: '#3a2a20', cepice: 'bandana', cepiceBarva: '#e5484d', laclace: '#7a5a3a', opasek: true },
  I: { nazev: 'I – Áčko s kulichem', mikina: '#f0872a', klokanka: '#d8701a', kalhoty: '#3d5a8a', boty: '#f4f4f4', vlasy: '#6b4226', cepice: 'kulich', cepiceBarva: '#2e6fd0', opasek: true },
  J: { nazev: 'J – Tužka za uchem', mikina: '#e5484d', klokanka: '#c43a3f', kalhoty: '#4a6fa5', boty: '#6b4226', vlasy: '#3a2a20', cepice: 'ksiltovka', cepiceBarva: '#f5c542', laclace: '#4a6fa5', tuzka: true, rukavice: '#f5c542', strniste: true },
  K: { nazev: 'K – Flanelka', mikina: '#d3302b', klokanka: '#d3302b', kalhoty: '#3d5a8a', boty: '#6b4226', vlasy: '#6b4226', cepice: 'kulich', cepiceBarva: '#3a3f4a', karo: '#5a1a17', laclace: '#3d5a8a', opasek: true },
  L: { nazev: 'L – Pořád se zraní', mikina: '#f0872a', klokanka: '#d8701a', kalhoty: '#3d5a8a', boty: '#f4f4f4', vlasy: '#6b4226', cepice: 'ksiltovka', cepiceBarva: '#2e6fd0', naplast: true, obvaz: true },
  M: { nazev: 'M – Kutil s helmou', mikina: '#e5484d', klokanka: '#c43a3f', kalhoty: '#4a6fa5', boty: '#6b4226', vlasy: '#3a2a20', cepice: 'helma', cepiceBarva: '#f0872a', laclace: '#4a6fa5', opasek: true, rukavice: '#7a5a3a', naplast: true },
  N: { nazev: 'N – Montérky', mikina: '#2e6fd0', klokanka: '#2a5fb5', kalhoty: '#2e6fd0', boty: '#3a2a20', vlasy: '#6b4226', cepice: 'ksiltovka', cepiceBarva: '#f0872a', tuzka: true, opasek: true, montérky: true },
};

export function postavHonzu(parent, x, y, z, ry, vzhled = HONZA_VARIANTY.I) {   // zvolený vzhled: I
  const v = { kuze: '#f2c29b', ...vzhled };
  const honza = group(parent, x, y, z, ry);
  const h = honza;
  // nohy + boty
  box(h, 0.36, 0.95, 0.4, v.kalhoty, -0.22, 0.6, 0);
  box(h, 0.36, 0.95, 0.4, v.kalhoty, 0.22, 0.6, 0);
  box(h, 0.4, 0.18, 0.55, v.boty, -0.22, 0.09, 0.06);
  box(h, 0.4, 0.18, 0.55, v.boty, 0.22, 0.09, 0.06);
  // trup – mikina
  box(h, 1.0, 1.05, 0.6, v.mikina, 0, 1.6, 0);
  if (v.laclace) {                                                  // laclové kalhoty přes mikinu
    box(h, 0.7, 0.55, 0.05, v.laclace, 0, 1.4, 0.31);
    box(h, 0.12, 0.6, 0.05, v.laclace, -0.3, 1.85, 0.31);
    box(h, 0.12, 0.6, 0.05, v.laclace, 0.3, 1.85, 0.31);
    box(h, 0.08, 0.08, 0.04, '#f6c744', -0.3, 1.62, 0.34);
    box(h, 0.08, 0.08, 0.04, '#f6c744', 0.3, 1.62, 0.34);
  } else if (!v.karo && !v['montérky']) {
    box(h, 0.6, 0.28, 0.05, v.klokanka, 0, 1.35, 0.31);           // klokanka
    box(h, 0.06, 0.3, 0.04, '#ffffff', -0.12, 1.98, 0.32);         // tkaničky
    box(h, 0.06, 0.3, 0.04, '#ffffff', 0.12, 1.98, 0.32);
  }
  if (v.opasek) {                                                   // opasek s nářadím
    box(h, 1.04, 0.12, 0.64, '#6b4226', 0, 1.1, 0);
    box(h, 0.08, 0.3, 0.06, '#9aa4ad', 0.38, 1.0, 0.32);            // šroubovák
    box(h, 0.2, 0.08, 0.08, '#e5484d', 0.38, 1.18, 0.32);
    box(h, 0.14, 0.24, 0.1, '#8a6a45', -0.38, 1.02, 0.32);          // kapsička
  }
  if (v.karo) {                                                      // kostkovaná flanelka
    for (const py of [1.3, 1.62, 1.94]) box(h, 1.02, 0.08, 0.62, v.karo, 0, py, 0, 0, 0, 0, { obrys: false });
    for (const px of [-0.3, 0.0, 0.3]) box(h, 0.08, 1.02, 0.62, v.karo, px, 1.6, 0, 0, 0, 0, { obrys: false });
  }
  if (v.vesta) {                                                      // reflexní vesta
    box(h, 0.34, 0.95, 0.64, v.vesta, -0.33, 1.6, 0);
    box(h, 0.34, 0.95, 0.64, v.vesta, 0.33, 1.6, 0);
    box(h, 1.04, 0.08, 0.66, '#e9eef2', 0, 1.45, 0, 0, 0, 0, { obrys: false });
    box(h, 1.04, 0.08, 0.66, '#e9eef2', 0, 1.7, 0, 0, 0, 0, { obrys: false });
  }
  if (v['montérky']) {                                               // zip + kapsa na prsou montérek
    box(h, 0.05, 0.9, 0.04, '#c9ced4', 0, 1.6, 0.32);
    box(h, 0.26, 0.22, 0.04, '#2a5fb5', 0.25, 1.85, 0.32);
  }
  // levá ruka
  const rukaL = group(h, -0.6, 2.0, 0);
  box(rukaL, 0.3, 0.9, 0.34, v.mikina, -0.05, -0.38, 0);
  box(rukaL, 0.26, 0.24, 0.28, v.rukavice || v.kuze, -0.07, -0.92, 0);
  rukaL.rotation.z = -0.08;
  // pravá ruka (mávací)
  const rukaP = group(h, 0.6, 2.0, 0);
  box(rukaP, 0.3, 0.9, 0.34, v.mikina, 0.05, 0.42, 0);
  box(rukaP, 0.28, 0.28, 0.3, v.rukavice || v.kuze, 0.07, 0.98, 0);
  rukaP.rotation.z = -0.45;
  // hlava
  const hl = group(h, 0, 2.15, 0);
  box(hl, 0.95, 0.9, 0.85, v.kuze, 0, 0.5, 0);
  box(hl, 0.16, 0.22, 0.2, v.kuze, -0.52, 0.48, 0);                 // uši
  box(hl, 0.16, 0.22, 0.2, v.kuze, 0.52, 0.48, 0);
  // oči + víčka (na mrkání)
  const vicka = [];
  for (const sx of [-0.22, 0.22]) {
    box(hl, 0.24, 0.26, 0.04, '#ffffff', sx, 0.58, 0.43);
    box(hl, 0.12, 0.14, 0.04, '#1d1d1d', sx + 0.03, 0.56, 0.455);
    box(hl, 0.05, 0.05, 0.02, '#ffffff', sx + 0.06, 0.6, 0.475);
    const vg = group(hl, sx, 0.72, 0.47);                           // víčko roste shora dolů
    const vb = box(vg, 0.27, 0.29, 0.03, v.kuze, 0, -0.145, 0, 0, 0, 0, { obrys: false, stin: false });
    vg.scale.y = 0.001;
    vicka.push(vg);
    box(hl, 0.24, 0.05, 0.04, v.vlasy, sx, 0.77, 0.44, 0, 0, sx > 0 ? -0.12 : 0.12);  // obočí
  }
  if (v.bryle) {
    for (const sx of [-0.22, 0.22]) {
      box(hl, 0.36, 0.05, 0.04, '#1d1d1d', sx, 0.74, 0.5);
      box(hl, 0.36, 0.05, 0.04, '#1d1d1d', sx, 0.42, 0.5);
      box(hl, 0.05, 0.36, 0.04, '#1d1d1d', sx - 0.16, 0.58, 0.5);
      box(hl, 0.05, 0.36, 0.04, '#1d1d1d', sx + 0.16, 0.58, 0.5);
    }
    box(hl, 0.1, 0.04, 0.04, '#1d1d1d', 0, 0.62, 0.5);
  }
  if (v.pihy) for (const [px, py] of [[-0.32, 0.4], [-0.26, 0.36], [0.3, 0.4], [0.36, 0.36], [-0.36, 0.34], [0.26, 0.35]])
    box(hl, 0.04, 0.04, 0.02, '#c46a2b', px, py, 0.44, 0, 0, 0, { obrys: false });
  box(hl, 0.12, 0.12, 0.1, '#e8a983', 0, 0.42, 0.46);               // nos
  if (v.strniste) box(hl, 0.7, 0.22, 0.03, '#b99075', 0, 0.2, 0.43, 0, 0, 0, { obrys: false });
  if (v.naplast) {                                                    // náplast křížem na tváři
    box(hl, 0.2, 0.07, 0.03, '#f7e3c0', 0.3, 0.48, 0.445, 0, 0, 0.6, { obrys: false });
    box(hl, 0.2, 0.07, 0.03, '#f7e3c0', 0.3, 0.48, 0.45, 0, 0, -0.6, { obrys: false });
  }
  // pusa: tmavý otvor, roste podle hlasu (scale.y), + jazyk
  const pusa = group(hl, 0, 0.24, 0.43);
  box(pusa, 0.4, 0.1, 0.04, '#7a2e22', 0, 0, 0);
  box(pusa, 0.26, 0.05, 0.04, '#e86a6a', 0, -0.03, 0.005);
  box(hl, 0.16, 0.1, 0.03, '#f29a90', -0.36, 0.34, 0.43);           // tvářičky
  box(hl, 0.16, 0.1, 0.03, '#f29a90', 0.36, 0.34, 0.43);
  // vlasy / čepice
  if (v.cepice === 'ksiltovka') {
    box(hl, 1.0, 0.28, 0.9, v.cepiceBarva, 0, 1.0, -0.02);
    if (v.ksiltDozadu) box(hl, 0.7, 0.08, 0.45, v.cepiceBarva, 0, 0.88, -0.62);
    else box(hl, 0.7, 0.08, 0.45, v.cepiceBarva, 0.12, 0.88, 0.6, 0, 0.25, 0);
    box(hl, 0.2, 0.12, 0.2, '#f6c744', 0, 1.18, 0);
    box(hl, 0.98, 0.25, 0.2, v.vlasy, 0, 0.86, -0.38);
    box(hl, 0.2, 0.3, 0.3, v.vlasy, -0.45, 0.8, 0.15);
    box(hl, 0.2, 0.3, 0.3, v.vlasy, 0.45, 0.8, 0.15);
  } else if (v.cepice === 'helma') {                                // stavební přilba
    box(hl, 1.06, 0.36, 0.96, v.cepiceBarva, 0, 1.02, -0.02);
    box(hl, 1.2, 0.07, 1.1, v.cepiceBarva, 0, 0.86, 0.02);
    box(hl, 0.16, 0.12, 0.98, v.cepiceBarva, 0, 1.24, -0.02);       // hřebínek
    box(hl, 0.2, 0.25, 0.3, v.vlasy, -0.45, 0.72, 0.15);
    box(hl, 0.2, 0.25, 0.3, v.vlasy, 0.45, 0.72, 0.15);
  } else if (v.cepice === 'bandana') {
    box(hl, 1.0, 0.18, 0.9, v.vlasy, 0, 0.98, -0.02);
    box(hl, 1.02, 0.2, 0.92, v.cepiceBarva, 0, 1.0, -0.02);
    for (const [px, pz] of [[-0.2, -0.1], [0.15, 0.15], [0.3, -0.25]]) box(hl, 0.06, 0.06, 0.02, '#ffffff', px, 1.0, 0.47, 0, 0, 0, { obrys: false });
    box(hl, 0.18, 0.28, 0.08, v.cepiceBarva, 0.1, 0.85, -0.5, 0.3, 0, 0.3);   // uzel vzadu
    box(hl, 0.98, 0.3, 0.2, v.vlasy, 0, 0.82, -0.38);
    box(hl, 0.2, 0.3, 0.3, v.vlasy, -0.45, 0.8, 0.12);
    box(hl, 0.2, 0.3, 0.3, v.vlasy, 0.45, 0.8, 0.12);
  } else if (v.cepice === 'kulich') {
    box(hl, 1.02, 0.38, 0.92, v.cepiceBarva, 0, 1.02, -0.02);
    box(hl, 1.04, 0.12, 0.94, '#ffffff', 0, 0.86, -0.02);
    box(hl, 0.26, 0.24, 0.26, '#ffffff', 0, 1.3, 0);                // bambule
    box(hl, 0.2, 0.25, 0.3, v.vlasy, -0.45, 0.75, 0.15);
    box(hl, 0.2, 0.25, 0.3, v.vlasy, 0.45, 0.75, 0.15);
  } else if (v.ucesek === 'rozcuch') {
    box(hl, 1.0, 0.25, 0.9, v.vlasy, 0, 1.03, -0.02);
    for (const [px, pz, rz, rx] of [[-0.3, 0.2, 0.4, 0.3], [0, 0.25, 0, 0.5], [0.3, 0.15, -0.4, 0.3], [-0.15, -0.2, 0.3, -0.3], [0.2, -0.2, -0.3, -0.3]])
      box(hl, 0.28, 0.35, 0.28, v.vlasy, px, 1.2, pz, rx, 0, rz);
    box(hl, 0.98, 0.3, 0.2, v.vlasy, 0, 0.85, -0.38);
    box(hl, 0.2, 0.35, 0.3, v.vlasy, -0.45, 0.82, 0.1);
    box(hl, 0.2, 0.35, 0.3, v.vlasy, 0.45, 0.82, 0.1);
  } else {                                                          // ofina
    box(hl, 1.0, 0.3, 0.9, v.vlasy, 0, 1.03, -0.02);
    box(hl, 0.95, 0.18, 0.2, v.vlasy, 0.05, 0.9, 0.38, 0, 0, -0.08);
    box(hl, 0.98, 0.3, 0.2, v.vlasy, 0, 0.85, -0.38);
    box(hl, 0.2, 0.35, 0.3, v.vlasy, -0.45, 0.82, 0.1);
    box(hl, 0.2, 0.35, 0.3, v.vlasy, 0.45, 0.82, 0.1);
  }
  if (v.tuzka) {                                                     // tužka za pravým uchem
    box(hl, 0.06, 0.06, 0.45, '#f5c542', 0.55, 0.66, 0.05, 0.35, 0, 0);
    box(hl, 0.06, 0.06, 0.08, '#f2c29b', 0.55, 0.58, 0.3, 0.35, 0, 0, { obrys: false });
  }
  if (v.obvaz) box(rukaL, 0.32, 0.16, 0.36, '#ffffff', -0.05, -0.55, 0);   // obvázaná ruka
  return { root: honza, rukaP, rukaL, hlava: hl, vicka, pusa };
}

// Mrkání: vrátí 0..1 (1 = zavřeno) – krátké mrknutí zhruba každé 3 s, deterministicky podle času
export function mrknuti(t, posun = 0) {
  const perioda = 3.1, delka = 0.16;
  const f = ((t + posun) % perioda) / delka;
  return f < 1 ? Math.sin(f * Math.PI) : 0;
}
export function nastavMrknuti(vicka, hodnota) {
  for (const vg of vicka) vg.scale.y = Math.max(0.001, hodnota);
}

// FERDA: starý pes s páskou přes oko, šedý čumák
export function postavFerdu(parent, x, y, z, ry) {
  const ferda = group(parent, x, y, z, ry);
  let ferdaOcas, ferdaHlava;
  {
  const f = ferda;
  const hneda = '#b9824e', tmava = '#7a4f2a', seda = '#d9d2c5';
  box(f, 0.7, 0.62, 1.25, hneda, 0, 0.78, 0);
  box(f, 0.5, 0.2, 0.9, '#c9965f', 0, 0.48, 0.05);                   // bříško
  for (const [x, z] of [[-0.22, 0.42], [0.22, 0.42], [-0.22, -0.42], [0.22, -0.42]]) {
    box(f, 0.2, 0.55, 0.22, hneda, x, 0.27, z);
    box(f, 0.22, 0.1, 0.28, seda, x, 0.05, z + 0.03);
  }
  box(f, 0.45, 0.25, 0.2, tmava, 0.1, 1.05, -0.2);                    // flek na zádech
  ferdaOcas = group(f, 0, 0.95, -0.62);
  box(ferdaOcas, 0.14, 0.14, 0.55, hneda, 0, 0.18, -0.15, -0.9, 0, 0);
  ferdaHlava = group(f, 0, 1.08, 0.62);
  const fh = ferdaHlava;
  box(fh, 0.72, 0.66, 0.62, hneda, 0, 0.2, 0.05);
  box(fh, 0.46, 0.34, 0.4, seda, 0, 0.05, 0.48);                      // šedý čumák
  box(fh, 0.2, 0.14, 0.1, '#1d1d1d', 0, 0.17, 0.7);                   // nos
  box(fh, 0.18, 0.06, 0.04, '#7a2e22', 0, -0.06, 0.69);               // tlamička
  box(fh, 0.12, 0.14, 0.06, '#e86a6a', 0.05, -0.14, 0.66);            // jazýček
  // oko (zdravé) + šedé obočí
  box(fh, 0.17, 0.19, 0.04, '#ffffff', 0.17, 0.33, 0.37);
  box(fh, 0.09, 0.11, 0.04, '#1d1d1d', 0.18, 0.31, 0.39);
  box(fh, 0.22, 0.06, 0.05, seda, 0.17, 0.46, 0.37, 0, 0, -0.2);
  // páska přes druhé oko
  box(fh, 0.26, 0.24, 0.05, '#1d1d1d', -0.17, 0.32, 0.38);
  box(fh, 0.76, 0.05, 0.66, '#1d1d1d', 0, 0.4, 0.05, 0, 0, 0.35);
  // svěšené uši
  box(fh, 0.14, 0.45, 0.26, tmava, -0.42, 0.18, 0, 0, 0, 0.25);
  box(fh, 0.14, 0.45, 0.26, tmava, 0.42, 0.18, 0, 0, 0, -0.25);
  // obojek se známkou
  box(f, 0.62, 0.12, 0.2, '#d23c3c', 0, 0.95, 0.62);
  box(f, 0.12, 0.12, 0.05, '#f6c744', 0, 0.85, 0.73);
}
  return { root: ferda, ocas: ferdaOcas, hlava: ferdaHlava };
}

// ---------------------------------------------------------------- zvířata

// Pes (obecný): barvy {telo, tmava, cumak}, volitelně flíčky
export function postavPsa(parent, x, y, z, ry, b = {}) {
  const telo = b.telo || '#e9e2d6', tmava = b.tmava || '#4a4a4a', cumak = b.cumak || '#f4efe6';
  const p = group(parent, x, y, z, ry);
  box(p, 0.62, 0.55, 1.05, telo, 0, 0.7, 0);
  for (const [fx, fz] of [[-0.2, 0.35], [0.2, 0.35], [-0.2, -0.35], [0.2, -0.35]]) box(p, 0.18, 0.5, 0.2, b.nohyBarva || telo, fx, 0.25, fz);
  if (b.hrud) box(p, 0.5, 0.3, 0.12, b.hrud, 0, 0.62, 0.5, 0, 0, 0, { obrys: false });      // světlá hruď
  if (b.flicky) for (const [fx, fy, fz] of [[0.32, 0.8, 0.1], [-0.32, 0.65, -0.25], [0.1, 0.98, -0.3]]) box(p, 0.08, 0.22, 0.26, tmava, fx, fy, fz);
  const ocas = group(p, 0, 0.88, -0.52);
  box(ocas, 0.12, 0.12, 0.45, telo, 0, 0.15, -0.12, -1.0, 0, 0);
  const hlava = group(p, 0, 1.0, 0.52);
  box(hlava, 0.62, 0.56, 0.54, b.hlavaBarva || telo, 0, 0.18, 0.04);
  box(hlava, 0.38, 0.28, 0.32 * (b.cumakDelka || 1), cumak, 0, 0.04, 0.42 + 0.16 * ((b.cumakDelka || 1) - 1));
  box(hlava, 0.16, 0.12, 0.08, '#1d1d1d', 0, 0.14, 0.6 + 0.32 * ((b.cumakDelka || 1) - 1));
  box(hlava, 0.1, 0.12, 0.05, '#e86a6a', 0.04, -0.1, 0.56);
  for (const sx of [-0.15, 0.15]) {
    box(hlava, 0.15, 0.17, 0.04, '#ffffff', sx, 0.3, 0.32);
    box(hlava, 0.08, 0.1, 0.04, '#1d1d1d', sx, 0.28, 0.345);
  }
  const barvaUsi = b.usiBarva || tmava;
  if (b.usi === 'svesene') {                                             // svěšené uši
    box(hlava, 0.12, 0.42, 0.24, barvaUsi, -0.37, 0.12, 0, 0, 0, 0.2);
    box(hlava, 0.12, 0.42, 0.24, barvaUsi, 0.37, 0.12, 0, 0, 0, -0.2);
  } else {                                                               // stojaté uši
    box(hlava, 0.12, 0.3, 0.22, barvaUsi, -0.36, 0.42, 0, 0, 0, -0.35);
    box(hlava, 0.12, 0.3, 0.22, barvaUsi, 0.36, 0.42, 0, 0, 0, 0.35);
  }
  if (b.maska) box(hlava, 0.64, 0.2, 0.56, b.maska, 0, 0.36, 0.02, 0, 0, 0, { obrys: false });    // tmavé temeno (husky)
  if (b.vousy) box(hlava, 0.4, 0.14, 0.1, b.vousy, 0, -0.08, 0.56);         // vousy (knírač)
  for (const [sx, sy, sz] of b.skvrny || []) box(p, 0.12, 0.14, 0.14, b.skvrnaBarva || '#1d1d1d', sx, sy, sz, 0, 0, 0, { obrys: false });
  if (b.obojek) box(p, 0.5, 0.1, 0.18, b.obojek, 0, 0.88, 0.5);
  if (b.sedlo) box(p, 0.66, 0.16, 0.78, b.sedlo, 0, 1.0, -0.12, 0, 0, 0, { obrys: false });   // černé sedlo (ovčák)
  if (b.masle) box(hlava, 0.18, 0.12, 0.12, b.masle, 0, 0.5, 0.1);         // mašlička na hlavě (jorkšír)
  if (b.velikost) p.scale.setScalar(b.velikost);
  if (b.meritko) p.scale.set(...b.meritko);                                 // např. jezevčík: nízký a dlouhý
  return { root: p, ocas, hlava };
}

// Kočka – stočená a spí (zavřená očka), ocas kolem těla
export function postavKocku(parent, x, y, z, ry, b = {}) {
  const telo = b.telo || '#f0a04b', prouzek = b.prouzek || '#c9752a';
  const k = group(parent, x, y, z, ry);
  box(k, 0.75, 0.38, 0.62, telo, 0, 0.2, 0);
  for (const fx of [-0.2, 0, 0.2]) box(k, 0.08, 0.06, 0.6, prouzek, fx, 0.4, 0);
  const hlava = group(k, 0.38, 0.28, 0.12);
  box(hlava, 0.42, 0.36, 0.38, telo, 0, 0.05, 0);
  box(hlava, 0.12, 0.16, 0.1, telo, -0.12, 0.28, 0, 0, 0, 0.25);
  box(hlava, 0.12, 0.16, 0.1, telo, 0.12, 0.28, 0, 0, 0, -0.25);
  box(hlava, 0.06, 0.08, 0.04, '#f29a90', -0.12, 0.27, 0.05, 0, 0, 0.25);
  box(hlava, 0.06, 0.08, 0.04, '#f29a90', 0.12, 0.27, 0.05, 0, 0, -0.25);
  box(hlava, 0.12, 0.03, 0.03, '#3a2a20', -0.09, 0.08, 0.2);             // zavřená očka
  box(hlava, 0.12, 0.03, 0.03, '#3a2a20', 0.09, 0.08, 0.2);
  box(hlava, 0.07, 0.05, 0.04, '#e86a6a', 0, 0.0, 0.2);
  const ocas = group(k, -0.38, 0.12, 0.1);
  box(ocas, 0.12, 0.12, 0.55, telo, 0, 0, 0.2, 0, 0.3, 0);
  box(ocas, 0.12, 0.12, 0.12, b.spickaOcasu || prouzek, 0.1, 0, 0.46);
  if (b.tlapky) for (const fx of [0.3, 0.12]) box(k, 0.14, 0.08, 0.16, b.tlapky, fx, 0.04, 0.3, 0, 0, 0, { obrys: false });   // bílé ponožky
  if (b.bryndak) box(hlava, 0.3, 0.14, 0.05, b.bryndak, 0, -0.12, 0.19, 0, 0, 0, { obrys: false });
  for (const [sx, sz, c] of b.skvrny || []) box(k, 0.24, 0.05, 0.22, c, sx, 0.4, sz, 0, 0, 0, { obrys: false });
  return { root: k, ocas, hlava };
}

// Králík – bílý, dlouhé uši s růžovou
export function postavKralika(parent, x, y, z, ry, b = {}) {
  const telo = b.telo || '#f7f3ee';
  const k = group(parent, x, y, z, ry);
  box(k, 0.5, 0.45, 0.62, telo, 0, 0.25, 0);
  box(k, 0.16, 0.16, 0.12, '#ffffff', 0, 0.3, -0.34);                     // bobek
  const hlava = group(k, 0, 0.48, 0.25);
  box(hlava, 0.4, 0.36, 0.36, telo, 0, 0.1, 0.05);
  for (const sx of [-0.1, 0.1]) {
    box(hlava, 0.1, 0.5, 0.1, telo, sx, 0.5, -0.02, 0, 0, sx * 0.8);
    box(hlava, 0.05, 0.38, 0.04, '#f6a9b8', sx, 0.5, 0.03, 0, 0, sx * 0.8);
    box(hlava, 0.08, 0.09, 0.04, '#1d1d1d', sx * 1.3, 0.16, 0.23);
  }
  box(hlava, 0.08, 0.06, 0.04, '#f28aa0', 0, 0.06, 0.24);
  return { root: k, hlava };
}

// Morče – hnědobílá kulička
export function postavMorce(parent, x, y, z, ry, b = {}) {
  const m = group(parent, x, y, z, ry);
  box(m, 0.42, 0.28, 0.55, b.telo || '#c98a4b', 0, 0.15, 0);
  box(m, 0.3, 0.2, 0.3, '#ffffff', 0.08, 0.27, 0.05);
  const hlava = group(m, 0, 0.16, 0.3);
  box(hlava, 0.32, 0.24, 0.16, b.telo || '#c98a4b', 0, 0.02, 0);
  box(hlava, 0.08, 0.06, 0.06, '#e8a0a0', -0.13, 0.15, -0.02);
  box(hlava, 0.08, 0.06, 0.06, '#e8a0a0', 0.13, 0.15, -0.02);
  box(hlava, 0.06, 0.07, 0.03, '#1d1d1d', -0.09, 0.05, 0.09);
  box(hlava, 0.06, 0.07, 0.03, '#1d1d1d', 0.09, 0.05, 0.09);
  box(hlava, 0.05, 0.04, 0.03, '#e88a8a', 0, -0.03, 0.09);
  return { root: m, hlava };
}

// Křeček – béžová kulička s bílým bříškem a malýma ouškama
export function postavKrecka(parent, x, y, z, ry, b = {}) {
  const telo = b.telo || '#e0b27a';
  const k = group(parent, x, y, z, ry);
  box(k, 0.34, 0.26, 0.36, telo, 0, 0.14, 0);
  box(k, 0.24, 0.14, 0.2, '#fbf3e6', 0, 0.12, 0.1);
  const hlava = group(k, 0, 0.16, 0.18);
  box(hlava, 0.28, 0.22, 0.14, telo, 0, 0.04, 0.02);
  box(hlava, 0.08, 0.06, 0.05, '#f2b9a6', -0.1, 0.16, 0.0);
  box(hlava, 0.08, 0.06, 0.05, '#f2b9a6', 0.1, 0.16, 0.0);
  box(hlava, 0.05, 0.06, 0.03, '#1d1d1d', -0.07, 0.07, 0.1);
  box(hlava, 0.05, 0.06, 0.03, '#1d1d1d', 0.07, 0.07, 0.1);
  box(hlava, 0.16, 0.08, 0.05, '#fbf3e6', 0, -0.01, 0.1);                // naducané tváře
  box(hlava, 0.04, 0.03, 0.03, '#e88a8a', 0, 0.02, 0.13);
  return { root: k, hlava };
}

// Surikata – stojí na zadních, pískově hnědá, tmavé kroužky kolem očí
export function postavSurikatu(parent, x, y, z, ry, b = {}) {
  const telo = b.telo || '#c9a678', tm = '#5a4630';
  const s = group(parent, x, y, z, ry);
  box(s, 0.26, 0.6, 0.24, telo, 0, 0.38, 0);
  box(s, 0.18, 0.4, 0.05, '#e3cba5', 0, 0.36, 0.12, 0, 0, 0, { obrys: false });
  box(s, 0.3, 0.12, 0.34, telo, 0, 0.06, 0.04);                            // zadní tlapky / sed
  for (const sx of [-0.1, 0.1]) box(s, 0.07, 0.2, 0.07, telo, sx, 0.52, 0.14, -0.4, 0, 0);   // přední tlapky u hrudi
  const ocas = group(s, 0, 0.1, -0.14);
  box(ocas, 0.08, 0.08, 0.45, telo, 0, 0, -0.2);
  box(ocas, 0.08, 0.08, 0.1, tm, 0, 0, -0.44);
  const hlava = group(s, 0, 0.74, 0.02);
  box(hlava, 0.24, 0.22, 0.26, telo, 0, 0.06, 0.02);
  box(hlava, 0.14, 0.12, 0.14, '#e3cba5', 0, 0.0, 0.18);
  box(hlava, 0.06, 0.05, 0.04, '#1d1d1d', 0, 0.04, 0.26);
  for (const sx of [-0.07, 0.07]) {
    box(hlava, 0.09, 0.08, 0.03, tm, sx, 0.11, 0.15);
    box(hlava, 0.04, 0.04, 0.03, '#ffffff', sx, 0.12, 0.165, 0, 0, 0, { obrys: false });
    box(hlava, 0.06, 0.06, 0.04, tm, sx * 1.7, 0.12, 0.0);
  }
  return { root: s, ocas, hlava };
}

// Fretka – dlouhé nízké tělo, krémová s tmavou maskou a nožkami
export function postavFretku(parent, x, y, z, ry, b = {}) {
  const telo = b.telo || '#ecdcc0', tm = b.tmava || '#5a4232';
  const f = group(parent, x, y, z, ry);
  box(f, 0.3, 0.26, 0.85, telo, 0, 0.24, 0);
  for (const [fx, fz] of [[-0.1, 0.3], [0.1, 0.3], [-0.1, -0.3], [0.1, -0.3]]) box(f, 0.09, 0.16, 0.1, tm, fx, 0.08, fz);
  const ocas = group(f, 0, 0.26, -0.42);
  box(ocas, 0.1, 0.1, 0.4, tm, 0, 0, -0.18, 0.2, 0, 0);
  const hlava = group(f, 0, 0.3, 0.46);
  box(hlava, 0.26, 0.22, 0.26, telo, 0, 0.02, 0.04);
  box(hlava, 0.28, 0.08, 0.2, tm, 0, 0.06, 0.06, 0, 0, 0, { obrys: false });   // maska přes oči
  box(hlava, 0.14, 0.1, 0.12, '#fbf3e6', 0, -0.03, 0.18);
  box(hlava, 0.05, 0.04, 0.03, '#e88a8a', 0, 0.0, 0.25);
  for (const sx of [-0.06, 0.06]) box(hlava, 0.04, 0.04, 0.03, '#1d1d1d', sx, 0.07, 0.17, 0, 0, 0, { obrys: false });
  for (const sx of [-0.11, 0.11]) box(hlava, 0.07, 0.07, 0.04, telo, sx, 0.15, -0.02);
  return { root: f, ocas, hlava };
}

// Paťo – uklízeč (divák z Instagramu): hnědá kožešinová ušanka, tmavá bunda, šedé tepláky, koště
export function postavPata(parent, x, y, z, ry, { koste = true } = {}) {
  const kuze = '#f0c29a', bunda = '#2f3540', bundaTm = '#252a33', kalhoty = '#6b7078', kozich = '#7a5536', kozichSv = '#9a7350';
  const p = group(parent, x, y, z, ry);
  box(p, 0.36, 0.95, 0.4, kalhoty, -0.22, 0.6, 0); box(p, 0.36, 0.95, 0.4, kalhoty, 0.22, 0.6, 0);
  box(p, 0.4, 0.18, 0.55, '#1d1d1d', -0.22, 0.09, 0.06); box(p, 0.4, 0.18, 0.55, '#1d1d1d', 0.22, 0.09, 0.06);
  box(p, 1.04, 1.1, 0.64, bunda, 0, 1.6, 0);                                   // zimní bunda
  box(p, 0.05, 1.0, 0.04, '#9aa4ad', 0, 1.6, 0.33);                            // zip
  box(p, 1.06, 0.2, 0.66, kozich, 0, 2.08, 0);                                 // kožešinový límec
  box(p, 0.3, 0.2, 0.04, bundaTm, -0.28, 1.3, 0.33); box(p, 0.3, 0.2, 0.04, bundaTm, 0.28, 1.3, 0.33);   // kapsy
  const rukaL = group(p, -0.62, 2.0, 0);
  box(rukaL, 0.32, 0.9, 0.36, bunda, -0.05, -0.38, 0); box(rukaL, 0.26, 0.24, 0.28, '#3a3a3a', -0.07, -0.92, 0);
  rukaL.rotation.z = -0.08;
  const rukaP = group(p, 0.62, 2.0, 0);
  box(rukaP, 0.32, 0.9, 0.36, bunda, 0.05, -0.38, 0); box(rukaP, 0.26, 0.24, 0.28, '#3a3a3a', 0.07, -0.92, 0);
  rukaP.rotation.z = 0.08;
  let kost = null;
  if (koste) {                                                                   // koště v pravé ruce
    kost = group(rukaP, 0.07, -0.92, 0.22);
    box(kost, 0.07, 2.3, 0.07, '#a0703f', 0, 0.25, 0);
    box(kost, 0.6, 0.4, 0.22, '#e2b84f', 0, -1.05, 0); box(kost, 0.64, 0.09, 0.24, '#c0563b', 0, -0.83, 0);
  }
  const hl = group(p, 0, 2.15, 0);
  box(hl, 0.95, 0.9, 0.85, kuze, 0, 0.5, 0);
  const vicka = [];
  for (const sx of [-0.22, 0.22]) {
    box(hl, 0.24, 0.26, 0.04, '#ffffff', sx, 0.56, 0.43);
    box(hl, 0.12, 0.14, 0.04, '#2a1a10', sx + 0.02, 0.54, 0.455);
    box(hl, 0.05, 0.05, 0.02, '#ffffff', sx + 0.05, 0.58, 0.475);
    const vg = group(hl, sx, 0.7, 0.47); box(vg, 0.27, 0.29, 0.03, kuze, 0, -0.145, 0, 0, 0, 0, { obrys: false, stin: false }); vg.scale.y = 0.001; vicka.push(vg);
    box(hl, 0.24, 0.06, 0.04, '#3a2416', sx, 0.74, 0.44);                       // obočí
  }
  box(hl, 0.14, 0.16, 0.12, '#e3a982', 0, 0.42, 0.47);                          // nos
  const pusa = group(hl, 0, 0.2, 0.43); box(pusa, 0.26, 0.07, 0.04, '#7a2e22', 0, 0, 0);
  box(hl, 0.16, 0.1, 0.03, '#ef8f86', -0.34, 0.33, 0.43); box(hl, 0.16, 0.1, 0.03, '#ef8f86', 0.34, 0.33, 0.43);
  box(hl, 0.97, 0.12, 0.2, '#3a2416', 0, 0.84, 0.36);                           // ofina pod čepicí
  // ušanka: kožešinový lem dokola, látkový vršek, klapky přes uši
  box(hl, 1.1, 0.26, 1.0, kozich, 0, 0.98, 0);
  box(hl, 1.12, 0.22, 0.22, kozichSv, 0, 1.0, 0.45);                           // přední ohrnutý okraj
  box(hl, 0.98, 0.3, 0.9, '#5a3e2a', 0, 1.24, 0);                               // vršek
  box(hl, 0.14, 0.62, 0.62, kozich, -0.56, 0.6, -0.02); box(hl, 0.14, 0.62, 0.62, kozich, 0.56, 0.6, -0.02);   // klapky
  for (let i = 0; i < 14; i++) box(hl, 0.12, 0.1, 0.12, i % 2 ? kozichSv : '#8a6444', -0.5 + (i % 7) * 0.17, 1.12 + Math.floor(i / 7) * 0.05, 0.5, 0, 0, 0, { obrys: false, stin: false });   // chlupy
  return { root: p, rukaL, rukaP, hlava: hl, vicka, pusa, koste: kost };
}

// Kýbl s mopem
export function postavKybl(parent, x, y, z) {
  const k = group(parent, x, y, z);
  box(k, 0.55, 0.55, 0.55, '#3f8fe6', 0, 0.28, 0); box(k, 0.45, 0.05, 0.45, '#9fd3f2', 0, 0.54, 0, 0, 0, 0, { obrys: false });
  box(k, 0.06, 1.5, 0.06, '#a0703f', 0.1, 1.0, 0, 0, 0, 0.15);
  return { root: k };
}

// Vzhledy konkrétních zvířat od diváků (sdílí scéna uvnitř i venku)
export const VZHLEDY = {
  '@kukirin_driver': { telo: '#a3adb8', tmava: '#c98a4b', hlavaBarva: '#d9a35b', cumak: '#efcf9c', nohyBarva: '#d9a35b', hrud: '#d9a35b', usi: 'stojate', masle: '#e5484d', velikost: 0.62 },   // jorkšír Tomas
  '@SamuelZuskin': { telo: '#7a3f1d', tmava: '#5a2c12', cumak: '#a8643a', usi: 'svesene', obojek: '#f5b82e', meritko: [0.72, 0.62, 1.22] },   // jezevčík
  '@SKJundrov20': { telo: '#c98a4b', tmava: '#2b2420', hlavaBarva: '#d29a5c', cumak: '#4a3628', cumakDelka: 1.7, usi: 'stojate', obojek: '#e5484d', sedlo: '#2b2420', velikost: 1.1 },   // německý ovčák Attila
  '@a_eberhartovaaa': { telo: '#f0a04b', prouzek: '#c9752a' },                         // oranžová kočka
  '@radekvejda137': { telo: '#6f93d6', prouzek: '#4f73b8' },                           // modrá kočka
  '@gubby-gu': { telo: '#f2d9a8', tmava: '#c98a4b', cumak: '#fff4e0', usi: 'svesene', obojek: '#46c25a', velikost: 0.6 },   // štěňátko
  '@Lucie-m7c': { telo: '#f2cf7a', tmava: '#d9a94a', cumak: '#fff2cf', usi: 'svesene', obojek: '#e5484d', velikost: 1.08 },   // zlatý retrívr Sandy (na památku)
  '@Ríša_a_Ruda': { telo: '#2b2b2e', tmava: '#2b2b2e', cumak: '#5a5a60', usi: 'svesene', obojek: '#ff6fae', velikost: 0.85 },   // černá fenka Dydynka (na památku)
  '@KateřinaKoutskáLadyKate83': { telo: '#f4efe6', tmava: '#8a4f24', hlavaBarva: '#a8642e', cumak: '#ffffff', usi: 'svesene', sedlo: '#2b2420', obojek: '#3f8fe6', meritko: [0.95, 0.7, 1.2] },   // basetka Bella (na památku)
  '@petr78931': { telo: '#8d8f96', prouzek: '#5d5f66' },                              // kocour Max (na památku)
  '@67nonic': { telo: '#f4a6c6' },                                                   // růžové morče Lufi
  '@TomášStrejček-y7o': { telo: '#f4f1ea', prouzek: '#f4f1ea', skvrny: [[0.15, 0.05, '#e08a3c'], [-0.22, -0.12, '#8d8f96']] },   // Viktorka
  '@TenPřizdisráč': { telo: '#2a2a2d', prouzek: '#2a2a2d', tlapky: '#ffffff', bryndak: '#ffffff' },                              // Micinka černobílá
  '@Kubi_cola': { telo: '#ffffff', tmava: '#2b2b2e', cumak: '#ffffff', usi: 'stojate', skvrny: [[0.32, 0.78, 0.1], [-0.32, 0.7, -0.2], [0.1, 0.99, -0.25]], obojek: '#8a4fe0' },   // pes od Kubiho
};

// Hlávka kapusty (zajíc Patrik Kapustička ji má u sebe)
export function postavKapustu(parent, x, y, z) {
  const k = group(parent, x, y, z);
  box(k, 0.3, 0.26, 0.3, '#8bc34a', 0, 0.13, 0);
  box(k, 0.36, 0.12, 0.2, '#6fa83a', 0, 0.1, 0, 0, 0.6, 0);
  box(k, 0.2, 0.12, 0.36, '#9ccc5a', 0, 0.2, 0, 0, 0.3, 0);
  return { root: k };
}

// Fenek (pouštní liška): pískový, obří uši, špičatý čumák, huňatý ocas s tmavou špičkou
export function postavFenka(parent, x, y, z, ry, b = {}) {
  const telo = b.telo || '#e8c48f', svetla = '#f7e7cc';
  const f = group(parent, x, y, z, ry);
  box(f, 0.42, 0.36, 0.7, telo, 0, 0.42, 0);
  box(f, 0.3, 0.12, 0.5, svetla, 0, 0.27, 0.02);
  for (const [fx, fz] of [[-0.13, 0.22], [0.13, 0.22], [-0.13, -0.22], [0.13, -0.22]]) box(f, 0.11, 0.3, 0.12, telo, fx, 0.15, fz);
  const ocas = group(f, 0, 0.5, -0.36);
  box(ocas, 0.2, 0.2, 0.5, telo, 0, 0.05, -0.2, -0.5, 0, 0);
  box(ocas, 0.2, 0.2, 0.14, '#3a2a20', 0, 0.16, -0.43, -0.5, 0, 0);
  const hlava = group(f, 0, 0.62, 0.36);
  box(hlava, 0.4, 0.34, 0.34, telo, 0, 0.08, 0.02);
  box(hlava, 0.2, 0.16, 0.24, svetla, 0, 0.0, 0.26);                     // čumák
  box(hlava, 0.08, 0.07, 0.05, '#1d1d1d', 0, 0.06, 0.39);
  for (const sx of [-0.12, 0.12]) {
    box(hlava, 0.09, 0.1, 0.04, '#1d1d1d', sx, 0.15, 0.2);
    box(hlava, 0.03, 0.03, 0.02, '#ffffff', sx + 0.02, 0.18, 0.225, 0, 0, 0, { obrys: false });
    box(hlava, 0.22, 0.42, 0.06, telo, sx * 1.9, 0.42, -0.02, 0, 0, sx > 0 ? -0.35 : 0.35);      // obří uši
    box(hlava, 0.13, 0.3, 0.03, '#f2b9a6', sx * 1.9, 0.4, 0.015, 0, 0, sx > 0 ? -0.35 : 0.35);
  }
  return { root: f, ocas, hlava };
}

// Jmenovka (na kotec): textura s textem
export function jmenovka(parent, text, x, y, z, { w = 1.3, h = 0.36, size = 72, bg = '#fff6dc', fg = '#4a2c14', ry = 0, rz = 0 } = {}) {
  const t = textTexture([{ text, size, y: 64 }], { w: Math.round(w * 400), h: 128, bg, fg });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), [mat('#8a5a2b'), mat('#8a5a2b'), mat('#8a5a2b'), mat('#8a5a2b'),
    new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), mat('#8a5a2b')]);
  m.position.set(x, y, z); m.rotation.set(0, ry, rz); m.castShadow = true;
  parent.add(m);
  return m;
}

// Dvouřádková jmenovka (přezdívka nahoře, @jméno dole)
export function jmenovka2(parent, l1, l2, x, y, z, { w = 1.3, h = 0.5, bg = '#ffe066', fg = '#4a2c14', ry = 0, rz = 0 } = {}) {
  const pw = Math.round(w * 400), ph = Math.round(h / w * pw);
  const fit = (txt, max) => Math.min(max, Math.floor(pw * 1.75 / Math.max(6, txt.length)));
  const t = textTexture([{ text: l1, size: fit(l1, ph * 0.46), y: ph * 0.36, color: '#b3261e' }, { text: l2, size: fit(l2, ph * 0.34), y: ph * 0.72 }],
    { w: pw, h: ph, bg, fg });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), [mat('#8a5a2b'), mat('#8a5a2b'), mat('#8a5a2b'), mat('#8a5a2b'),
    new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), mat('#8a5a2b')]);
  m.position.set(x, y, z); m.rotation.set(0, ry, rz); m.castShadow = true;
  parent.add(m);
  return m;
}

// ---------------------------------------------------------------- mluvení
// Otevření pusy 0..1. Když je k dispozici obálka hlasu (window.__hlas = pole hlasitostí 0..1 po 1/30 s,
// spočítaná z nahrávky ElevenLabs), řídí se jí; jinak „umělé“ slabiky (~6 za sekundu) s pauzami.
export function otevreniPusy(t, od = 0, ido = Infinity) {
  if (t < od || t > ido) return 0;
  const hlas = window.__hlas;
  if (hlas && hlas.length) return Math.min(1, hlas[Math.min(hlas.length - 1, Math.floor(t * 30))] || 0);
  const s = Math.sin(t * 38) * 0.5 + 0.5, s2 = Math.sin(t * 23.7 + 1) * 0.5 + 0.5;
  const pauza = Math.sin(t * 2.9) > 0.82 ? 0.1 : 1;           // krátké nádechy mezi větami
  return Math.min(1, (0.25 + 0.75 * s * s2) * pauza);
}
export function nastavPusu(pusa, o) { pusa.scale.y = 1 + o * 2.6; pusa.scale.x = 1 - o * 0.15; }

// ---------------------------------------------------------------- konfety
// Deterministické konfety: vystřelí z bodu v čase start. vrací {render(t)}
export function konfety(parent, x, y, z, start, { pocet = 70, seed = 7 } = {}) {
  const rnd = mulberry(seed);
  const barvy = ['#ffd23f', '#e5484d', '#46c25a', '#3f8fe6', '#f0872a', '#ff7ac8', '#ffffff'];
  const g = new THREE.Group(); parent.add(g);
  const kusy = [];
  for (let i = 0; i < pocet; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.02),
      new THREE.MeshStandardMaterial({ color: barvy[i % barvy.length], roughness: 0.6, side: THREE.DoubleSide }));
    const uhel = rnd() * Math.PI * 2, sila = 2.5 + rnd() * 3.5;
    kusy.push({ m, vx: Math.cos(uhel) * sila * 0.6, vz: Math.sin(uhel) * sila * 0.4 + 1.2, vy: 4.5 + rnd() * 4, rx: rnd() * 12, rz: rnd() * 12 });
    g.add(m);
  }
  return {
    render(t) {
      const p = t - start;
      g.visible = p >= 0 && p < 4;
      if (!g.visible) return;
      for (const k of kusy) {
        const tt = Math.min(p, 3.5);
        const tah = 1 - Math.exp(-tt * 1.6);                      // odpor vzduchu
        k.m.position.set(x + k.vx * tah / 1.6, Math.max(0.03, y + k.vy * tah / 1.6 - 2.2 * tt * tt * 0.5), z + k.vz * tah / 1.6);
        k.m.rotation.set(k.rx * p, 0, k.rz * p);
      }
    },
  };
}

// ---------------------------------------------------------------- STAROSTA
// Obtloustlý pan starosta: šedý oblek, trikolóra přes rameno, pleš s věnečkem, knír, desky s lejstry.
export function postavStarostu(parent, x, y, z, ry) {
  const kuze = '#f0bd96', oblek = '#5b6470', oblekTm = '#4a525d';
  const s = group(parent, x, y, z, ry);
  box(s, 0.38, 0.85, 0.42, oblekTm, -0.24, 0.52, 0);              // nohy
  box(s, 0.38, 0.85, 0.42, oblekTm, 0.24, 0.52, 0);
  box(s, 0.42, 0.16, 0.56, '#1d1d1d', -0.24, 0.08, 0.06);           // polobotky
  box(s, 0.42, 0.16, 0.56, '#1d1d1d', 0.24, 0.08, 0.06);
  box(s, 1.25, 1.15, 0.85, oblek, 0, 1.5, 0);                       // pupkáč v saku
  box(s, 0.3, 0.75, 0.05, '#ffffff', 0, 1.65, 0.43);                // košile
  box(s, 0.12, 0.6, 0.05, '#b3261e', 0, 1.6, 0.46);                 // kravata
  // trikolóra (bílá-modrá-červená šerpa) šikmo přes trup
  box(s, 1.45, 0.11, 0.9, '#ffffff', 0, 1.62, 0.0, 0, 0, 0.62);
  box(s, 1.45, 0.11, 0.9, '#2b5fbf', 0.05, 1.53, 0.0, 0, 0, 0.62);
  box(s, 1.45, 0.11, 0.9, '#d3302b', 0.1, 1.44, 0.0, 0, 0, 0.62);
  box(s, 0.2, 0.2, 0.06, '#f6c744', -0.3, 1.25, 0.47);              // odznak
  const rukaL = group(s, -0.75, 1.95, 0);
  box(rukaL, 0.32, 0.85, 0.36, oblek, 0, -0.38, 0);
  box(rukaL, 0.26, 0.24, 0.28, kuze, 0, -0.88, 0);
  const rukaP = group(s, 0.75, 1.95, 0);                            // drží desky
  box(rukaP, 0.32, 0.85, 0.36, oblek, 0, -0.38, 0);
  box(rukaP, 0.26, 0.24, 0.28, kuze, 0, -0.88, 0);
  const desky = group(rukaP, 0, -0.85, 0.3);
  box(desky, 0.7, 0.9, 0.05, '#7a4f2a', 0, 0.2, 0);
  box(desky, 0.58, 0.7, 0.02, '#fbfaf4', 0, 0.17, 0.035);
  for (let i = 0; i < 4; i++) box(desky, 0.42, 0.04, 0.01, '#9aa4ad', 0, 0.38 - i * 0.12, 0.05, 0, 0, 0, { obrys: false });
  box(desky, 0.2, 0.08, 0.06, '#c9ced4', 0, 0.62, 0.02);
  rukaP.rotation.x = -0.9;
  // hlava
  const hl = group(s, 0, 2.1, 0);
  box(hl, 1.0, 0.95, 0.88, kuze, 0, 0.48, 0);
  box(hl, 1.04, 0.36, 0.3, '#9a9a9a', 0, 0.62, -0.32);                // věneček šedých vlasů (vzadu + po stranách)
  box(hl, 0.12, 0.3, 0.55, '#9a9a9a', -0.5, 0.66, 0.02);
  box(hl, 0.12, 0.3, 0.55, '#9a9a9a', 0.5, 0.66, 0.02);
  box(hl, 0.96, 0.4, 0.92, kuze, 0, 0.78, 0.0);                     // pleš navrch
  box(hl, 0.16, 0.24, 0.2, kuze, -0.55, 0.48, 0);
  box(hl, 0.16, 0.24, 0.2, kuze, 0.55, 0.48, 0);
  const vicka = [];
  for (const sx of [-0.22, 0.22]) {
    box(hl, 0.2, 0.18, 0.04, '#ffffff', sx, 0.6, 0.45);
    box(hl, 0.1, 0.1, 0.04, '#1d1d1d', sx, 0.58, 0.47);
    const vg = group(hl, sx, 0.7, 0.485);
    box(vg, 0.23, 0.2, 0.03, kuze, 0, -0.1, 0, 0, 0, 0, { obrys: false, stin: false });
    vg.scale.y = 0.35;                                               // přivřené, podezíravé oči
    vicka.push(vg);
    box(hl, 0.28, 0.07, 0.05, '#8a8a8a', sx, 0.76, 0.45, 0, 0, sx > 0 ? 0.25 : -0.25);  // zamračené obočí
  }
  box(hl, 0.2, 0.18, 0.14, '#e9a07c', 0, 0.42, 0.48);               // velký nos
  box(hl, 0.5, 0.1, 0.08, '#8a8a8a', 0, 0.28, 0.47);                // knír
  box(hl, 0.14, 0.1, 0.06, '#8a8a8a', -0.26, 0.23, 0.47, 0, 0, 0.5);
  box(hl, 0.14, 0.1, 0.06, '#8a8a8a', 0.26, 0.23, 0.47, 0, 0, -0.5);
  const pusa = group(hl, 0, 0.16, 0.45);
  box(pusa, 0.28, 0.07, 0.04, '#7a2e22', 0, 0, 0);
  box(hl, 0.16, 0.1, 0.03, '#ef8f86', -0.36, 0.34, 0.44);
  box(hl, 0.16, 0.1, 0.03, '#ef8f86', 0.36, 0.34, 0.44);
  return { root: s, rukaL, rukaP, hlava: hl, vicka, pusa, desky };
}
