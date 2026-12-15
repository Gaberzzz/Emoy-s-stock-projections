#!/usr/bin/env python3
"""Render the app icon PNGs from the SVG sources (002 research R8).

Dev only; the PNGs are committed so app builds need no Python.

    python3 -m venv .venv && .venv/bin/pip install cairosvg
    .venv/bin/python scripts/render_icons.py
"""
from pathlib import Path

import cairosvg

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "app" / "assets" / "icon-source"
OUT = ROOT / "app" / "assets"

# (source svg, output png, size in px)
TARGETS = [
    ("icon.svg", "icon.png", 1024),
    ("adaptive-foreground.svg", "android-icon-foreground.png", 1024),
    ("adaptive-background.svg", "android-icon-background.png", 1024),
    ("monochrome.svg", "android-icon-monochrome.png", 1024),
    ("splash.svg", "splash-icon.png", 1024),
    ("splash-dark.svg", "splash-icon-dark.png", 1024),
    ("icon.svg", "favicon.png", 48),
]


def main() -> None:
    for src, out, size in TARGETS:
        cairosvg.svg2png(
            url=str(SRC / src),
            write_to=str(OUT / out),
            output_width=size,
            output_height=size,
        )
        print(f"{src} -> {out} ({size}px)")


if __name__ == "__main__":
    main()
