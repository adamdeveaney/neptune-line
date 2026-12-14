"""
The Neptune Line — Reusable Isometric Art & Sprite Keying Pipeline
Processes raw generated .jpg/.png art into game-ready optimized .png assets:
  - 16:9 isometric stations, travel vistas, and car interiors -> 1280x720 PNG
  - Transparent isometric modular upgrades -> magenta chroma-keyed + de-fringed PNG
  - Transparent full-body characters -> magenta chroma-keyed + de-fringed + feet-aligned PNG
"""
import os
from collections import deque
from PIL import Image


def chroma_key_magenta(src_path, dst_path, target_h=240, pad_bottom=4):
    im = Image.open(src_path).convert("RGBA")
    w, h = im.size
    px = im.load()

    def is_magenta(r, g, b):
        return r > 130 and b > 130 and g < 135 and (r - g) > 55 and (b - g) > 55

    visited = bytearray(w * h)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            r, g, b, a = px[x, y]
            if is_magenta(r, g, b):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, a = px[x, y]
            if is_magenta(r, g, b):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))

    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx]:
                    r, g, b, a = px[nx, ny]
                    if is_magenta(r, g, b):
                        visited[idx] = 1
                        q.append((nx, ny))

    # Clear enclosed pure magenta cutouts (e.g. between legs/arms/handles)
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 0 and r > 185 and b > 185 and g < 72 and (r - g) > 120 and (b - g) > 120:
                px[x, y] = (0, 0, 0, 0)

    # Edge de-fringe pass against JPG magenta spill
    to_clear = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            adj_t = (
                px[x - 1, y][3] == 0 or px[x + 1, y][3] == 0 or
                px[x, y - 1][3] == 0 or px[x, y + 1][3] == 0
            )
            if adj_t:
                mg = min(r, b) - g
                if mg > 42:
                    to_clear.append((x, y))
                elif mg > 14:
                    nr = max(0, r - int(mg * 0.72))
                    nb = max(0, b - int(mg * 0.72))
                    px[x, y] = (nr, g, nb, int(a * 0.75))
    for x, y in to_clear:
        px[x, y] = (0, 0, 0, 0)

    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    cw, ch = im.size
    scale = target_h / float(ch)
    nw = max(1, int(round(cw * scale)))
    im = im.resize((nw, target_h), Image.Resampling.LANCZOS)

    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    im.save(dst_path, "PNG", optimize=True)
    return im


def resize_scene(src_path, dst_path, size=(1280, 720)):
    im = Image.open(src_path).convert("RGB")
    im = im.resize(size, Image.Resampling.LANCZOS)
    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    im.save(dst_path, "PNG", optimize=True)
    return im
