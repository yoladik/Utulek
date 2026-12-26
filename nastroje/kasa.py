#!/usr/bin/env python3
"""Útulek za 1 Kč – počítadlo kasy, hlasů a stavu útulku.

Použití (z kořene repa):
  python3 nastroje/kasa.py init                      # založí hra/stav.json podle pravidel
  python3 nastroje/kasa.py stav                      # vypíše aktuální stav útulku
  python3 nastroje/kasa.py cenik [--markdown]        # ceny staveb po úrovních a projektů
  python3 nastroje/kasa.py hlasy SOUBOR... [--platforma yt]   # spočítá A/B a přání zvířat z komentářů
  python3 nastroje/kasa.py dil hra/dily/dil-01.json [--zkouska] [--znovu]
  python3 nastroje/kasa.py pohroma [--seed N]        # navrhne náhodnou pohromu
  python3 nastroje/kasa.py youtube VIDEO_ID [--vystup soubor.json]   # stáhne statistiky a komentáře (YOUTUBE_API_KEY)

Jen standardní knihovna Pythonu 3.
"""
import argparse
import csv
import datetime as dt
import json
import os
import random
import re
import sys
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

KOREN = Path(__file__).resolve().parent.parent
PRAVIDLA = KOREN / "hra" / "pravidla.json"
STAV = KOREN / "hra" / "stav.json"
HISTORIE = KOREN / "hra" / "historie"
VYSTUP = KOREN / "hra" / "vystup"

METRIKY = ["lajky", "komentare", "sdileni", "followy"]
ALIASY_PLATFOREM = {
    "yt": "youtube", "youtube": "youtube",
    "tt": "tiktok", "tiktok": "tiktok",
    "ig": "instagram", "instagram": "instagram",
    "fb": "facebook", "facebook": "facebook",
}


# ---------------------------------------------------------------- pomocné

def nacti_json(cesta):
    with open(cesta, encoding="utf-8") as f:
        return json.load(f)


def uloz_json(cesta, data):
    Path(cesta).parent.mkdir(parents=True, exist_ok=True)
    with open(cesta, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")


def kc(castka):
    """1234567 -> '1 234 567 Kč'"""
    znamenko = "-" if castka < 0 else ""
    return f"{znamenko}{abs(round(castka)):,} Kč".replace(",", " ")


def bez_diakritiky(text):
    return "".join(c for c in unicodedata.normalize("NFD", text.lower())
                   if unicodedata.category(c) != "Mn")


def hezka_cena(x):
    if x < 10_000:
        krok = 500
    elif x < 100_000:
        krok = 1_000
    elif x < 1_000_000:
        krok = 10_000
    else:
        krok = 50_000
    return int(round(x / krok) * krok)


def platforma(nazev):
    p = ALIASY_PLATFOREM.get(nazev.lower())
    if not p:
        sys.exit(f"Neznámá platforma '{nazev}'. Použij: youtube/yt, tiktok/tt, instagram/ig, facebook/fb.")
    return p


def bar(hodnota, sirka=10):
    hodnota = max(0, min(sirka, hodnota))
    return "█" * hodnota + "░" * (sirka - hodnota)


# ---------------------------------------------------------------- ceny a kapacity

def cena_stavby(pr, stavba, uroven):
    """Cena za postavení dané úrovně (1–10)."""
    s = pr["stavby"][stavba]
    if str(uroven) in s.get("ceny_urovni", {}):          # ruční cena konkrétní úrovně
        return s["ceny_urovni"][str(uroven)]
    return hezka_cena(s["zaklad"] * s["rust"] ** (uroven - 1))


def kapacity(pr, stav):
    """Vrátí {ubytovani: kapacita}."""
    kap = {"kotce": stav["stavby"]["kotce"] * pr["kapacita_za_uroven_kotcu"]}
    for p in stav["projekty"]:
        kap[p] = pr["projekty"][p].get("kapacita", 0)
    return kap


def obsazeno(pr, stav):
    obs = {}
    for z in stav["zvirata"]:
        if z.get("bydli") in ("bouda", "volne"):   # Ferda v boudě, kočky volně po útulku – místo v klecích nezabírají
            continue
        d = pr["druhy"][z["druh"]]
        obs[d["ubytovani"]] = obs.get(d["ubytovani"], 0) + d["mista"]
    return obs


def sleva_veteriny(pr, stav):
    return min(0.9, stav["stavby"]["veterina"] * pr["sleva_provozu_za_uroven_veteriny"])


def provoz_za_dil(pr, stav):
    sleva = sleva_veteriny(pr, stav)
    zvirata = sum(pr["druhy"][z["druh"]]["provoz"] for z in stav["zvirata"])
    return pr["fixni_provoz_za_dil"] + zvirata * (1 - sleva)


def ukazatele(pr, stav):
    u = {pr["stavby"][k]["nazev"]: v for k, v in stav["stavby"].items()}
    kap = sum(kapacity(pr, stav).values())
    obs = sum(obsazeno(pr, stav).values())
    u["Obyvatelé"] = 0 if kap == 0 else min(10, max(1 if obs else 0, round(10 * obs / kap)))
    return u


def nazev_polozky(pr, id_):
    if id_ in pr["stavby"]:
        return pr["stavby"][id_]["nazev"]
    if id_ in pr["projekty"]:
        return pr["projekty"][id_]["nazev"]
    return id_


# ---------------------------------------------------------------- komentáře a hlasy

RE_HLAS = re.compile(r"^(?:hlas(?:uj[ui])?|volim|volím)?\s*([AB])(?:[\s!.,)\-:]|$)")
RE_CKO = re.compile(r"^(acko|becko)\b")


def najdi_hlas(text):
    """Vrátí 'A', 'B' nebo None. Malé 'a' na začátku věty se nebere (je to spojka),
    pokud komentář není jen samotné písmeno."""
    t = text.strip()
    holy = re.sub(r"[^\w]", "", t, flags=re.UNICODE)
    if holy.lower() in ("a", "b"):
        return holy.upper()
    m = RE_HLAS.match(t)
    if m:
        return m.group(1)
    m = RE_CKO.match(bez_diakritiky(t))
    if m:
        return "A" if m.group(1) == "acko" else "B"
    return None


def najdi_zvire(pr, text):
    slova = re.findall(r"[a-z]+", bez_diakritiky(text))
    for druh, d in pr["druhy"].items():
        for s in d["slova"]:
            if " " in s:
                if s in " ".join(slova):
                    return druh
            elif s in slova:
                return druh
    return None


def nacti_komentare(cesta):
    """Podporuje .txt (komentář na řádek), .csv (sloupce autor/author + text), .json (seznam objektů)."""
    cesta = Path(cesta)
    kom = []
    if cesta.suffix.lower() == ".json":
        data = nacti_json(cesta)
        if isinstance(data, dict):
            data = data.get("komentare", [])
        for k in data:
            autor = k.get("autor") or k.get("author")
            kom.append({"autor": autor, "jmeno": k.get("jmeno") or autor, "text": k.get("text", ""),
                        "cas": k.get("cas")})
    elif cesta.suffix.lower() == ".csv":
        with open(cesta, encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                r = {k.lower().strip(): v for k, v in r.items() if k}
                autor = r.get("autor") or r.get("author")
                kom.append({"autor": autor, "jmeno": r.get("jmeno") or autor,
                            "text": r.get("text") or r.get("komentar") or r.get("comment") or ""})
    else:
        with open(cesta, encoding="utf-8") as f:
            kom = [{"autor": None, "jmeno": None, "text": radek.strip()} for radek in f if radek.strip()]
    return kom


def spocitej_komentare(pr, komentare):
    """Jeden hlas na autora (platí první). Bez autora se počítá každý komentář."""
    hlasy = {"A": 0, "B": 0}
    prani = []
    videni = set()
    for k in komentare:
        h = najdi_hlas(k["text"])
        if h:
            if k["autor"] and k["autor"] in videni:
                pass
            else:
                hlasy[h] += 1
                if k["autor"]:
                    videni.add(k["autor"])
        z = najdi_zvire(pr, k["text"])
        if z and not (k["autor"] and any(p["autor"] == k["autor"] for p in prani)):   # jedno přání na člověka (první)
            prani.append({"autor": k["autor"], "jmeno": k.get("jmeno") or k["autor"], "druh": z, "text": k["text"]})
    return hlasy, prani


# ---------------------------------------------------------------- příkazy

def cmd_init(pr, args):
    if STAV.exists() and not args.prepsat:
        sys.exit("hra/stav.json už existuje. Pro nový začátek použij --prepsat.")
    s = pr["start"]
    stav = {
        "kasa": s["kasa"],
        "stavby": dict(s["stavby"]),
        "projekty": list(s["projekty"]),
        "zvirata": [dict(z) for z in s["zvirata"]],
        "fronta": [],
        "odehrane_dily": [],
        "historie": [],
    }
    uloz_json(STAV, stav)
    print("Založen hra/stav.json.")
    vypis_stav(pr, stav)


def vypis_stav(pr, stav):
    print(f"\n KASA {kc(stav['kasa'])}")
    print(" STAV ÚTULKU")
    for nazev, h in ukazatele(pr, stav).items():
        print(f"   {nazev:<10} {bar(h)} {h}/10")
    kap = kapacity(pr, stav)
    obs = obsazeno(pr, stav)
    print(" Ubytování:")
    for u, k in kap.items():
        print(f"   {nazev_polozky(pr, u):<16} {obs.get(u, 0):g}/{k} míst")
    print(f" Zvířata ({len(stav['zvirata'])}):")
    for z in stav["zvirata"]:
        print(f"   - {z['jmeno']} ({pr['druhy'][z['druh']]['nazev']})")
    if stav["projekty"]:
        print(" Projekty: " + ", ".join(nazev_polozky(pr, p) for p in stav["projekty"]))
    if stav["fronta"]:
        print(" Rozestavěno:")
        for f in stav["fronta"]:
            print(f"   - {f['nazev']}: {kc(f['zaplaceno'])} / {kc(f['cena'])}")
    print(f" Provoz za díl: {kc(provoz_za_dil(pr, stav))}")


def cmd_stav(pr, args):
    vypis_stav(pr, nacti_json(STAV))


def cmd_cenik(pr, args):
    md = args.markdown
    if md:
        print("| Úroveň | " + " | ".join(s["nazev"] for s in pr["stavby"].values()) + " |")
        print("|---|" + "---|" * len(pr["stavby"]))
    else:
        print("Úroveň  " + "".join(f"{s['nazev']:>14}" for s in pr["stavby"].values()))
    for u in range(1, 11):
        ceny = [kc(cena_stavby(pr, k, u)) for k in pr["stavby"]]
        if md:
            print(f"| {u} | " + " | ".join(ceny) + " |")
        else:
            print(f"{u:>6}  " + "".join(f"{c:>14}" for c in ceny))
    soucet = sum(cena_stavby(pr, k, u) for k in pr["stavby"] for u in range(1, 11))
    print(("\n" if md else "") + f"Všechny stavby na 10/10 celkem: {kc(soucet)}")
    print()
    if md:
        print("| Projekt | Cena | Co dělá |")
        print("|---|---|---|")
    for p in pr["projekty"].values():
        if md:
            print(f"| {p['nazev']} | {kc(p['cena'])} | {p['efekt']} |")
        else:
            print(f"{p['nazev']:<20} {kc(p['cena']):>16}  {p['efekt']}")


def cmd_hlasy(pr, args):
    vaha = pr["vahy_hlasu"].get(platforma(args.platforma), 1) if args.platforma else 1
    vsechny = []
    for s in args.soubory:
        vsechny += nacti_komentare(s)
    hlasy, prani = spocitej_komentare(pr, vsechny)
    print(f"Komentářů: {len(vsechny)}")
    print(f"Hlasy: A = {hlasy['A']}, B = {hlasy['B']}" + (f"  (váha platformy ×{vaha})" if vaha != 1 else ""))
    if prani:
        print("\nPřání zvířat (kdo chce být čím):")
        pocty = {}
        for p in prani:
            pocty[p["druh"]] = pocty.get(p["druh"], 0) + 1
        for druh, n in sorted(pocty.items(), key=lambda x: -x[1]):
            print(f"  {pr['druhy'][druh]['nazev']:<10} {n}×")
        print("\nKandidáti (prvních 20):")
        for p in prani[:20]:
            print(f"  {p['autor'] or '?':<20} {pr['druhy'][p['druh']]['nazev']:<10} „{p['text'][:60]}“")


def cmd_pohroma(pr, args):
    rnd = random.Random(args.seed)
    if rnd.random() > pr["sance_na_pohromu"]:
        print("Tento díl bez pohromy. (Můžeš ale nějakou přidat ručně.)")
        return
    id_ = rnd.choice(list(pr["pohromy"]))
    print(f"Návrh pohromy: {id_} – {pr['pohromy'][id_]['nazev']}")
    print(f'Přidej do souboru dílu: "pohromy": ["{id_}"]')


def cena_pohromy(pr, stav, id_):
    p = pr["pohromy"][id_]
    if "procento_kasy" in p:
        return max(0, stav["kasa"]) * p["procento_kasy"]
    zaklad = p.get("cena", 0) + p.get("cena_za_zvire", 0) * len(stav["zvirata"])
    if "zmirnuje" in p:
        sleva = min(0.9, stav["stavby"][p["zmirnuje"]] * p["sleva_za_uroven"])
        zaklad *= (1 - sleva)
    return zaklad


def vyhodnot_hlasovani(pr, dil, cislo_dilu):
    h = dil.get("hlasovani")
    if not h:
        return None
    po_platformach = {}
    for plat, pocty in h.get("hlasy", {}).items():
        po_platformach[platforma(plat)] = {"A": int(pocty.get("A", 0)), "B": int(pocty.get("B", 0))}
    for plat, soubory in h.get("soubory", {}).items():
        plat = platforma(plat)
        soubory = [soubory] if isinstance(soubory, str) else soubory
        kom = []
        for s in soubory:
            kom += nacti_komentare(KOREN / s)
        pocty, _ = spocitej_komentare(pr, kom)
        stare = po_platformach.get(plat, {"A": 0, "B": 0})
        po_platformach[plat] = {"A": stare["A"] + pocty["A"], "B": stare["B"] + pocty["B"]}

    vazene = {"A": 0, "B": 0}
    for plat, pocty in po_platformach.items():
        v = pr["vahy_hlasu"].get(plat, 1)
        vazene["A"] += pocty["A"] * v
        vazene["B"] += pocty["B"] * v
    celkem = vazene["A"] + vazene["B"]

    if vazene["A"] != vazene["B"]:
        vitez, jak = ("A" if vazene["A"] > vazene["B"] else "B"), "většinou"
    else:
        yt = po_platformach.get("youtube", {"A": 0, "B": 0})
        if yt["A"] != yt["B"]:
            vitez, jak = ("A" if yt["A"] > yt["B"] else "B"), "remíza – rozhodl YouTube"
        else:
            vitez, jak = random.Random(cislo_dilu).choice("AB"), "remíza – rozhodl Ferda (los)"
    procenta = {k: (round(100 * v / celkem) if celkem else 50) for k, v in vazene.items()}
    return {
        "po_platformach": po_platformach,
        "vazene": vazene,
        "procenta": procenta,
        "vitez": vitez,
        "jak": jak,
        "moznosti": h["moznosti"],
    }


def pridej_do_fronty(pr, stav, id_, zaznam):
    if id_ in pr["stavby"]:
        uz_ve_fronte = sum(1 for f in stav["fronta"] if f["id"] == id_)
        cil = stav["stavby"][id_] + uz_ve_fronte + 1
        if cil > 10:
            zaznam.append(f"! {pr['stavby'][id_]['nazev']} už je na maximu 10/10 – nic se nestaví.")
            return
        if cil > pr["uroven_bez_pozemku_max"] and "sousedni_pozemek" not in stav["projekty"]:
            zaznam.append(f"! {pr['stavby'][id_]['nazev']} {cil}/10 potřebuje Sousední pozemek – nejde postavit.")
            return
        stav["fronta"].append({"id": id_, "typ": "stavba", "uroven": cil,
                               "nazev": f"{pr['stavby'][id_]['nazev']} {cil}/10",
                               "cena": cena_stavby(pr, id_, cil), "zaplaceno": 0})
    elif id_ in pr["projekty"]:
        if id_ in stav["projekty"] or any(f["id"] == id_ for f in stav["fronta"]):
            zaznam.append(f"! {pr['projekty'][id_]['nazev']} už je postavený nebo se staví.")
            return
        stav["fronta"].append({"id": id_, "typ": "projekt", "nazev": pr["projekty"][id_]["nazev"],
                               "cena": pr["projekty"][id_]["cena"], "zaplaceno": 0})
    else:
        sys.exit(f"Neznámá volba '{id_}'. Musí to být id stavby nebo projektu z pravidla.json.")
    f = stav["fronta"][-1]
    zaznam.append(f"+ Do stavby: {f['nazev']} za {kc(f['cena'])}")


def zkus_nastehovat(pr, stav, z, cislo_dilu, zaznam, zdarma=False, tichy_neuspech=False):
    """Vrátí None při úspěchu, jinak důvod neúspěchu (text)."""
    druh = z["druh"]
    if druh not in pr["druhy"]:
        duvod = f"neznámý druh '{druh}'"
    else:
        d = pr["druhy"][druh]
        volno = kapacity(pr, stav).get(d["ubytovani"], 0) - obsazeno(pr, stav).get(d["ubytovani"], 0)
        if d["ubytovani"] != "kotce" and d["ubytovani"] not in stav["projekty"]:
            duvod = f"chybí {nazev_polozky(pr, d['ubytovani'])}"
        elif stav["stavby"]["vybeh"] < d.get("vybeh_min", 0):
            duvod = f"potřebuje Výběh aspoň {d['vybeh_min']}/10"
        elif volno < d["mista"] and z.get("bydli") != "volne" and not z.get("natvrdo"):   # natvrdo = autor ho tam chce i přes plno
            duvod = f"v {nazev_polozky(pr, d['ubytovani'])} není místo"
        elif not zdarma and stav["kasa"] < d["vstup"]:
            duvod = f"na vstupní prohlídku ({kc(d['vstup'])}) nejsou peníze"
        else:
            duvod = None
    nazev = pr["druhy"].get(druh, {}).get("nazev", druh)
    if duvod:
        if not tichy_neuspech:
            zaznam.append(f"✗ {z['jmeno']} ({nazev}) – {duvod}.")
        return duvod
    if not zdarma:
        stav["kasa"] -= d["vstup"]
    novy = {"jmeno": z["jmeno"], "druh": druh, "od_dilu": cislo_dilu}
    for k in ("autor", "poznamka", "prezdivka", "barva", "platforma", "bydli"):
        if z.get(k):
            novy[k] = z[k]
    stav["zvirata"].append(novy)
    cena = "zdarma (zlatá kost)" if zdarma else f"vstupní prohlídka {kc(d['vstup'])}"
    zaznam.append(f"✓ Nastěhoval se {z['jmeno']} ({nazev}), {cena}")
    return None


def je_v_utulku(stav, autor, jmeno):
    return next((z for z in stav["zvirata"]
                 if (autor and z.get("autor") == autor) or (jmeno and z["jmeno"] == jmeno)), None)


def komentare_platformy(dil, plat_cil):
    kom = []
    zdroje = dict(dil.get("hlasovani", {}).get("soubory", {}))
    for plat, soubory in dil.get("komentare", {}).items():           # komentáře jen pro zvířata (hlasy zadané ručně)
        zdroje.setdefault(plat, soubory)
    for plat, soubory in zdroje.items():
        if platforma(plat) != plat_cil:
            continue
        for s in ([soubory] if isinstance(soubory, str) else soubory):
            kom += nacti_komentare(KOREN / s)
    return kom


def autori_komentaru(pr, kom):
    """{autor: {"jmeno", "texty"}} – jen komentáře se známým autorem, bez vyloučených."""
    vylouceni = set(pr.get("vylouceni_autori", []))
    autori = {}
    for k in kom:
        a = k.get("autor")
        if not a or a in vylouceni or (k.get("jmeno") in vylouceni):
            continue
        autori.setdefault(a, {"jmeno": k.get("jmeno") or a, "texty": []})["texty"].append(k["text"])
    return autori


def vyres_zlatou_kost(pr, stav, dil, yt_kom, cislo, zaznam):
    nastaveni = dil.get("zlata_kost", "auto")
    if nastaveni is False or (not pr.get("zlata_kost_zapnuta", True) and nastaveni == "auto"):
        return None
    autori = autori_komentaru(pr, yt_kom)
    if nastaveni != "auto":
        vyherce = next((a for a, v in autori.items() if nastaveni in (a, v["jmeno"])), None)
        if vyherce is None:
            autori[nastaveni] = {"jmeno": nastaveni, "texty": []}
            vyherce = nastaveni
    else:
        if not autori:
            return None
        vyherce = random.Random(f"zlata-kost-{cislo}").choice(sorted(autori))
    info = autori[vyherce]
    vysledek = {"autor": vyherce, "jmeno": info["jmeno"], "dil": cislo}
    zvire = je_v_utulku(stav, vyherce, info["jmeno"])
    if zvire:
        zvire["zlate_kosti"] = zvire.get("zlate_kosti", 0) + 1
        vysledek.update(typ="hvezda_dilu", druh=zvire["druh"])
        zaznam.append(f"🦴 Zlatá kost: {info['jmeno']} – jeho {pr['druhy'][zvire['druh']]['nazev']} je hvězdou dílu "
                      f"(vlastní scénka + dárek)")
    else:
        prani = next((d for d in (najdi_zvire(pr, t) for t in info["texty"]) if d), None)
        if prani:
            duvod = zkus_nastehovat(pr, stav, {"jmeno": info["jmeno"], "autor": vyherce, "druh": prani},
                                    cislo, zaznam, zdarma=True, tichy_neuspech=True)
            if duvod is None:
                vysledek.update(typ="nastehovani", druh=prani)
                zaznam.append(f"🦴 Zlatá kost: {info['jmeno']} se nastěhoval přednostně a zdarma")
            else:
                vysledek.update(typ="pozdrav", druh=prani, duvod=duvod)
                zaznam.append(f"🦴 Zlatá kost: {info['jmeno']} chce být {pr['druhy'][prani]['nazev']}, ale {duvod} "
                              f"– pozdrav ve videu + slib")
        else:
            vysledek.update(typ="pozdrav")
            zaznam.append(f"🦴 Zlatá kost: {info['jmeno']} – pozdrav ve videu "
                          f"(„napiš, jaké zvíře bys byl, a nastěhuješ se!“)")
    stav.setdefault("zlate_kosti", []).append(vysledek)
    return vysledek


def nova_zvirata_z_youtube(pr, stav, yt_kom, cislo, zaznam, vynechat=frozenset()):
    """Losuje z přání na YouTube, dokud nenastěhuje max. počet. Vrací (nastěhovaní, nesplněná přání)."""
    kandidati, videni = [], set()
    for k in yt_kom:
        druh = najdi_zvire(pr, k["text"])
        a = k.get("autor")
        if not druh or not a or a in videni or a in set(pr.get("vylouceni_autori", [])):
            continue
        videni.add(a)
        if je_v_utulku(stav, a, k.get("jmeno")):
            continue
        kandidati.append({"jmeno": k.get("jmeno") or a, "autor": a, "druh": druh, "text": k["text"]})
    random.Random(f"zvirata-{cislo}").shuffle(kandidati)
    nastehovani, nesplnena = [], []
    for kand in kandidati:
        if kand["autor"] in vynechat:          # ručně vyřazení až po losu, ať se pořadí ostatních nezmění
            continue
        if pr.get("max_novych_zvirat_za_dil") and len(nastehovani) >= pr["max_novych_zvirat_za_dil"]:
            break
        duvod = zkus_nastehovat(pr, stav, kand, cislo, zaznam, tichy_neuspech=True)
        if duvod is None:
            nastehovani.append(kand)
        else:
            nesplnena.append(dict(kand, duvod=duvod))
    for n in nesplnena[:3]:
        zaznam.append(f"✗ {n['jmeno']} chce být {pr['druhy'][n['druh']]['nazev']} – {n['duvod']} (háček do videa)")
    if len(nesplnena) > 3:
        zaznam.append(f"  … a dalších {len(nesplnena) - 3} nesplněných přání")
    return nastehovani, nesplnena


def zaplat_frontu(pr, stav, zaznam):
    while stav["fronta"] and stav["kasa"] > 0:
        f = stav["fronta"][0]
        platba = min(stav["kasa"], f["cena"] - f["zaplaceno"])
        f["zaplaceno"] += platba
        stav["kasa"] -= platba
        if f["zaplaceno"] >= f["cena"]:
            stav["fronta"].pop(0)
            if f["typ"] == "stavba":
                stav["stavby"][f["id"]] = f["uroven"]
            else:
                stav["projekty"].append(f["id"])
            zaznam.append(f"🔨 Hotovo: {f['nazev']}")
        else:
            zaznam.append(f"… {f['nazev']}: zaplaceno {kc(f['zaplaceno'])} z {kc(f['cena'])} "
                          f"(chybí {kc(f['cena'] - f['zaplaceno'])})")


def cmd_dil(pr, args):
    dil = nacti_json(args.soubor)
    cislo = int(dil["dil"])
    snapshot = HISTORIE / f"stav-pred-dil-{cislo:02d}.json"
    stav = nacti_json(STAV)

    if cislo in stav["odehrane_dily"]:
        if not args.znovu:
            sys.exit(f"Díl {cislo} už byl započítán. Pro přepočítání použij --znovu "
                     f"(vrátí stav z {snapshot.relative_to(KOREN)}).")
        if not snapshot.exists():
            sys.exit(f"Chybí {snapshot}, nejde přepočítat.")
        if any(d > cislo for d in stav["odehrane_dily"]):
            sys.exit("Po tomto dílu už byly započítány další díly, přepočet by je smazal.")
        stav = nacti_json(snapshot)
    puvodni = json.loads(json.dumps(stav))
    zaznam = []

    # 1) příjem
    prijem_plat = {}
    for plat, stat in dil.get("statistiky", {}).items():
        plat = platforma(plat)
        castka = sum(int(stat.get(m, 0)) * pr["cenik"][m] for m in METRIKY) * pr["nasobic_prijmu"]
        prijem_plat[plat] = castka
    prijem = sum(prijem_plat.values())
    pasivni = sum(pr["projekty"][p].get("prijem_za_dil", 0) for p in stav["projekty"])
    stav["kasa"] += prijem + pasivni

    # 2) hlasování
    hl = vyhodnot_hlasovani(pr, dil, cislo)
    if hl:
        volba = hl["moznosti"][hl["vitez"]]
        hl["volba_id"] = volba["id"]
        zaznam.append(f"🗳  Vyhrálo {hl['vitez']} ({volba.get('popis', volba['id'])}) – {hl['jak']}, "
                      f"{hl['procenta']['A']} % : {hl['procenta']['B']} %")
        pridej_do_fronty(pr, stav, volba["id"], zaznam)

    # 2b) nákupy navíc (rozhodnutí autora, mimo hlasování)
    for id_ in dil.get("nakupy", []):
        pridej_do_fronty(pr, stav, id_, zaznam)

    # 3) provoz
    provoz = provoz_za_dil(pr, stav)
    stav["kasa"] -= provoz

    # 4) pohromy
    pohromy_celkem = 0
    for id_ in dil.get("pohromy", []):
        if id_ not in pr["pohromy"]:
            sys.exit(f"Neznámá pohroma '{id_}'.")
        c = cena_pohromy(pr, stav, id_)
        stav["kasa"] -= c
        pohromy_celkem += c
        zaznam.append(f"⚡ {pr['pohromy'][id_]['nazev']}: -{kc(c)}")

    # 5) adopce
    for jmeno in dil.get("adopce", []):
        z = next((z for z in stav["zvirata"] if z["jmeno"] == jmeno), None)
        if not z:
            zaznam.append(f"! Adopce: zvíře '{jmeno}' v útulku není.")
        elif z.get("neadoptovatelny"):
            zaznam.append(f"! {jmeno} zůstává v útulku navždy.")
        else:
            stav["zvirata"].remove(z)
            stav["kasa"] += pr["poplatek_za_adopci"]
            zaznam.append(f"🏠 {jmeno} našel domov (+{kc(pr['poplatek_za_adopci'])})")

    # 5b) nejdřív se postaví odhlasované stavby (nové klece = víc místa pro nováčky)
    zaplat_frontu(pr, stav, zaznam)

    # 6) zlatá kost a nová zvířata – jen z komentářů na YouTube
    zdroj = pr.get("zvirata_jen_z", "youtube")
    yt_kom = komentare_platformy(dil, zdroj)
    zlata_kost = vyres_zlatou_kost(pr, stav, dil, yt_kom, cislo, zaznam)
    # 6a) zvířata, která autor nastěhuje natvrdo (i z jiné platformy) – mají přednost před losem
    navic = []
    for z in dil.get("zvirata_navic", []):
        if zkus_nastehovat(pr, stav, z, cislo, zaznam) is None:
            navic.append(z)
    nova = dil.get("nova_zvirata", "auto")
    nesplnena = []
    if nova == "auto":
        nova, nesplnena = nova_zvirata_z_youtube(pr, stav, yt_kom, cislo, zaznam, set(dil.get("vynechat", [])))
    else:
        if pr.get("max_novych_zvirat_za_dil") and len(nova) > pr["max_novych_zvirat_za_dil"]:
            zaznam.append(f"! Max {pr['max_novych_zvirat_za_dil']} nová zvířata za díl, zbytek čeká.")
            nova = nova[:pr["max_novych_zvirat_za_dil"]]
        for z in nova:
            if platforma(z.get("platforma", zdroj)) != zdroj:
                zaznam.append(f"✗ {z['jmeno']} – zvířata se berou jen z {zdroj}.")
                continue
            zkus_nastehovat(pr, stav, z, cislo, zaznam)

    # 7) stavby z fronty
    zaplat_frontu(pr, stav, zaznam)

    # 7a) nový personál z dílu ("personal": [{"jmeno","role","plat","od_dilu"}])
    for os_ in dil.get("personal", []):
        if not any(x["jmeno"] == os_["jmeno"] for x in stav.setdefault("personal", [])):
            stav["personal"].append(os_); zaznam.append(f"👷 Nový {os_['role']}: {os_['jmeno']} (plat {kc(os_['plat'])} za díl)")

    # 7b) personál (uklízeč Paťo…) – plat každý díl, od dílu uvedeného v "od_dilu"
    for os_ in stav.get("personal", []):
        if cislo >= os_.get("od_dilu", 0):
            stav["kasa"] -= os_["plat"]
            zaznam.append(f"  - {os_['jmeno']} ({os_['role']}) – plat: {kc(os_['plat'])}")

    # 8) drobné výdaje dílu (granule, pelíšky…) – ručně v dil-XX.json: "vydaje": [{"popis": "...", "castka": 2000}]
    for v in dil.get("vydaje", []):
        stav["kasa"] -= v["castka"]
        zaznam.append(f"  - {v['popis']}: {kc(v['castka'])}")

    if stav["kasa"] < 0:
        zaznam.append(f"‼ Útulek je v mínusu {kc(stav['kasa'])} – dluh (příběh: starosta se směje…)")

    souhrn = {
        "dil": cislo,
        "kasa_pred": puvodni["kasa"],
        "prijem": prijem,
        "prijem_po_platformach": prijem_plat,
        "pasivni_prijem": pasivni,
        "provoz": provoz,
        "pohromy": pohromy_celkem,
        "kasa_po": stav["kasa"],
        "hlasovani": hl,
        "udalosti": zaznam,
        "zlata_kost": zlata_kost,
        "nova_zvirata": navic + list(nova),
        "nesplnena_prani": nesplnena[:10],
        "ukazatele": ukazatele(pr, stav),
        "pocet_zvirat": len(stav["zvirata"]),
        "rozestaveno": stav["fronta"],
    }

    # výpis
    print(f"══ DÍL {cislo} ══")
    print(f"Kasa před dílem:  {kc(puvodni['kasa'])}")
    for plat, c in prijem_plat.items():
        print(f"  + {plat:<10} {kc(c)}")
    if pasivni:
        print(f"  + pasivní    {kc(pasivni)}")
    print(f"  - provoz     {kc(provoz)}")
    for z in zaznam:
        print("  " + z)
    vypis_stav(pr, stav)

    if args.zkouska:
        print("\n(zkouška – nic se neuložilo)")
        return
    stav["odehrane_dily"] = sorted(set(stav["odehrane_dily"]) | {cislo})
    stav["historie"] = [h for h in stav["historie"] if h["dil"] != cislo] + [
        {"dil": cislo, "kasa": stav["kasa"], "prijem": prijem, "vitez": hl["vitez"] if hl else None}]
    uloz_json(snapshot, puvodni)
    uloz_json(STAV, stav)
    uloz_json(VYSTUP / f"dil-{cislo:02d}.json", souhrn)
    print(f"\nUloženo: hra/stav.json, hra/vystup/dil-{cislo:02d}.json (podklady pro HUD ve videu)")


# ---------------------------------------------------------------- YouTube

def yt_get(cesta, parametry):
    # klíč buď v proměnné YOUTUBE_API_KEY, nebo ho do hlavičky X-Goog-Api-Key přidá proxy prostředí (uložený network secret)
    klic = os.environ.get("YOUTUBE_API_KEY")
    if klic:
        parametry = dict(parametry, key=klic)
    url = f"https://www.googleapis.com/youtube/v3/{cesta}?" + urllib.parse.urlencode(parametry)
    with urllib.request.urlopen(urllib.request.Request(url, headers={"X-Goog-Api-Key": klic or "proxy"}), timeout=30) as r:
        return json.load(r)


def cmd_youtube(pr, args):
    v = yt_get("videos", {"part": "statistics,snippet", "id": args.video_id})
    if not v.get("items"):
        sys.exit("Video nenalezeno.")
    item = v["items"][0]
    st = item["statistics"]
    publikovano = dt.datetime.fromisoformat(item["snippet"]["publishedAt"].replace("Z", "+00:00"))
    uzaverka = publikovano + dt.timedelta(hours=pr["uzaverka_hodin"])

    komentare, token = [], None
    while True:
        par = {"part": "snippet", "videoId": args.video_id, "maxResults": 100, "textFormat": "plainText"}
        if token:
            par["pageToken"] = token
        data = yt_get("commentThreads", par)
        for t in data.get("items", []):
            s = t["snippet"]["topLevelComment"]["snippet"]
            komentare.append({"autor": s.get("authorChannelId", {}).get("value") or s.get("authorDisplayName"),
                              "jmeno": s.get("authorDisplayName"),
                              "text": s.get("textOriginal", ""), "cas": s["publishedAt"]})
        token = data.get("nextPageToken")
        if not token:
            break

    vcas = [k for k in komentare
            if dt.datetime.fromisoformat(k["cas"].replace("Z", "+00:00")) <= uzaverka]
    hlasy, prani = spocitej_komentare(pr, vcas)
    print(f"„{item['snippet']['title']}“ – publikováno {publikovano:%d.%m. %H:%M} UTC, "
          f"uzávěrka {uzaverka:%d.%m. %H:%M} UTC")
    print(f"Zhlédnutí {st.get('viewCount')}, lajky {st.get('likeCount')}, komentáře {st.get('commentCount')}")
    print(f"Komentáře do uzávěrky: {len(vcas)} z {len(komentare)}, hlasy A={hlasy['A']} B={hlasy['B']}, "
          f"přání zvířat: {len(prani)}")
    print("Pozn.: lajky a komentáře z API jsou celkové (ne k uzávěrce) – stáhni je přesně po 48 h. "
          "Sdílení a nové odběratele API neukáže, ty opiš z YouTube Studia.")
    if args.vystup:
        uloz_json(args.vystup, {"video": args.video_id, "statistiky": st, "komentare": vcas})
        print(f"Komentáře uloženy do {args.vystup} – použij je v souboru dílu v \"soubory\".")


# ---------------------------------------------------------------- main

def main():
    ap = argparse.ArgumentParser(description="Útulek za 1 Kč – kasa a hlasy")
    sub = ap.add_subparsers(dest="prikaz", required=True)
    p = sub.add_parser("init"); p.add_argument("--prepsat", action="store_true")
    sub.add_parser("stav")
    p = sub.add_parser("cenik"); p.add_argument("--markdown", action="store_true")
    p = sub.add_parser("hlasy"); p.add_argument("soubory", nargs="+"); p.add_argument("--platforma")
    p = sub.add_parser("dil"); p.add_argument("soubor")
    p.add_argument("--zkouska", action="store_true", help="jen spočítat, nic neukládat")
    p.add_argument("--znovu", action="store_true", help="přepočítat už započítaný díl")
    p = sub.add_parser("pohroma"); p.add_argument("--seed", type=int)
    p = sub.add_parser("youtube"); p.add_argument("video_id"); p.add_argument("--vystup")
    args = ap.parse_args()

    pr = nacti_json(PRAVIDLA)
    {"init": cmd_init, "stav": cmd_stav, "cenik": cmd_cenik, "hlasy": cmd_hlasy,
     "dil": cmd_dil, "pohroma": cmd_pohroma, "youtube": cmd_youtube}[args.prikaz](pr, args)


if __name__ == "__main__":
    main()
