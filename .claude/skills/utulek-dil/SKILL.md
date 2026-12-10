---
name: utulek-dil
description: Výroba dílu animovaného seriálu „Útulek U Ferdy“ (@utulekuferdy) – sběr statistik, výpočet hry (kasa.py), scénář pro ElevenLabs, střih nahrávky, 3D render (three.js), titulky, hudba, thumbnail a popisky. Použij při jakékoli práci na dílech, postavách, scénách, hlasu nebo automatizaci tohoto projektu.
---

# Útulek U Ferdy – jak se dělá díl

Uživatel komunikuje **česky a hovorově** (tykání, „visco“, „xd“). Odpovídej stejně česky, stručně a lidsky.
Před velkou změnou vzhledu pošli **návrh/náhled** (obrázek nebo krátký klip) a nech vybrat. Celé dlouhé rendery
spouštěj až po schválení náhledu. Referenční obrázky: `reference/` (vedle tohoto souboru) – **podívej se na ně
(Read), než budeš měnit vzhled čehokoli**.

## Koncept (rozhodnuto, neměnit bez ptaní)
- Honza koupil rozpadlý útulek za **1 Kč**. Diváci platí do **kasy**: lajk 10 Kč, komentář 50, sdílení 100, follow/odběr 200.
- Každý díl končí volbou **A/B** (hlasy ze všech platforem, **všechny mají stejnou váhu** – YouTube se NEpočítá 2×). Uzávěrka **48 h** po zveřejnění.
- **Zvířata jen z YouTube komentářů** („jaké zvíře bys chtěl být“), los. **Bez pevného limitu** – tolik, kolik je volných míst v klecích a kolik unese kasa (`max_novych_zvirat_za_dil: null`). Ve videu 2–3 nováčci se scénkou, zbytek rychlá montáž jmenovek. Uživatel to výslovně potvrdil, nechce měnit.
- **Zlatá kost je VYPNUTÁ** (`"zlata_kost_zapnuta": false` v `hra/pravidla.json`), možná později.
- Jméno: **Útulek U Ferdy**, účty **@utulekuferdy** (volné, potvrzeno). Cedule: velké **ÚTULEK**, pod tím **U FERDY**.
- Vyprávění v **1. osobě** („Čau, já jsem Honza…“), žádný vypravěč (odlišení od TJ Zapadákov).
- Délka dílu **~60 s, max 75 s**. Háček v prvních 2 s.
- Nový díl každé 2–3 dny. Disclaimer „útulek je vymyšlený, peníze herní“ je v biu YouTube.
- Dvě verze videa: **YT** a **TT/IG**. Liší se jen výzvou: YT „do komentářů napište, jaký zvíře…“, TT/IG
  „…mrkněte do profilu, jak na to“ – v TT/IG verzi **nikdy nahlas „YouTube“** (dosah). V biu TT/IG odkaz na YT je OK.

## Postavy (viz reference/)
- **Honza** – vzhled **I „Áčko s kulichem“** (`HONZA_VARIANTY.I` v `vizual3d/kit.js`, výchozí): oranžová mikina s klokankou
  a bílými tkaničkami, modrý kulich s bílým lemem a bambulí, hnědé vlasy, modré džíny, bílé boty, opasek s nářadím.
  Hlas ElevenLabs **Josef** `RxVyXZsJK1kay0fTKgd2`.
- **Ferda** – maskot, starý hnědý pes, 14 let, **černá páska přes slepé oko**, šedý čumák, červený obojek, jazyk venku,
  „nejrychlejší pes v okrese“. **V každém dílu něco provede** (ukradne kladivo, usne na střeše, honí starostu…).
  **Bydlí ve své boudě před útulkem (venku), ne v kleci** – nezabírá místo v klecích (`"bydli": "bouda"`).
- **Starosta** – opakovaný gag, je proti. Obtloustlý, šedý oblek, trikolóra (šerpa), pleš s šedým věnečkem, knír,
  zamračený, desky s lejstry. Hlas **Honza Bílek** `kOWmvbNszhdJeaeyEzJB` (má v nahrávce šum → filtr v `hra/hlasy.json`).
- Zvířata od diváků: jmenovka s @jménem nad klecí. **Každé zvíře vypadá jinak** (vzhled podle jména, sady PSI/KOCKY ve `vnitrek.js`) a **žádný pes nesmí vypadat jako Ferda** (hnědý s páskou). V útulku smí být **jen zvířata, která reálně jsou ve stavu hry**
  (díl 1 = jen Ferda, klece prázdné!).

## Vizuál – pravidla, na která uživatel upozornil
- Styl **stred1** (low-poly, lehce zaoblené, veselé barvy, kytičky), nálada **kontrast** (o chlup tmavší). Font titulků Anton.
- Útulek je **pořádně rozmlácený**, dokud ho diváci neopraví: rozbité klece (chybějící/ohnuté mříže, prasklý strop,
  vyvrácená dvířka), špinavá podlaha s chybějícími dlaždicemi a sutí, zdi s cihlami/plísní/prasklinami, zatlučené okno.
  Až se něco opraví (úroveň stavby roste), ukaž to opravené. Přepínač `ROZBITE` ve `vizual3d/vnitrek.js`.
- Postavy **nemají pořád něco dělat** – v klidu stojí a dýchají, gestikulují jen když mluví, akce jen podle situace.
- **Kamera musí ukazovat to, o čem se mluví** (když Honza řekne „je tady Ferda“, Ferda musí být v záběru).
- Kam se postava dívá, musí dávat smysl (ne „do blba“).
- Cihly: nepravidelná díra v omítce s maltou a odlomenými hranami, ne obdélníková „samolepka“.
- Uživatel nechce, aby zvířata působila jako „chudáci zavření v klecích“. Směr vývoje vizuálu: s každou úrovní
  klecí jsou klece **větší a hezčí** (prostorné ohrádky s pelíšky, otevřená dvířka přes den) a s úrovní **výběhu**
  zvířata víc pobíhají venku na výběhu. Rozbité malé klece jsou jen začátek příběhu.

## Soubory
- `PRAVIDLA.md`, `hra/pravidla.json`, `hra/stav.json`, `nastroje/kasa.py` – hra a ekonomika.
- `hra/scenare/dil-XX.md` – scénář. `hra/dily/dil-XX.json` – vstup pro kasa.py. `hra/dily/dil-XX-strih.json` – střih.
- `hra/hlasy.json` (hlasy), `hra/zvuk.json` (hudba: generátor `nastroje/hudba.py`, hlasitost **0.19**).
- `hra/audio/efekty/stek.mp3` – skutečné štěknutí (ElevenLabs SFX, varianta 2). Ostatní efekty syntetické v `strih.py`.
- `nastroje/strih.py` – nahrávka + střihový plán → `hra/audio/dil-XX/stopa-<verze>.wav` a `vizual3d/plan/dil-XX-<verze>.json`.
- `vizual3d/` – `kit.js` (postavy, styly), `scene.js` (venku), `vnitrek.js` (uvnitř), `atelier.js` (postava na pozadí, profilovky),
  `plan.js` + `hudplan.js` (záběry a grafika podle plánu), `hud.js` (efekty), `index.html`, `render.js`.
- `nastroje/nahled.sh` (rychlé náhledy snímků), `nastroje/thumbnail.py` (obálka).

## Postup výroby dílu
1. **Statistiky po uzávěrce (48 h).** YouTube: vidIQ `vidiq_video_stats` / `vidiq_video_comments` (komentáře s autory),
   nebo `python3 nastroje/kasa.py youtube VIDEO_ID` (potřebuje `YOUTUBE_API_KEY`). TikTok/IG: vidIQ nemá autory komentářů →
   uživatel pošle screenshot statistik a komentářů (lajky, komentáře, sdílení, noví sledující, počty A/B).
2. **Hra:** vytvoř `hra/dily/dil-XX.json` (vzor `hra/dily/priklad-dil-01.json`), spusť
   `python3 nastroje/kasa.py dil hra/dily/dil-XX.json --zkouska`, zkontroluj, pak bez `--zkouska`. Výstup `hra/vystup/dil-XX.json`.
3. **Scénář** `hra/scenare/dil-XX.md`: rekap kasy → výsledek A/B → oprava (ukázat!) → noví obyvatelé z YT → Ferda gag →
   starosta → nový problém/pohroma → nová volba A/B. Hovorově („bejt“). **NIKDY neříkej/nepiš „kotce“** (nikdo neví, co to je) – divákům vždy **„klece“** (případně „pelíšky“). `kotce` je jen interní klíč v kódu.
4. **Text pro ElevenLabs** pošli uživateli jako **obyčejné bloky bez čísel a bez pokynů**: jeden blok Honza (celý),
   jeden blok starosta. Mezi alternativní repliky (YT/TT) a před/po nich řádek `.........` (pauza). Uživatel nahrává
   sám v ElevenLabs (model v4, stability 50, similarity 75) a pošle **jeden mp3** (i se starostou na konci).
5. **Přepis a rozstříhání:** `pip install faster-whisper`; dekóduj ffmpegem na 16 kHz f32 a pusť `WhisperModel("small")`
   s `language="cs", word_timestamps=True` (předat numpy pole, ne cestu – PyAV chyba). Ulož `hra/audio/dil-XX/prepis.json`.
   Podle časů slov napiš `repliky` (od/do v raw nahrávce) do `dil-XX-strih.json` (vzor `dil-01-strih.json`).
6. **Plán:** `python3 nastroje/strih.py hra/dily/dil-XX-strih.json` (titulky se párují se slovy přepisu přes difflib).
7. **Náhledy:** `nastroje/nahled.sh dil-XX-yt out/nahled.png 1.0 8.0 14.0 …` → podívej se (Read) a oprav. Krátký klip:
   `cd vizual3d && OD=0 DO=19.5 node render.js plan dil-XX-yt out/ukazka.mp4`.
8. **Render** (na pozadí, ~15 min/verzi v cloudu): `cd vizual3d && node render.js plan dil-XX-yt out/dil-XX-yt.mp4`
   a totéž pro `-tt`. Doma na PC s grafikou `GPU=1` (výrazně rychlejší). Kontrola: ffprobe délka + pás snímků.
9. **Thumbnail:** `python3 nastroje/thumbnail.py --dil N --radky "…|…" --zluty "…" [--mince 1] [--razitko "…"]`.
10. **Popisky:** YT = název + popis (ceník, A/B, výzva na zvíře, #shorts #útulek #pejsek #animace #utulekuferdy);
    TT/IG = stejný text bez slova YouTube („odkaz v profilu“), na TT `#fyp` místo `#reels`. Po zveřejnění připnout
    komentář „Hlasujte A nebo B 👇“. Ulož `zverejneno` (video ID, čas) do `dil-XX-strih.json`.

## Ceník v každém dílu
Uživatel chce v **každém dílu** připomenout ceník (lajk 10 · komentář 50 · sdílení 100 · sledování 200). Používá se
**hlas z dílu 1** (replika `cenik`: `"nahravka": "hra/audio/dil-01/raw.mp3", "prepis": "hra/audio/dil-01/prepis.json", "od": 20.0, "do": 26.65`)
+ HUD `cenik` (karty), záběr `vnitrek/cenik`, zařadit **těsně před hlasování**. Vzor: `hra/dily/dil-02-strih.json`.
Kasa ve videu se odečítá **průběžně** (HUD `odecet` u slova, se štítkem „−X Kč popis“), ne najednou.

## Střihový plán (dil-XX-strih.json) – co umí
- `repliky`: id → {od, do (v raw nahrávce), kdo: honza|starosta, text (přesně jak má být v titulcích)}.
- `verze`: yt/tt = pořadí replik a pauz (`{"pauza": 1.3, "zvuk": "stek"}`, `{"pauza": 3.2, "konec": true}`).
- `zabery`: {od_repliky | od_pauzy, scena: venku|vnitrek, akce, zacit_driv}. Akce venku: `intro, ferda, starosta, odchod`;
  uvnitř: `rozpad, cenik, volny`. Nové akce se přidávají do `planPose()` ve `scene.js`/`vnitrek.js`.
- `hud`: `banner` (háček), `mince` (1 Kč + razítko, `slovo` = spouštěcí slovo), `panel` (STAV ÚTULKU), `cenik`
  (karty podle slov), `ab` (karty A/B), `konec` (závěrečná karta HLASUJ A/B). Pusa postav jede podle hlasitosti nahrávky.

## Účty a náklady
- ElevenLabs konektor je na **druhém účtu (Starter)**. Na prvním visí omylem faktura za Creator – nepoužívat.
  Řeč ~170 kreditů / 12 s, SFX ~17 kreditů. Generování si uživatel dělá většinou sám.
- vidIQ: 5 kreditů za statistiky/komentáře; zbytečně nevolat.
- Render v cloudu ~2–3 snímky/s. Plně automatické díly poběží v cloudu (připojení PC vyžaduje potvrzení).

## Stav
- **Díl 1** venku 8. 12. 2026 ~16:49 UTC: YouTube `EEVa94cUHRM`. Volba: **A = opravit střechu, B = nové klece**.
  Uzávěrka ~10. 12. 16:50 UTC. Stav hry: kasa 0, stavby budova 1 / klece 1 / výběh 1 / veterina 0, jen Ferda.
- Další kroky: díl 2 (statistiky → kasa.py → scénář), automatizace (naplánovaná úloha po uzávěrce),
  případně render na uživatelově PC (Node, ffmpeg, Playwright, Remote Control v aplikaci Claude).
