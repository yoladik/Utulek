# Vizuál – low-poly 3D (three.js, render v headless Chromiu)

**Zvolený styl seriálu: `stred1` („Střed“)** – lehce zaoblené kvádry, veselé barvy, kytičky.
Ostatní styly (`kostky`, `kostky2`, `stred2`, `oble`, `toon`) zůstávají jen pro porovnání.

- `kit.js` – styly, materiály, `box()`, postavy (Honza, Ferda) a zvířata (pes, kočka, králík, morče), jmenovky
- `scene.js` – scéna venku (před útulkem)
- `vnitrek.js` – scéna uvnitř (kotce se zvířaty, kape střecha)
- `index.html` – HUD (DÍL, KASA, panel STAV ÚTULKU, titulky)
- `render.js` – render obrázku nebo videa

```bash
cd vizual3d && npm install
node render.js still out/obr.png 4 "scena=vnitrek&caption=A%20UVNIT%C5%98%3F"
node render.js clip out/klip.mp4 6 "scena=vnitrek"
```
Rychlost: cca 2–3 snímky/s na 4 jádrech → 60 s videa ≈ 8–12 min.
