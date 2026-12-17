// Útulek za 1 Kč – „ateliér“: jedna postava na čistém pozadí (návrhy vzhledu).
import { THREE, NALADA, W, H, params, vytvorRenderer, box, group, postavHonzu, postavFerdu, HONZA_VARIANTY, postavPata, postavKybl,
  mrknuti, nastavMrknuti } from './kit.js';

export const renderer = vytvorRenderer();
const scene = new THREE.Scene();
{
  const c = document.createElement('canvas'); c.width = 2; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#ffe7b8'); gr.addColorStop(1, '#ffc98a');
  g.fillStyle = gr; g.fillRect(0, 0, 2, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  scene.background = t;
}
scene.add(new THREE.HemisphereLight('#fff4e2', '#c9a070', 1.5 * NALADA.okoli));
const sun = new THREE.DirectionalLight('#fff0d4', 2.4);
sun.position.set(5, 10, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
scene.add(sun);
const fill = new THREE.DirectionalLight('#ffe9d6', 1.0 * NALADA.vypln); fill.position.set(-3, 4, 10); scene.add(fill);

// podstavec
const podstavec = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.3, 0.25, 48), new THREE.MeshStandardMaterial({ color: '#f7e2c0', roughness: 0.8 }));
podstavec.position.y = -0.125; podstavec.receiveShadow = true; scene.add(podstavec);

const varianta = HONZA_VARIANTY[params.get('varianta') || 'A'];
const honza = postavHonzu(scene, 0.35, 0, 0.2, -0.25, varianta);
if (params.get('pato')) { honza.root.visible = false; const pt = postavPata(scene, 0.4, 0, 0.2, -0.3); postavKybl(scene, -1.1, 0, 0.6); }
honza.rukaP.rotation.z = -0.35;
const ferda = params.get('ferda') ? postavFerdu(scene, -1.1, 0, 0.9, 0.5) : null;

// --- PROFILOVKA (?pfp=1..5): jen Ferda zblízka, různé pozadí a doplňky
const PFP = +(params.get('pfp') || 0);
let pfpFerda = null;
if (PFP) {
  honza.root.visible = false; if (ferda) ferda.root.visible = false;
  podstavec.visible = false;
  const barvy = { 1: '#f0872a', 2: '#2e6fd0', 3: '#46c25a', 4: '#2fae8f', 5: '#e5484d' };
  scene.background = new THREE.Color(barvy[PFP]);
  pfpFerda = postavFerdu(scene, 0, 0, 0, 0);
  const hl = pfpFerda.hlava;
  if (PFP === 2) {                                   // Honzův modrý kulich
    box(hl, 0.8, 0.3, 0.72, '#2e6fd0', 0, 0.62, 0.05);
    box(hl, 0.82, 0.1, 0.74, '#ffffff', 0, 0.48, 0.05);
    box(hl, 0.22, 0.2, 0.22, '#ffffff', 0, 0.85, 0.05);
  }
  if (PFP === 3) {                                   // zlatá koruna v tlamě
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 32), new THREE.MeshStandardMaterial({ color: '#ffcf33', metalness: 0.3, roughness: 0.35, emissive: '#6a4a00', emissiveIntensity: 0.4 }));
    m.rotation.x = Math.PI / 2; m.position.set(0.12, -0.1, 0.8); hl.add(m);
    box(hl, 0.14, 0.04, 0.02, '#b97d0c', 0.12, -0.1, 0.83, 0, 0, 0, { obrys: false });
  }
  if (PFP === 4) {                                   // stavební helma (opravuje útulek)
    box(hl, 0.82, 0.26, 0.74, '#f5c542', 0, 0.62, 0.05);
    box(hl, 0.95, 0.06, 0.85, '#f5c542', 0, 0.5, 0.08);
    box(hl, 0.12, 0.1, 0.76, '#f5c542', 0, 0.78, 0.05);
  }
  if (PFP === 5) {                                   // červený šátek místo obojku
    box(pfpFerda.root, 0.72, 0.16, 0.24, '#ffffff', 0, 0.95, 0.62);
    box(pfpFerda.root, 0.4, 0.3, 0.06, '#e5484d', 0, 0.78, 0.76, 0, 0, Math.PI / 4);
  }
}

export const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
camera.position.set(1.2, 2.6, 10.5);
camera.lookAt(0, 1.75, 0);

export function render(t) {
  if (PFP) {
    pfpFerda.hlava.rotation.z = 0.1;
    document.querySelectorAll('.hud, #caption').forEach(e => { e.style.display = 'none'; });
    camera.fov = 30; camera.updateProjectionMatrix();
    camera.position.set(1.0, 2.0, 6.4); camera.lookAt(0, 1.38, 0.5);
    renderer.render(scene, camera);
    return;
  }
  nastavMrknuti(honza.vicka, mrknuti(t));
  honza.pusa.scale.y = 1 + Math.max(0, Math.sin(t * 12)) * (params.get('mluvi') ? 2.2 : 0);
  if (ferda) ferda.ocas.rotation.y = Math.sin(t * 16) * 0.7;
  renderer.render(scene, camera);
}
window.__render = render;
window.__ready = true;
