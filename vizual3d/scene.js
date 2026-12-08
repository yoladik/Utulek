// Útulek za 1 Kč – testovací low-poly (voxel) scéna. Vše je postavené z kvádrů v kódu, žádné cizí modely.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 1080, H = 1920;
const params = new URLSearchParams(location.search);
// styl: kostky (původní test) | oble (měkké, pastelové) | toon (kreslené s obrysy)
const STYL = params.get('styl') || 'kostky';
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

export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.getElementById('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();

// --- obloha (gradient) + mlha
{
  const c = document.createElement('canvas'); c.width = 2; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  if (OBLE) { gr.addColorStop(0, '#3db8ff'); gr.addColorStop(0.55, '#8fdcff'); gr.addColorStop(1, '#fff3d6'); }
  else { gr.addColorStop(0, '#5fb4f0'); gr.addColorStop(0.6, '#a9dcf7'); gr.addColorStop(1, '#e9f6fb'); }
  g.fillStyle = gr; g.fillRect(0, 0, 2, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  scene.background = t;
  scene.fog = new THREE.Fog('#cfeaf7', 28, 60);
}

// --- světla
scene.add(new THREE.HemisphereLight('#eaf7ff', OBLE ? '#8fb85a' : '#6c8a4a', STYL === 'toon' ? 1.9 : OBLE ? 1.6 : 1.4));
const sun = new THREE.DirectionalLight(OBLE ? '#fff0d0' : '#fff2dc', STYL === 'toon' ? 2.2 : 2.6);
sun.position.set(8, 16, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
sun.shadow.bias = -0.0006;
scene.add(sun);
const fill = new THREE.DirectionalLight('#ffe9d6', 1.1);   // přední světlo na obličeje
fill.position.set(-2, 6, 20);
scene.add(fill);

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
function mat(color) {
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
function box(parent, w, h, d, color, x, y, z, rx = 0, ry = 0, rz = 0, opts = {}) {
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
function group(parent, x = 0, y = 0, z = 0, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g;
}
function textTexture(lines, { w = 512, h = 192, bg = '#f4e7c6', fg = '#5a3a1a', font = 'Anton' } = {}) {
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

// --- terén
{
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), mat('#86c86a'));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // tmavší skvrny trávy a hlína
  const rnd = mulberry(7);
  for (let i = 0; i < 70; i++) {
    const x = (rnd() - 0.5) * 30, z = (rnd() - 0.5) * 18 - 5;
    box(scene, 0.6 + rnd() * 1.6, 0.04, 0.6 + rnd() * 1.6, rnd() < 0.5 ? '#78bb5c' : '#94d176', x, 0.02, z, 0, 0, 0, { obrys: false, stin: false });
  }
  // cestička
  for (let i = 0; i < 9; i++) box(scene, 1.5 + rnd() * 0.4, 0.06, 0.9, '#c9a06a', 0.2 + (rnd() - 0.5) * 0.4, 0.03, 4.5 - i * 0.95, 0, 0, 0, { obrys: false });
  // kytičky (veselejší verze)
  if (OBLE) {
    const barvy = ['#ff6b8b', '#ffd23f', '#ffffff', '#b38bff', '#ff9a3c'];
    for (let i = 0; i < 70; i++) {
      const x = (rnd() - 0.5) * 20, z = (rnd() - 0.5) * 14 + 0.5;
      if (Math.abs(x - 0.2) < 1.3 && z > -3) continue;
      if (x > -6.5 && x < -3 && z > -2.5 && z < 2.5) continue;
      box(scene, 0.05, 0.25, 0.05, '#4f9a3f', x, 0.12, z, 0, 0, 0, { obrys: false });
      box(scene, 0.2, 0.12, 0.2, barvy[i % barvy.length], x, 0.28, z, 0, 0, 0, { obrys: false });
    }
  }
  // louže
  const louze = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.05, 20), new THREE.MeshStandardMaterial({ color: '#6fa9c9', roughness: 0.15, metalness: 0.1 }));
  louze.scale.z = 0.6; louze.position.set(2.6, 0.03, 1.2); louze.receiveShadow = true; scene.add(louze);
  // trs plevele
  for (let i = 0; i < 40; i++) {
    const x = (rnd() - 0.5) * 18, z = (rnd() - 0.5) * 14 - 1;
    if (Math.abs(x) < 1.2 && z > -3) continue;
    const h = 0.25 + rnd() * 0.4;
    box(scene, 0.12, h, 0.12, '#5ea548', x, h / 2, z, 0, rnd(), (rnd() - 0.5) * 0.5);
    box(scene, 0.1, h * 0.8, 0.1, '#6fb757', x + 0.12, h * 0.4, z + 0.05, 0, rnd(), (rnd() - 0.5) * 0.6);
  }
}

// --- budova útulku (zchátralá)
{
  const b = group(scene, 0, 0, -5.2);
  box(b, 7, 3.2, 4, '#eadbb8', 0, 1.6, 0);                       // zdi
  box(b, 7.2, 0.35, 4.2, '#b9a27a', 0, 0.17, 0);                  // sokl
  // fleky a oprýskaná omítka
  [[-2.6, 2.2, '#d8c39a', 1.1, 0.7], [1.9, 0.9, '#cdb68c', 1.4, 0.6], [-0.6, 2.7, '#dccaa2', 0.8, 0.4], [2.8, 2.5, '#c7ae82', 0.6, 0.9]]
    .forEach(([x, y, c, w, h]) => box(b, w, h, 0.05, c, x, y, 2.01));
  // střecha – dvě šikmé plochy, v jedné díra
  const roof = group(b, 0, 3.2, 0);
  box(roof, 7.8, 0.25, 2.6, '#a8553a', 0, 0.75, 1.15, 0.62, 0, 0);
  const zadni = box(roof, 7.8, 0.25, 2.6, '#9a4b33', 0, 0.75, -1.15, -0.62, 0, 0);
  // díra = tmavá plocha + modrá plachta přes ni
  box(roof, 1.3, 0.27, 0.9, '#3b2a22', 1.9, 0.72, 1.25, 0.62, 0, 0);
  box(roof, 1.6, 0.06, 1.1, '#3f7fd6', -2.2, 0.98, 1.05, 0.62, 0, 0.12);
  box(roof, 7.9, 0.3, 0.3, '#7a3a26', 0, 1.55, 0);                // hřeben
  // dveře
  box(b, 1.2, 2.1, 0.12, '#7b4f2c', 0, 1.05, 2.02);
  box(b, 0.12, 0.12, 0.1, '#e0b54a', 0.4, 1.05, 2.1);
  // okna – jedno rozbité
  box(b, 1.2, 1, 0.1, '#5f8fb3', -2.3, 1.8, 2.02);
  box(b, 1.4, 0.12, 0.14, '#ffffff', -2.3, 1.25, 2.05);
  box(b, 1.2, 1, 0.1, '#2c3440', 2.3, 1.8, 2.02);
  box(b, 1.4, 0.12, 0.14, '#ffffff', 2.3, 1.25, 2.05);
  box(b, 0.08, 1.1, 0.12, '#cfe3ef', 2.1, 1.8, 2.06, 0, 0, 0.7);    // praskliny
  box(b, 0.08, 0.7, 0.12, '#cfe3ef', 2.5, 1.95, 2.06, 0, 0, -0.5);
  box(b, 1.3, 0.1, 0.12, '#8a6a45', 2.3, 1.8, 2.08, 0, 0, 0.25);    // přibité prkno
  box(b, 1.3, 0.1, 0.12, '#8a6a45', 2.3, 1.6, 2.09, 0, 0, -0.2);
  // cedule
  const cedule = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.05, 0.12), [
    mat('#8a5a2b'), mat('#8a5a2b'), mat('#8a5a2b'), mat('#8a5a2b'),
    new THREE.MeshStandardMaterial({ map: textTexture([
      { text: 'ÚTULEK', size: 118, y: 82 },
      { text: 'U FERDY', size: 46, y: 152, color: '#a0522d' }]), roughness: 0.9 }),
    mat('#8a5a2b')]);
  cedule.position.set(0, 2.45, 2.12); cedule.rotation.z = -0.05; cedule.castShadow = true;
  b.add(cedule);
}

// --- plot (polorozbitý)
{
  const rnd = mulberry(3);
  const plot = (x0, z0, n, dx, dz) => {
    for (let i = 0; i <= n; i++) {
      const x = x0 + dx * i, z = z0 + dz * i;
      if (i === 3 || i === 4) {                                     // vyvrácený kus
        box(scene, 0.18, 1.2, 0.18, '#9a7247', x, 0.25, z, 1.3 * Math.sign(dx || 1), 0, 0.2);
        continue;
      }
      box(scene, 0.18, 1.3, 0.18, '#8b6440', x, 0.65, z, 0, 0, (rnd() - 0.5) * 0.15);
      if (i < n && i !== 2) {
        box(scene, Math.abs(dx) + 0.1 || 0.08, 0.14, Math.abs(dz) + 0.1 || 0.08, '#a37a4c', x + dx / 2, 0.95, z + dz / 2, 0, 0, (rnd() - 0.5) * 0.1);
        box(scene, Math.abs(dx) + 0.1 || 0.08, 0.14, Math.abs(dz) + 0.1 || 0.08, '#a37a4c', x + dx / 2, 0.5, z + dz / 2, 0, 0, (rnd() - 0.5) * 0.25);
      }
    }
  };
  plot(-9, -8, 7, 0, 1.6);
  plot(9, -8, 7, 0, 1.6);
  plot(-9, -8, 6, 1.3, 0);
}

// --- kotce vlevo
function kotec(x, z, otevreny) {
  const k = group(scene, x, 0, z, 0.35);
  box(k, 2.2, 0.12, 2, '#a8a8a8', 0, 0.06, 0);
  for (const [px, pz] of [[-1, -0.9], [1, -0.9], [-1, 0.9], [1, 0.9]]) box(k, 0.12, 1.7, 0.12, '#7d8790', px, 0.85, pz);
  for (let i = -0.8; i <= 0.81; i += 0.2) {
    box(k, 0.04, 1.6, 0.04, '#9aa4ad', i, 0.8, -0.9);
    box(k, 0.04, 1.6, 0.04, '#9aa4ad', -1, 0.8, i);
    if (!otevreny) box(k, 0.04, 1.6, 0.04, '#9aa4ad', i, 0.8, 0.9);
  }
  box(k, 2.2, 0.1, 0.1, '#7d8790', 0, 1.65, 0.9);
  box(k, 2.2, 0.1, 0.1, '#7d8790', 0, 1.65, -0.9);
  if (otevreny) {                                                   // dvířka visí na jednom pantu
    const d = group(k, 1, 0, 0.9, -1.1);
    for (let i = 0.1; i < 1.5; i += 0.2) box(d, 0.04, 1.3, 0.04, '#9aa4ad', -i, 0.7, 0, 0, 0, 0.15);
  }
  box(k, 0.6, 0.12, 0.4, '#c0392b', -0.4, 0.15, -0.4);              // miska
  return k;
}
kotec(-4.6, -1.2, false);
kotec(-5.4, 1.4, true);

// --- stromy
function strom(x, z, s = 1) {
  const t = group(scene, x, 0, z);
  box(t, 0.5 * s, 2 * s, 0.5 * s, '#7a5232', 0, 1 * s, 0);
  box(t, 2.2 * s, 1.4 * s, 2.2 * s, '#4f9a3f', 0, 2.5 * s, 0);
  box(t, 1.6 * s, 1.1 * s, 1.6 * s, '#5cae49', 0, 3.6 * s, 0);
  box(t, 0.9 * s, 0.7 * s, 0.9 * s, '#69bd54', 0, 4.4 * s, 0);
}
strom(-6.5, -9, 1.2); strom(6.8, -8.5, 1.1); strom(-11, -4, 1); strom(11, -3, 1.3); strom(4, -14, 1.4); strom(-3, -15, 1.2);

// --- mraky
for (const [x, y, z, s] of [[-8, 13, -20, 1.4], [7, 15, -24, 1.8], [0, 18, -30, 2.2]]) {
  const m = group(scene, x, y, z);
  const white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, flatShading: !OBLE, emissive: '#ffffff', emissiveIntensity: 0.25 });
  for (const [dx, dy, w] of [[0, 0, 3], [1.8, 0.5, 2.2], [-1.6, 0.3, 2], [0.4, 1, 1.8]]) {
    box(m, w * s, w * 0.6 * s, w * 0.8 * s, '#ffffff', dx * s, dy * s, 0, 0, 0, 0, { material: white, obrys: false, stin: false });
  }
}

// --- HONZA (hlavní hrdina): oranžová mikina, kšiltovka
export const honza = group(scene, 0.9, 0, 3.0, -0.25);
let honzaRukaP, honzaHlava;
{
  const h = honza;
  // nohy
  box(h, 0.36, 0.95, 0.4, '#3d5a8a', -0.22, 0.6, 0);
  box(h, 0.36, 0.95, 0.4, '#3d5a8a', 0.22, 0.6, 0);
  box(h, 0.4, 0.18, 0.55, '#f4f4f4', -0.22, 0.09, 0.06);
  box(h, 0.4, 0.18, 0.55, '#f4f4f4', 0.22, 0.09, 0.06);
  // trup – mikina
  box(h, 1.0, 1.05, 0.6, '#f0872a', 0, 1.6, 0);
  box(h, 0.6, 0.28, 0.05, '#d8701a', 0, 1.35, 0.31);               // klokanka
  box(h, 0.06, 0.3, 0.04, '#ffffff', -0.12, 1.98, 0.32);           // tkaničky
  box(h, 0.06, 0.3, 0.04, '#ffffff', 0.12, 1.98, 0.32);
  // levá ruka dolů
  box(h, 0.3, 0.9, 0.34, '#f0872a', -0.65, 1.62, 0, 0, 0, 0.08);
  box(h, 0.26, 0.24, 0.28, '#f2c29b', -0.69, 1.08, 0);
  // pravá ruka nahoře (mává)
  honzaRukaP = group(h, 0.6, 2.0, 0);
  box(honzaRukaP, 0.3, 0.9, 0.34, '#f0872a', 0.05, 0.42, 0);
  box(honzaRukaP, 0.28, 0.28, 0.3, '#f2c29b', 0.07, 0.98, 0);
  honzaRukaP.rotation.z = -0.45;
  // hlava
  honzaHlava = group(h, 0, 2.15, 0);
  const hl = honzaHlava;
  box(hl, 0.95, 0.9, 0.85, '#f2c29b', 0, 0.5, 0);
  box(hl, 0.16, 0.22, 0.2, '#f2c29b', -0.52, 0.48, 0);              // uši
  box(hl, 0.16, 0.22, 0.2, '#f2c29b', 0.52, 0.48, 0);
  // oči
  for (const sx of [-0.22, 0.22]) {
    box(hl, 0.24, 0.26, 0.04, '#ffffff', sx, 0.58, 0.43);
    box(hl, 0.12, 0.14, 0.04, '#1d1d1d', sx + 0.03, 0.56, 0.455);
    box(hl, 0.05, 0.05, 0.02, '#ffffff', sx + 0.06, 0.6, 0.475);
  }
  box(hl, 0.12, 0.12, 0.1, '#e8a983', 0, 0.42, 0.46);               // nos
  box(hl, 0.4, 0.1, 0.04, '#7a2e22', 0, 0.24, 0.43);                // pusa (úsměv)
  box(hl, 0.26, 0.06, 0.04, '#e86a6a', 0, 0.2, 0.435);
  box(hl, 0.16, 0.1, 0.03, '#f29a90', -0.36, 0.34, 0.43);           // tvářičky
  box(hl, 0.16, 0.1, 0.03, '#f29a90', 0.36, 0.34, 0.43);
  // kšiltovka (otočená trochu bokem) + vlasy
  box(hl, 1.0, 0.28, 0.9, '#2e6fd0', 0, 1.0, -0.02);
  box(hl, 0.7, 0.08, 0.45, '#2459ad', 0.12, 0.88, 0.6, 0, 0.25, 0);
  box(hl, 0.2, 0.12, 0.2, '#f6c744', 0, 1.18, 0);
  box(hl, 0.98, 0.25, 0.2, '#6b4226', 0, 0.86, -0.38);
  box(hl, 0.2, 0.3, 0.3, '#6b4226', -0.45, 0.8, 0.15);
  box(hl, 0.2, 0.3, 0.3, '#6b4226', 0.45, 0.8, 0.15);
}

// --- FERDA: starý pes s páskou přes oko, šedý čumák
export const ferda = group(scene, -1.1, 0, 4.1, 0.45);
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

// --- bouda s nápisem
{
  const b = group(scene, -4.2, 0, 0.9, 0.6);
  box(b, 1.4, 1.0, 1.4, '#c2874d', 0, 0.5, 0);
  box(b, 0.6, 0.7, 0.05, '#3b2a22', 0, 0.36, 0.71);
  box(b, 1.6, 0.12, 1.0, '#a8553a', 0.38, 1.2, 0, 0, 0, -0.6);
  box(b, 1.6, 0.12, 1.0, '#a8553a', -0.38, 1.2, 0, 0, 0, 0.6);
  box(b, 0.12, 0.12, 0.06, '#a8553a', 0.4, 0.95, 0.72);              // díra v boudě
}
// kost na zemi
{
  const k = group(scene, 0.0, 0.06, 4.6, 0.6);
  box(k, 0.5, 0.1, 0.12, '#f3efe4', 0, 0, 0);
  for (const [x, z] of [[-0.27, -0.07], [-0.27, 0.07], [0.27, -0.07], [0.27, 0.07]]) box(k, 0.12, 0.12, 0.12, '#f3efe4', x, 0, z);
}

// --- kamera
export const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 200);
export const look = new THREE.Vector3(-0.3, 1.2, -0.8);
camera.position.set(4.5, 8.5, 25);
camera.lookAt(look);

// animace (t v sekundách) – deterministická kvůli renderu po snímcích
export function pose(t) {
  honzaRukaP.rotation.z = -0.45 + Math.sin(t * 9) * 0.3;
  honzaHlava.rotation.z = Math.sin(t * 3) * 0.05;
  honza.position.y = Math.abs(Math.sin(t * 4.5)) * 0.04;
  ferdaOcas.rotation.y = Math.sin(t * 16) * 0.7;
  ferdaHlava.rotation.z = Math.sin(t * 2.2) * 0.12;
  const zoom = Math.min(1, t / 4);
  const e = 1 - Math.pow(1 - zoom, 3);
  camera.position.set(4.5 - 2.5 * e, 8.5 - 2.5 * e, 25 - 6 * e);
  camera.lookAt(look);
}

export function render(t) { pose(t); renderer.render(scene, camera); }

function mulberry(a) {
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

window.__render = render;
window.__ready = true;
