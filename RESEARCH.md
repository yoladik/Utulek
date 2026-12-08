# Útulek za 1 Kč – research: jak dělat animace jako TJ Zapadákov

## Jak je udělané předlohové video (rozbor snímků)
- Plochý 2D kreslený styl (vektor, tlusté obrysy, jemná textura papíru), formát 9:16.
- Postavy se skoro nehýbou: střídají se **pózy a výrazy** (mávání, palec nahoru, ruce nad hlavou).
  Pohyb dodává **kamera** (zoom, posun), **vyjíždějící rekvizity** (smlouva, krtci, dres), třesení a efekty (PRÁSK!, konfety).
- Titulky po 2–3 slovech, bílé s tmavým obrysem, klíčové slovo barevně (žlutá/zelená). Font typu Anton.
- Stálý HUD: `DÍL 1` + `KASA 0 Kč`. Panel „STAV KLUBU“ s ukazateli x/10. Ceník ❤️10 / 💬50 / 🔁100 / ➕200 Kč.
- Konec: dvě karty A/B + „NAPIŠ A, NEBO B“. Další díl začíná výsledkem hlasování.
- Hlas: vypravěč (pravděpodobně AI hlas), hudba a zvukové efekty.

To je „motion comic“ / limitovaná animace, ne plná animace. Dá se to dělat kódem.

## Možné cesty

| Cesta | Jak | Výhody | Nevýhody |
|---|---|---|---|
| **A. Vlastní engine reachmora (skia-python)** | už existuje u kanálu Hypotetix: postavy, výrazy, HUD, titulky, časování podle hlasu | hotové a vyzkoušené v tomto sandboxu, stejný plochý styl, HUD už umí | potřeba nahrát zip enginu (`hypotetix-engine-dil1.zip`) do repa a přidat nové postavy (zvířata) |
| **B. cth9191/animate** (Claude Code skill) | animace v `<canvas>` kódem, Playwright + ffmpeg, styly cut paper atd. | obecný, MIT, s hlasem z ElevenLabs | jiný styl, vše od nuly |
| **C. mromidev/claude-animated-shorts** | Remotion + three.js, 2D postavy ve 3D světě | hezký vzhled | jiný styl (3D městečko), pomalé rendery, hodně disku, jen EN a bez titulků |
| **D. AI obrázky + střih** | postavy z ChatGPT Images / Nano Banana podle character sheetu, střih v CapCutu | rychlý start bez kódu | konzistence postav ~85 %, hodně ruční práce u každého dílu |

**Doporučení: A** (případně kombinace A + D, kde AI vygeneruje návrhy zvířat a já je překreslím do enginu jako vektory).

## Co potřebuju dodat
1. **Engine reachmora** – nahrát zip enginu do tohoto repa (nebo do chatu, max 30 MB).
2. **Hlas** – ElevenLabs (connector je připojený). Uživatel nahrává mp3, nebo generuju přes connector.
3. **Fonty** – Anton, Archivo Black (Google Fonts, stáhnu sám).
4. **Hudba/SFX** – bezplatné knihovny (Pixabay, YouTube Audio Library) nebo vygenerovat.
5. Volitelně **vlastní skill `utulek-short-pipeline`** podle vzoru Hypotetix (vytvořím přes skill-creator).

## Formát dílu (podle předlohy + revid.ai)
- 45–75 s, hook v prvních 3 s, jedno přesné číslo (KASA), problém, zvrat, dvě karty A/B, CTA.
- Další díl otevřít výsledkem: „62 % z vás chtělo…“.
- Stejný hrdina a HUD v každém dílu, titulky 2–3 slova se zvýrazněným slovem.

## Zdroje
- https://github.com/mromidev/claude-animated-shorts
- https://github.com/cth9191/animate
- https://www.revid.ai/interactive-story-series
- https://www.kapwing.com/resources/how-to-create-a-character-reference-sheet-with-ai/
- https://getimg.ai/blog/how-to-create-consistent-characters-with-ai
