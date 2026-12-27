---
name: utulek-dil
description: Výroba dílu animovaného seriálu „Útulek U Ferdy“ (@utulekuferdy) – sběr statistik, výpočet hry (kasa.py), scénář pro ElevenLabs, střih nahrávky, 3D render (three.js), titulky, hudba, thumbnail a popisky. Použij při jakékoli práci na dílech, postavách, scénách, hlasu nebo automatizaci tohoto projektu.
---
# Útulek U Ferdy – jak se dělá díl
Uživatel komunikuje **česky a hovorově** (tykání, „visco“, „xd“, sprostá slova jsou normální). Odpovídej stejně česky,
stručně a lidsky. Chce, aby se věci **prostě udělaly** (bez zbytečného ptaní), ale u velkých změn vzhledu
**nejdřív náhled jako obrázek** (pás snímků z různých scén) a teprve po schválení dlouhý render.
**Před změnou vzhledu se podívej (Read) na obrázky v `reference/aktualni/`** – tak útulek vypadá TEĎ.

## Koncept (rozhodnuto, neměnit bez ptaní)
- Honza koupil rozpadlý útulek za **1 Kč**. Diváci platí do **kasy**: lajk 10 Kč, komentář 50, sdílení 100, follow/odběr 200.
- Každý díl končí volbou **A/B**. Hlasy ze všech platforem, **všechny stejná váha** (YouTube NE 2×).
  **Jeden hlas na člověka**; kdo napíše A i B („a i b“, „B i A“, „A ještě B“), ten hlas neplatí. Komentáře se do kasy
  počítají taky **jeden na člověka** (duplicity a odpovědi kanálu pryč).
- **Zvířata jen z YouTube komentářů** („jaké zvíře bys chtěl bejt“), los podle volných míst v klecích.
  Uživatel **nechce moc nováčků** (spíš 4–5 za díl, ne 9). Může zvíře přidat **natvrdo** (i z TT/IG – `zvirata_navic`)
  nebo někoho vyřadit / vybrat ručně (`nova_zvirata` seznam). Rád dává zvířata „na památku“ (lidem umřela) – ve videu vřele zmínit.
- **Zlatá kost VYPNUTÁ**. Uzávěrka = až uživatel pošle statistiky (pružně, cca 2 dny).
- Vyprávění v 1. osobě (Honza), délka **~60–70 s** (max cca 80), háček v prvních 2 s.
- Dvě verze videa **yt** a **tt** (TT i IG) – liší se jen výzvou; v TT/IG verzi **nikdy nahlas „YouTube“**.
- **NIKDY neříkej/nepiš „kotce“** – divákům vždy **„klece“** (případně „pelíšky“). `kotce` je jen interní klíč v kódu.
- **Ceník v každém dílu** těsně před hlasováním (hlas z dílu 1, viz níže).
- **Kasa se ve videu odečítá průběžně** (u slova, štítek „−X Kč popis“), ne najednou.
- Ceny si uživatel rád zdražuje („ať to není moc levné“: podlaha 36 000, zdi 60 000, okna 20 000) – nebát se zdražit.
  Nechce v kase hromadu peněz – buď dokoupit něco navíc, nebo šetřit na velký cíl **koně/stáj** (opakovaný vtip).
- Hlasování: kombinace „velká věc“ vs „obyčejná věc“ (např. krb vs pelíšky). Nápady v rezervě: terárium (želvy),
  voliéra (papoušci), akvárium, veterina 30 000, další klece 82 000, větší výběh 38 000, Budova 5 (malování) 74 000,
  vánoční stromeček/dárky, nová světla (žárovka bliká), automatické krmítko, nová bouda pro Ferdu.

## Postavy (obrázky v `reference/` a `reference/aktualni/`)
- **Honza** – vzhled **I** (`HONZA_VARIANTY.I`, výchozí): oranžová mikina s klokankou a bílými tkaničkami, modrý kulich
  s bílým lemem a bambulí, hnědé vlasy, modré džíny, bílé boty, opasek s nářadím. Hlas ElevenLabs **Josef** `RxVyXZsJK1kay0fTKgd2`.
  V klidu stojí a dýchá, gestikuluje jen když mluví. Postavy nesmí „jezdit s kamerou“.
- **Ferda** – maskot, starý hnědý pes, 14 let, **černá páska přes oko**, šedý čumák, červený obojek, jazyk venku.
  **Bydlí v boudě venku** (ne v kleci). **V každém dílu něco provede**: ukradl kladivo (d2), zablátil novou podlahu (d3),
  vyhrabal díru, do které shodil starostu (d4), rozházel Paťovi zametené smetí (d5).
- **Starosta** – opakovaný gag, je proti, **vždy na konci trapas**: kladivo (d2), omítka na hlavu (d3), spadl do díry (d4),
  Paťo mu vylil kýbl na nové boty (d5), hasičák mu vystříkl pěnu do obličeje – „byl prošlej“ (d6).
  Rekvizitu, se kterou gag dělá, musí být **jasně vidět v ruce už před pointou** (u hasičáku to uživateli chybělo). Obtloustlý, šedý oblek, trikolóra, pleš s šedým věnečkem, knír, desky.
  Hlas **Honza Bílek** `kOWmvbNszhdJeaeyEzJB`. Formát: nadávka zakončená přerušením „—“ → pauza s efektem → krátká uražená pointa.
- **Paťo – uklízeč** (od dílu 5, skutečný divák z IG, Slovák): **hnědá kožešinová ušanka** s chlupatým lemem a klapkami,
  **BEZ kukly přes obličej** (výslovně ne), tmavá zimní bunda s kožešinovým límcem a zipem, šedé tepláky, černé rukavice
  a boty, koště v pravé ruce, modrý kýbl s mopem. **Nemluví.** Plat **2 000 Kč/díl** (`stav.personal`, kasa.py strhává sám).
  `postavPata()` / `postavKybl()` v `kit.js`; uvnitř je vidět, když `stav.personal` neprázdné (nebo od záběru `pato`).
- **Zvířata od diváků**: jmenovka nad klecí (`@jméno`; s přezdívkou dvouřádková: PŘEZDÍVKA červeně + @nick).
  **Každé vypadá jinak**, **žádný pes jako Ferda**. Vzhledy konkrétních zvířat v `VZHLEDY` (`kit.js`): jorkšír Tomas
  (stříbrné tělo, rezavá hlava/hruď/nohy, mašle), jezevčík (nízký dlouhý), ovčák Attila (černé sedlo, delší čumák),
  oranžová kočka, modrá kočka, Štěňátko (malé krémové), pes Kubiho (bílý s černými fleky). Zajíc Patrik Kapustička je
  hnědý s hlávkou kapusty. Modely: pes, kočka (spí), králík, morče, křeček, surikata, fretka, fenek.

## Útulek teď (stav po dílu 4 = vzhled v dílu 5)
- `hra/stav.json` (kopie `vizual3d/stav/po-dilu-04.json`): **kasa 105 740 Kč**, stavby **klece 3, výběh 2, veterina 0, budova 4**.
- **Venku**: střecha opravená (budova≥2), **nová okna s bílým rámem a čistá omítka** (≥4). Vpravo od budovy **VÝBĚH**
  (ohrada, boudička, tunel, míček, cedulka; od výběhu 2), psi/králíci/fretka v něm běhají. Ferdova bouda vlevo.
- **Uvnitř**: nová čistá podlaha (≥3), **opravené zdi** (≥4 – žádné cihly/plíseň/zatlučené okno), žárovka. **12 klecí**:
  6 užších u zadní zdi, 3 u levé, 3 u pravé (boční odsazené od rohů, aby šla otevřít dvířka – uživatel na to upozornil).
  Počet klecí = úroveň×4 (max 12 zatím naprogramováno – pro klece 4 bude potřeba nové rozmístění). Psi mají vlastní klec,
  malá zvířata se dělí (max 4). Nováčci dílu jdou do prostředních klecí vzadu. Pytle granulí vpředu vlevo.
  Žádná klec nesmí zůstat prázdná, klece se nesmí překrývat.
- **Obyvatelé (24 + Ferda)**: d1: kočky @lenkaslezakova3136, @studio_kammi4573, králík @KlaudiaBestSMP, psi @Martin-n6x4p
  a Patrik @LOSThamster11 (🇸🇰 vlajka se znakem), fenek @ValenCzech · d2: zajíc Patrik Kapustička @tmatias250 (z TT),
  oranžová kočka @a_eberhartovaaa (přítelkyně autora), jorkšír Tomas @kukirin_driver (na památku), křeček Aleš,
  králík Ráš, jezevčík @SamuelZuskin, surikata @janamacikova7541, morče Bublina · d3: ovčák Attila @SKJundrov20,
  fretka Lili @MoniHr-k4p, křeček Lumpík @Lucie-n7j (na památku), modrá kočka @radekvejda137 · d4: Štěňátko @gubby-gu,
  křeček @stanislavpruzinec4071, králík Affi @laurielka_1, pes @Kubi_cola, morče Midy @Adax775.
- Nesplněná přání: **koně** (nejvíc), želvy/ještěrky/hadi, papoušci/andulky, rybičky, tygr/panda/lev, kapybara.

## Historie dílů
| díl | YouTube | volba → výsledek | kasa po dílu |
|---|---|---|---|
| 1 | `EEVa94cUHRM` | A střecha / B klece → **střecha** 95 % | 1 080 |
| 2 | `Cz7wKAkRS6w` | A nové klece / B podlaha → **klece** 53 % (+podlaha navíc) | 74 520 |
| 3 | `QnuxOakpcV0` | A další klece / B výběh → **výběh** 84 % (+4 klece navíc) | 116 790 |
| 4 | `38p-K7M5koI` | A opravit zdi / B terárium → **zdi** 75 % (+okna, +Paťo) | 105 740 |
| 5 | doplnit ID | **A krb 🔥 (40 000) / B nové pelíšky a deky (12 000)** – čeká na hlasy | |
Projekty `krb` a `pelisky` jsou v `hra/pravidla.json`, **vizuál ještě není** – při výhře dodělat (krb v rohu s ohněm a
Ferda u něj spí / nové barevné deky a pelíšky ve všech klecích). Scénáře `hra/scenare/dil-0X.md`, popisky `hra/popisky/`.
Čísla minule: YT 410 odběratelů, TT 744 sledujících, IG 175 sledujících. TikTok: d2/d3 ~8–10 tis. zhl., d4 jen 319
(doporučeno dávat TT odpoledne 16–18 h). YouTube roste (d4 ~6 tis. zhl.), diváci jen ~20 % z ČR.

## Soubory
- `hra/pravidla.json` (ceny, druhy, projekty; `ceny_urovni` = ruční ceny úrovní staveb), `hra/stav.json`, `nastroje/kasa.py`.
- `hra/dily/dil-XX.json` – vstup hry · `dil-XX-strih.json` – střih · `hra/komentare/dil-XX-yt.csv` (autor,text), `-tt.csv`, `-ig.txt`
- `hra/audio/dil-XX/raw.mp3, prepis.json, stopa-*.wav`, `hra/audio/efekty/stek.mp3`
- `vizual3d/`: `kit.js` (postavy, zvířata, VZHLEDY, Paťo), `scene.js` (venku), `vnitrek.js` (uvnitř), `atelier.js`
  (postava na pozadí: `?scena=atelier&pato=1`, `&ferda=1`), `plan.js`, `hudplan.js`, `hud.js`, `render.js`, `stav/po-dilu-XX.json`.
- `nastroje/strih.py`, `prepis.py`, `yt_komentare.py`, `nahled.sh`, `thumbnail.py`, `hudba.py` (hlasitost 0.19).
- Výstupy (nejsou v gitu): `vizual3d/out/dil-XX-{yt,tt}.mp4`, `thumbnail-dil-XX.png`.

## Postup výroby dílu
1. **Statistiky – bez vidIQ (od dílu 7):**
   - **TikTok:** `python3 nastroje/tt_komentare.py --seznam` (ID + čísla posledních videí) a
     `python3 nastroje/tt_komentare.py VIDEO_ID hra/komentare/dil-XX-tt.csv` (lajky, komentáře, sdílení, uložení + všechny
     komentáře do CSV). Bez přihlášení, potřebuje `pip install "yt-dlp[default,curl-cffi]"`. Odpovědi pod komentáři nestahuje.
   - **YouTube:** `python3 nastroje/yt_api.py videa` a `python3 nastroje/yt_api.py VIDEO_ID hra/komentare/dil-XX-yt.csv`
     (YouTube Data API v3, klíč jako network secret pro www.googleapis.com / hlavička X-Goog-Api-Key). Scraping (yt-dlp,
     youtube-comment-downloader) z cloudu nejde – YouTube chce „nejsem robot“. Sdílení a přírůstek odběratelů za video dá jen Studio.
   - **Instagram:** z cloudu blokovaný (429); jen přes Instagram Graph API (profesionální účet + FB stránka + Meta app),
     jinak screeny/video komentářů od uživatele.
   Starý postup přes vidIQ (když je potřeba):
1. **Statistiky.** Uživatel nechce posílat screeny všeho – **co jde, stáhni sám přes vidIQ** (free 150 kreditů/měs.,
   obnova 1. v měsíci, 5 za volání; `vidiq_balance`): `vidiq_channel_videos @UtulekUFerdy short` (ID, lajky, komentáře),
   `vidiq_video_comments videoId order=time maxResult=100` + stránkování, pak
   `python3 nastroje/yt_komentare.py VIDEO_ID hra/komentare/dil-XX-yt.csv` (vytáhne z přepisu konverzace),
   `vidiq_tiktok_profile_videos utulekuferdy` (TT lajky/komentáře/sdílení), `vidiq_tiktok_profile utulekuferdy` (sledující).
   Od uživatele: YT odběratelé + sdílení (YT Studio), IG čísla (lajky, komentáře, reposty+sdílení, sledující) a **textový
   soubor s komentáři TT/IG** zkopírovanými z appky. Sledující/odběratelé se do kasy počítají jako **přírůstek** od minula.
2. **Hra:** `hra/dily/dil-XX.json` (statistiky, `hlasovani.moznosti` + `hlasy` po platformách, `komentare.youtube` pro los,
   `nakupy`, `vydaje` [{popis, castka}], `zvirata_navic`, `nova_zvirata` "auto"/seznam, `personal`).
   `python3 nastroje/kasa.py dil hra/dily/dil-XX.json --zkouska` → ukaž uživateli (příjem po platformách, výsledek,
   nováčci, kasa) → naostro bez `--zkouska` (oprava `--znovu`) → `cp hra/stav.json vizual3d/stav/po-dilu-XX.json`.
3. **Scénář** `hra/scenare/dil-XX.md`: částka + „Děkuju!“ → výsledek hlasování → oprava (ukázat!) → nováčci (rychle,
   1–2 dostanou vlastní moment) → gag Ferdy → přání „na ty zatím šetříme“ → starosta + trapas → ceník → nová volba →
   výzva yt/tt → pointa k Ferdovi. Hovorově („bejt“, „novej“). **Uživatel škrtá zbytečné hlášky – piš úsporně.**
4. **Text pro ElevenLabs** jako bloky bez čísel/pokynů: Honza celý, kolem yt/tt alternativ řádky `.........`;
   starosta zvlášť (nahrává se na konec), pointa po přerušení oddělená `.........`. Uživatel nahraje sám (v4, stab 50,
   sim 75) a pošle **jedno mp3**.
5. **Přepis:** `python3 nastroje/prepis.py hra/audio/dil-XX/raw.mp3 hra/audio/dil-XX/prepis.json` (faster-whisper small).
6. **Střih** `dil-XX-strih.json` (vzor `dil-06-strih.json`): repliky od/do podle časů slov, `zkratit_pauzy: 0.22`
   (**výčet jmen nováčků s `"zkratit_pauzy": false`** – uživateli vadilo, že jména byla useknutá/„cutlá“),
   případně `tempo: 1.07`, verze yt/tt (pauzy se zvukem `bum`/`plesk`/`splach` spouští gagy), `prichody`, záběry, hud.
   `python3 nastroje/strih.py hra/dily/dil-XX-strih.json`.
7. **Náhledy** `cd vizual3d && bash ../nastroje/nahled.sh dil-XX-yt out/n.png 5.5 13 22 …` → Read → opravit → poslat
   uživateli obrázky. Kontroluj: klece se nepřekrývají, nic není prázdné, kamera ukazuje o čem se mluví.
8. **Render** na pozadí (~25 min obě verze): `node render.js plan dil-XX-yt out/dil-XX-yt.mp4` a `-tt`. Kontrola ffprobe + pás snímků.
9. **Thumbnail** `python3 nastroje/thumbnail.py --dil N [--scena vnitrek] --query "plan=dil-XX-yt&zaber=Z" --cas T
   --radky "…|…" --zluty "…" --kamera="x,y,z,lx,ly,lz"` (záporná čísla jen v `--kamera=`). Text = trapas/novinka dílu.
10. **Popisky** – uživateli je **vždy pošli přímo v chatu jako bloky na zkopírování** (YT název, YT popis, TT+IG jeden společný popis s `#fyp #reels`, připnutý komentář); kopie do `hra/popisky/dil-XX.md` (YT název+popis, TT/IG bez „YouTube“, `#fyp` vs `#reels`, připnutý komentář).
    Pošli video+obálku+popisky. Vždy commit + push (stop hook to vyžaduje).

## Akce scén (střihový plán)
Venku (`scene.js`): `intro, ferda, starosta, odchod, kasa, strecha, kladivo, vybeh` (zvířata běhají, Ferda hrabe),
`diru` (starosta ve výběhu, Ferda ho šťouchne do díry na pauze `bum`), `zahrab`, `okna`.
Uvnitř (`vnitrek.js`): `rozpad, cenik, hlasovani, prani, volny, najemnici` (nováčci naskakují podle `prichody`, kamera
k jejich kleci, Honza/Ferda skrytí), `granule, klece, blato, omitka` (pauza `bum`), `tlapky, zdi, pato` (pauza `plesk`
= Ferda proběhne smetím), `pato2, kybl` (pauza `splach`).
HUD: `penize` (+`zacatek` = kasa před dílem), `odecet`, `vyhra`, `panel` (+`zmena`), `napis`, `prani` (+razítko),
`cenik`, `ab`, `konec`, `zvuk`. Efekty: pop, cink, whoosh, stek (mp3), razitko, trpyt, fanfara, bum, plesk, splach.

## Ceník v každém dílu
Replika `cenik`: `"nahravka": "hra/audio/dil-01/raw.mp3", "prepis": "hra/audio/dil-01/prepis.json", "od": 20.0, "do": 26.65`,
HUD `cenik` (zkopírovat z `dil-05-strih.json`), záběr `vnitrek/cenik`, těsně před hlasováním.

## Účty
- YouTube **@UtulekUFerdy** (`UCv48cDL2wOdABrUxCooCRPA`), TikTok **@utulekuferdy**, Instagram **utulekuferdy**, FB stránka.
- ElevenLabs konektor je na druhém účtu (Starter); první účet nepoužívat. Hlasy nahrává uživatel sám.
- vidIQ: free plán – šetřit (díl ~25 kreditů jen YT+TT). TT/IG účty do vidIQ připojené nejsou.
- Větev `claude/confident-hawking-c54ovd`, každou změnu commit + push.

## Přepis konverzace (díly 1–5)
`poznamky/konverzace-dil-1-5.md` (čitelné, bez obrázků) a `poznamky/konverzace-dil-1-5.jsonl.gz` (úplný záznam bez obrázků) – když je potřeba dohledat, co se kdy rozhodlo.

## Referenční obrázky (`reference/aktualni/`)
`01-venku-budova-po-dilu-04` (budova s novými okny, výběh, bouda), `02-vnitrek-shora-12-klici`, `03–05-klece-*`
(zadní, levá, pravá zeď s obyvateli), `06-vnitrek-honza-pato-ferda`, `07-vybeh`, `08-pato-uklizec`, `09-honza-ferda`,
`10-thumbnail-dil-05`, snímky gagů `dil03-*`, `dil04-*`, `dil05-*`. Starší (díl 1, rozbitý útulek) přímo v `reference/`.
Nový snímek: `cd vizual3d && VW=1600 VH=1000 node render.js still out/x.png 2 "scena=vnitrek&stav=po-dilu-XX&bezhud=1&bezpostav=1&w=1600&h=1000&kamera=0,16,16,0,0,-0.5"`.
