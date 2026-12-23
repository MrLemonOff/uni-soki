from PIL import Image, ImageDraw

S = 4
N = 256
base = Image.open("public/brand/soki-mascot-bold.png").convert("RGBA")
size = N * S
icon = Image.new("RGBA", (size, size), (0, 0, 0, 0))
ImageDraw.Draw(icon).ellipse([0, 0, size - 1, size - 1], fill=(79, 122, 58, 255))
inner = int(size * 0.74)
cat = base.resize((inner, inner), Image.LANCZOS)
white = Image.new("RGBA", cat.size, (255, 255, 255, 255))
white.putalpha(cat.getchannel("A"))
icon.alpha_composite(white, ((size - inner) // 2, (size - inner) // 2))
icon.resize((N, N), Image.LANCZOS).save("public/brand/soki-tutor.png", optimize=True)
