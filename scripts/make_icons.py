#!/usr/bin/env python3
"""Génère les icônes de GÖZ (œil orange sur fond sombre) en PNG : 48, 96 et 128 px.
Aucune dépendance externe : écrit les PNG avec zlib. Usage : python3 scripts/make_icons.py"""

import math
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "goz" / "icons"
SIZES = (48, 96, 128)
SS = 4  # supersampling (anticrénelage)


def round_box(u, v, half, radius):
    """Distance signée à un carré arrondi centré en (0,5 ; 0,5). Négatif = dedans."""
    qx = abs(u - 0.5) - (half - radius)
    qy = abs(v - 0.5) - (half - radius)
    dx = max(qx, 0.0)
    dy = max(qy, 0.0)
    return math.hypot(dx, dy) + min(max(qx, qy), 0.0) - radius


def almond_half_height(dx):
    """Demi-hauteur de l'œil (lentille) à l'abscisse dx (relative au centre)."""
    w = 0.39
    h = 0.285
    if abs(dx) >= w:
        return 0.0
    t = 1.0 - (dx / w) ** 2
    return h * (t ** 0.85)


def over(dst, src):
    """Compose src (r,g,b,a) par-dessus dst (r,g,b,a), couleurs non prémultipliées."""
    dr, dg, db, da = dst
    sr, sg, sb, sa = src
    oa = sa + da * (1.0 - sa)
    if oa <= 0.0:
        return (0.0, 0.0, 0.0, 0.0)
    return (
        (sr * sa + dr * da * (1.0 - sa)) / oa,
        (sg * sa + dg * da * (1.0 - sa)) / oa,
        (sb * sa + db * da * (1.0 - sa)) / oa,
        oa,
    )


def sample(u, v):
    """Couleur (r,g,b,a) en 0..1 d'un point de l'icône."""
    px = (0.0, 0.0, 0.0, 0.0)

    # 1) Fond : carré arrondi sombre avec dégradé vertical
    if round_box(u, v, 0.5, 0.23) <= 0.0:
        t = v
        r = 0x25 + (0x15 - 0x25) * t
        g = 0x28 + (0x17 - 0x28) * t
        b = 0x31 + (0x1d - 0x31) * t
        px = over(px, (r / 255.0, g / 255.0, b / 255.0, 1.0))

    # 2) Liseré intérieur bleu-gris
    d = round_box(u, v, 0.47, 0.20)
    if 0.0 <= d <= 0.014:
        px = over(px, (0.33, 0.43, 0.56, 0.55))

    # 3) Halo doux orange derrière l'œil
    dist = math.hypot(u - 0.5, v - 0.5)
    if dist < 0.44:
        a = max(0.0, 1.0 - dist / 0.44) ** 2 * 0.22
        px = over(px, (1.0, 0.584, 0.0, a))

    # 4) Globe de l'œil (amande claire)
    dx = abs(u - 0.5)
    half = almond_half_height(dx)
    dv = abs(v - 0.5)
    if half > 0.0 and dv <= half:
        # bord du globe plus sombre que le centre
        shade = 0.86 + 0.14 * (1.0 - dv / max(half, 1e-6))
        px = over(px, (0.93 * shade, 0.95 * shade, 0.98, 1.0))

    # 5) Contour de l'œil (trait bleu clair)
    if half > 0.0 and abs(dv - half) <= 0.016:
        px = over(px, (0.56, 0.68, 0.84, 1.0))

    # 6) Iris orange
    if dist <= 0.165:
        px = over(px, (1.0, 0.584, 0.0, 1.0))
        if 0.118 <= dist <= 0.150:
            px = over(px, (1.0, 0.72, 0.30, 0.55))
        if 0.095 <= dist <= 0.112:
            px = over(px, (0.78, 0.40, 0.0, 0.85))
    # 7) Pupille
    if dist <= 0.072:
        px = over(px, (0.06, 0.07, 0.09, 1.0))
    # 8) Reflet blanc
    if math.hypot(u - 0.552, v - 0.452) <= 0.030:
        px = over(px, (1.0, 1.0, 1.0, 0.92))

    return px


def render(size):
    n = size * SS
    # rendu haute résolution (prémultiplié pour le sous-échantillonnage)
    hi = []
    for y in range(n):
        v = (y + 0.5) / n
        row = []
        for x in range(n):
            u = (x + 0.5) / n
            r, g, b, a = sample(u, v)
            row.append((r * a, g * a, b * a, a))
        hi.append(row)

    # réduction par moyenne de blocs SS×SS
    out = bytearray()
    for y in range(size):
        out.append(0)  # filtre PNG "None"
        for x in range(size):
            sr = sg = sb = sa = 0.0
            for yy in range(SS):
                row = hi[y * SS + yy]
                for xx in range(SS):
                    pr, pg, pb, pa = row[x * SS + xx]
                    sr += pr; sg += pg; sb += pb; sa += pa
            k = SS * SS
            a = sa / k
            if a <= 0.0:
                out.extend((0, 0, 0, 0))
                continue
            r = sr / k / a
            g = sg / k / a
            b = sb / k / a
            out.extend((
                max(0, min(255, round(r * 255))),
                max(0, min(255, round(g * 255))),
                max(0, min(255, round(b * 255))),
                max(0, min(255, round(a * 255))),
            ))
    return bytes(out)


def chunk(kind, data):
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)


def write_png(path, size, raw):
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for size in SIZES:
        raw = render(size)
        dest = OUT / f"icon-{size}.png"
        write_png(dest, size, raw)
        print(f"{dest} ({dest.stat().st_size} octets)")


if __name__ == "__main__":
    main()
