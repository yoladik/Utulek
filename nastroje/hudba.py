"""Jednoduchá veselá smyčka (ukulele + basa + perkuse), generovaná kódem – bez autorských práv.
Použití: python3 hudba.py vystup.wav [sekundy] [seed]"""
import sys, wave, numpy as np
SR = 44100
def pluck(f, dur, jas=0.5, rng=None):          # Karplus-Strong „ukulele“
    n = int(SR / f); buf = (rng.random(n) * 2 - 1) * 0.5
    out = np.zeros(int(SR * dur)); i = 0
    for k in range(len(out)):
        out[k] = buf[i]; nxt = (i + 1) % n
        buf[i] = (buf[i] * jas + buf[nxt] * (1 - jas)) * 0.996; i = nxt
    return out
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def main():
    out = sys.argv[1]; delka = float(sys.argv[2]) if len(sys.argv) > 2 else 30; rng = np.random.default_rng(int(sys.argv[3]) if len(sys.argv) > 3 else 1)
    bpm = 112; beat = 60 / bpm; takt = 4 * beat
    akordy = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]      # C G Am F
    basy = [36, 31, 33, 29]
    mix = np.zeros(int(SR * (delka + 2)))
    def pridej(sig, t, g):
        a = int(t * SR); b = min(len(mix), a + len(sig)); mix[a:b] += sig[:b - a] * g
    t = 0.0; ti = 0
    melodie = [72, 74, 76, 79, 76, 74, 72, 67]
    while t < delka:
        ak = akordy[ti % 4]
        for i, krok in enumerate([0, 1, 1.5, 2, 3, 3.5]):               # brnkání
            for j, m in enumerate(ak if i % 2 == 0 else ak[::-1]):
                pridej(pluck(nota(m), 0.6, rng=rng), t + krok * beat + j * 0.012, 0.22 if i % 2 == 0 else 0.15)
        for krok in (0, 2):                                            # basa (sinus s obálkou)
            d = beat * 1.6; x = np.arange(int(SR * d)) / SR
            pridej(np.sin(2 * np.pi * nota(basy[ti % 4]) * x) * np.exp(-x * 3), t + krok * beat, 0.35)
        for krok in range(4):                                          # perkuse: kick + shaker
            x = np.arange(int(SR * 0.15)) / SR
            if krok in (0, 2): pridej(np.sin(2 * np.pi * (110 * np.exp(-x * 30) + 45) * x) * np.exp(-x * 25), t + krok * beat, 0.5)
            pridej(rng.normal(0, 1, len(x)) * np.exp(-x * 60), t + (krok + 0.5) * beat, 0.05)
        if ti % 4 in (1, 3):                                           # krátká melodie (zvonkohra)
            for k, m in enumerate(melodie[(ti % 2) * 4:(ti % 2) * 4 + 4]):
                x = np.arange(int(SR * 0.5)) / SR
                pridej(np.sin(2 * np.pi * nota(m) * x) * np.exp(-x * 6), t + k * beat, 0.12)
        t += takt; ti += 1
    mix = mix[:int(SR * delka)]
    fade = int(SR * 1.5); mix[-fade:] *= np.linspace(1, 0, fade)
    mix = np.tanh(mix * 1.2) / np.tanh(1.2) * 0.8
    with wave.open(out, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
main()
