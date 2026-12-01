#!/usr/bin/env python3
"""Turn the screenshots from scripts/playthrough.cjs into one PDF per viewport, in playthrough order,
one screenshot per page with its caption above it and a bookmark for each playthrough.

    python3 scripts/playthrough-pdf.py <screenshot folder> <output folder>

Needs reportlab and Pillow. Writes aptitude-pending-playthrough-desktop.pdf and ...-phone.pdf.
"""
import glob
import io
import os
import re
import sys

from PIL import Image
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

RUNS = [
    ("coordinator", "Coordinator ending: the player confirms the allocation and keeps their place"),
    ("exchange", "Exchange ending: the player gives their place to R. Ellery"),
    ("unapplied", "Unapplied ending: the response cannot be applied"),
    ("withdraw", "Withdraw ending: the player withdraws at Departure"),
    ("declined", "Declined path: the player declines the Stage 1 offer, then confirms the final allocation"),
]
# image width on the page, in points (1 CSS px = 0.75 pt on desktop; phone is enlarged to be readable)
VIEWPORTS = {"desktop": dict(css_width=1280, scale=0.75, page_min=720), "phone": dict(css_width=390, scale=1.15, page_min=560)}

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
pdfmetrics.registerFont(TTFont("Body", FONT))
pdfmetrics.registerFont(TTFont("Bold", FONT_B))

MARGIN = 28
GREY = (0.42, 0.45, 0.43)
INK = (0.1, 0.14, 0.12)
GREEN = (0.13, 0.31, 0.25)


def jpeg(path):
    """Full-page screenshots are text-heavy: JPEG at high quality, no chroma subsampling, keeps them crisp and the PDF small."""
    im = Image.open(path).convert("RGB")
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=84, subsampling=0, optimize=True)
    buf.seek(0)
    return ImageReader(buf), im.size


for vp, cfg in VIEWPORTS.items():
    pdf_path = os.path.join(OUT, f"aptitude-pending-playthrough-{vp}.pdf")
    c = None
    total = sum(len(glob.glob(os.path.join(SRC, f"{r}-{vp}-*.png"))) for r, _ in RUNS)
    n = 0
    for run, run_title in RUNS:
        files = sorted(glob.glob(os.path.join(SRC, f"{run}-{vp}-*.png")))
        for i, png in enumerate(files):
            base = png[:-4]
            caption = open(base + ".txt", encoding="utf-8").read().strip()
            img, (iw, ih) = jpeg(png)
            # Phone screenshots were taken at 2x; the page is laid out from CSS pixels.
            dpr = iw / cfg["css_width"]
            w_pt, h_pt = iw / dpr * cfg["scale"], ih / dpr * cfg["scale"]
            page_w = max(w_pt + 2 * MARGIN, cfg["page_min"])
            text_w = page_w - 2 * MARGIN
            head = f"{run_title}  ·  {vp}"
            cap_lines = simpleSplit(caption, "Body", 11, text_w)
            header_h = 14 + 14 + 6 + 14 * len(cap_lines) + 14  # title row, id row, gap, caption, gap
            page_h = MARGIN + header_h + h_pt + MARGIN
            if c is None:
                c = canvas.Canvas(pdf_path, pagesize=(page_w, page_h), pageCompression=1)
                c.setTitle(f"Aptitude Pending: playthrough ({vp})")
                c.setAuthor("playthrough.cjs")
            c.setPageSize((page_w, page_h))
            n += 1
            # Bookmark for the first page of each playthrough.
            if i == 0:
                key = f"{run}-{vp}"
                c.bookmarkPage(key)
                c.addOutlineEntry(run_title, key, level=0)
            y = page_h - MARGIN
            c.setFillColorRGB(*GREEN)
            c.setFont("Bold", 9.5)
            c.drawString(MARGIN, y - 9, head)
            c.setFillColorRGB(*GREY)
            c.setFont("Body", 8.5)
            label = f"{os.path.basename(base)}  ·  screen {i + 1} of {len(files)}  ·  page {n} of {total}"
            c.drawString(MARGIN, y - 9 - 14, label)
            y -= 14 + 14 + 6
            c.setFillColorRGB(*INK)
            c.setFont("Body", 11)
            for line in cap_lines:
                c.drawString(MARGIN, y - 3, line)
                y -= 14
            y -= 14
            x = (page_w - w_pt) / 2
            c.drawImage(img, x, y - h_pt, width=w_pt, height=h_pt)
            c.setStrokeColorRGB(0.8, 0.82, 0.8)
            c.setLineWidth(0.6)
            c.rect(x, y - h_pt, w_pt, h_pt, stroke=1, fill=0)
            c.showPage()
    if c:
        c.save()
        print(f"{pdf_path}: {n} pages, {os.path.getsize(pdf_path) / 1e6:.1f} MB")
