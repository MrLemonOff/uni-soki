import math
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..", "public", "subjects")
S = 1024
INK = (20, 20, 26, 255)
WHITE = (255, 255, 255, 255)
LINE = 30


def layer():
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def sticker(im, width=15):
    alpha = im.getchannel("A").point(lambda v: 255 if v > 40 else 0)
    for _ in range(width // 5):
        alpha = alpha.filter(ImageFilter.MaxFilter(11))
    base = Image.new("RGBA", im.size, (255, 255, 255, 0))
    base.putalpha(alpha)
    base.alpha_composite(im)
    return base


def head():
    src = Image.open(os.path.join(ROOT, "physics.png")).convert("RGBA").resize((S, S), Image.LANCZOS)
    cut = int(S * 0.535)
    top = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    top.paste(src.crop((0, 0, S, cut)), (0, 0))
    chin, d = layer()
    box = (150, 250, 845, 605)
    d.ellipse(box, fill=WHITE, outline=INK, width=LINE)
    chin = sticker(chin, 15)
    chin.paste((0, 0, 0, 0), (0, 0, S, cut - 50))
    chin.alpha_composite(top)
    return chin


def font(size):
    for name in ("arialbd.ttf", "DejaVuSans-Bold.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default(size)


def paw(d, x, y, side):
    d.ellipse((x - 78, y - 68, x + 78, y + 68), fill=WHITE, outline=INK, width=LINE)
    for k in (-1, 1):
        d.line((x + side * 22, y + k * 24, x + side * 66, y + k * 30), fill=INK, width=18)


def board(d, fill):
    d.rounded_rectangle((215, 520, 809, 920), radius=56, fill=fill, outline=INK, width=LINE)


def analyse(d):
    board(d, (47, 111, 214, 255))
    d.line((285, 850, 750, 850), fill=WHITE, width=20)
    d.line((300, 590, 300, 868), fill=WHITE, width=20)
    pts = [(300 + i * 4.2, 790 - 120 * math.sin(i / 100 * math.pi * 1.7) - i * 0.5) for i in range(101)]
    d.line(pts, fill=(255, 206, 84, 255), width=30, joint="curve")
    d.text((655, 660), "\u222b", font=font(210), fill=WHITE, anchor="mm")


def algebre(d):
    board(d, (130, 92, 205, 255))
    for x, s in ((300, 1), (724, -1)):
        d.line((x + s * 55, 590, x, 590, x, 850, x + s * 55, 850), fill=WHITE, width=30, joint="curve")
    for (x, y), t in zip(((432, 660), (592, 660), (432, 790), (592, 790)), ("x", "1", "0", "y")):
        d.text((x, y), t, font=font(118), fill=WHITE, anchor="mm")


def electrostatique(d):
    board(d, (255, 238, 188, 255))
    for k in (-1, 0, 1):
        pts = [(352 + i * 3.2, 720 + k * 118 * math.sin(i / 100 * math.pi)) for i in range(101)]
        d.line(pts, fill=(214, 148, 20, 255), width=20, joint="curve")
    for x, colour, plus in ((350, (222, 74, 74, 255), True), (674, (52, 118, 214, 255), False)):
        d.ellipse((x - 92, 628, x + 92, 812), fill=colour, outline=INK, width=LINE)
        d.line((x - 42, 720, x + 42, 720), fill=WHITE, width=28)
        if plus:
            d.line((x, 678, x, 762), fill=WHITE, width=28)


def mecanique(d):
    board(d, (46, 150, 108, 255))
    pts = [(285 + i * 4.4, 850 - 4 * 250 * (i / 100) * (1 - i / 100)) for i in range(101)]
    for i in range(0, 100, 10):
        d.line(pts[i:i + 6], fill=WHITE, width=22, joint="curve")
    x, y = pts[40]
    d.line((x, y, x + 205, y - 30), fill=(255, 206, 84, 255), width=30)
    d.polygon([(x + 252, y - 37), (x + 176, y + 16), (x + 165, y - 72)], fill=(255, 206, 84, 255))
    d.ellipse((x - 66, y - 66, x + 66, y + 66), fill=(240, 138, 58, 255), outline=INK, width=24)


def architecture(d):
    for i in range(5):
        x = 345 + i * 82
        d.rounded_rectangle((x, 495, x + 42, 945), radius=16, fill=(196, 204, 214, 255), outline=INK, width=18)
    for i in range(4):
        y = 585 + i * 82
        d.rounded_rectangle((215, y, 809, y + 42), radius=16, fill=(196, 204, 214, 255), outline=INK, width=18)
    d.rounded_rectangle((282, 545, 742, 900), radius=44, fill=(38, 72, 92, 255), outline=INK, width=LINE)
    d.rounded_rectangle((382, 632, 642, 812), radius=26, fill=(90, 190, 200, 255), outline=INK, width=18)
    d.text((512, 722), "CPU", font=font(96), fill=INK, anchor="mm")


def programmation(d):
    d.rounded_rectangle((250, 515, 774, 865), radius=44, fill=(196, 204, 214, 255), outline=INK, width=LINE)
    d.rounded_rectangle((296, 560, 728, 822), radius=22, fill=(24, 34, 52, 255))
    d.rounded_rectangle((175, 850, 849, 925), radius=34, fill=(196, 204, 214, 255), outline=INK, width=LINE)
    d.line((420, 635, 355, 690, 420, 745), fill=(108, 214, 150, 255), width=32, joint="curve")
    d.line((604, 635, 669, 690, 604, 745), fill=(108, 214, 150, 255), width=32, joint="curve")
    d.line((545, 622, 480, 762), fill=(255, 206, 84, 255), width=32)


def full(draw):
    obj, d = layer()
    draw(d)
    hands, h = layer()
    paw(h, 215, 800, 1)
    paw(h, 809, 800, -1)
    obj.alpha_composite(hands)
    out = head()
    out.alpha_composite(sticker(obj, 15))
    return out


def icon(draw):
    return full(draw).resize((256, 256), Image.LANCZOS)


LAB_COLOURS = {"mecanique": (46, 150, 108), "electrostatique": (185, 127, 14), "programmation": (90, 95, 199)}


def band(draw, colour):
    w, h, k = 540, 372, 3
    tint = tuple(round(c * 0.67 + 255 * 0.33) for c in colour) + (255,)
    dome = Image.new("RGBA", (w * k, h * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(dome)
    box = (34 * k, 88 * k, 506 * k, 560 * k)
    d.pieslice(box, 180, 360, fill=tint)
    d.arc(box, 180, 360, fill=INK, width=9 * k)
    dome = dome.resize((w, h), Image.LANCZOS)

    cat = full(draw).resize((366, 366), Image.LANCZOS)
    placed = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    placed.alpha_composite(cat, (87, 6))
    shade = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    shade.paste((0, 0, 0, 70), (0, 6), placed.getchannel("A"))
    dome.alpha_composite(shade.filter(ImageFilter.GaussianBlur(5)))
    dome.alpha_composite(placed)
    return dome


if __name__ == "__main__":
    for draw in (analyse, algebre, electrostatique, mecanique, architecture, programmation):
        icon(draw).save(os.path.join(ROOT, draw.__name__ + ".png"))
    for draw in (mecanique, electrostatique, programmation):
        band(draw, LAB_COLOURS[draw.__name__]).save(os.path.join(ROOT, "band", draw.__name__ + ".png"))
