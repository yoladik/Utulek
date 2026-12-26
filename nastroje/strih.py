"""Střih dílu: z nahrávky + střihového plánu udělá zvukovou stopu (hlas + hudba + efekty)
a plán pro 3D render (záběry, titulky po slovech, obálku hlasu pro pusu, grafiku).

Použití:  python3 nastroje/strih.py hra/dily/dil-01-strih.json [verze ...]
Výstup:   hra/audio/dil-XX/stopa-<verze>.wav   a   vizual3d/plan/dil-XX-<verze>.json
"""
import json, math, os, subprocess, sys, wave
import numpy as np

KOREN = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR, FPS = 44100, 30


def nacti_wav(cesta, od=None, do=None):
    args = ["ffmpeg", "-v", "error"]
    if od is not None: args += ["-ss", f"{od:.3f}"]
    if do is not None: args += ["-to", f"{do:.3f}"]
    args += ["-i", cesta, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(args, capture_output=True, check=True).stdout, dtype=np.float32).copy()


def uloz_wav(cesta, x):
    x = np.clip(x, -1, 1)
    with wave.open(cesta, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def fade(x, a=0.015, b=0.04):
    na, nb = min(len(x), int(a * SR)), min(len(x), int(b * SR))
    x[:na] *= np.linspace(0, 1, na); x[len(x) - nb:] *= np.linspace(1, 0, nb)
    return x


# ------------------------------------------------------------------ zvukové efekty (syntetické)
def efekt(typ):
    t = lambda d: np.arange(int(d * SR)) / SR
    if typ == "pop":                                     # bublinka při vyskočení karty
        x = t(0.12); return np.sin(2 * np.pi * (500 + 900 * x / 0.12) * x) * np.exp(-x * 30) * 0.5
    if typ == "cink":                                    # mince
        x = t(0.35); return (np.sin(2 * np.pi * 1760 * x) + 0.6 * np.sin(2 * np.pi * 2640 * x)) * np.exp(-x * 12) * 0.25
    if typ == "whoosh":
        x = t(0.35); n = np.random.default_rng(3).normal(0, 1, len(x))
        n = np.convolve(n, np.ones(40) / 40, "same"); return n * np.sin(np.pi * x / 0.35) ** 2 * 0.6
    soubor = os.path.join(KOREN, "hra/audio/efekty", typ + ".mp3")    # skutečná nahrávka efektu má přednost
    if os.path.exists(soubor): return nacti_wav(soubor)
    if typ == "stek":                                    # dvojité „haf“ (zástupný, dá se nahradit nahrávkou)
        out = np.zeros(int(0.55 * SR)); rng = np.random.default_rng(7)
        for zac in (0.0, 0.26):
            x = t(0.2); f = 520 * np.exp(-x * 4) + 180
            hlas = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + rng.normal(0, 0.25, len(x))
            hlas = np.convolve(hlas, np.ones(12) / 12, "same") * np.minimum(1, x * 60) * np.exp(-x * 9)
            a = int(zac * SR); out[a:a + len(x)] += hlas * 0.8
        return out
    if typ == "razitko":                                 # bouchnutí razítka
        x = t(0.3); return (np.sin(2 * np.pi * (60 + 90 * np.exp(-x * 30)) * x) * np.exp(-x * 14) + np.random.default_rng(5).normal(0, 0.4, len(x)) * np.exp(-x * 60)) * 0.8
    if typ == "trpyt":                                   # třpyt (zvonečky nahoru)
        out = np.zeros(int(0.7 * SR))
        for i, f in enumerate([2093, 2637, 3136, 4186]):
            x = t(0.35); a = int(i * 0.07 * SR); out[a:a + len(x)] += np.sin(2 * np.pi * f * x) * np.exp(-x * 14) * 0.18
        return out
    if typ == "bum":                                     # kus omítky dopadne (tupá rána + sypání drobků)
        x = t(0.9); rng = np.random.default_rng(11)
        rana = np.sin(2 * np.pi * (45 + 70 * np.exp(-x * 25)) * x) * np.exp(-x * 9)
        drobky = np.convolve(rng.normal(0, 1, len(x)), np.ones(6) / 6, "same") * np.exp(-((x - 0.25) / 0.22) ** 2) * 0.35
        return (rana + drobky + rng.normal(0, 0.5, len(x)) * np.exp(-x * 50)) * 0.9
    if typ == "splach":                                  # vylitý kýbl vody
        x = t(1.0); rng = np.random.default_rng(13)
        sum_ = np.convolve(rng.normal(0, 1, len(x)), np.ones(4) / 4, "same") * (np.exp(-((x - 0.12) / 0.1) ** 2) + 0.35 * np.exp(-x * 4))
        kapky = sum(np.sin(2 * np.pi * (900 + 400 * k) * np.clip(x - 0.2 - k * 0.07, 0, None)) * np.exp(-np.clip(x - 0.2 - k * 0.07, 0, None) * 40) * (x > 0.2 + k * 0.07) * 0.15 for k in range(6))
        return (sum_ * 0.8 + kapky)
    if typ == "pssst":                                   # hasicí přístroj (syčení s prskáním)
        x = t(1.3); rng = np.random.default_rng(17)
        n = rng.normal(0, 1, len(x)); n = n - np.convolve(n, np.ones(8) / 8, "same")      # jen výšky = syčení
        obal = np.minimum(1, x * 40) * np.exp(-np.clip(x - 0.8, 0, None) * 8) * (1 + 0.25 * np.sin(2 * np.pi * 13 * x))
        return n * obal * 0.55
    if typ == "plesk":                                   # blátivé tlapky (mlaskavé kroky)
        out = np.zeros(int(1.6 * SR)); rng = np.random.default_rng(4)
        for i in range(9):
            x = t(0.08); a = int(i * 0.17 * SR)
            out[a:a + len(x)] += np.convolve(rng.normal(0, 1, len(x)), np.ones(20) / 20, "same") * np.exp(-x * 45) * 0.9
        return out
    if typ == "fanfara":
        out = np.zeros(int(1.0 * SR))
        for i, m in enumerate([72, 76, 79, 84]):
            x = t(0.5 if i < 3 else 0.8); f = 440 * 2 ** ((m - 69) / 12)
            s = (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x)) * np.exp(-x * 5) * 0.25
            a = int(i * 0.12 * SR); out[a:a + len(s)] += s[:len(out) - a]
        return out
    raise ValueError(typ)


def _norm(w):
    import unicodedata, re
    w = unicodedata.normalize("NFKD", w.lower()); w = "".join(c for c in w if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", w)


def zarovnej(sk, ws, od, do):
    """Časy (t0, t1) pro slova scénáře: shodná slova vezmou čas z přepisu, ostatní se dopočítají mezi sousedy."""
    import difflib
    casy = [None] * len(sk)
    if ws:
        sm = difflib.SequenceMatcher(None, [_norm(x) for x in sk], [_norm(w["w"]) for w in ws], autojunk=False)
        for a, b, n in sm.get_matching_blocks():
            for k in range(n): casy[a + k] = (ws[b + k]["s"], ws[b + k]["e"])
        # téměř shodná slova (překlepy přepisu: pez/pes, Ferdový/Ferdovi)
        for i, c in enumerate(casy):
            if c is None:
                kand = [w for w in ws if difflib.SequenceMatcher(None, _norm(sk[i]), _norm(w["w"])).ratio() > 0.6]
                lo = max([x[1] for x in casy[:i] if x] or [od]); hi = min([x[0] for x in casy[i + 1:] if x] or [do])
                kand = [w for w in kand if lo - 0.05 <= w["s"] <= hi + 0.05]
                if kand: casy[i] = (kand[0]["s"], kand[0]["e"])
    # dopočítat zbytek lineárně mezi známými body
    i = 0
    while i < len(sk):
        if casy[i] is not None: i += 1; continue
        j = i
        while j < len(sk) and casy[j] is None: j += 1
        a = casy[i - 1][1] if i > 0 else (ws[0]["s"] if ws else od)
        b = casy[j][0] if j < len(sk) else (ws[-1]["e"] if ws else do)
        n = j - i
        for k in range(n): casy[i + k] = (a + (b - a) * k / n, a + (b - a) * (k + 1) / n)
        i = j
    return casy


# ------------------------------------------------------------------ hlavní
def zpracuj(cfg_cesta, verze):
    cfg = json.load(open(cfg_cesta))
    dil = cfg["dil"]
    raw = os.path.join(KOREN, cfg["nahravka"])
    prepis = json.load(open(os.path.join(KOREN, cfg["prepis"])))
    w_slova = [w for s in prepis for w in s["words"]]
    _cizi = {}                                   # replika může být z jiné nahrávky (např. ceník z dílu 1)
    def zdroj(r):
        if not r.get("nahravka"): return raw, w_slova
        if r["nahravka"] not in _cizi:
            pr = json.load(open(os.path.join(KOREN, r["prepis"])))
            _cizi[r["nahravka"]] = (os.path.join(KOREN, r["nahravka"]), [w for s in pr for w in s["words"]])
        return _cizi[r["nahravka"]]
    rep = cfg["repliky"]

    # 1) časová osa: repliky a pauzy za sebou
    osa, kusy, t = [], [], 0.0
    for prvek in cfg["verze"][verze]:
        if isinstance(prvek, str):
            r = rep[prvek]
            zvuk = nacti_wav(zdroj(r)[0], r["od"], r["do"])
            strihy = []                                   # zkrácení dlouhých pauz mezi slovy (raw intervaly, které se vyhodí)
            lim = r.get("zkratit_pauzy", cfg.get("zkratit_pauzy"))     # replika může mít vlastní (false = nezkracovat, např. výčet jmen)
            if lim and not r.get("nahravka"):
                ws = [w for w in zdroj(r)[1] if r["od"] - 0.05 <= (w["s"] + w["e"]) / 2 <= r["do"] + 0.05]
                for a, b in zip(ws, ws[1:]):
                    if b["s"] - a["e"] > lim:
                        ca, cb = a["e"] + max(lim / 2, 0.16), b["s"] - lim / 2   # přepis dává konec slova často brzo → rezerva, ať se neusekne
                        if cb - ca > 0.03: strihy.append((ca, cb))
                if strihy:
                    kusy_r, pos = [], r["od"]
                    for ca, cb in strihy:
                        kusy_r.append(fade(zvuk[int((pos - r["od"]) * SR):int((ca - r["od"]) * SR)], 0.008, 0.008)); pos = cb
                    kusy_r.append(zvuk[int((pos - r["od"]) * SR):])
                    zvuk = np.concatenate(kusy_r)
            zvuk = fade(zvuk)
            osa.append({"typ": "replika", "id": prvek, "kdo": r["kdo"], "od": t, "do": t + len(zvuk) / SR, "raw_od": r["od"], "strihy": strihy})
            kusy.append(zvuk); t += len(zvuk) / SR
        else:
            d = prvek["pauza"]
            osa.append({"typ": "pauza", "zvuk": prvek.get("zvuk"), "konec": prvek.get("konec", False), "od": t, "do": t + d})
            kusy.append(np.zeros(int(d * SR))); t += d
    hlas = np.concatenate(kusy); delka = len(hlas) / SR

    # 2) titulky po slovech: slova ze scénáře + časy z přepisu (rozložené podle pořadí)
    slova = []
    for o in osa:
        if o["typ"] != "replika": continue
        r = rep[o["id"]]
        ws = [w for w in zdroj(r)[1] if r["od"] - 0.05 <= (w["s"] + w["e"]) / 2 <= r["do"] + 0.05]
        sk = r["text"].replace("…", "… ").split()
        casy = zarovnej(sk, ws, r["od"], r["do"])
        mp = lambda x: x - sum(min(cb, x) - ca for ca, cb in o["strihy"] if ca < x)
        for i, slovo in enumerate(sk):
            t0, t1 = mp(casy[i][0]), mp(casy[i][1])
            slova.append({"t0": round(o["od"] + t0 - r["od"], 3), "t1": round(o["od"] + t1 - r["od"], 3), "text": slovo,
                          "kdo": r["kdo"], "replika": o["id"]})
    for i in range(len(slova) - 1):                               # žádné překryvy
        slova[i]["t1"] = min(slova[i]["t1"], slova[i + 1]["t0"]) if slova[i]["replika"] == slova[i + 1]["replika"] else slova[i]["t1"]

    # 2b) zrychlení celé stopy (výška hlasu zůstává), všechny časy se přepočítají
    tempo = cfg.get("tempo")
    if tempo and abs(tempo - 1) > 1e-3:
        tmp_a, tmp_b = f"/tmp/tempo-{dil}-{verze}-a.wav", f"/tmp/tempo-{dil}-{verze}-b.wav"
        uloz_wav(tmp_a, hlas)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp_a, "-filter:a", f"atempo={tempo}", tmp_b], check=True)
        hlas = nacti_wav(tmp_b); delka = len(hlas) / SR
        for o in osa: o["od"] = round(o["od"] / tempo, 3); o["do"] = round(o["do"] / tempo, 3)
        for w_ in slova: w_["t0"] = round(w_["t0"] / tempo, 3); w_["t1"] = round(w_["t1"] / tempo, 3)

    # 3) obálka hlasu (otevření pusy) po 1/30 s
    n = int(math.ceil(delka * FPS)); obalka = []
    for k in range(n):
        x = hlas[int(k * SR / FPS):int((k + 1) * SR / FPS)]
        db = 20 * math.log10(max(1e-6, float(np.sqrt(np.mean(x ** 2))) if len(x) else 1e-6))
        obalka.append(min(1.0, max(0.0, (db + 42) / 24)))
    obalka = [round((obalka[max(0, i - 1)] + 2 * v + obalka[min(n - 1, i + 1)]) / 4, 3) for i, v in enumerate(obalka)]

    # 4) záběry
    def zacatek_repliky(ids):
        ids = ids if isinstance(ids, list) else [ids]
        return next((o["od"] for o in osa if o["typ"] == "replika" and o["id"] in ids), None)
    zabery = []
    for z in cfg["zabery"]:
        if "od_repliky" in z: od = zacatek_repliky(z["od_repliky"])
        else: od = next((o["od"] for o in osa if o["typ"] == "pauza" and o.get("zvuk") == z["od_pauzy"]), None)
        if od is None: continue
        zabery.append({"scena": z["scena"], "akce": z["akce"], "od": round(max(0, od - z.get("zacit_driv", 0)), 3)})
    zabery.sort(key=lambda z: z["od"])
    for i, z in enumerate(zabery):
        z["do"] = zabery[i + 1]["od"] if i + 1 < len(zabery) else round(delka, 3)

    # 5) grafika + zvukové efekty
    def slovo_cas(replika, zacatek):
        for s in slova:
            if s["replika"] == replika and s["text"].lower().strip(".,:!?…").startswith(zacatek): return s["t0"]
        return None
    def rep_osa(rid):
        return next((o for o in osa if o["typ"] == "replika" and o["id"] == rid), None)
    hud, zvuky = [], []
    for h in cfg["hud"]:
        h = dict(h)
        if h["typ"] in ("banner", "panel"):
            o = rep_osa(h["replika"]); h["od"] = round(o["od"] + h["od"], 3); h["do"] = round(min(delka, o["od"] + h["do"]), 3)
            if h.get("zmena"):                           # panel: hodnota se změní na slovo
                h["zmena_t"] = {k: (slovo_cas(h["replika"], v[2]) or h["od"] + 1) for k, v in h["zmena"].items()}
                zvuky += [{"t": t, "typ": "trpyt"} for t in h["zmena_t"].values()]
            if h["typ"] == "banner": zvuky.append({"t": h["od"], "typ": "whoosh"})
        elif h["typ"] == "cenik":
            o = rep_osa(h["replika"]); h["do"] = round(o["do"] + 0.2, 3)
            for p in h["polozky"]:
                p["t"] = slovo_cas(h["replika"], p["slovo"]) or o["od"]
                zvuky.append({"t": p["t"], "typ": "pop"}); zvuky.append({"t": p["t"] + 0.25, "typ": "cink"})
        elif h["typ"] == "ab":
            o = rep_osa(h["replika"])
            h["ta"] = slovo_cas(h["replika"], h["slovo_a"]) or o["od"]; h["tb"] = slovo_cas(h["replika"], h["slovo_b"]) or o["od"] + 1
            h["do"] = round(o["do"] + 0.3, 3)
            zvuky += [{"t": h["ta"], "typ": "pop"}, {"t": h["tb"], "typ": "pop"}]
        elif h["typ"] == "mince":
            o = rep_osa(h["replika"]); h["t"] = slovo_cas(h["replika"], h["slovo"]) or o["od"] + 1
            h["do"] = round(h["t"] + 2.0, 3)
            zvuky += [{"t": h["t"], "typ": "whoosh"}, {"t": h["t"] + 0.42, "typ": "cink"}, {"t": h["t"] + 0.5, "typ": "trpyt"},
                      {"t": h["t"] + 0.85, "typ": "razitko"}]
        elif h["typ"] == "penize":                       # mince z platforem do kasy
            o = rep_osa(h["replika"]); h["start"] = round(o["od"] + h.get("od", 0.3), 3)
            for i, z in enumerate(h["zdroje"]):
                zvuky += [{"t": h["start"] + i * 0.45, "typ": "pop"}] + [{"t": h["start"] + i * 0.45 + 1.0 + k * 0.09, "typ": "cink"} for k in range(0, z.get("minci", 6), 2)]
        elif h["typ"] == "vyhra":                        # karta vítězné volby s razítkem
            o = rep_osa(h["replika"]); h["t"] = slovo_cas(h["replika"], h["slovo"]) or o["od"]
            h["do"] = round(h["t"] + h.get("trvani", 2.6), 3)
            zvuky += [{"t": h["t"], "typ": "pop"}, {"t": h["t"] + 0.6, "typ": "razitko"}]
        elif h["typ"] == "prani":                        # komiksové bubliny s přáními + razítko
            o = rep_osa(h["replika"])
            for p in h["polozky"]:
                p["t"] = slovo_cas(h["replika"], p["slovo"]) or o["od"]; zvuky.append({"t": p["t"], "typ": "pop"})
            if h.get("razitko"):
                h["razitko"]["t"] = slovo_cas(h["replika"], h["razitko"]["slovo"]) or o["do"] - 1
                zvuky.append({"t": h["razitko"]["t"], "typ": "razitko"})
            h["do"] = round(o["do"] + 0.2, 3)
        elif h["typ"] == "odecet":                       # kasa se odečte (útrata)
            o = rep_osa(h["replika"])
            h["t"] = round((slovo_cas(h["replika"], h["slovo"]) if h.get("slovo") else None) or o["od"] + h.get("od", 0), 3)
            zvuky.append({"t": h["t"], "typ": "cink"})
        elif h["typ"] == "napis":                        # banner spuštěný slovem
            o = rep_osa(h["replika"]); t = slovo_cas(h["replika"], h["slovo"]) or o["od"]
            h.update(typ="banner", od=round(t, 3), do=round(t + h.get("trvani", 1.8), 3)); zvuky.append({"t": t, "typ": "whoosh"})
        elif h["typ"] == "zvuk":                         # samostatný zvukový efekt u slova
            o = rep_osa(h["replika"]); t = (slovo_cas(h["replika"], h["slovo"]) if h.get("slovo") else None) or o["od"]
            zvuky.append({"t": round(t + h.get("posun", 0), 3), "typ": h["zvuk"]}); continue
        elif h["typ"] == "konec":
            o = next(o for o in osa if o["typ"] == "pauza" and o["konec"]); h["od"] = round(o["od"], 3); h["do"] = round(delka, 3)
            zvuky.append({"t": h["od"], "typ": "fanfara"})
        hud.append(h)
    for o in osa:
        if o["typ"] == "pauza" and o.get("zvuk"): zvuky.append({"t": o["od"] + 0.1, "typ": o["zvuk"]})

    # 6) zvuková stopa: hlas + hudba + efekty
    zvuk_cfg = json.load(open(os.path.join(KOREN, "hra/zvuk.json")))["hudba"]
    hudba_wav = f"/tmp/hudba-{dil}-{verze}.wav"
    subprocess.run([sys.executable, os.path.join(KOREN, zvuk_cfg["generator"]), hudba_wav, f"{delka + 0.5:.2f}", str(dil)], check=True)
    with wave.open(hudba_wav) as w:
        hudba = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32767
    mix = hlas.copy()
    hudba = hudba[:len(mix)] if len(hudba) >= len(mix) else np.pad(hudba, (0, len(mix) - len(hudba)))
    mix += hudba * zvuk_cfg["hlasitost_pod_hlasem"]
    for z in zvuky:
        e = efekt(z["typ"]) * (0.9 if z["typ"] in ("stek", "razitko", "bum", "splach", "pssst") else 0.6)
        a = int(z["t"] * SR); b = min(len(mix), a + len(e)); mix[a:b] += e[:b - a]
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    adr = os.path.join(KOREN, f"hra/audio/dil-{dil:02d}"); os.makedirs(adr, exist_ok=True)
    stopa = os.path.join(adr, f"stopa-{verze}.wav"); uloz_wav(stopa, mix)

    plan = {"dil": dil, "verze": verze, "fps": FPS, "delka": round(delka, 3), "osa": osa, "zabery": zabery,
            "slova": slova, "hlas": obalka, "hud": hud, "zvuky": sorted(zvuky, key=lambda z: z["t"]),
            "stopa": os.path.relpath(stopa, KOREN),
            "stav": json.load(open(os.path.join(KOREN, cfg["stav"]))) if cfg.get("stav") else None,
            "prichody": cfg.get("prichody", []), "vanoce": cfg.get("vanoce", False), "snih": cfg.get("snih", False)}
    os.makedirs(os.path.join(KOREN, "vizual3d/plan"), exist_ok=True)
    cesta = os.path.join(KOREN, f"vizual3d/plan/dil-{dil:02d}-{verze}.json")
    json.dump(plan, open(cesta, "w"), ensure_ascii=False, indent=1)
    print(f"{verze}: {delka:.1f} s, {len(zabery)} záběrů, {len(slova)} slov → {os.path.relpath(cesta, KOREN)}, {os.path.relpath(stopa, KOREN)}")


if __name__ == "__main__":
    cfg = sys.argv[1]
    for v in (sys.argv[2:] or json.load(open(cfg))["verze"].keys()):
        zpracuj(cfg, v)
