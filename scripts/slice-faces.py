#!/usr/bin/env python3
"""Slice 4x4 ID-photo contact sheets into applicant portraits.

Usage: python3 scripts/slice-faces.py
Reads assets/raw/faces-sheet-{a,b}.png and the cast list below; writes
public/applicants/<slug>.webp (photo) and <slug>-out.webp (outline drawing,
used for people who are not offered a place). Re-run after replacing a sheet.
"""
from pathlib import Path
import re
import numpy as np
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
RAW, OUT = ROOT / 'assets/raw', ROOT / 'public/applicants'
SIZE = 192

# (sheet, row, col) -> name. Rows and columns are 1-based. Faces are AI-generated fictional people.
CAST = {
    ('a', 1, 1): 'A. Moreau', ('a', 1, 2): 'P. Achebe', ('a', 1, 3): 'K. Mbeki', ('a', 1, 4): 'T. Lindqvist',
    ('a', 2, 1): 'M. Haddad', ('a', 2, 2): 'C. Novak', ('a', 2, 3): 'U. Bakker', ('a', 2, 4): 'D. Nakamura',
    ('a', 3, 1): 'R. Castell', ('a', 3, 2): 'A. Delacroix', ('a', 3, 3): 'J. Sandoval', ('a', 3, 4): 'F. Kaur',
    ('a', 4, 1): 'H. Osei', ('a', 4, 2): 'E. Fitzroy', ('a', 4, 3): 'I. Szabo', ('a', 4, 4): 'O. Reyes',
    ('b', 1, 1): 'N. Petrov', ('b', 1, 2): 'B. Mensah', ('b', 1, 3): 'S. Varga', ('b', 1, 4): 'Y. Tanaka',
    ('b', 2, 1): 'K. Duarte', ('b', 2, 2): 'D. Okafor', ('b', 2, 3): 'L. Brennan', ('b', 2, 4): 'Z. Ibrahim',
    ('b', 3, 1): 'V. Holm', ('b', 3, 2): 'J. Okonkwo', ('b', 3, 3): 'R. Ellery', ('b', 3, 4): 'G. Whitlock',
    ('b', 4, 1): 'X. Moretti', ('b', 4, 2): 'Q. Laurent', ('b', 4, 3): 'W. Adair', ('b', 4, 4): 'M. Ferris',
}


def slug(name: str) -> str:
    return re.sub(r'^-|-$', '', re.sub(r'[^a-z]+', '-', name.lower()))


def bands(profile, threshold):
    """Runs of indices whose value is below threshold (i.e. photo, not white gutter)."""
    runs, start = [], None
    for i, v in enumerate(profile + [255]):
        if v < threshold and start is None:
            start = i
        elif v >= threshold and start is not None:
            if i - start > 40:
                runs.append((start, i))
            start = None
    return runs


def cells(sheet: Image.Image):
    grey = sheet.convert('L')
    w, h = grey.size
    px = grey.load()
    cols = [sum(px[x, y] for y in range(0, h, 4)) / len(range(0, h, 4)) for x in range(w)]
    rows = [sum(px[x, y] for x in range(0, w, 4)) / len(range(0, w, 4)) for y in range(h)]
    xs, ys = bands(cols, 238), bands(rows, 238)
    if len(xs) != 4 or len(ys) != 4:  # fall back to an even grid
        xs = [(round(i * w / 4), round((i + 1) * w / 4)) for i in range(4)]
        ys = [(round(i * h / 4), round((i + 1) * h / 4)) for i in range(4)]
    return xs, ys


def outline(photo: Image.Image) -> Image.Image:
    """A faded pencil-sketch of the face: outlined means out.

    Contrast is equalised per face before sketching, and the sketch is normalised so every person
    is drawn with a similar weight of line regardless of skin tone, lighting or clothing.
    """
    g = np.asarray(ImageOps.equalize(ImageOps.grayscale(photo)), dtype=np.float32)
    inverted_blur = np.asarray(Image.fromarray(255 - g.astype(np.uint8)).filter(ImageFilter.GaussianBlur(6)), dtype=np.float32)
    sketch = np.clip(g * 255.0 / np.maximum(255.0 - inverted_blur, 1.0), 0, 255)  # colour dodge
    darkness = 255.0 - sketch
    scale = max(float(np.percentile(darkness, 99)), 1.0)
    darkness = np.clip(darkness / scale, 0, 1) ** 0.9
    lines = 250.0 - darkness * 150.0  # paper 250, darkest line ~100
    return Image.fromarray(lines.astype(np.uint8)).convert('RGB')


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for sheet_id in ('a', 'b'):
        sheet = Image.open(RAW / f'faces-sheet-{sheet_id}.png').convert('RGB')
        xs, ys = cells(sheet)
        for r, (y0, y1) in enumerate(ys, 1):
            for c, (x0, x1) in enumerate(xs, 1):
                name = CAST[(sheet_id, r, c)]
                cell = sheet.crop((x0 + 3, y0 + 3, x1 - 3, y1 - 3))
                side = min(cell.size)
                left, top = (cell.width - side) // 2, 0  # keep the top of the head
                face = cell.crop((left, top, left + side, top + side)).resize((SIZE, SIZE), Image.LANCZOS)
                face.save(OUT / f'{slug(name)}.webp', 'WEBP', quality=70, method=6)
                outline(face).save(OUT / f'{slug(name)}-out.webp', 'WEBP', quality=60, method=6)
                print(f'{sheet_id}{r}{c} -> {slug(name)}')


if __name__ == '__main__':
    main()
