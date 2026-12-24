"""Spočítá hlasy A/B z CSV komentářů (autor,text): jeden hlas na člověka, kdo napsal A i B, neplatí.
Vypíše i nejasné komentáře (osamocené a/b uvnitř textu), ať je jde rozhodnout ručně (--rucne "@autor=A,@autor2=B").
Použití: python3 nastroje/hlasy.py hra/komentare/dil-XX-yt.csv [--rucne "..."]"""
import csv, re, sys
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from kasa import najdi_hlas, bez_diakritiky

def hlas_navic(t):
    n = bez_diakritiky(t.lower())
    if re.search(r"\b(volim|hlasuji|hlasuju|davam|odpoved je|dej tam|tym)\s*:?\s*([ab])\b", n): return re.search(r"\b(volim|hlasuji|hlasuju|davam|odpoved je|dej tam|tym)\s*:?\s*([ab])\b", n).group(2).upper()
    if re.search(r"\(([ab])\)", n): return re.search(r"\(([ab])\)", n).group(1).upper()
    if re.search(r"[\s.,;]([ab])\W*$", n) and not re.search(r"\b[ab]\b.*\b[ab]\b", n): return re.search(r"[\s.,;]([ab])\W*$", n).group(1).upper()
    if re.match(r"^(acko|becko)\b", n): return "A" if n.startswith("a") else "B"
    return None

rows = list(csv.DictReader(open(sys.argv[1], encoding="utf-8")))
rucne = {}
if "--rucne" in sys.argv:
    for x in sys.argv[sys.argv.index("--rucne") + 1].split(","):
        a, h = x.rsplit("=", 1); rucne[a.strip()] = h.strip().upper()
hl, nejasne = {}, []
for r in rows:
    a, t = r["autor"], r["text"]
    for h in (najdi_hlas(t), hlas_navic(t)):
        if h: hl.setdefault(a, set()).add(h); break
    else:
        if re.search(r"\b[aAbB]\b", t): nejasne.append((a, t))
    if re.match(r"^\s*[ab]\s*[,/+&]\s*[ab]\b|\ba\s+i\s+b\b|\bb\s+i\s+a\b", bez_diakritiky(t.lower())): hl.setdefault(a, set()).update({"A", "B"})
for a, h in rucne.items(): hl[a] = {"A", "B"} if h == "AB" else {h}
c = {"A": 0, "B": 0}; nepl = [a for a, s in hl.items() if len(s) > 1]
for a, s in hl.items():
    if len(s) == 1: c[next(iter(s))] += 1
print(f"Hlasy: A {c['A']}, B {c['B']}  (komentáře od {len({r['autor'] for r in rows})} lidí)")
if nepl: print("Neplatné (A i B):", ", ".join(nepl))
for a, t in nejasne: print("  ? ", a, "|", t)
