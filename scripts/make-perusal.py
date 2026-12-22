"""Make watermarked perusal page images for a work page (/works/<slug>).

Usage (from site/):
    python scripts/make-perusal.py "<score.pdf>" <slug> <pages> [arrangeme]
    e.g. python scripts/make-perusal.py "C:/.../Of Songbirds and Squalls (Solo Piano).pdf" of-songbirds-and-squalls 2
         python scripts/make-perusal.py "C:/.../Mirage score.pdf" mirage 2-10
         python scripts/make-perusal.py "C:/.../Improv.pdf" improvisation-for-solo-piano-book-i 3,6,9

Add `arrangeme` for pieces licensed and sold there: the footer then drops "Licensed copies at
coopermapes.com", which would be untrue for them.

Writes public/works/<slug>/perusal-1-<hash>.jpg, -2-<hash>.jpg, ... (numbered in output
order, old ones deleted) and prints the `perusal:` lines to paste into app/lib/scoreWorks.ts.

Needs pdftoppm (poppler) on PATH and Pillow. Pages render at 150 dpi: sharp enough
to read every marking when enlarged, too low for a clean print.
"""
import hashlib
import io
import math
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFont

DPI = 150
WATERMARK = "PERUSAL"
FOOTER = "Perusal score. Not for performance. Licensed copies at coopermapes.com"
FOOTER_ARRANGEME = "Perusal score. Not for performance. Licensed copies through ArrangeMe"
FONT = "C:/Windows/Fonts/arialbd.ttf"


def parse_pages(spec):
    pages = []
    for part in spec.split(","):
        if "-" in part:
            a, b = part.split("-")
            pages += range(int(a), int(b) + 1)
        else:
            pages.append(int(part))
    return pages


def watermark(img, footer):
    w, h = img.size
    diag = math.hypot(w, h)
    # Big diagonal word across the page, light enough to read the music through.
    size = int(diag / 7)
    font = ImageFont.truetype(FONT, size)
    layer = Image.new("RGBA", (int(diag), int(diag)), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    tw = d.textlength(WATERMARK, font=font)
    d.text(((diag - tw) / 2, (diag - size) / 2), WATERMARK, font=font, fill=(110, 110, 110, 56))
    layer = layer.rotate(math.degrees(math.atan2(h, w)), resample=Image.BICUBIC)
    out = img.convert("RGBA")
    out.alpha_composite(layer, (int((w - diag) / 2), int((h - diag) / 2)))
    # Small footer line on every page.
    d = ImageDraw.Draw(out)
    f2 = ImageFont.truetype(FONT, max(14, w // 90))
    fw = d.textlength(footer, font=f2)
    d.text(((w - fw) / 2, h - f2.size * 1.4), footer, font=f2, fill=(90, 90, 90, 255))
    return out.convert("RGB")


def main():
    if len(sys.argv) not in (4, 5) or (len(sys.argv) == 5 and sys.argv[4] != "arrangeme"):
        sys.exit(__doc__)
    pdf, slug, spec = sys.argv[1], sys.argv[2], sys.argv[3]
    footer = FOOTER_ARRANGEME if len(sys.argv) == 5 else FOOTER
    out_dir = os.path.join("public", "works", slug)
    os.makedirs(out_dir, exist_ok=True)
    for f in os.listdir(out_dir):
        if f.startswith("perusal-") and f.endswith(".jpg"):
            os.remove(os.path.join(out_dir, f))
    lines = []
    with tempfile.TemporaryDirectory() as tmp:
        for n, page in enumerate(parse_pages(spec), start=1):
            base = os.path.join(tmp, f"p{page}")
            subprocess.run(["pdftoppm", "-r", str(DPI), "-f", str(page), "-l", str(page),
                            "-jpeg", "-singlefile", pdf, base], check=True)
            img = watermark(Image.open(base + ".jpg"), footer)
            buf = io.BytesIO()
            img.save(buf, "JPEG", quality=82, optimize=True, progressive=True)
            # Content hash in the name: Next's image cache keys on the URL, so a regenerated
            # page needs a new file name or the old version keeps being served.
            name = f"perusal-{n}-{hashlib.sha1(buf.getvalue()).hexdigest()[:8]}.jpg"
            with open(os.path.join(out_dir, name), "wb") as fh:
                fh.write(buf.getvalue())
            lines.append(f'{{ src: "/works/{slug}/{name}", width: {img.width}, height: {img.height} }},')
    print("perusal: [")
    for line in lines:
        print("  " + line)
    print("],")


if __name__ == "__main__":
    main()
