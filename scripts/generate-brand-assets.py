#!/usr/bin/env python3
"""Generate static brand assets (Open Graph image + Apple touch icon).

These are build artifacts committed to /public so the static export needs no
image generation at runtime. Re-run after changing the brand tokens:

    python3 scripts/generate-brand-assets.py

Requires Pillow (PIL). Fonts: Arial on macOS; the script falls back to the PIL
default font when unavailable.
"""
from __future__ import annotations

import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

BG = (7, 13, 13)
SURFACE = (16, 28, 25)
MINT = (85, 230, 183)
MINT_SOFT = (169, 255, 224)
TEXT = (233, 255, 247)
MUTED = (157, 184, 173)

FONT_DIRS = [
    "/System/Library/Fonts/Supplemental",
    "/System/Library/Fonts",
    "/usr/share/fonts/truetype/dejavu",
]


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    candidates = []
    for directory in FONT_DIRS:
        candidates.append(os.path.join(directory, "Arial Bold.ttf" if bold else "Arial.ttf"))
        candidates.append(os.path.join(directory, "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"))
        candidates.append(os.path.join(directory, "Arial Unicode.ttf"))
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def draw_tracked(draw: ImageDraw.ImageDraw, xy, text, font, fill, tracking: int):
    x, y = xy
    for char in text:
        draw.text((x, y), char, font=font, fill=fill)
        x += draw.textlength(char, font=font) + tracking
    return x


def draw_brackets(draw: ImageDraw.ImageDraw, x: int, y: int, size: int, width: int):
    arm = int(size * 0.3)
    draw.line([(x + arm, y), (x, y), (x, y + size), (x + arm, y + size)], fill=MINT, width=width, joint="curve")
    right = x + size
    draw.line(
        [(right - arm, y), (right, y), (right, y + size), (right - arm, y + size)],
        fill=MINT,
        width=width,
        joint="curve",
    )


def build_og(path: str) -> None:
    width, height = 1200, 630
    image = Image.new("RGB", (width, height), BG)

    # Faint engineering grid.
    grid = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    grid_draw = ImageDraw.Draw(grid)
    for x in range(0, width, 60):
        grid_draw.line([(x, 0), (x, height)], fill=(85, 230, 183, 16), width=1)
    for y in range(0, height, 60):
        grid_draw.line([(0, y), (width, y)], fill=(85, 230, 183, 16), width=1)

    # Glow behind the symbol.
    glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)
    glow_draw.ellipse([(720, 90), (1200, 570)], fill=(85, 230, 183, 70))
    glow = glow.filter(ImageFilter.GaussianBlur(110))

    image = Image.alpha_composite(image.convert("RGBA"), grid)
    image = Image.alpha_composite(image, glow)

    draw = ImageDraw.Draw(image)

    # Brand symbol (matches BrandMark / hero particle geometry).
    draw_brackets(draw, 830, 175, 280, 14)

    wordmark_font = load_font(76, bold=True)
    tagline_font = load_font(30)
    kicker_font = load_font(19)
    small_font = load_font(17)

    draw.text((90, 150), "blxnkl1", font=wordmark_font, fill=TEXT)
    draw_tracked(draw, (92, 246), "[ ]  INDEPENDENT TECHNOLOGY GROUP", kicker_font, MINT, 3)

    headline_font = load_font(46, bold=True)
    draw.text((90, 316), "BLANK THE FIRST.", font=headline_font, fill=TEXT)
    draw.text((90, 386), "Building Beyond the Known.", font=tagline_font, fill=MINT_SOFT)

    draw.line([(90, 470), (560, 470)], fill=(85, 230, 183, 90), width=2)
    draw.text((90, 496), "Software  ·  Research  ·  Games  ·  Security", font=small_font, fill=MUTED)
    draw.text((90, 546), "teaminfinity.ir", font=small_font, fill=(107, 128, 121))

    image.convert("RGB").save(path, "PNG", optimize=True)


def build_touch_icon(path: str) -> None:
    size = 180
    image = Image.new("RGB", (size, size), BG)
    draw = ImageDraw.Draw(image)
    draw_brackets(draw, 44, 46, 92, 9)
    image.save(path, "PNG", optimize=True)


if __name__ == "__main__":
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    public = os.path.join(root, "public")
    os.makedirs(public, exist_ok=True)
    build_og(os.path.join(public, "og.png"))
    build_touch_icon(os.path.join(public, "apple-touch-icon.png"))
    print("wrote public/og.png and public/apple-touch-icon.png")
