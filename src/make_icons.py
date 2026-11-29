#!/usr/bin/env python3
"""Ícones do app: um disco de anilha amarelo sobre azul-petróleo escuro."""
import pathlib, sys
from PIL import Image, ImageDraw

OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/home/claude/pwa')
BG = (14, 21, 28)          # #0E151C
PLATE = (245, 200, 66)     # #F5C842
INK = (21, 33, 43)         # #15212B

def mix(a, b, t):
    return tuple(int(a[i] * (1 - t) + b[i] * t) for i in range(3))

def draw(size, radius_ratio, rounded):
    S = size * 4                                   # supersampling
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=BG + (255,))
    else:
        d.rectangle([0, 0, S, S], fill=BG + (255,))
    c = S / 2
    r = S * radius_ratio
    d.ellipse([c - r, c - r, c + r, c + r], fill=PLATE + (255,))
    ring = mix(PLATE, INK, 0.45)
    for k, w in ((0.83, 0.045), (0.56, 0.035)):
        rr = r * k
        d.ellipse([c - rr, c - rr, c + rr, c + rr], outline=ring + (255,), width=int(r * w))
    hub = r * 0.2
    d.ellipse([c - hub, c - hub, c + hub, c + hub], fill=BG + (255,))
    return img.resize((size, size), Image.LANCZOS)

OUT.mkdir(parents=True, exist_ok=True)
draw(192, 0.36, True).save(OUT / 'icon-192.png')
draw(512, 0.36, True).save(OUT / 'icon-512.png')
draw(512, 0.30, False).save(OUT / 'icon-maskable-512.png')   # área segura da máscara adaptativa
print('ícones ok')
