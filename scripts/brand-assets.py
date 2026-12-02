"""Renders the LetsJam Side-Eye app icons, splash, favicon and link-preview card in brand C
(teal #00B4D8, ink #0A0A0A, paper #FFFFFF, Inter Tight Black).
Needs Pillow and node_modules (for the font). Run:  python3 scripts/brand-assets.py"""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, 'node_modules', '@expo-google-fonts', 'inter-tight')
BLACK = os.path.join(FONTS, '900Black', 'InterTight_900Black.ttf')
BOLD = os.path.join(FONTS, '700Bold', 'InterTight_700Bold.ttf')
TEAL, INK, WHITE = (0, 180, 216), (10, 10, 10), (255, 255, 255)


def text_tight(d, xy, text, font, fill, tracking):
    """Draw text with negative letter spacing (Pillow has no tracking option)."""
    x, y = xy
    for ch in text:
        d.text((x, y), ch, font=font, fill=fill)
        x += d.textlength(ch, font=font) + tracking
    return x


def tight_width(d, text, font, tracking):
    return sum(d.textlength(ch, font=font) for ch in text) + tracking * (len(text) - 1)


def eyes(size, scale=1.0, stroke=True, look=(0.21, 0.09)):
    """The Side-Eye mark: two eyes glancing right, centred on a transparent square.
    Drawn 4x larger and scaled down for smooth edges."""
    S = size * 4
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    u = S / 100 * scale
    off = S / 2 - 50 * u
    def circ(cx, cy, r, fill, outline=None, w=0):
        x, y = off + cx * u, off + cy * u
        d.ellipse([x - r * u, y - r * u, x + r * u, y + r * u], fill=fill, outline=outline, width=round(w * u))
    for cx in (33, 67):
        if stroke:
            circ(cx, 50, 17 + 2.5, INK)
            circ(cx, 50, 17 - 2.5, WHITE)
        else:
            circ(cx, 50, 17, None, outline=(0, 0, 0), w=5)
        circ(cx + 100 * look[0] * 0.33, 50 + 100 * look[1] * 0.33, 8, INK if stroke else (0, 0, 0))
    return im.resize((size, size), Image.LANCZOS)


def icon(size):
    im = Image.new('RGBA', (size, size), TEAL + (255,))
    im.alpha_composite(eyes(size))
    return im.convert('RGB')


def wordmark(height, color=INK):
    font = ImageFont.truetype(BLACK, height)
    tmp = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
    tr = -height * 0.05
    w = tight_width(tmp, 'letsjam', font, tr)
    l, t, r, b = tmp.textbbox((0, 0), 'letsjam', font=font)
    im = Image.new('RGBA', (round(w) + 8, (b - t) + 8), (0, 0, 0, 0))
    text_tight(ImageDraw.Draw(im), (4 - l, 4 - t), 'letsjam', font, color, tr)
    return im


def splash():
    im = Image.new('RGBA', (1200, 480), (0, 0, 0, 0))
    e = eyes(400, scale=1.25)
    wm = wordmark(150)
    wm.thumbnail((700, 200))
    x = (1200 - (330 + 30 + wm.width)) // 2
    im.alpha_composite(e, (x - 35, 40))
    im.alpha_composite(wm, (x + 360, (480 - wm.height) // 2 + 10))
    return im


def og():
    W, H = 1200, 630
    im = Image.new('RGBA', (W, H), TEAL + (255,))
    d = ImageDraw.Draw(im)
    im.alpha_composite(eyes(120, scale=1.2), (50, 18))
    im.alpha_composite(wordmark(48), (176, 62))
    big = ImageFont.truetype(BLACK, 250)
    text_tight(d, (64, 96), 'CALL', big, INK, -14)
    text_tight(d, (64, 300), 'IT.', big, INK, -14)
    sub = ImageFont.truetype(BOLD, 40)
    lines = ['Friend pools with', 'free coins. Whoever’s', 'right takes the pot.']
    for i, line in enumerate(lines):
        d.text((720, 200 + i * 52), line, font=sub, fill=INK)
    pill = ImageFont.truetype(BOLD, 30)
    label = 'free coins · no cash · 18+'
    pw = d.textlength(label, font=pill) + 56
    d.rounded_rectangle([720, 400, 720 + pw, 458], radius=29, fill=INK)
    d.text((720 + 28, 410), label, font=pill, fill=WHITE)
    return im.convert('RGB')


def main():
    out = lambda p: os.path.join(ROOT, p)
    for path, size in [('assets/icon.png', 1024), ('public/icon-512.png', 512), ('public/icon-192.png', 192),
                       ('public/apple-touch-icon.png', 180), ('assets/favicon.png', 48)]:
        icon(size).save(out(path))
    # Android adaptive icon: monogram inside the 66% safe zone on a teal background
    eyes(1024, scale=0.62).save(out('assets/android-icon-foreground.png'))
    Image.new('RGB', (1024, 1024), TEAL).save(out('assets/android-icon-background.png'))
    eyes(1024, scale=0.62, stroke=False).save(out('assets/android-icon-monochrome.png'))
    # Splash: the eyes + letsjam wordmark on teal (app.json splash backgroundColor #00B4D8)
    splash().save(out('assets/splash-icon.png'))
    og().save(out('public/og.png'))
    print('brand assets written')


if __name__ == '__main__':
    main()
