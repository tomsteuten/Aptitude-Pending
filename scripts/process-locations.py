#!/usr/bin/env python3
"""Crop and compress the Day 2 location photos.

Usage: python3 scripts/process-locations.py
Reads assets/raw/locations/<name>.jpg or .png (square AI-generated photographs, no people)
and writes public/locations/<name>.webp, kept under 40 KB: the site records as 2:1 banners,
Ellery's hives (prototype 23) as a 4:3 photo, the shape of one taken on a phone.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW, OUT = ROOT / 'assets/raw/locations', ROOT / 'public/locations'
WIDTH, HEIGHT, LIMIT = 960, 480, 40_000

# name -> (vertical centre of the crop as a fraction of the source height, output width, output height).
CROPS = {'hall': (0.56, WIDTH, HEIGHT), 'coach': (0.52, WIDTH, HEIGHT), 'corridor': (0.45, WIDTH, HEIGHT), 'hives': (0.6, 640, 480)}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (centre, width, height) in CROPS.items():
        src = next(RAW / f'{name}{ext}' for ext in ('.jpg', '.png') if (RAW / f'{name}{ext}').exists())
        img = Image.open(src).convert('RGB')
        w, h = img.size
        ch = w * height // width
        top = max(0, min(h - ch, round(h * centre - ch / 2)))
        banner = img.crop((0, top, w, top + ch)).resize((width, height), Image.LANCZOS)
        path = OUT / f'{name}.webp'
        for quality in range(84, 20, -4):
            banner.save(path, 'WEBP', quality=quality, method=6)
            if path.stat().st_size <= LIMIT:
                break
        print(f'{path.relative_to(ROOT)}: {path.stat().st_size // 1024} KB (q{quality})')


if __name__ == '__main__':
    main()
