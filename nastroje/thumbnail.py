"""Thumbnail (obálka) dílu: 3D záběr bez HUD + velký text, mince s paprsky, razítko, štítek DÍL.

python3 nastroje/thumbnail.py --dil 1 --radky "KOUPIL JSEM|ÚTULEK" --zluty "ZA" --mince 1 --razitko "PRODÁNO!" \
    [--scena venku|vnitrek] [--cas 0.35] [--kamera "-2.0,4.6,15.5,0.35,3.1,1.0"] [--query "..."]
Výstup: vizual3d/out/thumbnail-dil-XX.png (1080×1920) + ...-nahled.png (červeně výřez 3:4 pro mřížku profilu).
Text drž v pásmu y 250–1650 (výřez 3:4), postavy a cedule nezakrývat.
"""
import argparse, math, os, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter

V = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vizual3d")
ap = argparse.ArgumentParser()
ap.add_argument("--dil", type=int, required=True)
ap.add_argument("--radky", default="KOUPIL JSEM|ÚTULEK")
ap.add_argument("--zluty", default="")
ap.add_argument("--mince", default="")
ap.add_argument("--razitko", default="")
ap.add_argument("--scena", default="venku")
ap.add_argument("--cas", default="0.35")
ap.add_argument("--kamera", default="-2.0,4.6,15.5,0.35,3.1,1.0")
ap.add_argument("--query", default="")
ap.add_argument("--razitko-y", type=int, default=1120)
a = ap.parse_args()

bgcesta = os.path.join(V, "out", f"thumb-bg-{a.dil:02d}.png")
q = f"bezhud=1&kamera={a.kamera}" + ("&scena=vnitrek&prazdno=1" if a.scena == "vnitrek" else "") + (("&" + a.query) if a.query else "")
subprocess.run(["node", "render.js", "still", bgcesta, a.cas, q], cwd=V, check=True, capture_output=True)

bg = Image.open(bgcesta).convert("RGBA"); W, H = bg.size
F = lambda s: ImageFont.truetype(os.path.join(V, "fonts/Anton-Regular.ttf"), s)
grad = Image.new("L", (1, H))
for y in range(H): grad.putpixel((0, y), int(140 * max(0, 1 - y / 820)))
out = Image.alpha_composite(bg, Image.merge("RGBA", [Image.new("L", (W, H), 0)] * 3 + [grad.resize((W, H))]))

radky = [r for r in a.radky.split("|") if r]
y0 = 330
if a.mince:                                   # mince s paprsky vpravo vedle žlutého slova
    cx, cy, r = 700, y0 + 160 * len(radky), 125
    rays = Image.new("RGBA", (W, H)); rd = ImageDraw.Draw(rays)
    for k in range(16):
        u = k * math.pi / 8
        rd.polygon([(cx, cy), (cx + 250 * math.cos(u - .13), cy + 250 * math.sin(u - .13)), (cx + 250 * math.cos(u + .13), cy + 250 * math.sin(u + .13))], fill=(255, 236, 140, 170))
    out = Image.alpha_composite(out, rays.filter(ImageFilter.GaussianBlur(3)))
    coin = Image.new("RGBA", (W, H)); cd = ImageDraw.Draw(coin)
    cd.ellipse((cx - r - 8, cy - r + 6, cx + r + 8, cy + r + 24), fill=(0, 0, 0, 100))
    for i in range(r, 0, -2):
        t = i / r; o = int((1 - t) * 25)
        cd.ellipse((cx - i - o, cy - i - o, cx + i - o, cy + i - o), fill=(int(255 - 60 * t), int(235 - 95 * t), int(140 - 120 * t)))
    cd.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(168, 111, 8), width=13)
    cd.ellipse((cx - r + 18, cy - r + 18, cx + r - 18, cy + r - 18), outline=(245, 197, 66), width=6)
    cd.text((cx, cy - 22), a.mince, font=F(160), fill=(138, 90, 0), anchor="mm")
    cd.text((cx, cy + 72), "Kč", font=F(54), fill=(138, 90, 0), anchor="mm")
    out = Image.alpha_composite(out, coin)
d = ImageDraw.Draw(out)
T = lambda xy, s, size, fill: d.text(xy, s, font=F(size), fill=fill, anchor="mm", stroke_width=16, stroke_fill=(27, 27, 27))
for i, r in enumerate(radky): T((W // 2, y0 + 160 * i), r, 140, "white")
if a.zluty: T((420 if a.mince else W // 2, y0 + 160 * len(radky)), a.zluty, 150, "#ffd23f")
if a.razitko:
    st = Image.new("RGBA", (520, 160)); sd = ImageDraw.Draw(st)
    sd.rounded_rectangle((8, 8, 512, 152), radius=24, fill=(255, 255, 255, 225), outline=(229, 48, 43), width=13)
    sd.text((260, 77), a.razitko, font=F(98), fill=(229, 48, 43), anchor="mm")
    out.alpha_composite(st.rotate(-8, expand=True, resample=Image.BICUBIC), (30, a.razitko_y))
d = ImageDraw.Draw(out)
d.rounded_rectangle((60, 130, 340, 240), radius=55, fill=(25, 30, 38, 225))
d.text((200, 185), f"DÍL {a.dil}", font=F(76), fill="white", anchor="mm")
cil = os.path.join(V, "out", f"thumbnail-dil-{a.dil:02d}.png")
out.convert("RGB").save(cil)
p = out.convert("RGB").resize((540, 960)); ImageDraw.Draw(p).rectangle((0, 120, 539, 839), outline="red", width=3)
p.save(cil.replace(".png", "-nahled.png"))
print(cil)
