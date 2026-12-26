// Útulek za 1 Kč – scéna UVNITŘ (místnost s kotci, kape střecha).
import { THREE, STYL, OBLE, NALADA, W, H, vytvorRenderer, mat, box, group, textTexture, mulberry,
  postavHonzu, postavFerdu, postavPsa, postavKocku, postavKralika, postavMorce, postavFenka, jmenovka, jmenovka2,
  postavKrecka, postavSurikatu, postavKapustu, postavStarostu, postavFretku, VZHLEDY, postavPata, postavKybl,
  params, mrknuti, nastavMrknuti, otevreniPusy, nastavPusu, konfety } from './kit.js';
import { titulky, Penize, Banner, pruzina } from './hud.js';
import { PLAN, ZABER, mluvi, casSlova, lok, delkaZaberu, ease } from './plan.js';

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
// Rozpadlý útulek (díl 1): špinavá rozbitá podlaha, oprýskané zdi s cihlami, rozbité klece.
// Stav útulku ze hry (plán dílu nebo ?stav=…): podle úrovní staveb se ukazuje, co je rozbité / opravené
const STAV = (window.__plan && window.__plan.stav) || window.__stav || null;
const ROZBITE = STAV ? STAV.stavby.budova < 3
  : (params.get('prazdno') === '1' || params.get('rozbite') === '1' || (window.__plan && !(window.__plan.zvirata || []).length));
const ZDI_ROZBITE = STAV ? STAV.stavby.budova < 4 : ROZBITE;    // budova 3 = nová podlaha, zdi se opravují až na 4
const KLECE_ROZBITE = STAV ? STAV.stavby.kotce <= 1 : ROZBITE;     // klece úroveň 1 = malé rozbité
const ZATEKA = STAV ? STAV.stavby.budova < 2 : true;              // budova 2 = opravená střecha, už nekape
// počet klecí podle úrovně (4 místa na úroveň); od 16 klecí je místnost větší (širší a hlubší) a vzadu uprostřed krb
const POCET_KLECI = STAV ? Math.max(4, Math.min(16, STAV.stavby.kotce * 4)) : 4;
const VELKA = POCET_KLECI > 12;
const XW = VELKA ? 7 : 6, ZF = VELKA ? 8 : 6;                     // vnitřní polovina šířky, přední okraj místnosti
const KRB = !!(STAV && (STAV.projekty || []).includes('krb'));
const volneMisto = (x, z) => Math.hypot(x - 0.7, z - 2.6) < 1.3 || Math.hypot(x + 0.9, z - 3.3) < 1.1;   // Honza a Ferda

// --- podlaha: dlaždice, pár prasklých
if (ROZBITE) box(scene, 2 * XW, 0.1, ZF + 5, '#6f665a', 0, -0.13, (ZF - 5) / 2, 0, 0, 0, { obrys: false });   // beton pod dlažbou
for (let ix = -XW; ix < XW; ix++) {
  for (let iz = -5; iz < ZF; iz++) {
    const svetla = (ix + iz) % 2 === 0;
    let c = svetla ? '#ece0c8' : '#d8c6a4';
    if (!ROZBITE) {
      if (rnd() < 0.07) c = '#b9a37f';
      box(scene, 0.97, 0.1, 0.97, c, ix + 0.5, -0.05, iz + 0.5, 0, 0, 0, { obrys: false });
      continue;
    }
    c = svetla ? '#cbbd9f' : '#b5a27f';
    const r = rnd(), x = ix + 0.5, z = iz + 0.5;
    if (r < 0.1 && !volneMisto(x, z)) continue;                                     // chybějící dlaždice
    if (r < 0.3) {                                                                   // prasklá: dva kusy, nakřivo
      box(scene, 0.47, 0.1, 0.95, '#a8946f', x - 0.25, -0.05, z, 0.03, 0.04, 0.02, { obrys: false });
      box(scene, 0.47, 0.1, 0.95, c, x + 0.25, -0.03, z, -0.04, -0.06, -0.05, { obrys: false });
      continue;
    }
    if (r < 0.42) c = '#9c8a69';                                                     // špinavá
    box(scene, 0.97, 0.1, 0.97, c, x, -0.05, z, 0, (rnd() - 0.5) * 0.04, 0, { obrys: false });
  }
}
if (ROZBITE) {
  const r2 = mulberry(77);
  // skvrny od bláta a vody
  for (let i = 0; i < 16; i++) {
    const x = -5.5 + r2() * 11, z = -4 + r2() * 9;
    if (volneMisto(x, z)) continue;
    box(scene, 0.4 + r2() * 0.9, 0.012, 0.3 + r2() * 0.7, r2() < 0.5 ? '#7d6a4c' : '#8a7a5e', x, 0.006, z, 0, r2() * 3, 0, { obrys: false, stin: false });
  }
  // suť: kusy omítky, cihly, prkna, listí, papíry
  for (let i = 0; i < 34; i++) {
    const x = -5.6 + r2() * 11.2, z = -4.3 + r2() * 9.5;
    if (volneMisto(x, z)) continue;
    const typ = r2(), ry = r2() * 3;
    if (typ < 0.35) box(scene, 0.12 + r2() * 0.2, 0.06 + r2() * 0.08, 0.1 + r2() * 0.2, '#d9d2c0', x, 0.05, z, r2() * 0.4, ry, r2() * 0.4);          // omítka
    else if (typ < 0.55) box(scene, 0.3, 0.13, 0.15, '#a4553a', x, 0.07, z, 0, ry, r2() < 0.3 ? 0.5 : 0);                                        // cihla
    else if (typ < 0.7) box(scene, 0.9 + r2() * 0.6, 0.06, 0.16, '#8a6a45', x, 0.04, z, 0, ry, 0.08);                                           // prkno
    else if (typ < 0.88) box(scene, 0.16, 0.01, 0.1, r2() < 0.5 ? '#b86b2a' : '#8d8a3a', x, 0.01, z, 0, ry, 0, { obrys: false, stin: false });   // listí
    else box(scene, 0.45, 0.01, 0.32, '#e9e4d6', x, 0.01, z, 0.05, ry, 0, { obrys: false });                                                    // papír / noviny
  }
}

// --- zdi: zadní a levá, spodní pruh tmavší, oprýskaná omítka
const zed = ZDI_ROZBITE ? '#a9c6b8' : '#bfe0d4', pruh = ZDI_ROZBITE ? '#7da897' : '#8fc2b0';
box(scene, 2 * XW, 4.4, 0.3, zed, 0, 2.2, -5.15);
box(scene, 2 * XW, 1.1, 0.06, pruh, 0, 0.55, -4.98, 0, 0, 0, { obrys: false });
box(scene, 0.3, 4.4, ZF + 5, zed, -XW - 0.15, 2.2, (ZF - 5) / 2);
box(scene, 0.06, 1.1, ZF + 5, pruh, -XW + 0.02, 0.55, (ZF - 5) / 2, 0, 0, 0, { obrys: false });
for (const [x, y, w, h] of [[-4.6, 3.8, 1.0, 0.5], [2.9, 3.9, 0.7, 0.4], [5.2, 2.9, 0.6, 0.8]]) box(scene, w, h, 0.04, '#e9e2cf', x, y, -4.98, 0, 0, 0, { obrys: false });
box(scene, 0.06, 1.2, 0.04, '#7a8f86', 0.4, 3.6, -4.97, 0, 0, 0.5, { obrys: false });   // praskliny
box(scene, 0.06, 0.8, 0.04, '#7a8f86', 0.75, 3.05, -4.97, 0, 0, -0.4, { obrys: false });
if (ZDI_ROZBITE) {
  const r3 = mulberry(5);
  // odpadlá omítka: nepravidelný okraj (ne obdélník), tmavá malta vzadu, cihly s hloubkou a různými odstíny,
  // kolem okraje odlomené kusy omítky, které trčí ze zdi
  const cihly = (cx, cy, w, h, zz, naLeve = false) => {
    const P = (u, v, sx, sy, sz, c, d = 0, rz = 0) => naLeve
      ? box(scene, d || sz, sy, sx, c, -6.0 + (d ? 0 : 0) + sz * 0 + 0.0 + (0.15 + v * 0) , 0, 0)  // (nepoužito)
      : null;
    const tvar = (x, y) => {                        // nepravidelná „díra“: elipsa s rozeklaným okrajem
      const a = Math.atan2(y / h, x / w);
      const r = 0.5 + 0.08 * Math.sin(a * 5 + cx) + 0.06 * Math.sin(a * 9 + cy * 3);
      return Math.hypot(x / w, y / h) < r;
    };
    const put = (x, y, sx, sy, d, c, extra = {}) => {      // x,y v rovině zdi; d = jak moc trčí
      if (naLeve) box(scene, d, sy, sx, c, -6.0 + d / 2, cy + y, cx + x, 0, 0, 0, { obrys: false, ...extra });
      else box(scene, sx, sy, d, c, cx + x, cy + y, zz + d / 2, 0, 0, 0, { obrys: false, ...extra });
    };
    const zakl = naLeve ? -6.0 : zz;
    // malta (tmavší, zapuštěná)
    for (let y = -h / 2; y < h / 2; y += 0.09) for (let x = -w / 2; x < w / 2; x += 0.09)
      if (tvar(x, y)) put(x, y, 0.1, 0.1, 0.035, '#8c8172', { stin: false });
    // cihly
    const vyska = 0.15, delka = 0.32;
    for (let y = -h / 2 + vyska / 2, rada = 0; y < h / 2; y += vyska + 0.03, rada++) {
      for (let x = -w / 2 + (rada % 2 ? delka / 2 : 0); x < w / 2; x += delka + 0.03) {
        if (!tvar(x, y)) continue;
        const r = r3();
        if (r < 0.06) continue;                                                    // vypadlá cihla
        const c = ['#a65a3f', '#9c5038', '#b06548', '#8f4a35', '#a8604a'][Math.floor(r3() * 5)];
        put(x + (r3() - 0.5) * 0.02, y + (r3() - 0.5) * 0.015, delka, vyska, 0.06 + r3() * 0.02, c, { stin: false });
      }
    }
    // odlomené kusy omítky po obvodu (trčí víc než cihly)
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * Math.PI * 2 + r3() * 0.1;
      const r = 0.5 + 0.08 * Math.sin(a * 5 + cx) + 0.06 * Math.sin(a * 9 + cy * 3);
      const x = Math.cos(a) * r * w, y = Math.sin(a) * r * h;
      put(x, y, 0.05 + r3() * 0.08, 0.04 + r3() * 0.07, 0.045, '#7d7466', { stin: false });                    // stín okraje
      put(x + Math.cos(a) * 0.04, y + Math.sin(a) * 0.04, 0.06 + r3() * 0.09, 0.05 + r3() * 0.08, 0.03, '#9fb9ab', { stin: false });   // hrana omítky
    }
    void zakl; void P;
  };
  cihly(4.4, 3.5, 1.5, 0.9, -4.97); cihly(-0.6, 1.5, 1.1, 0.7, -4.97); cihly(-4.6, 2.3, 1.2, 0.8, -4.97); cihly(-2.2, 1.7, 1.2, 0.9, 0, true);
  // díra ve zdi
  box(scene, 0.7, 0.5, 0.06, '#2b2622', 5.2, 0.45, -4.96, 0, 0, 0.1, { obrys: false });
  // velké praskliny (lomené čáry)
  for (const [x0, y0, n, sm] of [[-3.3, 4.3, 5, 1], [2.0, 4.3, 4, -1], [5.6, 2.0, 3, 1]]) {
    let x = x0, y = y0;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (r3() - 0.5) * 1.2 * sm, l = 0.35 + r3() * 0.3;
      box(scene, 0.05, l, 0.03, '#56665e', x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2, -4.97, 0, 0, a + Math.PI / 2, { obrys: false, stin: false });
      x += Math.cos(a) * l; y += Math.sin(a) * l; }
  }
  // stékající voda / zatečeniny a plíseň
  for (const [x, w, h] of [[1.9, 0.5, 2.2], [-1.0, 0.35, 1.6], [3.6, 0.3, 1.2]]) box(scene, w, h, 0.02, '#8fa89b', x, 4.4 - h / 2, -4.975, 0, 0, 0, { obrys: false, stin: false });
  for (let i = 0; i < 40; i++) {
    const x = -5.8 + r3() * 2.2 + (i > 20 ? 7.6 : 0), y = 3.6 + r3() * 0.8;
    box(scene, 0.06 + r3() * 0.1, 0.06 + r3() * 0.1, 0.02, r3() < 0.5 ? '#3d4a3a' : '#56614a', x, y, -4.975, 0, 0, 0, { obrys: false, stin: false });
  }
}

// plakát „ADOPTUJ MĚ“
{
  const t = textTexture([{ text: 'ADOPTUJ MĚ', size: 92, y: 80 }, { text: '♥', size: 70, y: 160, color: '#e5484d' }],
    { w: 512, h: 220, bg: '#fff6dc', fg: '#2a6f5b' });
  const m = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.82, 0.03), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
  m.position.set(-2.4, 3.45, -4.97); m.rotation.z = 0.04; scene.add(m);
}

// okno na levé zdi + sluneční paprsek
const OKNO_Z = VELKA ? 1.95 : 0.6;                                   // okno mezi klecemi (nad nimi)
box(scene, 0.12, 1.5, 1.8, '#9fd6f5', -XW + 0.03, 2.7, OKNO_Z);
box(scene, 0.16, 0.12, 2.0, '#ffffff', -XW + 0.05, 1.9, OKNO_Z);
box(scene, 0.16, 1.6, 0.1, '#ffffff', -XW + 0.05, 2.7, OKNO_Z);
if (ZDI_ROZBITE) {
  box(scene, 0.05, 0.7, 0.9, '#2b3a44', -5.9, 3.0, 0.15, 0.3, 0, 0, { obrys: false });                // vytlučené sklo
  box(scene, 0.1, 0.2, 2.2, '#8a6a45', -5.85, 2.9, 0.6, 0.5, 0, 0);                                    // zatlučené prkny křížem
  box(scene, 0.1, 0.2, 2.2, '#7a5a3a', -5.83, 2.6, 0.6, -0.45, 0, 0);
}
{
  // (světelná skvrna vynechána – vypadala jako bílý čtverec)
}

// --- kotce u zadní zdi
// Rozpadlé klece (úroveň klecí 1/10): ohnuté a chybějící mříže, prasklý strop, díra v podlážce, pavučiny.
const kotce = [];
let kotecSeed = 11;
function kotec(x, z, jmeno, volny = false, ry = 0, sirka = 2.2) {
  const k = group(scene, x, 0, z, ry);
  const rnd = mulberry(kotecSeed++);
  const hloubka = 1.7, vyska = 1.9, mr = sirka / 2 - 0.15;
  box(k, sirka, 0.14, hloubka, '#a7b0b8', 0, 0.07, 0);                      // podlážka
  const bok = KLECE_ROZBITE ? '#b08a5a' : '#c9a06a';
  box(k, 0.1, vyska, hloubka, bok, -sirka / 2, vyska / 2, 0);               // dřevěné boky
  box(k, 0.1, vyska, hloubka, bok, sirka / 2, vyska / 2, 0, 0, 0, KLECE_ROZBITE ? -0.05 : 0);
  if (!KLECE_ROZBITE) {
    box(k, sirka + 0.1, 0.1, hloubka, '#b88f5c', 0, vyska, 0);               // strop
    for (let i = -mr; i <= mr + 0.01; i += 0.19) box(k, 0.04, vyska - 0.1, 0.04, '#8d969e', i, vyska / 2, hloubka / 2);  // mříže
    box(k, sirka, 0.08, 0.08, '#6f7880', 0, 0.95, hloubka / 2 + 0.02);
    box(k, 0.5, 0.1, 0.3, '#3f7fd6', sirka / 2 - 0.55, 0.19, -0.4);         // miska
    box(k, 0.9, 0.08, 0.7, '#e7c27d', -sirka / 2 + 0.75, 0.18, -0.25);     // deka
  } else {
    // strop prasklý na dvě prkna, jedno visí dolů
    box(k, sirka * 0.55, 0.1, hloubka, '#9c7a4e', -sirka * 0.23, vyska, 0);
    box(k, sirka * 0.5, 0.1, hloubka * 0.9, '#9c7a4e', sirka * 0.3, vyska - 0.25, 0.05, 0, 0, -0.35);
    // mříže: některé chybí, některé ohnuté, některé ulomené
    for (let i = -0.95; i <= 0.96; i += 0.19) {
      const r = rnd();
      if (r < 0.22) continue;                                                 // chybí
      if (r < 0.45) { box(k, 0.04, vyska - 0.1, 0.04, '#7d868e', i, vyska / 2 - 0.05, hloubka / 2 + 0.05, 0.12, 0, (rnd() - 0.5) * 0.7); continue; }
      if (r < 0.6) { const h = 0.6 + rnd() * 0.5; box(k, 0.04, h, 0.04, '#7d868e', i, h / 2 + 0.05, hloubka / 2); continue; }
      box(k, 0.04, vyska - 0.1, 0.04, '#7d868e', i, vyska / 2, hloubka / 2);
    }
    box(k, sirka * 0.8, 0.08, 0.08, '#5f6870', -0.2, 0.9, hloubka / 2 + 0.03, 0, 0, 0.12);   // šikmá příčka
    // dvířka vyvrácená a opřená o klec
    const d = group(k, sirka / 2 + 0.25, 0, hloubka / 2 + 0.35, 0, 0.6, -0.25);
    box(d, 0.9, 0.08, 0.08, '#5f6870', 0, 0.15, 0);
    box(d, 0.9, 0.08, 0.08, '#5f6870', 0, 1.2, 0);
    for (let j = -0.35; j <= 0.36; j += 0.175) box(d, 0.04, 1.1, 0.04, '#7d868e', j, 0.67, 0);
    box(k, 0.6, 0.03, 0.5, '#3a3530', -0.4 + rnd() * 0.6, 0.15, 0.1, 0, rnd(), 0, { obrys: false });   // díra v podlážce
    box(k, 0.5, 0.1, 0.3, '#3f7fd6', 0.55, 0.12, -0.4, 0, 0, 0.5);           // převrhnutá miska
    // pavučina v rohu
    for (const [a, l] of [[0.6, 0.5], [1.2, 0.45], [-0.1, 0.4]]) box(k, l, 0.015, 0.015, '#f2f2f2', -sirka / 2 + 0.2 + Math.cos(a) * l / 2, vyska - 0.15 - Math.sin(a) * l / 2, -hloubka / 2 + 0.1, 0, 0, -a, { obrys: false, stin: false });
  }
  const cedule = jmenovka(k, jmeno, 0, vyska + 0.32, hloubka / 2 + 0.05,
    volny ? { bg: '#ffe066', fg: '#b3261e', size: 64 } : {});
  kotce.push({ k, cedule, sirka });
  return k;
}
// rozmístění: 4 u zadní zdi; 8 = pět vzadu + tři vlevo; 12 = šest vzadu + 3 + 3; 16 = 3 + krb + 3 vzadu, 5 + 5 po stranách
if (POCET_KLECI <= 4) {
  kotec(-3.5, -3.9, 'BOBÍK');
  kotec(-1.1, -3.9, 'MICKA');
  kotec(1.3, -3.9, 'VOLNO!', true);
  kotec(3.7, -3.9, 'KUKY');
} else if (POCET_KLECI <= 8) {
  for (const x of [-4.6, -2.3, 0, 2.3, 4.6]) kotec(x, -3.9, '');
  for (const z of [-1.6, 0.7, 3.0]) kotec(-5.05, z, '', false, Math.PI / 2);
} else if (VELKA) {                        // 16 klecí: větší místnost, vzadu uprostřed krb
  for (const x of [-6.0, -4.2, -2.4, 2.4, 4.2, 6.0]) kotec(x, -3.9, '', false, 0, 1.75);
  for (const z of [-0.9, 1.0, 2.9, 4.8, 6.7]) kotec(-XW + 0.95, z, '', false, Math.PI / 2, 1.8);
  for (const z of [-0.9, 1.0, 2.9, 4.8, 6.7]) kotec(XW - 0.95, z, '', false, -Math.PI / 2, 1.8);
  box(scene, 0.3, 4.4, ZF + 5, ZDI_ROZBITE ? '#a9c6b8' : '#bfe0d4', XW + 0.15, 2.2, (ZF - 5) / 2);
  box(scene, 0.06, 1.1, ZF + 5, ZDI_ROZBITE ? '#7da897' : '#8fc2b0', XW - 0.02, 0.55, (ZF - 5) / 2, 0, 0, 0, { obrys: false });
} else {                                   // 12 klecí: 6 užších u zadní zdi, 3 u levé, 3 u pravé (nová zeď)
  for (const x of [-4.65, -2.79, -0.93, 0.93, 2.79, 4.65]) kotec(x, -3.9, '', false, 0, 1.8);
  for (const z of [-0.8, 1.45, 3.7]) kotec(-5.05, z, '', false, Math.PI / 2, 2.0);       // boční klece dál od rohů, ať jdou otevřít
  for (const z of [-0.8, 1.45, 3.7]) kotec(5.05, z, '', false, -Math.PI / 2, 2.0);
  box(scene, 0.3, 4.4, 11, ZDI_ROZBITE ? '#a9c6b8' : '#bfe0d4', 6.15, 2.2, 0.5);
  box(scene, 0.06, 1.1, 11, ZDI_ROZBITE ? '#7da897' : '#8fc2b0', 5.98, 0.55, 0.5, 0, 0, 0, { obrys: false });
}

// --- krb (vyhrál v hlasování dílu 5): kamenný, uprostřed zadní zdi, oheň plápolá, před ním kobereček
const OHEN = [];
let OHEN_SILA = 1;
let krbSvetlo = null, krbSkupina = null;
if (KRB) {
  const g = krbSkupina = group(scene, 0, 0, -4.55);
  const kamen = ['#b9b1a4', '#a79f92', '#c7c0b4', '#9d9588'];
  const r = mulberry(303);
  box(g, 2.7, 0.25, 1.3, '#8f877b', 0, 0.12, 0.25);                                   // podstavec
  for (let y = 0.25; y < 1.95; y += 0.34) for (let x = -1.2; x <= 1.21; x += 0.48) {   // kamenné obložení
    const pres = Math.floor(y / 0.34) % 2 ? 0.24 : 0;
    const xx = x + pres; if (xx > 1.25) continue;
    if (Math.abs(xx) < 0.6 && y < 1.3) continue;                                        // otvor
    box(g, 0.46, 0.32, 0.75, kamen[Math.floor(r() * 4)], xx, y + 0.16, 0.12, 0, 0, 0, { obrys: false });
  }
  box(g, 1.3, 1.1, 0.3, '#2b2320', 0, 0.8, -0.12, 0, 0, 0, { obrys: false });           // černý vnitřek
  box(g, 3.0, 0.16, 0.95, '#7a4a28', 0, 2.03, 0.2);                                    // dřevěná římsa
  box(g, 1.5, 2.4, 0.6, '#b3aa9c', 0, 3.3, -0.1);                                      // komín do stropu
  for (let y = 2.3; y < 4.4; y += 0.36) box(g, 1.52, 0.03, 0.62, '#a79f92', 0, y, -0.1, 0, 0, 0, { obrys: false, stin: false });
  // polena
  box(g, 0.9, 0.16, 0.16, '#6b4226', 0, 0.34, 0.35, 0, 0.3, 0);
  box(g, 0.9, 0.16, 0.16, '#5a3620', 0, 0.34, 0.35, 0, -0.3, 0);
  // plameny (kostky, které se mihotají)
  const barvy = ['#ff7a1a', '#ffb02e', '#ffd84a', '#ff5a1f'];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.2), new THREE.MeshStandardMaterial({ color: barvy[i % 4], emissive: barvy[i % 4], emissiveIntensity: 1.6 }));
    m.position.set(-0.36 + (i % 5) * 0.18 + (i > 4 ? 0.09 : 0), 0.55, 0.38 + (i > 4 ? -0.1 : 0)); g.add(m);
    OHEN.push({ m, f: r() * 6.28, y0: 0.55 + (i > 4 ? 0.12 : 0) });
  }
  // na římse: fotky zvířat na památku a svíčka
  box(g, 0.32, 0.4, 0.05, '#f2e6c9', -0.9, 2.33, 0.35, -0.12, 0, 0);
  box(g, 0.24, 0.3, 0.02, '#8fb7d9', -0.9, 2.34, 0.385, -0.12, 0, 0, { obrys: false });
  box(g, 0.32, 0.4, 0.05, '#f2e6c9', 0.85, 2.33, 0.35, -0.12, 0, 0);
  box(g, 0.24, 0.3, 0.02, '#e6b98f', 0.85, 2.34, 0.385, -0.12, 0, 0, { obrys: false });
  box(g, 0.09, 0.22, 0.09, '#fff6dc', 0.3, 2.22, 0.35);
  box(g, 0.05, 0.08, 0.05, '#ffb02e', 0.3, 2.37, 0.35, 0, 0, 0, { obrys: false });
  for (const fx of [-0.9, 0.85]) {                                   // srdíčka na fotkách (zvířátka na památku)
    box(g, 0.08, 0.08, 0.02, '#e5484d', fx - 0.04, 2.37, 0.4, -0.12, 0, 0.78, { obrys: false });
    box(g, 0.08, 0.08, 0.02, '#e5484d', fx + 0.04, 2.37, 0.4, -0.12, 0, -0.78, { obrys: false });
  }
  // kobereček před krbem
  box(scene, 2.4, 0.03, 1.4, '#c0392b', 0, 0.02, -2.35, 0, 0, 0, { obrys: false });
  box(scene, 2.0, 0.035, 1.0, '#e9b44c', 0, 0.025, -2.35, 0, 0, 0, { obrys: false });
  krbSvetlo = new THREE.PointLight('#ff9a3c', 6, 7, 2);
  krbSvetlo.position.set(0, 0.9, -3.6); scene.add(krbSvetlo);
}

// --- Vánoce: stromeček s dárky, světýlka na klecích, talíř cukroví u krbu, čepice Santy pro Ferdu
const VANOCE = !!(window.__plan && window.__plan.vanoce) || params.get('vanoce') === '1';
const SVETYLKA = [], CUKROVI = [];
if (VANOCE) {
  const st = group(scene, -2.1, 0, -0.6, 0.3);
  st.visible = !(ZABER && ZABER.akce === 'najemnici');                 // v záběru na nováčky by zakrýval klece
  box(st, 0.3, 0.5, 0.3, '#6b4226', 0, 0.25, 0);
  box(st, 0.8, 0.4, 0.8, '#c0392b', 0, 0.2, 0);                                       // květináč
  [[1.9, 0.75], [1.5, 1.35], [1.1, 1.9], [0.65, 2.4]].forEach(([w, y]) => {
    box(st, w, 0.6, w, '#2f7d3a', 0, y, 0, 0, Math.PI / 4, 0);
    box(st, w * 0.9, 0.08, w * 0.9, '#eef3f8', 0, y + 0.31, 0, 0, Math.PI / 4, 0, { obrys: false });
  });
  const hv = group(st, 0, 2.95, 0); box(hv, 0.3, 0.3, 0.08, '#ffd23f', 0, 0, 0, 0, 0, Math.PI / 4); box(hv, 0.3, 0.3, 0.08, '#ffd23f', 0, 0, 0);
  const r = mulberry(1225), barvy = ['#e5484d', '#ffd23f', '#3f8fe6', '#ffffff', '#b38bff'];
  for (let i = 0; i < 22; i++) {                                                     // ozdoby
    const y = 0.6 + r() * 1.9, w = (2.4 - y) * 0.55 + 0.25, a = r() * 6.28;
    box(st, 0.16, 0.16, 0.16, barvy[i % 5], Math.cos(a) * w, y, Math.sin(a) * w, 0, 0, 0, { obrys: false });
  }
  for (const [x, z, w, h, c, m] of [[-0.9, 0.7, 0.55, 0.45, '#3f8fe6', '#ffd23f'], [0.7, 0.8, 0.6, 0.4, '#46c25a', '#e5484d'], [0.1, 1.15, 0.45, 0.35, '#e5484d', '#ffffff'], [-0.3, -0.9, 0.5, 0.5, '#b38bff', '#ffd23f']]) {
    const g = group(st, x, 0, z, r());
    box(g, w, h, w, c, 0, h / 2, 0); box(g, 0.08, h + 0.01, w + 0.01, m, 0, h / 2, 0, 0, 0, 0, { obrys: false }); box(g, w + 0.01, h + 0.01, 0.08, m, 0, h / 2, 0, 0, 0, 0, { obrys: false });
  }
  // světýlka nad klecemi (zadní stěna + boky)
  const sv = (x, y, z) => { const c = barvy[SVETYLKA.length % 4];
    const mm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.1), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4 }));
    mm.position.set(x, y, z); scene.add(mm); SVETYLKA.push(mm); };
  for (let x = -XW + 0.3; x < XW - 0.2; x += 0.45) sv(x, 2.0 + 0.08 * Math.sin(x * 2.6), -3.0);
  for (const sx of [-1, 1]) for (let z = -1.8; z < ZF - 0.5; z += 0.45) sv(sx * (XW - 1.85), 2.0 + 0.08 * Math.sin(z * 2.6), z);
  // talíř cukroví u koberečku
  const tal = group(scene, 1.55, 0, -2.0);
  box(tal, 0.6, 0.04, 0.6, '#ffffff', 0, 0.03, 0);
  for (let i = 0; i < 7; i++) CUKROVI.push(box(tal, 0.12, 0.05, 0.12, i % 2 ? '#d9a35b' : '#8a5a2b', Math.cos(i) * 0.17, 0.07, Math.sin(i) * 0.17, 0, i, 0, { obrys: false }));
}

// zvířata v kotcích
const bobik = postavPsa(scene, -3.5, 0.14, -3.9, 0.25, { telo: '#f2ede4', tmava: '#3a3a3a', cumak: '#ffffff', flicky: true });
const micka = postavKocku(scene, -1.2, 0.18, -4.0, 0.2);
const kuky = postavKralika(scene, 3.6, 0.14, -3.85, -0.3);
// volný kotec: papírek „TADY MŮŽEŠ BYDLET TY“
const papirek = jmenovka(scene, 'TADY MŮŽEŠ BYDLET TY!', 1.3, 0.62, -2.98, { w: 1.7, h: 0.42, size: 46, bg: '#ffffff', fg: '#2a6f5b', rz: -0.06 });

// morče @pepa_23 v malé kleci na stolku vpravo
let morceStolek;
{
  const s = morceStolek = group(scene, 4.3, 0, 0.3, -0.4);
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
const VELKE = POCET_KLECI > 4;
{
  const g = POCET_KLECI > 8 ? group(scene, -2.6, 0, 5.4, 0.2) : VELKE ? group(scene, 4.9, 0, 3.0, -0.5) : group(scene, -4.6, 0, 1.6, 0.35);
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
if (!VELKE) {
  box(scene, 0.07, 1.9, 0.07, '#a0703f', -5.7, 1.0, -1.3, 0, 0, 0.18);
  box(scene, 0.5, 0.35, 0.18, '#e2b84f', -5.55, 0.17, -1.3, 0, 0, 0.18);
}

// --- kapající střecha: kapka + kýbl + louže
const kybl = group(scene, 2.1, 0, 0.9);
box(kybl, 0.55, 0.6, 0.55, '#d9534f', 0, 0.3, 0);
box(kybl, 0.45, 0.05, 0.45, '#6fb4e0', 0, 0.58, 0, 0, 0, 0, { obrys: false });
const louze = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.03, 24), new THREE.MeshStandardMaterial({ color: '#7fbce0', roughness: 0.1 }));
louze.scale.z = 0.6; louze.position.set(2.5, 0.02, 1.2); scene.add(louze);
const kapka = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshStandardMaterial({ color: '#8fd0ff', roughness: 0.05 }));
kapka.scale.y = 1.5; scene.add(kapka);
if (!ZATEKA) { kybl.visible = false; louze.visible = false; }      // střecha opravená → žádný kýbl ani louže

// visící žárovka
const lampa = group(scene, -0.5, 5.2, 0.5);
box(lampa, 0.03, 1.4, 0.03, '#333333', 0, -0.7, 0, 0, 0, 0, { obrys: false });
const banka = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff1b8', emissive: '#ffd56b', emissiveIntensity: 2 }));
banka.position.y = -1.55; lampa.add(banka);

// --- Honza a Ferda
// Prázdný útulek (díl 1: jediný obyvatel je Ferda). Ukázková zvířata jen mimo střihový plán, nebo když je plán vyjmenuje.
const PRAZDNY = !!STAV || params.get('prazdno') === '1' || (window.__plan && !(window.__plan.zvirata || []).length);
if (PRAZDNY) {
  for (const z of [bobik, micka, kuky]) z.root.visible = false;
  for (const i of [0, 1, 3]) kotce[i].cedule.visible = false;
  morceStolek.visible = false;
}

// --- obyvatelé ze stavu hry: psi každý svou klec, menší zvířata po dvou; jmenovka s @jménem u každého
const obyvatele = [];
if (STAV) {
  const zv = STAV.zvirata.filter(z => z.bydli !== 'bouda' && z.bydli !== 'volne');   // volné kočky mají vlastní místa (níž)
  const MISTA = { pes: 1, kocka: 0.5, liska: 0.5, kralik: 0.25, morce: 0.25, krecek: 0.1, fretka: 0.25, surikata: 0.25 };
  // rozdělení: nejnovější nováčci každý do své klece, psi taky, ostatní se rozdělí tak, aby žádná klec nebyla prázdná
  // pořadí plnění: nejdřív prostřední klece u zadní zdi (nováčci jsou pak dobře vidět), potom kraje a boční
  const bocni_ = c => Math.abs(c.k.k.rotation.y) > 0.1;
  const poradi = c => VELKA ? (bocni_(c) ? 1 : Math.abs(c.k.k.position.x) > 5 ? 2 : 0) : (bocni_(c) ? 1 : 0);   // velká místnost: rohové klece vzadu až nakonec (jsou za bočními)
  const klece = kotce.map(k => ({ k, zv: [], volno: 1 }))
    .sort((a, b) => poradi(a) - poradi(b) || Math.abs(a.k.k.position.x) - Math.abs(b.k.k.position.x) || a.k.k.position.z - b.k.k.position.z);
  const nejnovejsi = Math.max(...zv.map(z => z.od_dilu || 0));
  const novi = zv.filter(z => (z.od_dilu || 0) === nejnovejsi && nejnovejsi > 0);
  const psi = zv.filter(z => z.druh === 'pes');
  const vlastni = psi.length + novi.filter(z => z.druh !== 'pes').length <= klece.length
    ? [...novi.filter(z => z.druh === 'pes'), ...novi.filter(z => z.druh !== 'pes'), ...psi.filter(z => !novi.includes(z))]
    : [...novi.filter(z => z.druh === 'pes'), ...psi.filter(z => !novi.includes(z))];          // když klecí není dost, malá zvířata se dělí
  const zbytek = zv.filter(z => !vlastni.includes(z)).sort((a, b) => (novi.includes(b) - novi.includes(a)) || (MISTA[b.druh] || 1) - (MISTA[a.druh] || 1));
  let ci = 0;
  for (const z of vlastni) { if (ci >= klece.length) break; klece[ci].zv.push(z); klece[ci].volno = 0; klece[ci].sam = true; ci++; }
  const sdilene = klece.slice(ci);
  zbytek.forEach((z, i) => {
    const pool = sdilene.length ? sdilene : klece.filter(c => c.zv.every(x => x.druh !== 'pes'));
    const c = [...pool].sort((a, b) => a.zv.length - b.zv.length)[0];
    if (c && c.zv.length < 4) c.zv.push(z);
  });
  if (zbytek.length > sdilene.length * 4) console.warn('nevešlo se', zbytek.length - sdilene.length * 4);
  // každé zvíře jinak (vzhled podle jména, dva stejné nikdy vedle sebe); psi NESMÍ vypadat jako Ferda (hnědý s páskou)
  const PSI = [
    { telo: '#2b2b2e', tmava: '#2b2b2e', cumak: '#f4efe6', usi: 'svesene', obojek: '#3f8fe6' },                       // černý labrador
    { telo: '#f2ede4', tmava: '#3a3a3a', cumak: '#ffffff', usi: 'stojate', skvrny: [[0.32, 0.78, 0.1], [-0.32, 0.62, -0.25], [0.1, 0.99, -0.3], [-0.2, 0.9, 0.25]], obojek: '#e5484d' },   // dalmatin
    { telo: '#9aa3ad', tmava: '#3d4249', cumak: '#ffffff', usi: 'stojate', maska: '#3d4249', obojek: '#46c25a' },   // husky
    { telo: '#f2cf7a', tmava: '#d9a94a', cumak: '#fff2cf', usi: 'svesene', obojek: '#8a4fe0', velikost: 1.08 },    // zlatý retrívr
    { telo: '#8f8f8f', tmava: '#5c5c5c', cumak: '#d9d9d9', usi: 'svesene', vousy: '#d9d9d9', obojek: '#f5b82e', velikost: 0.9 },  // knírač
  ];
  const KOCKY = [
    { telo: '#f0a04b', prouzek: '#c9752a' },                                                    // zrzavá mourovatá
    { telo: '#2a2a2d', prouzek: '#2a2a2d', tlapky: '#ffffff', bryndak: '#ffffff', spickaOcasu: '#2a2a2d' },   // černá s ponožkami
    { telo: '#f4f1ea', prouzek: '#f4f1ea', skvrny: [[0.15, 0.05, '#d9822b'], [-0.2, -0.1, '#2a2a2d']] },          // tříbarevná
    { telo: '#8d8f96', prouzek: '#5d5f66' },                                                    // šedá mourovatá
    { telo: '#f4f1ea', prouzek: '#e6e1d6' },                                                    // bílá
  ];
  // zvířata s konkrétním vzhledem (podle komentáře diváka)
  const _JORKSIR_STARY = { telo: '#a3adb8', tmava: '#c98a4b', hlavaBarva: '#d9a35b', cumak: '#efcf9c', nohyBarva: '#d9a35b', hrud: '#d9a35b', usi: 'stojate', masle: '#e5484d', velikost: 0.62 };
  const JEZEVCIK = { telo: '#7a3f1d', tmava: '#5a2c12', cumak: '#a8643a', usi: 'svesene', obojek: '#f5b82e', meritko: [0.72, 0.62, 1.22] };
  const PODLE_JMENA = VZHLEDY;
  const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const pouzite = { pes: new Set(), kocka: new Set() };
  const vzhled = (druh, jmeno, sada) => {
    if (PODLE_JMENA[jmeno]) return PODLE_JMENA[jmeno];
    let i = hash(jmeno) % sada.length;
    while (pouzite[druh].has(i) && pouzite[druh].size < sada.length) i = (i + 1) % sada.length;
    pouzite[druh].add(i); return sada[i];
  };
  // nejdřív vyhradit vzhledy na míru (ať je nikdo jiný nedostane)
  for (const [j, v] of Object.entries(PODLE_JMENA)) { const sada = v.prouzek ? KOCKY : PSI; const i = sada.indexOf(v); if (i >= 0) pouzite[v.prouzek ? 'kocka' : 'pes'].add(i); }
  const OFS = { 1: [0], 2: [-0.5, 0.5], 3: [-0.65, 0, 0.65], 4: [-0.75, -0.25, 0.25, 0.75] };
  const MER = { 1: 1, 2: 0.85, 3: 0.72, 4: 0.62 };
  for (const c of klece) {
    c.k.cedule.visible = false;
    const n = c.zv.length, K = c.k.k;                         // vše v souřadnicích klece (klec může být i u boční zdi)
    c.zv.forEach((z, i) => {
      const x = OFS[n][i] * (c.k.sirka / 2.2), zz = 0.15;
      let o;
      if (z.druh === 'pes') o = postavPsa(K, x, 0.14, zz - 0.35, 0.15 - i * 0.3, vzhled('pes', z.jmeno, PSI));   // dál od mříží, ať hlava netrčí ven
      else if (z.druh === 'kocka') o = postavKocku(K, x, 0.16, zz, i ? -0.4 : 0.3, vzhled('kocka', z.jmeno, KOCKY));
      else if (z.druh === 'kralik') {
        const zajic = /kapust/i.test(z.prezdivka || '');
        o = postavKralika(K, x, 0.14, zz, -0.2, zajic ? { telo: '#a98462' } : { telo: ['#f7f3ee', '#d8d2c8', '#cfa77d'][hash(z.jmeno) % 3] });
        if (zajic) postavKapustu(o.root, 0.35, 0, 0.3);
      }
      else if (z.druh === 'liska') o = postavFenka(K, x, 0.14, zz, 0.25);
      else if (z.druh === 'morce') o = postavMorce(K, x, 0.14, zz, 0.2, PODLE_JMENA[z.jmeno] || {});
      else if (z.druh === 'krecek') o = postavKrecka(K, x, 0.14, zz, 0.2);
      else if (z.druh === 'potkan') { o = postavKrecka(K, x, 0.14, zz + 0.25, 0.2, { telo: '#8f9399' }); o.root.scale.setScalar(1.6); box(o.root, 0.06, 0.06, 0.5, '#e8a0a0', 0, 0.1, -0.38, 0.15, 0, 0); }
      else if (z.druh === 'surikata') o = postavSurikatu(K, x, 0.14, zz, 0.1);
      else if (z.druh === 'fretka') o = postavFretku(K, x, 0.14, zz, 0.3);
      else o = postavPsa(K, x, 0.14, zz, 0.1);
      o.root.scale.multiplyScalar(MER[n]);
      const w = (n === 1 ? 1.6 : n === 2 ? 1.04 : 0.98) * Math.min(1, c.k.sirka / 2.2);
      const py = 2.22 + (n >= 3 ? (i % 2) * 0.42 : 0), rz = n >= 3 ? 0 : (i ? 0.03 : -0.03);
      let ced;
      if (z.prezdivka) ced = jmenovka2(K, z.prezdivka.toUpperCase(), z.jmeno, x, py + 0.08, 0.93, { w, h: 0.5, rz });
      else {
        const size = Math.min(60, Math.floor(w * 400 * 1.75 / Math.max(6, z.jmeno.length)));
        ced = jmenovka(K, z.jmeno, x, py, 0.93, { w, h: 0.3, size, bg: '#ffe066', fg: '#4a2c14', rz });
      }
      if (z.vlajka === 'sk') {                                          // slovenská vlaječka u Patrika
        const f = group(K, x + 0.95, 2.2, 0.95, 0, 0, -0.15);
        box(f, 0.04, 0.8, 0.04, '#6b4a2a', 0, 0.4, 0);
        [['#ffffff', 0.72], ['#2b5fbf', 0.6], ['#d3302b', 0.48]].forEach(([c, y]) => box(f, 0.5, 0.12, 0.02, c, 0.27, y, 0, 0, 0, 0, { obrys: false }));
        // státní znak: červený štít s bílým dvojkřížem na modrém trojvrší (aby to nebyla ruská vlajka)
        box(f, 0.16, 0.22, 0.03, '#ffffff', 0.17, 0.6, 0.01, 0, 0, 0, { obrys: false });
        box(f, 0.13, 0.19, 0.035, '#d3302b', 0.17, 0.6, 0.015, 0, 0, 0, { obrys: false });
        box(f, 0.025, 0.13, 0.04, '#ffffff', 0.17, 0.62, 0.02, 0, 0, 0, { obrys: false });
        box(f, 0.08, 0.022, 0.04, '#ffffff', 0.17, 0.655, 0.02, 0, 0, 0, { obrys: false });
        box(f, 0.1, 0.022, 0.04, '#ffffff', 0.17, 0.62, 0.02, 0, 0, 0, { obrys: false });
        box(f, 0.13, 0.05, 0.04, '#2b5fbf', 0.17, 0.53, 0.02, 0, 0, 0, { obrys: false });
        obyvatele.vlajka = f;
      }
      const puf = group(K, x, 0.8, zz + 0.3);
      for (let k = 0; k < 9; k++) { const u = k / 9 * Math.PI * 2; box(puf, 0.35, 0.35, 0.35, '#ffffff', Math.cos(u) * 0.55, Math.sin(u) * 0.35 + 0.2, 0.1, u, u, 0, { obrys: false, stin: false }); }
      puf.visible = false;
      const plno = jmenovka(K, 'PLNO', 0, 1.05, 0.96, { w: 0.9, h: 0.3, size: 70, bg: '#e5484d', fg: '#ffffff', rz: -0.08 });
      plno.visible = false;
      // kotva pro kameru: střed klece ve světě + směr, kterým klec kouká
      K.updateMatrixWorld(true);
      const kotva = K.localToWorld(new THREE.Vector3(x, 0, 0));
      const smer = new THREE.Vector3(Math.sin(K.rotation.y), 0, Math.cos(K.rotation.y));
      obyvatele.push({ z, o, ced, puf, plno, x: K.position.x, kotva, smer, s0: o.root.scale.x });
    });
    if (KLECE_ROZBITE && n) box(c.k.k, 1.5, 0.1, 0.9, '#e7c27d', 0, 0.2, -0.15, 0, 0, 0, { obrys: false });   // nová deka / pelíšek
  }
  papirek.visible = false;
  // kočky, které chodí volně po útulku (klece plné): Viktorka na koberečku u krbu, Micinka u veterinárního koutu
  const MISTA_VOLNE = [[0.2, 0.04, -2.35, 0.3], [-1.6, 0, 1.6, 0.6], [-3.4, 0, 1.0, 0.4]];
  STAV.zvirata.filter(z => z.bydli === 'volne').forEach((z, i) => {
    const [x, y, zz, ry] = MISTA_VOLNE[i % MISTA_VOLNE.length];
    const g = group(scene, x, y, zz, 0);
    const o = postavKocku(g, 0, 0, 0, ry, PODLE_JMENA[z.jmeno] || {});
    if (/jedním|jedn[iy]m ok/i.test(z.text || z.poznamka || '') || z.prezdivka === 'Micinka') box(o.hlava, 0.16, 0.12, 0.05, '#1d1d1d', 0.1, 0.09, 0.2, 0, 0, 0, { obrys: false });   // páska přes oko
    const ced = z.prezdivka ? jmenovka2(g, z.prezdivka.toUpperCase(), z.jmeno, 0, 1.15, 0.2, { w: 1.3, h: 0.45 }) : jmenovka(g, z.jmeno, 0, 1.1, 0.2, { w: 1.3, h: 0.3, size: 46, bg: '#ffe066', fg: '#4a2c14' });
    const puf = group(g, 0, 0.5, 0.2); for (let k = 0; k < 9; k++) { const u = k / 9 * Math.PI * 2; box(puf, 0.3, 0.3, 0.3, '#ffffff', Math.cos(u) * 0.45, Math.sin(u) * 0.3 + 0.2, 0.1, u, u, 0, { obrys: false, stin: false }); } puf.visible = false;
    const plno = group(g, 0, 0, 0); plno.visible = false;
    obyvatele.push({ z, o, ced, puf, plno, x, kotva: new THREE.Vector3(x, 0, zz), smer: new THREE.Vector3(0, 0, 1), s0: o.root.scale.x, volne: true, g });
  });
}
const H_ = postavHonzu(scene, 0.7, 0, 2.6, -0.2);
const F_ = postavFerdu(scene, -0.9, 0, 3.3, 0.4);
if (params.get('bezpostav')) { H_.root.visible = false; F_.root.visible = false; }
if (VANOCE) {                                                        // Santova čepice pro Ferdu
  const c = group(F_.hlava, 0.05, 0.55, 0.0, 0, 0, -0.25);
  box(c, 0.78, 0.14, 0.7, '#ffffff', 0, 0, 0);
  box(c, 0.6, 0.3, 0.55, '#d3302b', 0, 0.2, -0.02);
  box(c, 0.36, 0.26, 0.34, '#d3302b', 0.12, 0.43, -0.06, 0, 0, -0.4);
  box(c, 0.2, 0.2, 0.2, '#ffffff', 0.3, 0.55, -0.08);
}

// --- díl 3+: pořadí záběrů v plánu (co už se stalo v dřívějších záběrech, je vidět i v pozdějších)
const IDX = PLAN && ZABER ? PLAN.zabery.indexOf(ZABER) : -1;
const idxAkce = a => (PLAN ? PLAN.zabery.findIndex(z => z.akce === a) : -1);
const NOVI = new Set(((PLAN && PLAN.prichody) || []).map(p => p.jmeno));
const I_FK = idxAkce('ferdakrb');
const I_NAJ = idxAkce('najemnici'), I_BLATO = idxAkce('blato');
if (I_NAJ >= 0 && IDX >= 0 && IDX < I_NAJ)                         // nováčci před představením ještě nebydlí
  for (const ob of obyvatele) if (NOVI.has(ob.z.jmeno)) { ob.o.root.visible = false; ob.ced.visible = false; }

// blátivé šlápoty přes novou podlahu (Ferda přiběhne zvenku)
const CESTA = [[4.2, 8.5], [2.6, 2.6], [0.6, 4.9], [-0.9, 3.3]];
const delkaCesty = CESTA.slice(1).reduce((d, b, i) => d + Math.hypot(b[0] - CESTA[i][0], b[1] - CESTA[i][1]), 0);
function naCeste(p) {                                                // bod a směr na cestě (p = 0..1)
  let d = p * delkaCesty;
  for (let i = 1; i < CESTA.length; i++) {
    const a = CESTA[i - 1], b = CESTA[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d <= l || i === CESTA.length - 1) { const k = Math.min(1, d / l); return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, uhel: Math.atan2(b[0] - a[0], b[1] - a[1]) }; }
    d -= l;
  }
}
const slapoty = [];
for (let d = 0.6, j = 0; d < delkaCesty - 0.4; d += 0.33, j++) {
  const c = naCeste(d / delkaCesty), bok = (j % 2 ? 1 : -1) * 0.16;
  const g = group(scene, c.x + Math.cos(c.uhel) * bok, 0.005, c.z - Math.sin(c.uhel) * bok, c.uhel);
  box(g, 0.16, 0.012, 0.18, '#5b3a1e', 0, 0, 0, 0, 0, 0, { obrys: false, stin: false });
  for (const ox of [-0.07, 0, 0.07]) box(g, 0.05, 0.012, 0.05, '#5b3a1e', ox, 0, 0.13, 0, 0, 0, { obrys: false, stin: false });
  g.visible = false; slapoty.push({ g, p: d / delkaCesty });
}
const bahno = group(F_.root);                                        // bláto na tlapkách a bříšku
for (const [x, z] of [[-0.22, 0.42], [0.22, 0.42], [-0.22, -0.42], [0.22, -0.42]]) box(bahno, 0.25, 0.28, 0.3, '#5b3a1e', x, 0.13, z + 0.02, 0, 0, 0, { obrys: false });
for (const [x, y, z] of [[0.2, 0.55, 0.3], [-0.25, 0.62, -0.2], [0.05, 0.45, -0.4]]) box(bahno, 0.18, 0.14, 0.2, '#6b4526', x, y, z, 0, 0, 0, { obrys: false });
bahno.visible = I_BLATO >= 0 && IDX > I_BLATO;
if (bahno.visible) for (const sl of slapoty) sl.g.visible = true;

// --- Paťo, uklízeč (od dílu 5): stojí s koštětem, hromádka smetí, kýbl
const I_PATO = idxAkce('pato');
const PATO_VIDET = PLAN ? (I_PATO >= 0 ? IDX >= I_PATO : !!(STAV && (STAV.personal || []).length)) : !!(STAV && (STAV.personal || []).length);
const PT = postavPata(scene, 1.9, 0, 3.4, -0.5);
PT.root.visible = PATO_VIDET && !['najemnici', 'klece', 'volny'].includes(ZABER && ZABER.akce);
if (params.get('bezpostav')) PT.root.visible = false;
const KYBL = postavKybl(scene, 2.8, 0, 3.9); KYBL.root.visible = PT.root.visible;
// --- veterinární kout (od veteriny 1): vyšetřovací stůl, skříňka s lékárničkou, cedule s červeným křížem, váha
const VET = {};
if (STAV && STAV.stavby.veterina >= 1) {
  const g = VET.g = group(scene, 3.9, 0, 5.4, -0.4);
  VET.deska = group(g, 0, 0, 0);
  box(VET.deska, 1.7, 0.1, 0.9, '#c9ced4', 0, 0.95, 0); box(VET.deska, 1.6, 0.04, 0.8, '#e6f3f2', 0, 1.01, 0, 0, 0, 0, { obrys: false });
  VET.nohy = [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]].map(([x, z]) => box(g, 0.08, 0.9, 0.08, '#8d969e', x, 0.45, z));
  box(g, 0.9, 1.2, 0.5, '#f4f1ea', 0, 0.6, -1.0);                                    // skříňka
  box(g, 0.45, 0.32, 0.25, '#ffffff', 0, 1.36, -1.0); box(g, 0.08, 0.22, 0.02, '#e5484d', 0, 1.36, -0.87, 0, 0, 0, { obrys: false }); box(g, 0.22, 0.08, 0.02, '#e5484d', 0, 1.36, -0.87, 0, 0, 0, { obrys: false });
  const c = group(g, 1.2, 0, -1.0);                                                   // cedule na stojanu
  box(c, 0.06, 1.8, 0.06, '#8d969e', 0, 0.9, 0); box(c, 0.9, 0.9, 0.06, '#ffffff', 0, 1.9, 0);
  box(c, 0.22, 0.65, 0.03, '#e5484d', 0, 1.9, 0.04, 0, 0, 0, { obrys: false }); box(c, 0.65, 0.22, 0.03, '#e5484d', 0, 1.9, 0.04, 0, 0, 0, { obrys: false });
  box(g, 0.5, 0.08, 0.4, '#3f8fe6', -1.3, 0.04, 0.5); box(g, 0.12, 0.05, 0.08, '#ffffff', -1.3, 0.1, 0.62, 0, 0, 0, { obrys: false });   // váha
}
// potkan, který proběhne starostovi mezi nohama
const POTKAN = postavKrecka(scene, 0, 0.0, 0, 0, { telo: '#8f9399' }); box(POTKAN.root, 0.06, 0.06, 0.5, '#e8a0a0', 0, 0.1, -0.38, 0.15, 0, 0); POTKAN.root.visible = false;
const SMETI = [];
{ const r = mulberry(91);
  for (let i = 0; i < 26; i++) { const m = box(scene, 0.12 + r() * 0.12, 0.04, 0.1 + r() * 0.12, ['#e9e4d6', '#b86b2a', '#8d8a3a', '#d9d2c0'][i % 4], 0, 0, 0, r() * 3, r() * 3, 0, { obrys: false });
    const a = r() * 6.28, d = r() * 0.35; SMETI.push({ m, x0: 0.4 + Math.cos(a) * d, z0: 3.2 + Math.sin(a) * d, vx: (r() - 0.5) * 6, vz: (r() - 0.3) * 4, vy: 2 + r() * 3 }); m.visible = false; } }
function smetiPoz(t, tRozhoz) {                                       // hromádka, po Ferdově průběhu se rozletí
  for (const s of SMETI) {
    s.m.visible = true;
    const q = tRozhoz === null ? -1 : t - tRozhoz;
    if (q <= 0) s.m.position.set(s.x0, 0.03 + Math.abs(Math.sin(s.x0 * 9)) * 0.08, s.z0);
    else { const tt = Math.min(q, 0.9); s.m.position.set(s.x0 + s.vx * tt * 0.6, Math.max(0.03, s.vy * tt - 4.9 * tt * tt), s.z0 + s.vz * tt * 0.6); }
  }
}
const VODA = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.02, 20), new THREE.MeshStandardMaterial({ color: '#7fc4ef', roughness: 0.05, transparent: true, opacity: 0.85 }));
VODA.position.set(-1.8, 0.02, 3.4); VODA.scale.set(0.001, 1, 0.001); scene.add(VODA);
const KAPKY = []; for (let i = 0; i < 14; i++) { const m = box(scene, 0.09, 0.09, 0.09, '#8fd0ff', 0, -5, 0, 0, 0, 0, { obrys: false, stin: false }); KAPKY.push(m); }

// starosta uvnitř u rozbité levé zdi + kus omítky, který mu spadne na hlavu
const ST = postavStarostu(scene, -3.6, 0, 4.5, 0.7);
ST.root.visible = false;
const PRASNA = box(ST.hlava, 0.9, 0.12, 0.8, '#ece6d6', 0, 1.0, 0, 0, 0, 0.08);   // omítkový prach na pleši
PRASNA.visible = false;
if (ZDI_ROZBITE) {                                                   // díra v omítce na levé zdi nad starostou
  box(scene, 0.04, 0.9, 1.2, '#8c8172', -5.97, 3.9, 4.6, 0, 0, 0, { obrys: false });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) if ((r + c) % 4 !== 3)
    box(scene, 0.07, 0.15, 0.32, ['#a65a3f', '#9c5038', '#b06548'][(r + c) % 3], -5.93, 3.55 + r * 0.19, 4.2 + c * 0.35 + (r % 2) * 0.12, 0, 0, 0, { obrys: false, stin: false });
}
const KUS = group(scene, -5.9, 3.9, 4.6);
box(KUS, 0.5, 0.14, 0.42, '#d9d2c0', 0, 0, 0, 0.2, 0.3, 0.1);
box(KUS, 0.3, 0.13, 0.15, '#a4553a', 0.1, 0.1, 0.05, 0, 0.5, 0.2);
KUS.visible = false;
const PRACH = group(scene, -3.6, 3.3, 4.5);
for (let k = 0; k < 10; k++) { const u = k / 10 * Math.PI * 2; box(PRACH, 0.3, 0.3, 0.3, '#efe9dc', Math.cos(u) * 0.6, Math.sin(u) * 0.3, Math.sin(u * 2) * 0.3, u, u, 0, { obrys: false, stin: false }); }
PRACH.visible = false;
const T_SPLACH = PLAN ? ((PLAN.osa.find(o => o.typ === 'pauza' && o.zvuk === 'splach') || {}).od ?? null) : null;
const T_PSSST = PLAN ? ((PLAN.osa.find(o => o.typ === 'pauza' && o.zvuk === 'pssst') || {}).od ?? null) : null;
// hasicí přístroj ve starostově ruce (hubice míří omylem na něj) + pěna
const HASICAK = group(ST.rukaP, 0, -1.0, 0.2);                       // v pravé ruce (k divákovi), desky se schovají
box(HASICAK, 0.4, 0.95, 0.4, '#d3302b', 0, -0.3, 0);
box(HASICAK, 0.16, 0.16, 0.16, '#2b2b2e', 0, 0.24, 0);
box(HASICAK, 0.06, 0.06, 0.45, '#2b2b2e', 0, 0.3, -0.25, 0.5, 0, 0);
box(HASICAK, 0.22, 0.3, 0.02, '#ffffff', 0, -0.15, 0.16, 0, 0, 0, { obrys: false });
HASICAK.visible = false;
const PENA = group(ST.root);                                         // bílá pěna na starostovi
{ const r = mulberry(55);
  for (let i = 0; i < 26; i++) {
    const naHlave = i < 11, sz = 0.2 + r() * 0.22;
    box(PENA, sz, sz * 0.8, sz, '#ffffff', (r() - 0.5) * (naHlave ? 1.0 : 1.3), naHlave ? 2.6 + r() * 0.6 : 0.7 + r() * 1.5, (naHlave ? 0.1 : 0.35) + (r() - 0.3) * 0.4, r(), r(), r(), { obrys: false });
  } }
PENA.visible = false;
const SPREJ = [];
for (let i = 0; i < 22; i++) { const m = box(scene, 0.16, 0.16, 0.16, '#ffffff', 0, -5, 0, i, i * 2, 0, { obrys: false, stin: false }); SPREJ.push(m); }
// Santův převlek pro starostu (o Vánocích): červený kabát s bílým lemem, vousy, čepice
let SANTA = null;
if (VANOCE) {
  const g = SANTA = group(ST.root);
  box(g, 1.33, 1.2, 0.93, '#d3302b', 0, 1.5, 0);                                  // kabát přes pupek
  box(g, 1.36, 0.16, 0.96, '#ffffff', 0, 0.95, 0);                                // bílý lem dole
  box(g, 0.16, 1.15, 0.05, '#ffffff', 0, 1.5, 0.48);                              // lem uprostřed
  box(g, 1.36, 0.14, 0.96, '#2b2320', 0, 1.25, 0);                                // pásek
  box(g, 0.26, 0.2, 0.05, '#f5b82e', 0, 1.25, 0.49);                              // přezka
  for (const r of [ST.rukaL, ST.rukaP]) { box(r, 0.36, 0.8, 0.4, '#d3302b', 0, -0.35, 0); box(r, 0.38, 0.12, 0.42, '#ffffff', 0, -0.72, 0); }
  box(ST.hlava, 0.9, 0.42, 0.18, '#ffffff', 0, 0.18, 0.47);                       // vousy
  box(ST.hlava, 0.7, 0.22, 0.14, '#ffffff', 0, -0.08, 0.45);
  const c = group(ST.hlava, 0, 0.98, 0, 0, 0, -0.2);                             // čepice
  box(c, 1.08, 0.18, 0.98, '#ffffff', 0, 0, 0); box(c, 0.85, 0.4, 0.78, '#d3302b', 0, 0.27, -0.02);
  box(c, 0.45, 0.32, 0.42, '#d3302b', 0.2, 0.55, -0.06, 0, 0, -0.5); box(c, 0.24, 0.24, 0.24, '#ffffff', 0.42, 0.68, -0.08);
}
const SAZE = [];
for (let i = 0; i < 18; i++) { const m = box(scene, 0.3, 0.3, 0.3, '#2b2622', 0, -5, 0, i, i * 2, 0, { obrys: false, stin: false }); SAZE.push(m); }
const T_BUM = PLAN ? ((PLAN.osa.find(o => o.typ === 'pauza' && o.zvuk === 'bum') || {}).od ?? null) : null;

// --- DEMO (?demo=1): Honza mluví → peníze letí do kasy → nový obyvatel s jmenovkou diváka
const DEMO = params.get('demo') === '1';
const NOVY = params.get('novy') || '@novak_petr';
const T_PENIZE = 2.8, T_ZVIRE = 6.4;
let novacek, novaCedule, puf, konf, penize, banner;
if (DEMO) {
  novacek = postavPsa(scene, 1.3, 0.14, -3.85, 0.15, { telo: '#c98a4b', tmava: '#7a4a22', cumak: '#f1d3ad' });
  novacek.root.scale.setScalar(0.001);
  const k = kotce[2].k;
  novaCedule = jmenovka(k, NOVY, 0, 1.9 + 0.32, 1.7 / 2 + 0.06, { w: 1.6, size: 64, bg: '#ffd23f', fg: '#4a2c14' });
  novaCedule.scale.setScalar(0.001);
  // obláček „puf“ – pár bílých kostek kolem kotce
  puf = group(scene, 1.3, 0.8, -3.4);
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2;
    box(puf, 0.5, 0.5, 0.5, '#ffffff', Math.cos(a) * 0.8, Math.sin(a) * 0.5 + 0.2, 0.1, a, a, 0, { obrys: false, stin: false });
  }
  puf.visible = false;
  konf = konfety(scene, 1.3, 1.6, -2.6, T_ZVIRE + 0.15);
  penize = new Penize({ start: T_PENIZE, od: 1, zdroje: [
    { text: 'LAJKY', castka: 2340, barva: '#e5484d', x: 330, y: 360, rot: -4, minci: 7 },
    { text: 'KOMENTY', castka: 1650, barva: '#3f8fe6', x: 740, y: 500, rot: 3, minci: 6 },
    { text: 'SDÍLENÍ', castka: 900, barva: '#46c25a', x: 320, y: 640, rot: -2, minci: 5 },
    { text: 'SLEDUJÍCÍ', castka: 2600, barva: '#8a4fe0', x: 730, y: 780, rot: 4, minci: 7 },
  ] });
  banner = new Banner('NOVÝ OBYVATEL!', T_ZVIRE + 0.1, 9.6);
}
const TITULKY = [
  [0, 'MINULÝ DÍL JSTE <span class="hl">POSLALI…</span>'],
  [T_PENIZE + 0.2, 'TOLIK <span class="hl">PENĚZ?!</span>'],
  [T_ZVIRE + 0.2, 'VÍTEJ, <span class="hl">' + NOVY.toUpperCase() + '</span>!'],
];

// --- kamera: „domeček pro panenky“ pohled zepředu, pomalý průjezd zleva doprava
export const camera = new THREE.PerspectiveCamera(36, W / H, 0.1, 200);
const look = new THREE.Vector3(0, 1.6, -1.2);

const AKCE = ZABER ? ZABER.akce : null;
// Ferda doběhne ke krbu a rozvalí se na koberečku (q 0..1), pak tam leží a oddychuje
function ferdaLehni(t, q) {
  const beh = Math.min(1, q / 0.6), pad = ease((q - 0.6) / 0.4);
  F_.root.position.set(-2.4 + 2.4 * beh, beh < 1 ? Math.abs(Math.sin(t * 16)) * 0.12 : -0.42 * pad, 0.6 - 2.9 * beh);
  F_.root.rotation.set(0, beh < 1 ? Math.atan2(2.4, -2.9) : 0.35 + 0.9 * pad, 0);
  F_.root.scale.set(1 + 0.08 * pad, 1 + (pad > 0.99 ? Math.sin(t * 2.4) * 0.03 : 0), 1 + 0.1 * pad);
  F_.hlava.rotation.set(0.25 * pad, 0, 0.35 * pad);
  F_.ocas.rotation.y = Math.sin(t * (pad > 0.99 ? 3 : 16)) * 0.5;
}
function planPose(t) {
  const u = lok(t), D = delkaZaberu();
  const m = mluvi(t) === 'honza';
  nastavPusu(H_.pusa, m ? otevreniPusy(t) : 0);
  H_.rukaP.rotation.set(m ? -0.25 * Math.abs(Math.sin(t * 2.6)) : 0, 0, -2.95);
  H_.rukaL.rotation.set(m ? -0.2 * Math.abs(Math.sin(t * 2.1 + 1)) : 0, 0, -0.08);
  H_.hlava.rotation.set(0, 0, m ? Math.sin(t * 2.4) * 0.05 : 0);
  H_.root.position.y = 0; H_.root.scale.y = 1 + Math.sin(t * 2.2) * 0.008;
  OHEN_SILA = 1;
  if (AKCE === 'rozpad') {
    // „Jo, má to háček“ – pokrčí rameny (obě ruce do stran)
    const th = casSlova('háček');
    const kr = th !== null ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - th + 0.3) / 1.2)) * Math.PI)) : 0;
    H_.rukaP.rotation.z = -2.95 + 0.9 * kr; H_.rukaL.rotation.z = -0.08 - 0.9 * kr;
    H_.hlava.rotation.z += 0.15 * kr;
    // pomalý průjezd po rozbitém útulku, na konci („…je tady Ferda“) kamera sjede k Honzovi a Ferdovi
    const e = 1 - Math.pow(1 - Math.min(1, u / 4.5), 2);
    const tf = casSlova('ferda'), f = tf !== null ? ease((t - tf + 1.2) / 1.0) : 0;
    camera.position.set(-2.2 + 4.8 * e - 2.4 * f, 10.8 - 0.6 * e - 3.2 * f, 15.5 - 1.2 * e - 3.0 * f);
    look.set(-1.3 + 3.3 * e - 2.2 * f, 0.2 + 0.9 * f, -1.6 + 3.4 * f);
    camera.lookAt(look);
  } else if (AKCE === 'cenik' || AKCE === 'hlasovani' || AKCE === 'prani') {
    // Áčko – zvedne levou ruku, Béčko – pravou
    for (const ob of obyvatele) ob.plno.visible = AKCE === 'hlasovani';
    if (I_FK >= 0 ? IDX > I_FK : VANOCE) ferdaLehni(t, 1);            // Ferda leží u krbu (po dílu 6 / o Vánocích)
    if (AKCE === 'prani') {                                 // pokrčí rameny u „nemáme“
      const tn = casSlova('nemáme'), kr = tn !== null ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - tn + 0.2) / 1.2)) * Math.PI)) : 0;
      H_.rukaP.rotation.z = -2.95 + 0.9 * kr; H_.rukaL.rotation.z = -0.08 - 0.9 * kr; H_.hlava.rotation.z += 0.15 * kr;
    }
    const ta = AKCE === 'prani' ? null : casSlova('áčko', ZABER.od), tb = AKCE === 'prani' ? null : casSlova('béčko', ZABER.od);
    const ra = ta !== null && t > ta && t < ta + 1.6 ? ease((t - ta) / 0.3) : 0;
    const rb = tb !== null && t > tb && t < tb + 1.6 ? ease((t - tb) / 0.3) : 0;
    H_.rukaL.rotation.z = -0.08 - 2.75 * ra;
    H_.rukaP.rotation.z = -2.95 + 2.6 * rb;
    const k = ease(u / D);
    camera.position.set(0.9, 4.6 - 0.2 * k, 13.0 - 1.2 * k);
    camera.lookAt(0.6, 3.4, 1.2);
  } else if (AKCE === 'najemnici') {             // nováčci se objevují podle jmen, kamera jede za nimi
    const prich = ((window.__plan && window.__plan.prichody) || []).map(p => ({ ...p, t: casSlova(p.slovo) }));
    const casy = [];
    for (const ob of obyvatele) {
      const p = prich.find(p => p.jmeno === ob.z.jmeno);
      if (!p && prich.length && NOVI.size) continue;                 // starousedlíci jsou na místě celou dobu
      const tp = p && p.t !== null ? p.t : ZABER.od + 0.5;
      const q = (t - tp) / 0.5;
      ob.o.root.scale.setScalar(Math.max(0.001, pruzina(Math.min(1, Math.max(0, q))) * ob.s0));
      ob.ced.scale.setScalar(Math.max(0.001, pruzina(Math.min(1, Math.max(0, (t - tp + 0.1) / 0.4)))));
      ob.puf.visible = q > 0 && q < 1.2; if (ob.puf.visible) { ob.puf.scale.setScalar(0.5 + q * 1.4); ob.puf.children.forEach(c => c.scale.setScalar(Math.max(0.01, 1 - q / 1.2))); }
      if (ob.o.ocas) ob.o.ocas.rotation.y = Math.sin(t * 18) * 0.8;
      if (ob.z.druh === 'pes' && q > 1) ob.o.root.position.y = 0.14 + Math.max(0, Math.sin((t - tp) * 7)) * 0.2 * Math.exp(-(t - tp - 0.5) * 0.8);
      casy.push({ t: tp, ob, blizko: ob.volne || ob.z.druh === 'potkan' || ob.z.druh === 'liska' || /kapust/i.test(ob.z.prezdivka || '') || ob.z.prezdivka === 'Tomas' });
    }
    if (obyvatele.vlajka) {
      obyvatele.vlajka.rotation.y = Math.sin(t * 4) * 0.2;
      const pat = obyvatele.find(o => o.z.vlajka); if (pat && NOVI.has(pat.z.jmeno)) obyvatele.vlajka.scale.setScalar(Math.max(0.001, pat.ced.scale.x));
    }
    casy.sort((a, b) => a.t - b.t);
    const poz = c => {                                          // kamera před klecí (podle toho, kam klec kouká)
      const bocni = Math.abs(c.ob.smer.x) > 0.5;
      const d = c.ob.volne ? 5.0 : bocni ? 6.4 : (c.blizko ? 7.4 : 9.4), bok = new THREE.Vector3(c.ob.smer.z, 0, -c.ob.smer.x);
      const cam = c.ob.kotva.clone().addScaledVector(c.ob.smer, d).addScaledVector(bok, -0.5).setY(c.ob.volne ? 2.4 : c.blizko ? 2.9 : 3.4);
      if (!bocni && POCET_KLECI > 8) cam.x = Math.max(-3.0, Math.min(3.0, cam.x));     // ať kamera nestojí za bočními klecemi
      return { cam, cil: c.ob.kotva.clone().setY(c.ob.volne ? 0.75 : 1.25) };
    };
    let cur = casy.length ? poz(casy[0]) : { cam: new THREE.Vector3(0, 3.6, 8.2), cil: new THREE.Vector3(0, 1.3, -3.6) };
    for (const c of casy) {
      const k = ease((t - c.t + 0.45) / 0.6); if (k <= 0) continue;
      const n = poz(c); cur = { cam: cur.cam.lerp(n.cam, k), cil: cur.cil.lerp(n.cil, k) };
    }
    H_.root.visible = false; F_.root.visible = false;                          // záběr patří jen nováčkům
    camera.position.copy(cur.cam); camera.lookAt(cur.cil);
  } else if (AKCE === 'klece') {                   // nové větší klece: pomalý průjezd od levé zdi k zadní
    H_.root.visible = false; F_.root.visible = false;
    const k = ease(u / D);
    if (VELKA) {                                    // 16 klecí: od levé řady přes zadní stěnu k pravé
      camera.position.set(-0.6, 3.6, 7.2 - 2.2 * k);
      camera.lookAt(-6.0, 1.1, 6.0 - 7.5 * k);
    } else {
      camera.position.set(-2.6 + 5.0 * k, 5.4 - 0.4 * k, 8.4 - 1.6 * k);
      camera.lookAt(-4.0 + 6.0 * k, 1.3, -0.8 - 2.6 * k);
    }
  } else if (AKCE === 'blato') {                   // nová podlaha → Ferda přiběhne s blátem
    const t0 = (casSlova('podlahu', ZABER.od) ?? ZABER.od + 2) + 0.35, p = Math.min(1, Math.max(0, (t - t0) / 2.3));
    bahno.visible = t >= t0;
    if (t >= t0) {
      const c = naCeste(p);
      F_.root.position.set(c.x, p < 1 ? Math.abs(Math.sin(t * 16)) * 0.12 : 0, c.z);
      F_.root.rotation.y = p < 1 ? c.uhel : 0.4;
      for (const sl of slapoty) sl.g.visible = sl.p <= p;
    } else F_.root.position.set(9, 0, 7);                          // zatím venku
    const tf = casSlova('ferdo', ZABER.od), hr = tf !== null && t > tf - 0.1 ? Math.min(1, (t - tf + 0.1) / 0.25) : 0;
    H_.rukaL.rotation.z = -0.08 - 2.75 * hr; H_.rukaP.rotation.z = -2.95 + 2.6 * hr;       // ruce nad hlavu
    H_.hlava.rotation.y = -0.4 * hr;
    const k = ease(u / D);
    camera.position.set(0.9, 10.8 - 1.0 * k, 15.8 - 1.2 * k);
    camera.lookAt(0.7, 0.3, 2.4);
  } else if (AKCE === 'omitka') {                  // starosta u rozbité zdi, spadne mu kus omítky na hlavu
    ST.root.visible = true;
    const ms = mluvi(t) === 'starosta';
    nastavPusu(ST.pusa, ms ? otevreniPusy(t) : 0);
    const tz = casSlova('zdi', ZABER.od), uk = tz !== null ? ease((t - tz + 0.1) / 0.4) : 0;
    ST.rukaL.rotation.set(-0.3 * uk, 0, -1.9 * uk);                 // ukazuje na zeď
    ST.hlava.rotation.y = -0.6 * uk;
    ST.hlava.rotation.z = ms ? Math.sin(t * 3) * 0.04 : 0;
    H_.hlava.rotation.y = -0.5;
    if (T_BUM !== null) {
      const a = (t - (T_BUM - 0.42)) / 0.52;                         // pád ze zdi na hlavu
      KUS.visible = a > 0;
      if (a > 0 && a <= 1) KUS.position.set(-5.9 + 2.3 * a, 3.9 + 0.5 * Math.sin(a * Math.PI) - 0.55 * a, 4.6 - 0.1 * a);
      else if (a > 1) { const b = Math.min(1, (a - 1) * 0.52 / 0.5); KUS.position.set(-3.6 + 0.9 * b, 3.25 - 3.1 * b * b, 4.5 + 0.6 * b); KUS.rotation.z = b * 2; }
      const po = t - T_BUM - 0.1;
      PRASNA.visible = po > 0;
      PRACH.visible = po > 0 && po < 0.8; if (PRACH.visible) { PRACH.scale.setScalar(0.6 + po * 1.6); PRACH.children.forEach(c => c.scale.setScalar(Math.max(0.01, 1 - po / 0.8))); }
      if (po > 0) {                                                   // omráčený: zavřené oči, hlava se kývá, ruka dolů
        ST.vicka.forEach(v => (v.scale.y = po < 1.2 ? 1 : 0.6));
        ST.hlava.rotation.z = Math.sin(po * 9) * 0.12 * Math.exp(-po * 1.5);
        ST.root.position.y = po < 0.15 ? -0.08 * Math.sin(po / 0.15 * Math.PI) : 0;
        ST.rukaL.rotation.set(0, 0, 0);
      }
    }
    const k = ease(u / D);
    camera.position.set(-0.6 - 0.2 * k, 3.7 - 0.2 * k, 14.2 - 1.4 * k);
    camera.lookAt(-3.3, 2.5, 3.9);
  } else if (AKCE === 'zdi') {                     // opravené zdi: pomalý průjezd po čistém útulku
    H_.root.visible = false; F_.root.visible = false;
    const k = ease(u / D);
    camera.position.set(-2.0 + 3.2 * k, 6.4 - 0.6 * k, 12.5 - 1.0 * k);
    camera.lookAt(-1.4 + 2.6 * k, 2.0, -3.0);
  } else if (AKCE === 'pato' || AKCE === 'pato2') {  // Paťo zametá, Ferda mu proběhne hromádkou smetí
    const tp = casSlova('paťo', ZABER.od) ?? ZABER.od + 1;
    const mava = AKCE === 'pato' && t > tp && t < tp + 1.6;
    PT.root.position.set(1.4, 0, 3.3); PT.root.rotation.y = -0.6;
    PT.rukaL.rotation.z = mava ? -2.6 + Math.sin(t * 12) * 0.25 : -0.08;
    PT.rukaP.rotation.x = mava ? 0 : -0.35 + Math.sin(t * 5) * 0.35;           // zametání
    PT.hlava.rotation.y = mava ? 0.6 : 0;
    const tr = AKCE === 'pato' ? (PLAN.osa.find(o => o.typ === 'pauza' && o.zvuk === 'plesk' && o.od >= ZABER.od) || {}).od ?? null : ZABER.od - 5;
    smetiPoz(t, tr === null ? null : (AKCE === 'pato' ? tr + 0.6 : tr));
    H_.root.position.set(-1.0, 0, 3.0); H_.root.rotation.y = 0.5; H_.hlava.rotation.y = 0.5;
    if (tr !== null && AKCE === 'pato') {                                 // Ferda proběhne zleva doprava přes hromádku
      const q = (t - tr) / 1.25;
      if (q > 0 && q < 1) { F_.root.position.set(-3 + 6 * q, Math.abs(Math.sin(t * 16)) * 0.12, 3.15); F_.root.rotation.y = Math.PI / 2; }
      else if (q >= 1) { F_.root.position.set(3.0, 0, 3.7); F_.root.rotation.y = -0.5; }
      else F_.root.position.set(-4.5, 0, 3.15);
      if (t > tr + 0.7) { PT.rukaP.rotation.x = 0; PT.hlava.rotation.y = -0.8; PT.root.rotation.z = Math.sin(t * 6) * 0.03; }
    }
    if (AKCE === 'pato2') {                                               // Ferda se válí ve smetí, Paťo kroutí hlavou
      F_.root.position.set(0.9, 0, 3.4); F_.root.rotation.set(0, 0.3, Math.sin(t * 5) * 0.6);
      PT.hlava.rotation.y = Math.sin(t * 4) * 0.35; PT.rukaP.rotation.x = 0;
      H_.root.position.set(-1.2, 0, 3.0);
    }
    const k = ease(u / D);
    camera.position.set(0.6, 4.6 - 0.3 * k, 14.2 - 1.0 * k);
    camera.lookAt(0.6, 1.3, 2.8);
  } else if (AKCE === 'kybl') {                    // starosta nadává, Paťo se otočí a vyleje mu kýbl na boty
    ST.root.visible = true; ST.root.position.set(-1.8, 0, 3.2); ST.root.rotation.y = 0.7;
    PT.root.position.set(0.0, 0, 3.6); PT.root.rotation.y = -1.2;
    H_.root.position.set(1.8, 0, 2.6); H_.root.rotation.y = -0.4; H_.hlava.rotation.y = -0.5;
    F_.root.position.set(2.8, 0, 3.6);
    const ms = mluvi(t) === 'starosta';
    nastavPusu(ST.pusa, ms ? otevreniPusy(t) : 0);
    ST.rukaL.rotation.z = ms ? -0.9 - Math.abs(Math.sin(t * 8)) * 0.5 : 0;
    ST.hlava.rotation.y = ms ? Math.sin(t * 6) * 0.25 : 0;
    const tb = T_SPLACH ?? ZABER.od + 6;
    KYBL.root.visible = true;
    const ot = ease((t - tb + 0.6) / 0.4);                                  // Paťo se otočí s kýblem, kýbl se převrhne
    PT.root.rotation.y = -1.2 - 0.5 * ot;
    KYBL.root.position.set(-0.75 + 0.1 * ot, 0.9 * ot, 3.55); KYBL.root.rotation.z = 1.9 * ease((t - tb + 0.2) / 0.25);
    const po = t - tb;
    VODA.scale.set(po > 0 ? Math.min(1, po * 3) * 0.9 : 0.001, 1, po > 0 ? Math.min(1, po * 3) * 0.7 : 0.001);
    KAPKY.forEach((m, i) => { const q = po - i * 0.015; if (q > 0 && q < 0.6) m.position.set(-1.0 - q * (1 + i % 4 * 0.3), 1.0 + 2.5 * q - 6 * q * q, 3.4 + (i % 5 - 2) * 0.12); else m.position.y = -5; });
    if (po > 0.3) { ST.hlava.rotation.x = 0.45; ST.rukaL.rotation.z = 0; nastavMrknuti(ST.vicka, 0.6); }   // kouká na mokré boty
    const k = ease(u / D);
    camera.position.set(0.6, 4.6 - 0.3 * k, 14.0 - 1.0 * k);
    camera.lookAt(-0.7, 1.4, 3.1);
  } else if (AKCE === 'tlapky') {                  // „Ferdo… ty tlapky.“ – blátivé šlápoty, Ferda vrtí ocasem
    H_.hlava.rotation.x = 0.22; H_.hlava.rotation.y = -0.55;
    F_.hlava.rotation.x = -0.2;
    const k = ease(u / D);
    camera.position.set(1.6 - 0.3 * k, 3.6 - 0.3 * k, 11.2 - 0.8 * k);
    camera.lookAt(-0.3, 0.9, 3.0);
  } else if (AKCE === 'granule') {                 // Honza nese pytel granulí, v klecích nové pelíšky
    H_.root.position.set(-1.2, 0, -0.6); H_.root.rotation.y = 0.2;
    F_.root.position.set(-2.6, 0, -0.4); F_.root.rotation.y = 0.5;
    H_.rukaP.rotation.set(-0.7, 0, -2.95); H_.rukaL.rotation.set(-0.7, 0, -0.08);
    if (!obyvatele.pytel) {
      const tx = textTexture([{ text: 'GRANULE', size: 84, y: 96 }], { w: 400, h: 192, bg: '#d9b77a', fg: '#7a3d14' });
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.45), [mat('#c9a463'), mat('#c9a463'), mat('#bf9a58'), mat('#c9a463'), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95 }), mat('#c9a463')]);
      m.position.set(0, 0.95, 0.55); H_.root.add(m); obyvatele.pytel = m;
    }
    const k = ease(u / D);
    camera.position.set(1.0 + 0.4 * k, 4.3, 9.6 - 0.8 * k);
    camera.lookAt(-0.8, 1.3, -2.8);
  } else if (AKCE === 'krb') {                     // krb: kamera najede, oheň se rozhoří u „postavili“
    H_.root.visible = false; F_.root.visible = false; PT.root.visible = false; KYBL.root.visible = false;
    const tz = casSlova('postavili', ZABER.od) ?? ZABER.od + 1;
    OHEN_SILA = ease((t - tz + 0.3) / 0.9);
    const k = ease(u / D);
    camera.position.set(0.4 - 0.4 * k, 3.6 - 1.2 * k, 6.5 - 3.6 * k);
    camera.lookAt(0, 1.5 - 0.2 * k, -4.4);
  } else if (AKCE === 'komin') {                   // starosta leze komínem → spadne do krbu, celý od sazí
    PT.root.visible = false; KYBL.root.visible = false;
    H_.root.position.set(-2.0, 0, 0.4); H_.root.rotation.y = 0.7; H_.hlava.rotation.y = 0.3;
    ferdaLehni(t, 1); F_.root.position.x = 1.7; F_.root.position.z = -2.4;        // Ferda uhnul ke straně
    const tb = T_BUM ?? ZABER.od + 4.5, po = t - tb;
    const ms = mluvi(t) === 'starosta';
    ST.root.visible = po > -0.4; ST.root.rotation.set(0, 0, 0);
    const pad = Math.min(1, Math.max(0, (po + 0.4) / 0.4));                   // padá komínem dovnitř krbu (nad otvorem ho kryjí kameny)
    ST.root.position.set(0, 0.25 + 2.6 * (1 - pad * pad), -4.4);
    if (ST.root.position.y > 0.45) ST.root.visible = false;                     // dokud je v komíně, není vidět
    const sm = po > 0 ? (po < 0.12 ? 0.32 : 0.44) : 0.5;                       // v krbu rozpláclý, ať se vejde do otvoru
    ST.root.scale.set(0.5, sm, 0.5);
    OHEN_SILA = po > 0 ? 0 : 1;
    nastavPusu(ST.pusa, ms ? otevreniPusy(t) : 0);
    if (!ST.cerny && po > 0) {                                                  // saze: všechno ztmavne (oči zůstanou bílé)
      ST.cerny = true;
      ST.root.traverse(o => { if (o.isMesh && o.material && o.material.color) { o.material = o.material.clone(); o.material.color.multiplyScalar(VANOCE ? 0.5 : 0.22); } });
      const r = mulberry(66);                                                  // černé šmouhy od sazí
      for (let i = 0; i < 14; i++) box(i < 6 ? ST.hlava : ST.root, 0.2 + r() * 0.2, 0.15 + r() * 0.15, 0.05, '#1d1a18', (r() - 0.5) * 0.9, i < 6 ? 0.2 + r() * 0.8 : 0.9 + r() * 1.2, i < 6 ? 0.5 : 0.5, 0, 0, r(), { obrys: false, stin: false });
    }
    ST.desky.visible = false;
    if (po > 0.6) { nastavMrknuti(ST.vicka, 0.7); ST.hlava.rotation.z = Math.sin(po * 5) * 0.05; }
    SAZE.forEach((m, i) => {                                                    // obláčky sazí z komína (při mluvení) a po dopadu
      const q = ((t * 0.9 + i / SAZE.length) % 1);
      const naraz = po > 0 && po < 0.7 && i % 2 === 0;
      if (naraz) { const a = i * 0.9; m.position.set(Math.cos(a) * (0.8 + po * 1.5), 0.9 + Math.sin(a) * 0.4 + po * 1.2, -3.8 + po * 0.8); m.scale.setScalar(Math.max(0.01, 0.9 - po * 1.2)); }
      else if (ms && po < 0) { m.position.set(Math.sin(i * 2.1) * 0.3, 1.25 - q * 0.9, -4.1); m.scale.setScalar(0.5); }
      else m.position.y = -5;
    });
    const k = ease(u / D), bl = ease((t - tb - 0.3) / 0.6);                 // po pádu najede blíž ke krbu
    camera.position.set(0.6 - 0.4 * bl, 3.0 - 0.2 * k - 1.0 * bl, 6.2 - 0.8 * k - 2.4 * bl);
    camera.lookAt(0, 1.7 - 0.9 * bl, -3.9);
  } else if (AKCE === 'krbspi') {                  // „…stejně radši spí u krbu“ – Ferda leží na koberečku
    H_.root.visible = false; PT.root.visible = false; KYBL.root.visible = false;
    ferdaLehni(t, 1);
    const k = ease(u / D);
    camera.position.set(1.0 - 0.3 * k, 2.8 - 0.2 * k, 4.4 - 0.7 * k);
    camera.lookAt(0.1, 0.8, -2.5);
  } else if (AKCE === 'veterina') {               // nový veterinární kout
    H_.root.position.set(1.6, 0, 4.2); H_.root.rotation.y = 0.9; H_.hlava.rotation.y = 0.4;
    const uk = ease((u - 1.0) / 0.4); H_.rukaL.rotation.set(-0.3 * uk, 0, -0.08 - 1.5 * uk);
    F_.root.position.set(0.8, 0, 5.0); PT.root.visible = false; KYBL.root.visible = false;
    const k = ease(u / D);
    camera.position.set(1.2 + 0.3 * k, 3.6 - 0.2 * k, 13.0 - 1.0 * k);
    camera.lookAt(3.6, 1.1, 5.2);
  } else if (AKCE === 'viktorka') {               // Viktorka leží na koberečku, Ferda přijde a nemá kam si lehnout
    H_.root.visible = false; PT.root.visible = false; KYBL.root.visible = false;
    const tf = casSlova('ferdo', ZABER.od) ?? ZABER.od + 2.5, q = ease((t - (tf - 2.0)) / 1.4);
    F_.root.position.set(2.8 - 1.2 * q, q < 1 ? Math.abs(Math.sin(t * 14)) * 0.08 : 0, 1.2 - 2.6 * q);
    F_.root.rotation.y = q < 1 ? Math.atan2(-1.2, -2.6) : -0.6;                 // stojí u koberečku čelem ke kameře
    if (q >= 1) { F_.hlava.rotation.x = 0.3; F_.ocas.rotation.y = 0; }
    const k = ease(u / D);
    camera.position.set(1.4 - 0.2 * k, 3.0 - 0.2 * k, 6.4 - 0.6 * k);
    camera.lookAt(0.8, 0.7, -1.9);
  } else if (AKCE === 'stul') {                    // starosta se lekne potkana, vyskočí na vyšetřovací stůl, ten se zlomí
    PT.root.visible = false; KYBL.root.visible = false;
    H_.root.position.set(0.6, 0, 3.6); H_.root.rotation.y = 0.8; H_.hlava.rotation.y = 0.4;
    const vp = VET.g.position;
    ST.root.visible = true; ST.root.rotation.set(0, 0.5, 0);
    const ms = mluvi(t) === 'starosta';
    nastavPusu(ST.pusa, ms ? otevreniPusy(t) : 0);
    ST.rukaL.rotation.z = ms ? -0.9 - Math.abs(Math.sin(t * 8)) * 0.5 : 0;
    const tb = T_BUM ?? ZABER.od + 6, po = t - tb;
    const rq = (t - (tb - 1.0)) / 1.0;                                         // potkan proběhne zprava doleva
    POTKAN.root.visible = rq > 0 && rq < 1.2;
    POTKAN.root.position.set(vp.x - 3.0 + 3.4 * Math.min(1.2, rq), 0, vp.z + 1.1); POTKAN.root.rotation.y = Math.PI / 2; POTKAN.root.scale.setScalar(1.4);
    const skok = Math.min(1, Math.max(0, po / 0.3));
    const naStole = po > 0 && po < 0.45;
    const pad = Math.min(1, Math.max(0, (po - 0.45) / 0.25));
    ST.root.position.set(vp.x - 1.4 + 1.4 * skok, po < 0 ? 0 : (naStole ? 1.0 * Math.sin(skok * Math.PI / 2) : 1.0 * (1 - pad) + 0.15 * pad), vp.z + 0.9 - 0.9 * skok);
    VET.deska.position.y = -0.85 * pad; VET.deska.rotation.z = 0.12 * pad;
    VET.nohy.forEach((n, i) => { n.rotation.z = pad * (i % 2 ? 1.3 : -1.3); n.position.y = 0.45 - 0.38 * pad; });
    if (po > 0) { ST.rukaL.rotation.z = -2.6; ST.rukaP.rotation.x = -2.2; nastavMrknuti(ST.vicka, 0); }
    if (pad >= 1) { ST.rukaL.rotation.z = -0.3; ST.rukaP.rotation.x = -0.9; ST.root.scale.set(1.05, 0.95, 1.05); nastavMrknuti(ST.vicka, 0.7); ST.hlava.rotation.z = Math.sin(po * 4) * 0.05; }
    const k = ease(u / D);
    camera.position.set(-0.4, 4.2 - 0.2 * k, 15.6 - 1.0 * k);
    camera.lookAt(vp.x - 0.8, 1.4, vp.z);
  } else if (AKCE === 'granulky') {                // Ferda strká čumák do pytle granulí
    H_.root.position.set(1.0, 0, 3.6); H_.root.rotation.y = -0.9; H_.hlava.rotation.y = -0.4;
    F_.root.position.set(-0.75, 0, 5.0); F_.root.rotation.y = -1.57; F_.hlava.rotation.x = 0.4 + Math.sin(t * 10) * 0.1;
    F_.ocas.rotation.y = Math.sin(t * 18) * 0.8;
    const k = ease(u / D);
    camera.position.set(1.4 - 0.2 * k, 2.9, 11.0 - 0.6 * k);
    camera.lookAt(-1.4, 0.8, 5.0);
  } else if (AKCE === 'pamatka') {                 // „Ti už nejsou s námi…“ – fotky a svíčka na římse krbu
    H_.root.visible = false; F_.root.visible = false; PT.root.visible = false; KYBL.root.visible = false;
    const k = ease(u / D);
    camera.position.set(-0.3 + 0.6 * k, 3.3 - 0.1 * k, 3.4 - 0.8 * k);
    camera.lookAt(0, 1.9, -4.3);
  } else if (AKCE === 'ferdakrb' || AKCE === 'hasicak' || AKCE === 'spinkani') {
    // Ferda se rozvalí na koberečku před krbem; starosta s hasičákem; na konci Ferda chrápe
    PT.root.visible = false; KYBL.root.visible = false;
    H_.root.position.set(2.5, 0, 0.4); H_.root.rotation.y = -0.8; H_.hlava.rotation.y = AKCE === 'hasicak' ? -0.3 : -0.2;
    const lehni = q => ferdaLehni(t, q);
    if (AKCE === 'ferdakrb') {
      const tf = casSlova('fanoušky', ZABER.od) ?? ZABER.od + 1;
      lehni(Math.min(1, Math.max(0, (t - tf + 0.6) / 1.6)));
      const tu = casSlova('uhni', ZABER.od);                           // „Ferdo, uhni!“ – Ferda jen zavrtí ocasem
      if (tu !== null && t > tu) H_.rukaP.rotation.z = -2.95 + 0.8 * ease((t - tu) / 0.3);
    } else lehni(1);
    if (AKCE === 'hasicak') {
      ST.root.visible = true; ST.root.position.set(-1.7, 0, -0.9); ST.root.rotation.y = 0.55;
      HASICAK.visible = true; ST.desky.visible = false;
      const ms = mluvi(t) === 'starosta';
      nastavPusu(ST.pusa, ms ? otevreniPusy(t) : 0);
      ST.hlava.rotation.y = ms ? Math.sin(t * 6) * 0.2 : 0;
      const tp = T_PSSST ?? ZABER.od + 5.5;
      const zved = ease((t - (casSlova('uhasit', ZABER.od) ?? tp - 1) + 0.4) / 0.4);
      ST.rukaP.rotation.set(-0.3 - 0.9 * zved, 0, 0.2 * zved);         // napřáhne hasičák před sebe
      const po = t - tp;
      HASICAK.rotation.x = po > 0 ? Math.PI * 0.85 : 0;                // hubice se otočí na něj
      PENA.visible = po > 0.35;
      if (PENA.visible) PENA.scale.setScalar(Math.min(1, 0.4 + (po - 0.35) * 2));
      SPREJ.forEach((m, i) => {                                       // proud pěny do obličeje
        const q = ((po * 2.2 + i / SPREJ.length) % 1);
        if (po > 0 && po < 1.2) {                                     // z hubice hasičáku rovnou starostovi do obličeje
          ST.root.updateMatrixWorld(true);
          const z0 = HASICAK.localToWorld(new THREE.Vector3(0, 0.3, -0.45)), z1 = ST.hlava.localToWorld(new THREE.Vector3(0, 0.45, 0.5));
          m.position.lerpVectors(z0, z1, q).add(new THREE.Vector3(0.12 * Math.sin(i * 2.3), 0.15 * Math.sin(q * Math.PI) + 0.08 * Math.cos(i), 0.1 * Math.sin(i)));
          m.scale.setScalar(0.6 + q);
        }
        else m.position.y = -5;
      });
      if (po > 0.5) { ST.rukaP.rotation.set(-0.4, 0, 0.1); nastavMrknuti(ST.vicka, 1); ST.hlava.rotation.x = 0.1; }
      const k = ease(u / D);
      camera.position.set(-0.3, 3.7 - 0.2 * k, 8.4 - 0.8 * k);
      camera.lookAt(-1.0, 1.6, -1.6);
    } else if (AKCE === 'spinkani') {
      H_.hlava.rotation.x = 0.15;
      CUKROVI.forEach((c, i) => { c.visible = u < 0.6 + i * 0.35; });            // cukroví potichu mizí
      const k = ease(u / D);
      camera.position.set(1.2 - 0.3 * k, 3.0 - 0.3 * k, 5.2 - 0.9 * k);
      camera.lookAt(0.3, 0.7, -2.4);
    } else {
      const k = ease(u / D);
      camera.position.set(1.4, 3.6 - 0.2 * k, 6.8 - 0.8 * k);
      camera.lookAt(0.3, 1.0, -1.8);
    }
  } else if (AKCE === 'volny') {
    if (I_FK >= 0 ? IDX > I_FK : VANOCE) ferdaLehni(t, 1);
    const k = ease(u / 1.6);
    H_.rukaP.rotation.set(-0.35 * k, 0, -2.95 + 2.2 * k);
    H_.hlava.rotation.y = 0.55 * k; H_.hlava.rotation.x = -0.12 * k;
    const z = ease(u / D);
    camera.position.set(3.4 - 0.4 * z, 5.6 - 0.8 * z, 12.0 - 2.2 * z);
    camera.lookAt(1.1, 1.3, -2.4);
  }
}

export function pose(t) {
  nastavMrknuti(H_.vicka, mrknuti(t));
  if (AKCE) planPose(t);
  else if (DEMO) demoPose(t);
  else {
    H_.rukaP.rotation.z = -0.45 + Math.sin(t * 9) * 0.3;
    H_.hlava.rotation.z = Math.sin(t * 3) * 0.05;
    H_.root.position.y = Math.abs(Math.sin(t * 4.5)) * 0.04;
    nastavPusu(H_.pusa, params.get('mluvi') ? otevreniPusy(t) : 0);
  }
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
  kapka.visible = ZATEKA && f < 0.98;
  // žárovka se houpe a bliká
  lampa.rotation.z = Math.sin(t * 1.8) * 0.08;
  const blik = (Math.sin(t * 23) > 0.93 || Math.sin(t * 7.3) > 0.97) ? 0.25 : 1;
  zarovka.intensity = 14 * blik;
  for (const o of OHEN) {                                            // oheň v krbu plápolá
    const s = (0.75 + 0.35 * Math.sin(t * 11 + o.f) + 0.15 * Math.sin(t * 23 + o.f * 2)) * Math.max(0.001, OHEN_SILA);
    o.m.scale.set(0.9 + 0.2 * Math.sin(t * 7 + o.f), s * 1.6, 0.9); o.m.position.y = o.y0 + s * 0.12;
  }
  SVETYLKA.forEach((m, i) => { m.material.emissiveIntensity = ((Math.floor(t * 2.5) + i) % 3 === 0) ? 0.25 : 1.6; });
  if (krbSvetlo) krbSvetlo.intensity = (6 + Math.sin(t * 13) * 1.2 + Math.sin(t * 29) * 0.6) * OHEN_SILA;
  banka.material.emissiveIntensity = 2 * blik;
  if (AKCE) return;
  // kamera
  const e = 1 - Math.pow(1 - Math.min(1, t / 5), 2);
  camera.position.set(-2.2 + 4.8 * e, 10.8 - 0.6 * e, 15.5 - 1.2 * e);
  look.set(-1.3 + 3.3 * e, 0.2, -1.6);
  if (DEMO) {                                 // najetí ke kotci nováčka
    const z = Math.pow(Math.min(1, Math.max(0, (t - T_ZVIRE + 0.6) / 1.2)), 2) * (3 - 2 * Math.min(1, Math.max(0, (t - T_ZVIRE + 0.6) / 1.2)));
    camera.position.lerp(new THREE.Vector3(2.2, 6.4, 8.5), z * 0.5);
    look.lerp(new THREE.Vector3(1.3, 0.6, -3.6), z * 0.5);
  }
  camera.lookAt(look);
}

function demoPose(t) {
  // Honza: mluví 0–2.8 s, pak se raduje z peněz (skáče, ruce nahoru), u nováčka tleská
  const mluvi = otevreniPusy(t, 0.2, 2.6) + otevreniPusy(t, 6.9, 9.0) * 0.9;
  nastavPusu(H_.pusa, Math.min(1, mluvi));
  const radost = t > T_PENIZE + 0.5 && t < T_ZVIRE ? 1 : 0;
  // v klidu: ruce dole, jen dýchá; gesto rukou jen když mluví, skáče jen při penězích
  const gesto = mluvi > 0 ? Math.sin(t * 3.2) * 0.12 : 0;
  H_.rukaP.rotation.z = radost ? -0.25 + Math.sin(t * 14) * 0.15 : (t > T_ZVIRE + 0.3 ? -0.75 : -2.95 + gesto);   // u nováčka ukáže rukou ke kotci
  H_.rukaP.rotation.x = t > T_ZVIRE + 0.3 && !radost ? -0.35 : 0;
  H_.rukaL.rotation.z = radost ? -2.85 - Math.sin(t * 14) * 0.15 : -0.08;
  H_.root.position.y = radost ? Math.abs(Math.sin(t * 9)) * 0.35 : 0;
  H_.root.scale.y = 1 + Math.sin(t * 2.2) * 0.008;                                   // dech
  H_.hlava.rotation.z = mluvi > 0 ? Math.sin(t * 2.5) * 0.04 : 0;
  // u nováčka: pootočí hlavu doprava dozadu ke kotci, ale obličej zůstane vidět
  const k = t > T_ZVIRE ? pruzina(Math.min(1, (t - T_ZVIRE) / 0.6)) : 0;
  H_.hlava.rotation.y = 0.55 * k;
  H_.hlava.rotation.x = -0.12 * k;
  // peníze + titulky
  penize.render(t);
  titulky(t, TITULKY);
  banner.render(t);
  // nováček: puf → objeví se s překmitem, VOLNO! se překlopí na jmenovku diváka
  const p = t - T_ZVIRE;
  puf.visible = p > 0 && p < 0.6;
  if (puf.visible) { const s = 0.4 + p * 2.2; puf.scale.setScalar(s); puf.children.forEach(c => c.scale.setScalar(Math.max(0.01, 1 - p / 0.6))); }
  const s = pruzina(Math.min(1, Math.max(0, (p - 0.1) / 0.6)));
  novacek.root.scale.setScalar(Math.max(0.001, s));
  novacek.root.position.y = 0.14 + (p > 0.7 ? Math.max(0, Math.sin((p - 0.7) * 8)) * 0.22 : 0);
  novacek.ocas.rotation.y = Math.sin(t * 20) * 0.9;
  const ced = kotce[2].cedule;
  ced.rotation.x = Math.min(Math.PI / 2, Math.max(0, (p - 0.2) / 0.25) * Math.PI / 2);
  ced.visible = ced.rotation.x < Math.PI / 2 - 0.01;
  novaCedule.scale.setScalar(Math.max(0.001, pruzina(Math.min(1, Math.max(0, (p - 0.45) / 0.5)))));
  papirek.visible = p < 0.3;
  konf.render(t);
  // ostatní zvířata nováčka vítají
  bobik.hlava.rotation.y = p > 0 ? 0.5 : 0;
}

export function render(t) {
  pose(t);
  if (params.get('kamera')) { const k = params.get('kamera').split(',').map(Number); camera.position.set(k[0], k[1], k[2]); camera.lookAt(k[3], k[4], k[5]); }
  renderer.render(scene, camera);
}
window.__render = render;
window.__ready = true;
