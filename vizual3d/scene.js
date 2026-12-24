// Útulek za 1 Kč – scéna VENKU (před útulkem).
import { THREE, STYL, OBLE, NALADA, W, H, params, vytvorRenderer, mat, box, group, textTexture, mulberry, postavHonzu, postavFerdu,
  mrknuti, nastavMrknuti, otevreniPusy, nastavPusu, postavStarostu, postavPsa, postavKralika, postavFretku, VZHLEDY } from './kit.js';
import { titulky, pruzina } from './hud.js';
import { PLAN, ZABER, mluvi, casSlova, lok, delkaZaberu, ease } from './plan.js';

export const renderer = vytvorRenderer();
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
scene.add(new THREE.HemisphereLight('#eaf7ff', OBLE ? '#8fb85a' : '#6c8a4a', STYL === 'toon' ? 1.9 : (OBLE ? 1.6 : 1.4) * NALADA.okoli));
const sun = new THREE.DirectionalLight(OBLE ? '#fff0d0' : '#fff2dc', STYL === 'toon' ? 2.2 : 2.6);
sun.position.set(8, 16, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
sun.shadow.bias = -0.0006;
scene.add(sun);
const fill = new THREE.DirectionalLight('#ffe9d6', 1.1 * NALADA.vypln);   // přední světlo na obličeje
fill.position.set(-2, 6, 20);
scene.add(fill);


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
const strechaDira = [], zaplaty = [];
const STAV = (window.__plan && window.__plan.stav) || window.__stav || null;
function opravStrechu(ano) { strechaDira.forEach(m => { m.visible = !ano; }); zaplaty.forEach(z => { z.visible = ano; }); }

{
  const b = group(scene, 0, 0, -5.2);
  box(b, 7, 3.2, 4, '#eadbb8', 0, 1.6, 0);                       // zdi
  box(b, 7.2, 0.35, 4.2, '#b9a27a', 0, 0.17, 0);                  // sokl
  // fleky a oprýskaná omítka
  const _st = (window.__plan && window.__plan.stav) || window.__stav || null;
  if (!(_st && _st.stavby.budova >= 4))
    [[-2.6, 2.2, '#d8c39a', 1.1, 0.7], [1.9, 0.9, '#cdb68c', 1.4, 0.6], [-0.6, 2.7, '#dccaa2', 0.8, 0.4], [2.8, 2.5, '#c7ae82', 0.6, 0.9]]
      .forEach(([x, y, c, w, h]) => box(b, w, h, 0.05, c, x, y, 2.01));
  // střecha – dvě šikmé plochy, v jedné díra
  const roof = group(b, 0, 3.2, 0);
  box(roof, 7.8, 0.25, 2.6, '#a8553a', 0, 0.75, 1.15, 0.62, 0, 0);
  const zadni = box(roof, 7.8, 0.25, 2.6, '#9a4b33', 0, 0.75, -1.15, -0.62, 0, 0);
  // díra = tmavá plocha + modrá plachta přes ni
  strechaDira.push(box(roof, 1.3, 0.27, 0.9, '#3b2a22', 1.9, 0.72, 1.25, 0.62, 0, 0));
  strechaDira.push(box(roof, 1.6, 0.06, 1.1, '#3f7fd6', -2.2, 0.98, 1.05, 0.62, 0, 0.12));
  // záplaty (opravená střecha): nové světlejší tašky přes díry, skryté dokud se neopraví
  for (const [x, w] of [[1.9, 1.45], [-2.2, 1.7]]) {
    const z = group(roof, x, 0, 0); zaplaty.push(z); z.visible = false;
    for (let i = 0; i < 3; i++) box(z, w, 0.06, 0.34, i % 2 ? '#c9673f' : '#d4744a', 0, 0.9 + i * 0.0, 1.2 - 0.35 + i * 0.33, 0.62, 0, 0);
  }
  box(roof, 7.9, 0.3, 0.3, '#7a3a26', 0, 1.55, 0);                // hřeben
  // dveře
  box(b, 1.2, 2.1, 0.12, '#7b4f2c', 0, 1.05, 2.02);
  box(b, 0.12, 0.12, 0.1, '#e0b54a', 0.4, 1.05, 2.1);
  // okna – jedno rozbité
  box(b, 1.2, 1, 0.1, '#5f8fb3', -2.3, 1.8, 2.02);
  box(b, 1.4, 0.12, 0.14, '#ffffff', -2.3, 1.25, 2.05);
  box(b, 1.4, 0.12, 0.14, '#ffffff', 2.3, 1.25, 2.05);
  const STAV_ = (window.__plan && window.__plan.stav) || window.__stav || null;
  if (STAV_ && STAV_.stavby.budova >= 4) {                          // budova 4: nová okna a omítka
    box(b, 1.2, 1, 0.1, '#5f8fb3', 2.3, 1.8, 2.02);
    box(b, 0.08, 1.0, 0.12, '#ffffff', 2.3, 1.8, 2.05); box(b, 1.2, 0.08, 0.12, '#ffffff', 2.3, 1.8, 2.05);
    box(b, 0.08, 1.0, 0.12, '#ffffff', -2.3, 1.8, 2.05); box(b, 1.2, 0.08, 0.12, '#ffffff', -2.3, 1.8, 2.05);
  } else {
    box(b, 1.2, 1, 0.1, '#2c3440', 2.3, 1.8, 2.02);
    box(b, 0.08, 1.1, 0.12, '#cfe3ef', 2.1, 1.8, 2.06, 0, 0, 0.7);    // praskliny
    box(b, 0.08, 0.7, 0.12, '#cfe3ef', 2.5, 1.95, 2.06, 0, 0, -0.5);
    box(b, 1.3, 0.1, 0.12, '#8a6a45', 2.3, 1.8, 2.08, 0, 0, 0.25);    // přibité prkno
    box(b, 1.3, 0.1, 0.12, '#8a6a45', 2.3, 1.6, 2.09, 0, 0, -0.2);
  }
  // cedule
  const cedule = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.05, 0.12), [
    mat('#8a5a2b'), mat('#8a5a2b'), mat('#8a5a2b'), mat('#8a5a2b'),
    new THREE.MeshStandardMaterial({ map: textTexture([
      { text: params.get('cedule1') || 'ÚTULEK', size: +(params.get('cedule1size') || 100), y: +(params.get('cedule1y') || 86),
        color: params.get('cedule1barva') || undefined },
      { text: params.get('cedule2') || 'U FERDY', size: +(params.get('cedule2size') || 58), y: +(params.get('cedule2y') || 160),
        color: params.get('cedule2barva') || '#a0522d' }]), roughness: 0.9 }),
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

// --- bouda s nápisem (od výhry „nová bouda pro Ferdu“ nová modrá bouda s cedulkou FERDA, o Vánocích s mašlí)
const VANOCE = !!(window.__plan && window.__plan.vanoce) || params.get('vanoce') === '1';
const NOVA_BOUDA = !!(STAV && (STAV.projekty || []).includes('bouda_ferda'));
let BOUDA = null;
if (NOVA_BOUDA) {
  const b = BOUDA = group(scene, -4.2, 0, 0.9, 0.6);
  box(b, 1.8, 0.2, 1.8, '#8a6a45', 0, 0.1, 0);                                  // podstavec
  box(b, 1.6, 1.2, 1.6, '#3f7fd6', 0, 0.8, 0);                                  // modré stěny
  for (let y = 0.35; y < 1.4; y += 0.25) box(b, 1.62, 0.03, 1.62, '#3470c0', 0, y, 0, 0, 0, 0, { obrys: false, stin: false });
  box(b, 0.75, 0.85, 0.05, '#2b2320', 0, 0.62, 0.81);                           // vchod
  box(b, 1.9, 0.14, 1.2, '#e5484d', 0.45, 1.62, 0, 0, 0, -0.62);                // červená střecha
  box(b, 1.9, 0.14, 1.2, '#e5484d', -0.45, 1.62, 0, 0, 0, 0.62);
  const ced = textTexture([{ text: 'FERDA', size: 110, y: 100 }], { w: 400, h: 160, bg: '#fff6dc', fg: '#7a3d14' });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.34, 0.04), new THREE.MeshStandardMaterial({ map: ced, roughness: 0.9 }));
  m.position.set(0, 1.25, 0.83); b.add(m);
  box(b, 0.5, 0.1, 0.4, '#f3efe4', 0.55, 0.25, 1.1, 0, 0.4, 0);                // miska
  if (VANOCE) {                                                                  // dárková mašle
    box(b, 0.12, 1.25, 1.64, '#d3302b', 0, 0.82, 0, 0, 0, 0, { obrys: false });
    box(b, 1.64, 0.12, 1.64, '#d3302b', 0, 1.1, 0, 0, 0, 0, { obrys: false });
    box(b, 0.45, 0.28, 0.14, '#e5484d', -0.22, 2.05, 0, 0, 0, 0.5); box(b, 0.45, 0.28, 0.14, '#e5484d', 0.22, 2.05, 0, 0, 0, -0.5);
    box(b, 0.18, 0.18, 0.18, '#b3261e', 0, 2.02, 0);
  }
} else {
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

// --- VÝBĚH (od úrovně výběhu 2): ohrada napravo od útulku, zvířata pobíhají, Ferda hrabe díru
const IDX = PLAN && ZABER ? PLAN.zabery.indexOf(ZABER) : -1;
const I_VYBEH = PLAN ? PLAN.zabery.findIndex(z => z.akce === 'vybeh') : -1;
const VYBEH = !!(STAV && STAV.stavby.vybeh >= 2) && !(I_VYBEH >= 0 && IDX >= 0 && IDX < I_VYBEH);
const V = { x0: 3.9, x1: 8.7, z0: -3.9, z1: 3.9 };
const DIRA = { x: 5.2, z: 1.0 };
const vybehZvirata = [];
let dira = null, hromada = null;
if (VYBEH) {
  const v = group(scene, 0, 0, 0);
  box(v, V.x1 - V.x0, 0.03, V.z1 - V.z0, '#9ad47a', (V.x0 + V.x1) / 2, 0.015, (V.z0 + V.z1) / 2, 0, 0, 0, { obrys: false });   // svěží tráva
  const sloupek = (x, z) => { box(v, 0.16, 1.15, 0.16, '#b97f48', x, 0.57, z); box(v, 0.2, 0.08, 0.2, '#9c6a3a', x, 1.17, z); };
  const latka = (x, z, dx, dz) => { for (const y of [0.42, 0.85]) box(v, Math.abs(dx) + 0.12 || 0.1, 0.1, Math.abs(dz) + 0.12 || 0.1, '#d4a067', x + dx / 2, y, z + dz / 2); };
  const strana = (xa, za, xb, zb, branka) => {
    const n = Math.max(1, Math.round(Math.hypot(xb - xa, zb - za) / 1.15));
    for (let i = 0; i <= n; i++) {
      const x = xa + (xb - xa) * i / n, z = za + (zb - za) * i / n;
      sloupek(x, z);
      if (i < n && !(branka && i === branka)) latka(x, z, (xb - xa) / n, (zb - za) / n);
    }
  };
  strana(V.x0, V.z0, V.x1, V.z0); strana(V.x1, V.z0, V.x1, V.z1); strana(V.x0, V.z1, V.x1, V.z1);
  strana(V.x0, V.z0, V.x0, V.z1, 5);                                     // vlevo branka (mezera)
  // domeček na spaní, tunel a míček
  const d = group(v, 7.4, 0, -2.9, -0.5); d.scale.setScalar(1.5);
  box(d, 1.2, 0.8, 1.0, '#e0b072', 0, 0.4, 0); box(d, 0.5, 0.5, 0.05, '#5a3a22', 0, 0.3, 0.51);
  box(d, 1.4, 0.1, 0.75, '#c0563b', 0, 0.95, 0.25, 0.55, 0, 0); box(d, 1.4, 0.1, 0.75, '#c0563b', 0, 0.95, -0.25, -0.55, 0, 0);
  const t = group(v, 7.5, 0, 2.4, 0.9); t.scale.setScalar(1.6);
  for (let i = 0; i < 5; i++) box(t, 0.12, 0.55, 0.7, i % 2 ? '#3f8fe6' : '#e5484d', -0.3 + i * 0.15, 0.3, 0, 0, 0, 0);
  box(v, 0.45, 0.45, 0.45, '#f5c542', 5.6, 0.23, -1.9);
  // cedulka VÝBĚH
  const c = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.7, 0.08), [mat('#8a5a2b'), mat('#8a5a2b'), mat('#8a5a2b'), mat('#8a5a2b'),
    new THREE.MeshStandardMaterial({ map: textTexture([{ text: 'VÝBĚH', size: 110, y: 100 }], { w: 512, h: 192, bg: '#fff6dc', fg: '#2a6f5b' }), roughness: 0.9 }), mat('#8a5a2b')]);
  c.position.set(7.3, 1.25, V.z1 + 0.12); v.add(c);
  // Ferdova díra + hromádka hlíny
  dira = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.04, 20), new THREE.MeshStandardMaterial({ color: '#2a1c12', roughness: 1 }));
  dira.position.set(DIRA.x, 0.035, DIRA.z); dira.scale.z = 0.8; scene.add(dira);
  hromada = group(scene, DIRA.x + 1.15, 0, DIRA.z + 0.2);
  box(hromada, 0.9, 0.35, 0.7, '#6b4526', 0, 0.17, 0); box(hromada, 0.55, 0.25, 0.45, '#7a5230', 0.05, 0.45, 0, 0, 0.4, 0);
  // zvířata ve výběhu (ze stavu hry: psi, králíci, fretka) – každé běhá po svém kolečku
  const kdo = STAV.zvirata.filter(z => z.bydli !== 'bouda' && ['pes', 'kralik', 'fretka'].includes(z.druh)).slice(-7);
  const PSI_VEN = [{ telo: '#2b2b2e', tmava: '#2b2b2e', cumak: '#f4efe6', usi: 'svesene', obojek: '#3f8fe6' }, { telo: '#f2ede4', tmava: '#3a3a3a', cumak: '#ffffff', usi: 'stojate', obojek: '#e5484d' }, { telo: '#9aa3ad', tmava: '#3d4249', cumak: '#ffffff', usi: 'stojate', maska: '#3d4249' }];
  kdo.forEach((z, i) => {
    let o;
    if (z.druh === 'pes') o = postavPsa(scene, 0, 0, 0, 0, VZHLEDY[z.jmeno] || PSI_VEN[i % PSI_VEN.length]);
    else if (z.druh === 'fretka') o = postavFretku(scene, 0, 0, 0, 0);
    else o = postavKralika(scene, 0, 0, 0, 0, /kapust/i.test(z.prezdivka || '') ? { telo: '#a98462' } : {});
    if (z.druh === 'pes' && !VZHLEDY[z.jmeno]) o.root.scale.setScalar(0.8);
    const kruh = { cx: 6.9, cz: -1.3, rx: 1.4, rz: 1.1, w: 1.4, f: i * Math.PI * 2 / kdo.length, smer: 1 };
    vybehZvirata.push({ z, o, kruh });
  });
}
function pohybVybeh(t) {
  for (const { z, o, kruh: k } of vybehZvirata) {
    const a = k.f + k.smer * t * k.w;
    o.root.position.set(k.cx + Math.cos(a) * k.rx, (z.druh === 'kralik' ? Math.abs(Math.sin(t * 9 + k.f)) * 0.25 : Math.abs(Math.sin(t * 11 + k.f)) * 0.08), k.cz + Math.sin(a) * k.rz);
    o.root.rotation.y = Math.atan2(-Math.sin(a) * k.rx * k.smer, Math.cos(a) * k.rz * k.smer);
    if (o.ocas) o.ocas.rotation.y = Math.sin(t * 18 + k.f) * 0.8;
  }
}
// hlína odletující od hrabání
const hlina = [];
for (let i = 0; i < 14; i++) { const m = box(scene, 0.12, 0.1, 0.12, '#6b4526', 0, -5, 0, 0, 0, 0, { obrys: false }); hlina.push(m); }
function hrabani(t, x, z, smer, sila = 1) {                       // kousky hlíny létají dozadu za Ferdu
  hlina.forEach((m, i) => {
    const f = ((t * 2.2 + i / hlina.length) % 1);
    m.position.set(x + smer.x * (0.3 + f * 1.6 * sila) + Math.sin(i * 3.7) * 0.25, 0.1 + Math.sin(f * Math.PI) * 1.1 * sila, z + smer.z * (0.3 + f * 1.6 * sila) + Math.cos(i * 2.3) * 0.25);
    m.rotation.set(f * 6, i, f * 4);
  });
}
function bezHliny() { hlina.forEach(m => m.position.y = -5); }

const H_ = postavHonzu(scene, 0.9, 0, 3.0, -0.25);
const F_ = postavFerdu(scene, -1.1, 0, 4.1, 0.45);
if (params.get('bezpostav')) { H_.root.visible = false; F_.root.visible = false; }
const honza = H_.root, honzaRukaP = H_.rukaP, honzaHlava = H_.hlava;
const ferdaOcas = F_.ocas, ferdaHlava = F_.hlava;
if ((window.__plan && window.__plan.vanoce) || params.get('vanoce') === '1') {     // Santova čepice pro Ferdu
  const c = group(F_.hlava, 0.05, 0.55, 0.0, 0, 0, -0.25);
  box(c, 0.78, 0.14, 0.7, '#ffffff', 0, 0, 0); box(c, 0.6, 0.3, 0.55, '#d3302b', 0, 0.2, -0.02);
  box(c, 0.36, 0.26, 0.34, '#d3302b', 0.12, 0.43, -0.06, 0, 0, -0.4); box(c, 0.2, 0.2, 0.2, '#ffffff', 0.3, 0.55, -0.08);
}

// --- kamera
export const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 200);
export const look = new THREE.Vector3(-0.3, 1.2, -0.8);
camera.position.set(4.5, 8.5, 25);
camera.lookAt(look);

// animace (t v sekundách) – deterministická kvůli renderu po snímcích
// --- GAG: starosta (?demo=starosta) – přijde, zamračí se, „TO NEPROJDE!“
const STAROSTA = params.get('demo') === 'starosta';
const AKCE = ZABER ? ZABER.akce : null;
const S_ = STAROSTA || ['starosta', 'diru', 'zahrab'].includes(AKCE) ? postavStarostu(scene, -9, 0, 3.4, 0.9) : null;
const T_BUM = PLAN ? ((PLAN.osa.find(o => o.typ === 'pauza' && o.zvuk === 'bum') || {}).od ?? null) : null;
const TIT_STAROSTA = [
  [0, 'KONEČNĚ TO <span class="hl">OPRAVÍME!</span>'],
  [2.3, 'STAROSTA: <span class="hl">TO NEPROJDE!</span>'],
  [4.3, 'ZASE <span class="hl">ON…</span>'],
];
function starostaPose(t) {
  const prichod = Math.min(1, Math.max(0, (t - 0.9) / 1.3));
  const e = 1 - Math.pow(1 - prichod, 2);
  S_.root.position.x = -9 + 6.6 * e;
  S_.root.position.y = prichod > 0 && prichod < 1 ? Math.abs(Math.sin(t * 11)) * 0.12 : 0;   // cupitá
  S_.root.rotation.z = prichod > 0 && prichod < 1 ? Math.sin(t * 11) * 0.06 : 0;
  const mluvi = t > 2.3 && t < 4.0;
  nastavPusu(S_.pusa, mluvi ? otevreniPusy(t) : 0);
  S_.hlava.rotation.y = mluvi ? Math.sin(t * 9) * 0.35 : 0;                // vrtí hlavou
  S_.rukaL.rotation.z = mluvi ? -0.9 - Math.abs(Math.sin(t * 8)) * 0.5 : 0;   // hrozí prstem
  S_.rukaP.rotation.x = -0.9 - (mluvi ? 0.5 * pruzina(Math.min(1, (t - 2.3) / 0.4)) : 0);   // ukazuje lejstra
  // Honza: mluví, pak ztuhne a otočí se; Ferda se otočí a štěkne
  nastavPusu(H_.pusa, t < 1.9 ? otevreniPusy(t, 0.1) : (t > 4.3 ? 0.5 : 0.15));
  const otoc = pruzina(Math.min(1, Math.max(0, (t - 1.6) / 0.6)));
  honzaHlava.rotation.y = -0.9 * otoc;
  honzaRukaP.rotation.z = t < 1.6 ? -0.45 + Math.sin(t * 9) * 0.3 : (t > 4.3 ? -0.15 : -0.6);
  H_.rukaL.rotation.z = t > 4.3 ? -2.6 : -0.08;                           // facepalm-ish: obě ruce nahoru
  ferdaHlava.rotation.y = -0.7 * otoc;
  F_.root.position.y = t > 2.4 && t < 3.6 ? Math.max(0, Math.sin(t * 16)) * 0.12 : 0;
  titulky(t, TIT_STAROSTA);
  const zoom = Math.min(1, t / 4);
  const k = 1 - Math.pow(1 - zoom, 3);
  camera.position.set(4.5 - 3.3 * k, 8.5 - 2.5 * k, 25 - 5 * k);
  camera.lookAt(look.x - 0.9 * k, look.y, look.z);
}

// kladivo (rukojeť + hlava)
function udelejKladivo() {
  const k = new THREE.Group();
  box(k, 0.08, 0.6, 0.08, '#a0703f', 0, 0.3, 0);
  box(k, 0.36, 0.14, 0.14, '#7d868e', 0, 0.62, 0);
  return k;
}
const kladivo = udelejKladivo(); kladivo.scale.setScalar(1.5); kladivo.visible = false; scene.add(kladivo);
if (STAV && STAV.stavby.budova >= 2) opravStrechu(true);
const _v = new THREE.Vector3();
function kladivoDoRuky() { H_.rukaP.updateWorldMatrix(true, false); _v.set(0.07, -1.0, 0.15).applyMatrix4(H_.rukaP.matrixWorld); kladivo.position.copy(_v); kladivo.rotation.set(Math.PI, 0, H_.rukaP.rotation.z + Math.PI); }
function kladivoDoTlamy() { F_.hlava.updateWorldMatrix(true, false); _v.set(-0.25, -0.02, 0.62).applyMatrix4(F_.hlava.matrixWorld); kladivo.position.copy(_v); kladivo.rotation.set(0, F_.root.rotation.y, Math.PI / 2); }

// ---------------------------------------------------------------- akce podle střihového plánu
const HONZA_RY = -0.25;
function honzaKlid(t) {                            // ruce dole, jen dýchá; když mluví, lehce gestikuluje
  const m = mluvi(t) === 'honza';
  nastavPusu(H_.pusa, m ? otevreniPusy(t) : 0);
  H_.rukaP.rotation.set(m ? -0.25 * Math.abs(Math.sin(t * 2.6)) : 0, 0, -2.95);
  H_.rukaL.rotation.set(m ? -0.2 * Math.abs(Math.sin(t * 2.1 + 1)) : 0, 0, -0.08);
  H_.hlava.rotation.set(0, 0, m ? Math.sin(t * 2.4) * 0.05 : 0);
  H_.root.scale.y = 1 + Math.sin(t * 2.2) * 0.008;
  H_.root.position.y = 0;
}
function planPose(t) {
  const u = lok(t), D = delkaZaberu();
  honzaKlid(t);
  pohybVybeh(t); bezHliny();
  F_.ocas.rotation.y = Math.sin(t * 16) * 0.7;
  F_.hlava.rotation.set(0, 0, Math.sin(t * 2.2) * 0.1);
  if (AKCE === 'intro') {
    if (u < 1.8) H_.rukaP.rotation.set(0, 0, -0.45 + Math.sin(t * 9) * 0.3);           // mávání
    else H_.rukaP.rotation.z = -0.45 - 2.5 * ease((u - 1.8) / 0.4);
    const e = 1 - Math.pow(1 - Math.min(1, u / 4.5), 3);
    camera.position.set(4.5 - 2.5 * e, 8.5 - 2.5 * e, 25 - 6 * e);
    camera.lookAt(look);
  } else if (AKCE === 'ferda') {
    // štěk: Ferda zvedne hlavu a poskočí
    const hop = (a) => (u > a && u < a + 0.35 ? Math.sin((u - a) * Math.PI / 0.35) : 0);   // štěk: dvě „haf“ podle zvuku
    const stek = Math.max(hop(0.1), hop(0.98));
    F_.hlava.rotation.x = -0.35 * stek;
    F_.root.position.y = 0.12 * stek;
    // „nejrychlejší pes v okrese“: Ferda udělá rychlé kolečko
    const tz = casSlova('nejrychlejší');
    const z = tz !== null && t > tz ? Math.min(1, (t - tz) / 0.3) : 0;
    const a = tz !== null && t > tz ? (t - tz) * 9 : 0;
    F_.root.position.x = -1.1 + z * (Math.cos(a) - 1) * 1.1;
    F_.root.position.z = 4.1 + z * Math.sin(a) * 0.8;
    F_.root.rotation.y = z ? 0.45 + a + Math.PI / 2 * z : 0.45;
    F_.root.rotation.z = z ? -0.2 : 0;
    H_.hlava.rotation.y = -0.5;
    camera.position.set(2.2 - 0.3 * ease(u / D), 4.0, 16 - 1.2 * ease(u / D));
    camera.lookAt(-0.2, 1.3, 3.4);
  } else if (AKCE === 'starosta') {
    const p = Math.min(1, u / 1.3), e = 1 - Math.pow(1 - p, 2);
    S_.root.position.x = -9 + 6.6 * e;
    S_.root.position.y = p < 1 ? Math.abs(Math.sin(t * 11)) * 0.12 : 0;
    S_.root.rotation.z = p < 1 ? Math.sin(t * 11) * 0.06 : 0;
    const ms = mluvi(t) === 'starosta';
    nastavPusu(S_.pusa, ms ? otevreniPusy(t) : 0);
    S_.hlava.rotation.y = ms ? Math.sin(t * 7) * 0.3 : 0;
    S_.rukaL.rotation.z = ms ? -0.9 - Math.abs(Math.sin(t * 8)) * 0.5 : 0;
    S_.rukaP.rotation.x = -0.9 - (ms ? 0.5 * pruzina(Math.min(1, u / 0.8)) : 0);
    nastavMrknuti(S_.vicka, 0.35 + 0.65 * mrknuti(t, 1.3));
    const otoc = pruzina(Math.min(1, Math.max(0, (u - 0.4) / 0.6)));
    H_.hlava.rotation.y = -0.9 * otoc;
    F_.hlava.rotation.y = -0.7 * otoc;
    if (u > D - 1.2) nastavPusu(H_.pusa, 0.35);                                        // Honza polkne
    F_.root.position.y = ms && Math.sin(t * 3) > 0.6 ? Math.max(0, Math.sin(t * 16)) * 0.1 : 0;   // Ferda vrčí a poskakuje
    if (ZABER.kladivo !== false && PLAN && PLAN.dil >= 2) {             // díl 2+: Ferda přinese kladivo starostovi k nohám
      const q = Math.min(1, Math.max(0, (u - 0.9) / 1.6));
      F_.root.position.x = -1.1 + 0.15 * q; F_.root.position.z = 4.1 + 0.4 * q;
      F_.root.rotation.y = q < 1 ? -0.9 : 0.5; F_.hlava.rotation.y = 0;
      kladivo.visible = true;
      if (q < 1) kladivoDoTlamy(); else { kladivo.position.set(-2.1, 0.1, 4.7); kladivo.rotation.set(0, 0.9, Math.PI / 2); F_.root.rotation.y = 0.5; }
      if (q >= 1) S_.hlava.rotation.x = 0.35;                              // starosta kouká dolů na kladivo
    }
    const k = ease(u / D);
    camera.position.set(0.6 - 0.4 * k, 5.6 - 0.4 * k, 17.5 - 1.5 * k);
    camera.lookAt(-1.0, 1.4, 0.2);
  } else if (AKCE === 'kasa') {                    // díl 2 úvod: radost z peněz
    const r = u > 1.2 && u < 5 ? 1 : 0;
    H_.rukaP.rotation.z = r ? -0.3 + Math.sin(t * 12) * 0.12 : -2.95;
    H_.rukaL.rotation.z = r ? -2.8 - Math.sin(t * 12) * 0.12 : -0.08;
    H_.root.position.y = r ? Math.abs(Math.sin(t * 8)) * 0.3 : 0;
    F_.root.position.y = Math.abs(Math.sin(t * 7)) * 0.15;
    const e = 1 - Math.pow(1 - Math.min(1, u / 4.5), 3);
    camera.position.set(2.0 + 0.5 * e, 6.0 - 0.6 * e, 19 - 3 * e);
    camera.lookAt(-0.3, 1.6, -0.8);
  } else if (AKCE === 'strecha') {                 // Honza na střeše, kladivo spadne, Ferda ho ukradne, střecha opravená
    const tf = casSlova('ferdo') ?? ZABER.od + 3.4, td = casSlova('dali') ?? ZABER.od + 6.5;
    const tp = tf - 0.9;                                                   // kladivo vypadne z ruky
    H_.root.position.set(1.4, 3.75, -3.55); H_.root.rotation.set(-0.15, -0.2, 0);
    opravStrechu(t >= td);
    if (t < tp) {                                                          // tluče kladivem
      H_.rukaP.rotation.set(-0.9 - Math.max(0, Math.sin(t * 9)) * 0.9, 0, -2.75);
      kladivo.visible = true; kladivoDoRuky();
    } else if (t < tp + 0.6) {                                             // padá dolů
      const q = (t - tp) / 0.6; H_.rukaP.rotation.set(-0.4, 0, -2.6);
      kladivo.visible = true; kladivo.position.set(1.2 - 1.6 * q, 3.6 - 3.55 * q * q, -3.0 + 4.6 * q); kladivo.rotation.set(q * 8, 0, q * 5);
    } else {
      const q = t - tp - 0.6;
      // Ferda doběhne ke kladivu a utíká s ním doleva
      const dobeh = Math.min(1, q / 0.5), utek = Math.max(0, q - 0.7);
      F_.root.position.set(-1.1 + 0.7 * dobeh - utek * 2.6, Math.abs(Math.sin(t * 14)) * 0.1, 4.1 - 2.5 * dobeh + utek * 0.4);
      F_.root.rotation.y = q < 0.7 ? 0.6 : -Math.PI / 2;
      kladivo.visible = true;
      if (q < 0.5) { kladivo.position.set(-0.4, 0.06, 1.6); kladivo.rotation.set(0, 0.5, Math.PI / 2); } else kladivoDoTlamy();
      if (t < td) { H_.rukaL.rotation.z = -2.4 + Math.sin(t * 10) * 0.3; H_.hlava.rotation.y = -0.6; H_.hlava.rotation.x = 0.3; }   // křičí dolů na Ferdu
      else { H_.rukaP.rotation.set(0, 0, -0.35); H_.root.position.y = 3.75 + Math.abs(Math.sin(t * 7)) * 0.12; F_.root.visible = t < td + 0.3; }   // hotovo, raduje se
    }
    camera.position.set(4.2, 6.4, 18.0);
    camera.lookAt(0.2, 3.1, -1.8);
  } else if (AKCE === 'kladivo') {                 // „Ferdo… kladivo.“ – Ferda sedí s kladivem v tlamě a vrtí ocasem
    F_.root.position.set(-0.4, 0, 3.8); F_.root.rotation.y = 0.9;
    F_.ocas.rotation.y = Math.sin(t * 20) * 0.9;
    kladivo.visible = true; kladivoDoTlamy();
    H_.hlava.rotation.y = -0.5;
    H_.rukaP.rotation.set(-1.2 * ease(u / 0.6), 0, -2.95 + 0.3 * ease(u / 0.6));      // natáhne ruku
    camera.position.set(1.6, 3.4, 11.5 - 0.6 * ease(u / D));
    camera.lookAt(-0.1, 1.2, 3.0);
  } else if (AKCE === 'vybeh') {                   // „vyhrál výběh“: zvířata pobíhají, Ferda začne hrabat díru
    const th = (casSlova('ven', ZABER.od) ?? ZABER.od + 2) + 0.3, h = t > th ? Math.min(1, (t - th) / 2.5) : 0;
    F_.root.position.set(DIRA.x - 0.55, 0, DIRA.z - 0.75); F_.root.rotation.y = 0.6;
    if (h > 0) { F_.root.rotation.x = 0.25; F_.root.position.y = Math.abs(Math.sin(t * 18)) * 0.06; hrabani(t, DIRA.x - 0.55, DIRA.z - 0.75, { x: -0.55, z: -0.8 }, 0.7); }
    if (dira) { dira.scale.set(0.2 + 0.8 * h, 1, (0.2 + 0.8 * h) * 0.8); hromada.scale.setScalar(Math.max(0.01, h)); }
    H_.root.visible = false;                                                // záběr patří výběhu
    const r = 0;
    H_.rukaP.rotation.z = r ? -0.3 + Math.sin(t * 12) * 0.12 : H_.rukaP.rotation.z;
    H_.rukaL.rotation.z = r ? -2.8 - Math.sin(t * 12) * 0.12 : H_.rukaL.rotation.z;
    const k = ease(u / D);
    camera.position.set(3.0 - 0.4 * k, 11.0 - 0.8 * k, 16.5 - 1.5 * k);
    camera.lookAt(6.1, 0.3, 0.1);
  } else if (AKCE === 'diru' || AKCE === 'zahrab') {   // starosta ve výběhu → spadne do Ferdovy díry; „Ferdo… zahrab to.“
    const tb = T_BUM ?? ZABER.od + 6, jeDole = AKCE === 'zahrab' || t >= tb + 0.15;
    if (dira) { dira.scale.set(1, 1, 0.8); hromada.scale.setScalar(1); }
    H_.root.position.set(2.7, 0, 3.4); H_.root.rotation.y = 0.75; H_.hlava.rotation.y = 0.2;
    const ms = mluvi(t) === 'starosta';
    nastavPusu(S_.pusa, ms ? otevreniPusy(t) : 0);
    nastavMrknuti(S_.vicka, 0.35 + 0.65 * mrknuti(t, 1.3));
    if (!jeDole) {
      const p = Math.min(1, u / 1.6), e = 1 - Math.pow(1 - p, 2);              // přijde brankou k díře
      S_.root.position.set(3.2 + (DIRA.x - 0.15 - 3.2) * e, p < 1 ? Math.abs(Math.sin(t * 11)) * 0.1 : 0, 0.9 + (DIRA.z - 0.55 - 0.9) * e);
      S_.root.rotation.set(0, p < 1 ? 1.2 : 0.35, p < 1 ? Math.sin(t * 11) * 0.05 : 0);
      S_.hlava.rotation.y = ms ? Math.sin(t * 7) * 0.3 : 0;
      S_.rukaL.rotation.z = ms ? -0.9 - Math.abs(Math.sin(t * 8)) * 0.5 : 0;
      S_.rukaP.rotation.x = -0.9;
      const tk = casSlova('kdo', ZABER.od);                                   // u „kdo tady vykopal…“ se otočí na díru
      if (tk !== null && t > tk) { S_.hlava.rotation.y = 0.9; S_.hlava.rotation.x = 0.35; }
      // Ferda se přikrade zezadu a na konci věty do něj šťouchne
      const q = Math.min(1, Math.max(0, (t - (tb - 0.9)) / 0.8));
      F_.root.position.set(DIRA.x - 2.0 + 1.1 * q, q > 0 && q < 1 ? Math.abs(Math.sin(t * 16)) * 0.1 : 0, DIRA.z - 1.6 + 0.6 * q);
      F_.root.rotation.y = 0.8;
      if (t > tb - 0.15) S_.root.rotation.z = -0.25 * Math.min(1, (t - tb + 0.15) / 0.25);      // zakymácí se
    } else {
      const f = AKCE === 'zahrab' ? 1 : Math.min(1, (t - tb - 0.15) / 0.25);   // propadne se, kouká jen hlava
      S_.root.position.set(DIRA.x, -2.05 * f * f, DIRA.z); S_.root.rotation.set(0, 0.35, 0);
      S_.hlava.rotation.set(0, 0, Math.sin(t * 2) * 0.05);
      S_.rukaL.rotation.set(0, 0, 0); S_.rukaP.rotation.set(0, 0, 0);
      S_.desky.visible = false;
      if (!S_.lejstra) {                                                   // desky odletěly na trávu
        S_.lejstra = group(scene, DIRA.x - 1.2, 0.04, DIRA.z + 0.5, 0.7);
        box(S_.lejstra, 0.7, 0.05, 0.9, '#7a4f2a', 0, 0, 0); box(S_.lejstra, 0.58, 0.02, 0.7, '#fbfaf4', 0, 0.035, 0);
      }
      F_.root.position.set(DIRA.x - 1.0, 0, DIRA.z - 0.7); F_.root.rotation.y = 0.9;
      if (AKCE === 'zahrab') {                                              // Ferda hrabe hlínu zpátky – starostovi na hlavu
        F_.root.position.set(DIRA.x - 1.25, 0, DIRA.z - 0.1); F_.root.rotation.y = -1.6;
        if (u > 0.5) { F_.root.rotation.x = 0.25; hrabani(t, DIRA.x - 1.1, DIRA.z - 0.1, { x: 1, z: 0.05 }, 0.55); }
        nastavMrknuti(S_.vicka, 0.9);
      }
    }
    const k = ease(u / D);
    if (AKCE === 'zahrab') { camera.position.set(2.2, 4.6 - 0.3 * k, 9.6 - 0.6 * k); camera.lookAt(DIRA.x - 0.4, 0.6, DIRA.z); }
    else { camera.position.set(3.4 - 0.3 * k, 7.4 - 0.4 * k, 14.6 - 1.0 * k); camera.lookAt(DIRA.x - 0.6, 1.2, DIRA.z - 0.2); }
  } else if (AKCE === 'bouda') {                  // nová bouda: Ferda strčí hlavu dovnitř, vycouvá a uteče ke krbu
    H_.root.position.set(0.4, 0, 2.2); H_.root.rotation.y = -0.9; H_.hlava.rotation.y = -0.3;
    const td = casSlova('dárek', ZABER.od) ?? ZABER.od + 3.5, tj = casSlova('jasně', ZABER.od) ?? td + 1.5;
    const vchod = new THREE.Vector3(-4.2 + Math.sin(0.6) * 1.35, 0, 0.9 + Math.cos(0.6) * 1.35);
    const q1 = ease((t - td + 1.2) / 1.0);                                   // doběhne k boudě
    F_.root.position.set(-2.4 + (vchod.x - -2.4) * q1, 0, 3.4 + (vchod.z - 3.4) * q1);
    F_.root.rotation.y = q1 < 1 ? Math.atan2(vchod.x + 2.4, vchod.z - 3.4) : 0.6 + Math.PI;
    if (t > td) {                                                            // hlava v boudě, pak vycouvá
      const vlez = Math.min(1, (t - td) / 0.4) * (1 - ease((t - tj + 0.6) / 0.5));
      F_.root.position.x = vchod.x - Math.sin(0.6) * 0.55 * vlez; F_.root.position.z = vchod.z - Math.cos(0.6) * 0.55 * vlez;
      F_.ocas.rotation.y = Math.sin(t * 18) * 0.8;
    }
    const ut = (t - tj) / 1.4;                                               // „…stejně radši spí u krbu“ – uteče doprava ke dveřím
    if (ut > 0) { F_.root.rotation.y = 1.9; F_.root.position.x = vchod.x + 7 * Math.min(1, ut); F_.root.position.z = vchod.z - 2.2 * Math.min(1, ut); F_.root.position.y = Math.abs(Math.sin(t * 16)) * 0.12; }
    if (ut > 0) H_.hlava.rotation.y = 0.6;
    const k = ease(u / D);
    camera.position.set(0.6 - 0.3 * k, 4.0 - 0.3 * k, 9.8 - 1.0 * k);
    camera.lookAt(-3.3, 0.9, 1.1);
  } else if (AKCE === 'okna') {                   // nová okna a čistá omítka venku
    H_.root.position.set(-0.3, 0, 1.4); H_.root.rotation.y = 0.6; F_.root.position.set(-1.4, 0, 2.2);
    const uk = ease((u - 0.6) / 0.4); H_.rukaP.rotation.set(-0.3 * uk, 0, -2.95 + 1.6 * uk); H_.hlava.rotation.y = 0.6 * uk;
    const k = ease(u / D);
    camera.position.set(2.6 - 0.4 * k, 3.6, 12.0 - 1.2 * k);
    camera.lookAt(1.6, 2.0, -3.2);
  } else if (AKCE === 'odchod') {
    H_.hlava.rotation.y = u < 1.9 ? -0.5 : 0;                                         // „Tak jo, Ferdo…“
    const ot = ease((u - 1.9) / 0.5), jde = Math.max(0, u - 2.3);
    H_.root.rotation.y = HONZA_RY + (Math.PI + 0.25) * ot;
    F_.root.rotation.y = 0.45 + (Math.PI - 0.45) * ease((u - 2.1) / 0.5);
    H_.root.position.z = 3.0 - jde * 1.1; H_.root.position.x = 0.9 - jde * 0.35;
    F_.root.position.z = 4.1 - Math.max(0, u - 2.5) * 1.25; F_.root.position.x = -1.1 + Math.max(0, u - 2.5) * 0.2;
    if (jde > 0) { H_.root.position.y = Math.abs(Math.sin(t * 7)) * 0.08; H_.root.rotation.z = Math.sin(t * 7) * 0.04; }
    if (u > 2.5) F_.root.position.y = Math.abs(Math.sin(t * 12)) * 0.08;
    const k = ease(u / D);
    camera.position.set(2.2 + 1.0 * k, 6.2 + 1.2 * k, 19 + 3 * k);
    camera.lookAt(-0.3, 1.2, -0.8);
  }
}

// --- Vánoce: sníh místo trávy, sněhové čepice, padající vločky
const VLOCKY = [];
if (VANOCE) {
  const snih = mat('#eef3f8'), snih2 = mat('#e2eaf2');
  scene.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.color) return;
    const c = o.material.color, p = new THREE.Vector3(); o.getWorldPosition(p);
    if (c.g > c.r * 1.15 && c.g > c.b * 1.15 && p.y < 0.7) { o.material = (o.id % 3 ? snih : snih2); }
  });
  scene.fog.color.set('#e8f0f7');
  const r = mulberry(404);
  for (let i = 0; i < 260; i++) {
    const m = box(scene, 0.13, 0.13, 0.13, '#ffffff', 0, -5, 0, 0, 0, 0, { obrys: false, stin: false });
    VLOCKY.push({ m, x: (r() - 0.5) * 30, z: (r() - 0.5) * 24 + 2, y0: r() * 12, v: 0.8 + r() * 0.6, f: r() * 6 });
  }
}
function snezi(t) {
  for (const v of VLOCKY) v.m.position.set(v.x + Math.sin(t * 0.8 + v.f) * 0.4, 12 - ((v.y0 + t * v.v) % 12), v.z);
}

export function pose(t) {
  nastavMrknuti(H_.vicka, mrknuti(t));
  snezi(t);
  if (AKCE) return planPose(t);
  if (STAROSTA) { ferdaOcas.rotation.y = Math.sin(t * 16) * 0.7; return starostaPose(t); }
  nastavPusu(H_.pusa, params.get('mluvi') ? otevreniPusy(t) : 0);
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

export function render(t) {
  pose(t);
  if (params.get('kamera')) { const k = params.get('kamera').split(',').map(Number); camera.position.set(k[0], k[1], k[2]); camera.lookAt(k[3], k[4], k[5]); }
  renderer.render(scene, camera);
}

window.__render = render;
window.__ready = true;
