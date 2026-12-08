# 🐾 Útulek za 1 Kč – pravidla hry

Hlavní hrdina koupil zničený útulek za 1 Kč. Diváci ho svými lajky, komentáři, sdíleními a followy
financují a v komentářích rozhodují, co se postaví a kdo se do útulku nastěhuje.

Všechna čísla jsou v [`hra/pravidla.json`](hra/pravidla.json), takže se dají kdykoli změnit.
Počítá je skript [`nastroje/kasa.py`](nastroje/kasa.py) (návod dole).
Ceny jsou **herní**, jen orientačně podle reality. Kdyby se ve videu uváděly jako skutečné, je potřeba je ověřit.

---

## 1. Kasa: kolik co vydělá

| Akce | Do kasy |
|---|---|
| ❤️ Lajk | 10 Kč |
| 💬 Komentář | 50 Kč |
| 🔁 Sdílení | 100 Kč |
| ➕ Follow | 200 Kč |

- **Počítají se všechny platformy dohromady** (TikTok, YouTube, Instagram, Facebook).
- **Uzávěrka je 48 hodin** po zveřejnění dílu. Co přijde potom, se už nepočítá. Kasa tak nebobtná donekonečna a lidi mají důvod reagovat hned.
- Pojistka proti moc velkým číslům: `nasobic_prijmu` v pravidlech (např. 0.5 = všechno za polovic). Měnit jen výjimečně a ve videu to vysvětlit („inflace!“).

## 2. Hlasování A / B

- Na konci každého dílu jsou dvě karty, **A** a **B**. Každá je stavba nebo projekt z ceníku.
- **Každý hlas má stejnou váhu** na všech platformách (YouTube, TikTok, Instagram, Facebook).
- Jeden účet má jeden hlas a platí jeho první hlasovací komentář.
- **Co se počítá jako hlas:** komentář, který **začíná** „A“ nebo „B“ (např. „A“, „B 🐶“, „A jsem morče!“), nebo „áčko“ / „béčko“.
  Malé „a“ na začátku věty („a to je dobrý video“) se nepočítá, protože je to spojka. Samotné „a“ se počítá.
- **Remíza:** rozhoduje YouTube. Když je remíza i tam, rozhodne Ferda (los).
- Další díl začíná výsledkem: „**62 % z vás chtělo střechu!**“ (procenta jsou vážená).

## 3. Kde se vezmou peníze na víc věcí

Vítězná volba se postaví vždy, pokud na ni jsou peníze. Když zbývají peníze navíc, **může autor dokoupit
další věci** (v souboru dílu `"nakupy"`). Ve videu to stačí ukázat jako „a za zbytek jsme koupili…“.
Když peníze nestačí, stavba se **staví postupně**: platí se z kasy, dokud není zaplacená. Ve videu se ukáže
ukazatel „Střecha: 120 000 / 180 000 Kč“.

## 4. Stavby (ukazatele x/10)

| Stavba | Co dělá |
|---|---|
| **Klece** | kapacita +4 místa za úroveň (pes = 1 místo, kočka 0,5, králík a morče 0,25, křeček 0,1). Ferda bydlí ve své boudě před útulkem a místo nezabírá. |
| **Výběh** | větší zvířata potřebují vyšší úroveň (kůň 4, lev 6, žirafa 7, slon 8) |
| **Veterina** | provoz zvířat -3 % za úroveň, nemoci levnější |
| **Budova** | bouřky a vytopení levnější o 8 % za úroveň |

Každá úroveň je o 60 % dražší než předchozí. **Úrovně 6–10 jdou jen se Sousedním pozemkem.**

| Úroveň | Klece | Výběh | Veterina | Budova |
|---|---|---|---|---|
| 1 | 20 000 Kč | 15 000 Kč | 30 000 Kč | 25 000 Kč |
| 2 | 32 000 Kč | 24 000 Kč | 48 000 Kč | 40 000 Kč |
| 3 | 51 000 Kč | 38 000 Kč | 77 000 Kč | 64 000 Kč |
| 4 | 82 000 Kč | 61 000 Kč | 120 000 Kč | 100 000 Kč |
| 5 | 130 000 Kč | 98 000 Kč | 200 000 Kč | 160 000 Kč |
| 6 | 210 000 Kč | 160 000 Kč | 310 000 Kč | 260 000 Kč |
| 7 | 340 000 Kč | 250 000 Kč | 500 000 Kč | 420 000 Kč |
| 8 | 540 000 Kč | 400 000 Kč | 810 000 Kč | 670 000 Kč |
| 9 | 860 000 Kč | 640 000 Kč | 1 300 000 Kč | 1 050 000 Kč |
| 10 | 1 350 000 Kč | 1 050 000 Kč | 2 050 000 Kč | 1 700 000 Kč |

**Všechny stavby na 10/10 stojí celkem 16 285 000 Kč.**

Pátý ukazatel **Obyvatelé** ukazuje, jak je útulek plný (obsazená místa / kapacita).

**Start (Díl 1):** Klece 1, Výběh 1, Veterina 0, Budova 1, kasa 0 Kč, jediný obyvatel je **Ferda**
(pes, 14 let, slepý na jedno oko, nejrychlejší pes v okrese, nikdy se neadoptuje).

## 5. Projekty (jednorázové, velké cíle)

| Projekt | Cena | Co dělá |
|---|---|---|
| Terárium | 120 000 Kč | ubytování pro plazy (10) |
| Voliéra | 180 000 Kč | ubytování pro ptáky (15) |
| Akvárium | 250 000 Kč | ubytování pro ryby (40) |
| Stáj | 400 000 Kč | koza, prase, osel, kůň (8) |
| Kočičí kavárna | 1 500 000 Kč | +3 000 Kč do kasy každý díl |
| Sousední pozemek | 2 500 000 Kč | odemyká úrovně 6–10 všech staveb |
| Pavilon opic | 5 000 000 Kč | opice (8) |
| Bazén tučňáků | 9 000 000 Kč | tučňáci (10) |
| Pavilon šelem | 12 000 000 Kč | lvi (3) |
| Žirafí výběh | 20 000 000 Kč | žirafy (3) |
| Pavilon slonů | 40 000 000 Kč | sloni (2) |

Exotika je cíl „z útulku ZOO“. Když se série rozjede a peněz bude hodně, je pořád za co utrácet.

## 6. Zvířata z komentářů („jaké zvíře bys byl ty?“)

> 🎬 Ve videu: *„Chceš bydlet v útulku? Napiš **na YouTube**, jaké zvíře bys byl!“*

- **Zvířata se berou jen z komentářů na YouTube.** Kasa a hlasování A/B jdou ze všech platforem,
  ale „nastěhovat se“ jde jen přes YouTube. Kdo se chce vidět ve videu, přijde na YouTube.
  (Navíc TikTok a Instagram jména autorů komentářů automaticky nedávají.)
- Skript z komentářů vytáhne přání (např. „jsem morče“ → morče). Každý divák má jedno přání (první komentář se zvířetem).
- **Počet nových zvířat za díl není omezený** – nastěhuje se tolik zvířat, kolik je **volných míst v klecích** a kolik unese kasa
  (vstupní prohlídka). Vybírají se **losem** ze všech přání do uzávěrky a jmenují se podle přezdívky diváka (např. morče @pepa_23).
  Kdo už v útulku bydlí, znovu se nelosuje. Ve videu: 2–3 nováčci dostanou vlastní scénku, ostatní proběhnou rychlou montáží jmenovek.
- Zvíře se nastěhuje jen když:
  1. má kde bydlet (pes, kočka, králík, morče, křeček, fretka jdou do klecí, ostatní potřebují projekt),
  2. je volné místo,
  3. výběh má potřebnou úroveň,
  4. v kase jsou peníze na **vstupní prohlídku** (čip, očkování).
- Když to nejde, los jde na dalšího. Nesplněná přání jsou dobrý háček do videa:
  „@dan chce být lev… ale na Pavilon šelem potřebujeme 12 milionů.“

| Zvíře | Vstup | Provoz za díl | Potřebuje |
|---|---|---|---|
| pes | 1 500 Kč | 500 Kč | klece, 1 místo |
| kočka | 1 500 Kč | 350 Kč | klece, 0,5 místa |
| králík | 800 Kč | 120 Kč | klece, 0,25 |
| morče | 600 Kč | 80 Kč | klece, 0,25 |
| křeček | 400 Kč | 40 Kč | klece, 0,1 |
| fretka | 800 Kč | 150 Kč | klece, 0,25 |
| papoušek | 1 000 Kč | 150 Kč | voliéra |
| had, želva | 1 000 / 800 Kč | 100 / 80 Kč | terárium |
| ryba | 200 Kč | 15 Kč | akvárium |
| koza, prase, osel | 2 000–5 000 Kč | 300–1 200 Kč | stáj |
| kůň | 10 000 Kč | 2 500 Kč | stáj (2 místa), výběh 4 |
| opice | 30 000 Kč | 4 000 Kč | pavilon opic |
| tučňák | 40 000 Kč | 3 000 Kč | bazén tučňáků |
| lev | 150 000 Kč | 20 000 Kč | pavilon šelem, výběh 6 |
| žirafa | 200 000 Kč | 25 000 Kč | žirafí výběh, výběh 7 |
| slon | 500 000 Kč | 50 000 Kč | pavilon slonů, výběh 8 |

## 6b. 🦴 Zlatá kost

> ⏸️ **Zatím vypnuto** (`"zlata_kost_zapnuta": false` v `hra/pravidla.json`). Zapne se přepnutím na `true`.

> 🎬 Ve videu: *„A zlatou kost tento díl vyhrává… @pepa_23!“*

- Každý díl se vylosuje **jeden komentující z YouTube** (kdokoli, kdo do uzávěrky napsal komentář, i bez přání).
- Co výherce dostane:
  - **Už bydlí v útulku** → jeho zvíře je **hvězdou dílu**: vlastní scénka a dárek (nový pelíšek, hračka…).
  - **Nebydlí, ale napsal přání** → **nastěhuje se přednostně a zdarma** (nezapočítává se do limitu 3 zvířat).
  - **Jeho zvíře zatím nejde** (třeba žirafa bez žirafího výběhu) → pozdrav ve videu a slib („jednou tu budeš!“).
  - **Nenapsal přání** → pozdrav ve videu: „Napiš, jaké zvíře bys byl, a příště se nastěhuješ!“
- Losuje se spravedlivě a opakovatelně (stejný díl = stejný výsledek). Dá se i zadat ručně.
- Svůj vlastní kanál dej do `vylouceni_autori` v pravidlech, ať nevyhráváš sám sobě.

## 7. Provoz: peníze, které každý díl zmizí

- **Fixní provoz 2 000 Kč za díl** (energie, voda, nájem).
- **Plus provoz každého zvířete** (tabulka výše), mínus sleva veteriny.
- Čím víc zvířat, tím dražší útulek. Proto zvířata z komentářů nejsou zadarmo.
- Kdo dostane útulek do mínusu, má **dluh**. Žádný game over, ale příběh („starosta se zase směje…“).

## 8. Adopce

- Zvíře může najít domov: odejde, uvolní místo a do kasy přijde poplatek **1 500 Kč**.
- Ferda se nikdy neadoptuje.
- Zvířata diváků adoptovat jen výjimečně a s pompou („@pepa_23 našel rodinu!“). Lidi chtějí svoje zvíře v útulku vidět.

## 9. Pohromy

Zhruba každý třetí díl (`python3 nastroje/kasa.py pohroma`), nebo kdykoli to potřebuje příběh:

| Pohroma | Cena | Zmírní |
|---|---|---|
| Bouřka strhla plot | 30 000 Kč | Budova (-8 %/úroveň) |
| Vytopení | 45 000 Kč | Budova |
| Nemoc v útulku | 1 500 Kč × počet zvířat | Veterina |
| Kontrola a pokuta | 20 000 Kč | – |
| Pes překousal kabel | 8 000 Kč | – |
| Krtci zničili výběh | 12 000 Kč | Výběh |
| Zloděj vybral kasu | 10 % kasy | – |

## 10. Pořadí výpočtu jednoho dílu

1. Příjem ze všech platforem (+ kočičí kavárna)
2. Vyhodnocení hlasování → vítěz jde do stavby
3. Nákupy navíc (rozhodnutí autora)
4. Provoz
5. Pohromy
6. Adopce
7. Zlatá kost a nastěhování nových zvířat (jen z YouTube)
8. Platby staveb (v pořadí, dokud jsou peníze)

---

## Jak používat skript

Stačí Python 3, nic se neinstaluje. Spouštět z kořene repa.

```bash
python3 nastroje/kasa.py init                  # nová hra (hra/stav.json)
python3 nastroje/kasa.py stav                  # aktuální kasa a ukazatele
python3 nastroje/kasa.py cenik                 # ceník staveb a projektů
python3 nastroje/kasa.py hlasy komentare.txt --platforma yt   # spočítá A/B + přání zvířat
python3 nastroje/kasa.py pohroma               # navrhne náhodnou pohromu
python3 nastroje/kasa.py dil hra/dily/dil-01.json --zkouska   # jen spočítat
python3 nastroje/kasa.py dil hra/dily/dil-01.json             # započítat a uložit
python3 nastroje/kasa.py dil hra/dily/dil-01.json --znovu     # opravit už započítaný díl
```

**Postup po každém dílu (48 h po zveřejnění):**
1. Zkopíruj `hra/dily/priklad-dil-01.json` jako `hra/dily/dil-XX.json`.
2. Opiš statistiky z TikTok Studia, YouTube Studia a Meta Business Suite (lajky, komentáře, sdílení, noví sledující **za díl**).
3. Hlasy: komentáře ulož do souborů v `hra/komentare/` (`.txt` po řádcích, `.csv` se sloupci `autor,text`, nebo `.json`)
   a odkaž je v `"soubory"`, nebo počty zapiš rovnou do `"hlasy"`.
4. Zvířata a zlatá kost se losují samy z komentářů na YouTube (`"nova_zvirata": "auto"`, `"zlata_kost": "auto"`).
   Doplň případně `nakupy`, `pohromy`, `adopce`.
5. `python3 nastroje/kasa.py dil hra/dily/dil-XX.json`. Výsledek se uloží do `hra/vystup/dil-XX.json`
   (kasa, procenta hlasování, ukazatele). Z toho se kreslí HUD v dalším dílu.

**YouTube automaticky:** s klíčem k YouTube Data API v3 (proměnná `YOUTUBE_API_KEY`)
`python3 nastroje/kasa.py youtube VIDEO_ID --vystup hra/komentare/dil-01-yt.json` stáhne komentáře do uzávěrky.
Sdílení a nové odběratele API neukáže, ty se opisují ze Studia.
Komentáře z TikToku, Instagramu a Facebooku zatím ručně (zkusím je časem stahovat přes vidIQ connector).
