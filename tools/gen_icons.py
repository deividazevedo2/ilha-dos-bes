#!/usr/bin/env python3
"""Gera os ícones do app (pixel art desenhada por código).
Uso:  python3 tools/gen_icons.py      (precisa do Pillow: pip install pillow)
Saída: icons/icon-192.png, icon-512.png, icon-maskable-192.png, icon-maskable-512.png, apple-touch-icon.png
"""
from PIL import Image, ImageDraw
import os

N = 64  # grade lógica 64x64
NAVY, NAVY2, BLUE = (20, 33, 61), (29, 53, 87), (47, 120, 181)
CREAM, TERRA, GOLD = (246, 236, 217), (200, 100, 60), (244, 211, 94)
SAND, GRASS, WHITE = (236, 217, 160), (111, 184, 85), (255, 255, 255)
RED = (232, 64, 79)


def art(scale=1.0):
    """Desenha a arte numa grade 64x64. 'scale' < 1 deixa margem (maskable)."""
    im = Image.new("RGB", (N, N), NAVY)
    d = ImageDraw.Draw(im)
    # céu em faixas
    bands = [(15, 27, 54), (20, 38, 74), (29, 53, 87), (43, 74, 120), (65, 104, 154)]
    for i, c in enumerate(bands):
        d.rectangle([0, i * 8, N, i * 8 + 8], fill=c)
    # estrelas
    for x, y in [(6, 6), (14, 14), (50, 8), (57, 18), (9, 24), (44, 4), (31, 10), (20, 5), (58, 30)]:
        d.point((x, y), fill=WHITE if (x + y) % 2 else GOLD)
    # mar
    d.rectangle([0, 44, N, N], fill=(43, 95, 147))
    for y in range(46, N, 4):
        for x in range((y * 3) % 7, N, 9):
            d.rectangle([x, y, x + 3, y], fill=(60, 120, 176))
    # ilha
    d.rectangle([10, 52, 54, 55], fill=SAND)
    d.rectangle([14, 48, 50, 52], fill=GRASS)
    d.rectangle([12, 50, 52, 52], fill=GRASS)
    # farol
    for y in range(22, 50):
        t = (y - 22) / 28
        hw = int(4 + t * 3)
        stripe = ((y - 22) // 5) % 2 == 0
        d.rectangle([32 - hw, y, 32 + hw - 1, y], fill=CREAM if stripe else NAVY2)
    d.rectangle([29, 42, 34, 49], fill=(74, 47, 29))
    d.rectangle([24, 19, 39, 21], fill=TERRA)                    # galeria
    d.rectangle([27, 12, 36, 18], fill=NAVY2)                    # lanterna
    d.rectangle([28, 13, 35, 17], fill=(255, 245, 192))
    d.rectangle([31, 13, 32, 17], fill=NAVY2)
    for r in range(6):                                           # cúpula
        d.rectangle([30 - r, 6 + r, 33 + r, 6 + r], fill=TERRA)
    d.rectangle([31, 3, 32, 5], fill=GOLD)
    # feixes de luz
    for k in range(1, 8):
        d.point((26 - k * 2, 15 - k // 3), fill=(255, 240, 170))
        d.point((38 + k * 2, 15 - k // 3), fill=(255, 240, 170))
    # coração dourado
    heart = ["..xx..xx..", ".xxxxxxxx.", "xxxxxxxxxx", "xxxxxxxxxx", ".xxxxxxxx.", "..xxxxxx..", "...xxxx...", "....xx...."]
    ox, oy = 44, 28
    for j, row in enumerate(heart):
        for i, ch in enumerate(row):
            if ch == "x":
                d.point((ox + i, oy + j), fill=RED if True else GOLD)
    d.point((ox + 2, oy + 1), fill=(255, 143, 154))
    d.point((ox + 3, oy + 1), fill=(255, 143, 154))
    if scale < 1.0:
        inner = int(N * scale)
        small = im.resize((inner, inner), Image.NEAREST)
        bg = Image.new("RGB", (N, N), NAVY)
        off = (N - inner) // 2
        # prolonga a cor da borda esquerda de cada linha: sem emendas visíveis
        for y in range(N):
            sy = min(max(y - off, 0), inner - 1)
            ImageDraw.Draw(bg).line([(0, y), (N, y)], fill=small.getpixel((0, sy)))
        off = (N - inner) // 2
        bg.paste(small, (off, off))
        return bg
    return im


def save(img, size, path):
    img.resize((size, size), Image.NEAREST).save(path, optimize=True)
    print("ok", path, size)


if __name__ == "__main__":
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "icons")
    os.makedirs(out, exist_ok=True)
    normal, mask = art(1.0), art(0.74)   # maskable: arte dentro da "zona segura" (80%)
    save(normal, 192, os.path.join(out, "icon-192.png"))
    save(normal, 512, os.path.join(out, "icon-512.png"))
    save(mask, 192, os.path.join(out, "icon-maskable-192.png"))
    save(mask, 512, os.path.join(out, "icon-maskable-512.png"))
    save(normal, 180, os.path.join(out, "apple-touch-icon.png"))
