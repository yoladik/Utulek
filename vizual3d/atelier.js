// Útulek za 1 Kč – „ateliér“: jedna postava na čistém pozadí (návrhy vzhledu).
import { THREE, NALADA, W, H, params, vytvorRenderer, box, group, postavHonzu, postavFerdu, HONZA_VARIANTY,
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
honza.rukaP.rotation.z = -0.35;
const ferda = params.get('ferda') ? postavFerdu(scene, -1.1, 0, 0.9, 0.5) : null;

export const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
camera.position.set(1.2, 2.6, 10.5);
camera.lookAt(0, 1.75, 0);

export function render(t) {
  nastavMrknuti(honza.vicka, mrknuti(t));
  honza.pusa.scale.y = 1 + Math.max(0, Math.sin(t * 12)) * (params.get('mluvi') ? 2.2 : 0);
  if (ferda) ferda.ocas.rotation.y = Math.sin(t * 16) * 0.7;
  renderer.render(scene, camera);
}
window.__render = render;
window.__ready = true;
