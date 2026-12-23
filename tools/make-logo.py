

from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
src = Image.open(ROOT / "tools" / "assets" / "logo-source.webp").convert("L")

ink = ImageOps.invert(src).point(lambda v: 0 if v < 28 else min(255, int((v - 28) * 1.45)))
box = ink.point(lambda v: 255 if v > 60 else 0).getbbox()
pad = 24
box = (box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad)
ink = ink.crop(box)
side = max(ink.size)
sq = Image.new("L", (side, side), 0)
sq.paste(ink, ((side - ink.width) // 2, (side - ink.height) // 2))

out = Image.new("RGBA", sq.size, (20, 20, 24, 255))
out.putalpha(sq)
brand = ROOT / "public" / "brand"
brand.mkdir(parents=True, exist_ok=True)
out.resize((768, 768), Image.LANCZOS).save(brand / "soki-mascot.png", optimize=True)

def tile(size, radius_ratio=0.24, bg=(214, 234, 248), line=(16, 46, 70)):
    t = Image.new("RGBA", (size * 4, size * 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(t)
    d.rounded_rectangle((0, 0, size * 4 - 1, size * 4 - 1), radius=int(size * 4 * radius_ratio), fill=bg + (255,))
    inner = int(size * 4 * 0.78)
    m = sq.resize((inner, inner), Image.LANCZOS)

    m = m.filter(ImageFilter.MaxFilter(5)) if size <= 64 else m
    col = Image.new("RGBA", (inner, inner), line + (255,))
    col.putalpha(m)
    t.alpha_composite(col, ((size * 4 - inner) // 2, (size * 4 - inner) // 2 + size // 20))
    return t.resize((size, size), Image.LANCZOS)

tile(512).save(ROOT / "app" / "icon.png", optimize=True)
tile(180, radius_ratio=0.0).save(ROOT / "app" / "apple-icon.png", optimize=True)
print("logo assets written")
