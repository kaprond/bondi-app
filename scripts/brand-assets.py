"""Renders the LetsJam app icons, splash, favicon and link-preview card in brand C
(teal #00B4D8, ink #0A0A0A, paper #FFFFFF, Inter Tight Black).
Needs Pillow and node_modules (for the font). Run:  python3 scripts/brand-assets.py"""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, 'node_modules', '@expo-google-fonts', 'inter-tight')
BLACK = os.path.join(FONTS, '900Black', 'InterTight_900Black.ttf')
BOLD = os.path.join(FONTS, '700Bold', 'InterTight_700Bold.ttf')
TEAL, INK, WHITE = (0, 180, 216), (10, 10, 10), (255, 255, 255)
MARK = 'LJ'


def text_tight(d, xy, text, font, fill, tracking):
    """Draw text with negative letter spacing (Pillow has no tracking option)."""
    x, y = xy
    for ch in text:
        d.text((x, y), ch, font=font, fill=fill)
        x += d.textlength(ch, font=font) + tracking
    return x


def tight_width(d, text, font, tracking):
    return sum(d.textlength(ch, font=font) for ch in text) + tracking * (len(text) - 1)


def mark(size, color=INK, scale=0.58):
    """The 'LJ' monogram centred on a transparent square."""
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    font = ImageFont.truetype(BLACK, round(size * scale))
    tr = -size * scale * 0.06
    w = tight_width(d, MARK, font, tr)
    l, t, r, b = d.textbbox((0, 0), MARK, font=font)
    text_tight(d, ((size - w) / 2 - l, (size - (b - t)) / 2 - t), MARK, font, color, tr)
    return im


def icon(size):
    im = Image.new('RGBA', (size, size), TEAL + (255,))
    im.alpha_composite(mark(size))
    return im.convert('RGB')


def wordmark(height, color=INK):
    font = ImageFont.truetype(BLACK, height)
    tmp = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
    tr = -height * 0.05
    w = tight_width(tmp, 'LETSJAM', font, tr)
    l, t, r, b = tmp.textbbox((0, 0), 'LETSJAM', font=font)
    im = Image.new('RGBA', (round(w) + 8, (b - t) + 8), (0, 0, 0, 0))
    text_tight(ImageDraw.Draw(im), (4 - l, 4 - t), 'LETSJAM', font, color, tr)
    return im


def splash():
    im = Image.new('RGBA', (1200, 480), (0, 0, 0, 0))
    wm = wordmark(200)
    wm.thumbnail((1100, 440))
    im.alpha_composite(wm, ((1200 - wm.width) // 2, (480 - wm.height) // 2))
    return im


def og():
    W, H = 1200, 630
    im = Image.new('RGBA', (W, H), TEAL + (255,))
    d = ImageDraw.Draw(im)
    im.alpha_composite(wordmark(48), (72, 64))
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
    mark(1024, scale=0.40).save(out('assets/android-icon-foreground.png'))
    Image.new('RGB', (1024, 1024), TEAL).save(out('assets/android-icon-background.png'))
    mark(1024, color=(0, 0, 0), scale=0.40).save(out('assets/android-icon-monochrome.png'))
    # Splash: black LETSJAM wordmark on teal (app.json splash backgroundColor #00B4D8)
    splash().save(out('assets/splash-icon.png'))
    og().save(out('public/og.png'))
    print('brand assets written')


if __name__ == '__main__':
    main()
