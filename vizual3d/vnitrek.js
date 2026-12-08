// Útulek za 1 Kč – scéna UVNITŘ (místnost s kotci, kape střecha).
import { THREE, STYL, OBLE, NALADA, W, H, vytvorRenderer, mat, box, group, textTexture, mulberry,
  postavHonzu, postavFerdu, postavPsa, postavKocku, postavKralika, postavMorce, jmenovka } from './kit.js';

export const renderer = vytvorRenderer();
const scene = new THREE.Scene();
scene.background = new THREE.Color(OBLE ? '#f6e6c8' : '#ead9bb');

// --- světla: teplé rozptýlené + slunce shora + žárovka
scene.add(new THREE.HemisphereLight('#fff4e2', '#b89a7a', (OBLE ? 1.5 : 1.35) * NALADA.okoli));
const sun = new THREE.DirectionalLight('#fff0d4', 2.0);
sun.position.set(7, 14, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
sun.shadow.bias = -0.0006;
scene.add(sun);
const fill = new THREE.DirectionalLight('#ffe9d6', 0.9 * NALADA.vypln);
fill.position.set(-2, 5, 18);
scene.add(fill);
const zarovka = new THREE.PointLight('#ffcf7a', 14, 0, 2);
zarovka.position.set(-0.5, 3.6, 0.5);
scene.add(zarovka);

const rnd = mulberry(11);

// --- podlaha: dlaždice, pár prasklých
for (let ix = -6; ix < 6; ix++) {
  for (let iz = -5; iz < 6; iz++) {
    const svetla = (ix + iz) % 2 === 0;
    let c = svetla ? '#ece0c8' : '#d8c6a4';
    if (rnd() < 0.07) c = '#b9a37f';
    box(scene, 0.97, 0.1, 0.97, c, ix + 0.5, -0.05, iz + 0.5, 0, 0, 0, { obrys: false });
  }
}

// --- zdi: zadní a levá, spodní pruh tmavší, oprýskaná omítka
const zed = '#bfe0d4', pruh = '#8fc2b0';
box(scene, 12, 4.4, 0.3, zed, 0, 2.2, -5.15);
box(scene, 12, 1.1, 0.06, pruh, 0, 0.55, -4.98, 0, 0, 0, { obrys: false });
box(scene, 0.3, 4.4, 11, zed, -6.15, 2.2, 0.5);
box(scene, 0.06, 1.1, 11, pruh, -5.98, 0.55, 0.5, 0, 0, 0, { obrys: false });
for (const [x, y, w, h] of [[-4.6, 3.8, 1.0, 0.5], [2.9, 3.9, 0.7, 0.4], [5.2, 2.9, 0.6, 0.8]]) box(scene, w, h, 0.04, '#e9e2cf', x, y, -4.98, 0, 0, 0, { obrys: false });
box(scene, 0.06, 1.2, 0.04, '#7a8f86', 0.4, 3.6, -4.97, 0, 0, 0.5, { obrys: false });   // praskliny
box(scene, 0.06, 0.8, 0.04, '#7a8f86', 0.75, 3.05, -4.97, 0, 0, -0.4, { obrys: false });

// plakát „ADOPTUJ MĚ“
{
  const t = textTexture([{ text: 'ADOPTUJ MĚ', size: 92, y: 80 }, { text: '♥', size: 70, y: 160, color: '#e5484d' }],
    { w: 512, h: 220, bg: '#fff6dc', fg: '#2a6f5b' });
  const m = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.82, 0.03), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
  m.position.set(-2.4, 3.45, -4.97); m.rotation.z = 0.04; scene.add(m);
}

// okno na levé zdi + sluneční paprsek
box(scene, 0.12, 1.5, 1.8, '#9fd6f5', -5.97, 2.7, 0.6);
box(scene, 0.16, 0.12, 2.0, '#ffffff', -5.95, 1.9, 0.6);
box(scene, 0.16, 1.6, 0.1, '#ffffff', -5.95, 2.7, 0.6);
{
  // (světelná skvrna vynechána – vypadala jako bílý čtverec)
}

// --- kotce u zadní zdi
const kotce = [];
function kotec(x, z, jmeno, volny = false) {
  const k = group(scene, x, 0, z);
  const sirka = 2.2, hloubka = 1.7, vyska = 1.9;
  box(k, sirka, 0.14, hloubka, '#a7b0b8', 0, 0.07, 0);                      // podlážka
  box(k, 0.1, vyska, hloubka, '#c9a06a', -sirka / 2, vyska / 2, 0);         // dřevěné boky
  box(k, 0.1, vyska, hloubka, '#c9a06a', sirka / 2, vyska / 2, 0);
  box(k, sirka + 0.1, 0.1, hloubka, '#b88f5c', 0, vyska, 0);                 // strop
  for (let i = -0.95; i <= 0.96; i += 0.19) box(k, 0.04, vyska - 0.1, 0.04, '#8d969e', i, vyska / 2, hloubka / 2);  // mříže
  box(k, sirka, 0.08, 0.08, '#6f7880', 0, 0.95, hloubka / 2 + 0.02);
  box(k, 0.5, 0.1, 0.3, '#3f7fd6', 0.55, 0.19, -0.4);                       // miska
  box(k, 0.9, 0.08, 0.7, '#e7c27d', -0.35, 0.18, -0.25);                   // deka
  const cedule = jmenovka(k, jmeno, 0, vyska + 0.32, hloubka / 2 + 0.05,
    volny ? { bg: '#ffe066', fg: '#b3261e', size: 64 } : {});
  kotce.push({ k, cedule });
  return k;
}
kotec(-3.5, -3.9, 'BOBÍK');
kotec(-1.1, -3.9, 'MICKA');
kotec(1.3, -3.9, 'VOLNO!', true);
kotec(3.7, -3.9, 'KUKY');

// zvířata v kotcích
const bobik = postavPsa(scene, -3.5, 0.14, -3.9, 0.25, { telo: '#f2ede4', tmava: '#3a3a3a', cumak: '#ffffff', flicky: true });
const micka = postavKocku(scene, -1.2, 0.18, -4.0, 0.2);
const kuky = postavKralika(scene, 3.6, 0.14, -3.85, -0.3);
// volný kotec: papírek „TADY MŮŽEŠ BYDLET TY“
jmenovka(scene, 'TADY MŮŽEŠ BYDLET TY!', 1.3, 0.75, -3.15, { w: 1.7, h: 0.42, size: 46, bg: '#ffffff', fg: '#2a6f5b', rz: -0.06 });

// morče @pepa_23 v malé kleci na stolku vpravo
{
  const s = group(scene, 4.3, 0, 0.3, -0.4);
  box(s, 1.8, 0.1, 1.1, '#b07a45', 0, 0.9, 0);
  for (const [x, z] of [[-0.8, -0.45], [0.8, -0.45], [-0.8, 0.45], [0.8, 0.45]]) box(s, 0.1, 0.9, 0.1, '#8a5a2b', x, 0.45, z);
  box(s, 1.3, 0.12, 0.8, '#3f7fd6', 0, 1.0, 0);
  for (let i = -0.6; i <= 0.61; i += 0.15) {
    box(s, 0.03, 0.55, 0.03, '#9aa4ad', i, 1.33, 0.38);
    box(s, 0.03, 0.55, 0.03, '#9aa4ad', i, 1.33, -0.38);
  }
  box(s, 1.3, 0.05, 0.8, '#9aa4ad', 0, 1.6, 0);
  postavMorce(s, 0, 1.06, 0.05, 0.3);
  jmenovka(s, '@pepa_23', 0, 1.82, 0.4, { w: 1.1, h: 0.3, size: 70, bg: '#ffe066', fg: '#4a2c14' });
}

// pytle s granulemi a krabice vlevo vepředu
{
  const g = group(scene, -4.6, 0, 1.6, 0.35);
  const t = textTexture([{ text: 'GRANULE', size: 84, y: 96 }], { w: 400, h: 192, bg: '#d9b77a', fg: '#7a3d14' });
  for (const [x, z, r] of [[0, 0, 0], [0.9, -0.2, 0.2]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.1, 0.5), [mat('#c9a463'), mat('#c9a463'), mat('#bf9a58'), mat('#c9a463'),
      new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }), mat('#c9a463')]);
    m.position.set(x, 0.55, z); m.rotation.set(0, r, 0.05); m.castShadow = true; g.add(m);
  }
  box(g, 0.9, 0.7, 0.8, '#b98b55', 0.3, 0.35, 1.1, 0, 0.4, 0);
  box(g, 0.7, 0.5, 0.6, '#c99a62', 0.35, 0.95, 1.1, 0, 0.2, 0);
}
// koště opřené o zeď
box(scene, 0.07, 1.9, 0.07, '#a0703f', -5.7, 1.0, -1.3, 0, 0, 0.18);
box(scene, 0.5, 0.35, 0.18, '#e2b84f', -5.55, 0.17, -1.3, 0, 0, 0.18);

// --- kapající střecha: kapka + kýbl + louže
const kybl = group(scene, 2.1, 0, 0.9);
box(kybl, 0.55, 0.6, 0.55, '#d9534f', 0, 0.3, 0);
box(kybl, 0.45, 0.05, 0.45, '#6fb4e0', 0, 0.58, 0, 0, 0, 0, { obrys: false });
const louze = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.03, 24), new THREE.MeshStandardMaterial({ color: '#7fbce0', roughness: 0.1 }));
louze.scale.z = 0.6; louze.position.set(2.5, 0.02, 1.2); scene.add(louze);
const kapka = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshStandardMaterial({ color: '#8fd0ff', roughness: 0.05 }));
kapka.scale.y = 1.5; scene.add(kapka);

// visící žárovka
const lampa = group(scene, -0.5, 5.2, 0.5);
box(lampa, 0.03, 1.4, 0.03, '#333333', 0, -0.7, 0, 0, 0, 0, { obrys: false });
const banka = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff1b8', emissive: '#ffd56b', emissiveIntensity: 2 }));
banka.position.y = -1.55; lampa.add(banka);

// --- Honza a Ferda
const H_ = postavHonzu(scene, 0.7, 0, 2.6, -0.2);
const F_ = postavFerdu(scene, -0.9, 0, 3.3, 0.4);

// --- kamera: „domeček pro panenky“ pohled zepředu, pomalý průjezd zleva doprava
export const camera = new THREE.PerspectiveCamera(36, W / H, 0.1, 200);
const look = new THREE.Vector3(0, 1.6, -1.2);

export function pose(t) {
  H_.rukaP.rotation.z = -0.45 + Math.sin(t * 9) * 0.3;
  H_.hlava.rotation.z = Math.sin(t * 3) * 0.05;
  H_.root.position.y = Math.abs(Math.sin(t * 4.5)) * 0.04;
  F_.ocas.rotation.y = Math.sin(t * 16) * 0.7;
  F_.hlava.rotation.z = Math.sin(t * 2.2) * 0.12;
  // Bobík skáče radostí, Micka spí (dýchá), Kuky hýbe hlavou
  bobik.root.position.y = 0.14 + Math.max(0, Math.sin(t * 7)) * 0.25;
  bobik.ocas.rotation.y = Math.sin(t * 18) * 0.8;
  micka.root.scale.y = 1 + Math.sin(t * 2.5) * 0.04;
  kuky.hlava.rotation.x = Math.sin(t * 5) * 0.1;
  // kapka padá ze stropu do kýblu
  const f = (t * 1.3) % 1;
  kapka.position.set(2.1, 4.6 - f * f * 4.0, 0.9);
  kapka.visible = f < 0.98;
  // žárovka se houpe a bliká
  lampa.rotation.z = Math.sin(t * 1.8) * 0.08;
  const blik = (Math.sin(t * 23) > 0.93 || Math.sin(t * 7.3) > 0.97) ? 0.25 : 1;
  zarovka.intensity = 14 * blik;
  banka.material.emissiveIntensity = 2 * blik;
  // kamera
  const e = 1 - Math.pow(1 - Math.min(1, t / 5), 2);
  camera.position.set(-2.2 + 4.8 * e, 10.8 - 0.6 * e, 15.5 - 1.2 * e);
  look.set(-1.3 + 3.3 * e, 0.2, -1.6);
  camera.lookAt(look);
}

export function render(t) { pose(t); renderer.render(scene, camera); }
window.__render = render;
window.__ready = true;
