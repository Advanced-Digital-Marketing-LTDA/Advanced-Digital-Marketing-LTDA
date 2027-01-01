#!/usr/bin/env bash
# Regenerates the subsetted Latin webfonts in src/lib/assets/fonts/.
#
# All three subsets must include the Latin-1 accented ranges below — without
# them, Portuguese headings (ã, ç, é, í, ó, …) fall back to the system font
# mid-word. The list also covers every non-ASCII symbol the rendered copy
# uses: © £ · º × ÷ – — ‘ ’ “ ” … ≈ and the ← ↑ → ↓ ↗ ↘ arrows. Archivo has no
# diagonal arrows, so ↗ and ↘ are its → turned 45 degrees.
#
# Requires fonttools + brotli (e.g. python3 -m venv /tmp/fonttools-venv).
# Source fonts (OFL), from the official google/fonts repo:
#   https://github.com/google/fonts/raw/main/ofl/archivoblack/ArchivoBlack-Regular.ttf
#   https://github.com/google/fonts/raw/main/ofl/archivo/Archivo%5Bwdth%2Cwght%5D.ttf
# Archivo Regular/SemiBold are instances of the variable font (v2.001).
set -euo pipefail

BLACK="${1:?usage: subset-fonts.sh /path/to/ArchivoBlack-Regular.ttf '/path/to/Archivo[wdth,wght].ttf'}"
VARIABLE="${2:?usage: subset-fonts.sh /path/to/ArchivoBlack-Regular.ttf '/path/to/Archivo[wdth,wght].ttf'}"
FONTS_DIR="$(dirname "$0")/../src/lib/assets/fonts"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

UNICODES="U+0020-007E,U+00A3,U+00A9,U+00B7,U+00BA,U+00C0-00C4,U+00C7-00CF,U+00D1-00D7,U+00D9-00DC,U+00E0-00E4,U+00E7-00EF,U+00F1-00F7,U+00F9-00FC,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2026,U+2190-2193,U+2197,U+2198,U+2248"

add_diagonal_arrows() {
  local source="$1" target="$2"
  python3 - "$source" "$target" <<'PY'
import math
import sys

from fontTools.misc.transform import Transform
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

source, target = sys.argv[1:]
font = TTFont(source)
glyphs = font.getGlyphSet()
arrow = font.getBestCmap()[0x2192]
bounds = BoundsPen(glyphs)
glyphs[arrow].draw(bounds)
x_min, y_min, x_max, y_max = bounds.bounds
center = ((x_min + x_max) / 2, (y_min + y_max) / 2)
for code, name, angle in ((0x2197, 'arrowupright', 45), (0x2198, 'arrowdownright', -45)):
    turn = Transform().translate(*center).rotate(math.radians(angle)).translate(-center[0], -center[1])
    pen = TTGlyphPen(glyphs)
    glyphs[arrow].draw(TransformPen(pen, turn))
    glyph = pen.glyph()
    font.setGlyphOrder([*font.getGlyphOrder(), name])
    font['glyf'][name] = glyph
    glyph.recalcBounds(font['glyf'])
    font['hmtx'][name] = (font['hmtx'][arrow][0], glyph.xMin)
    for table in font['cmap'].tables:
        if table.isUnicode():
            table.cmap[code] = name
font.save(target)
PY
}

subset() {
  local source="$1" target="$2"
  add_diagonal_arrows "$source" "$WORK/with-arrows.ttf"
  pyftsubset "$WORK/with-arrows.ttf" \
    --output-file="$target" --flavor=woff2 \
    --unicodes="$UNICODES" \
    --layout-features='*' --no-hinting --desubroutinize
  echo "wrote $target"
}

fonttools varLib.instancer --update-name-table -o "$WORK/Archivo-Regular.ttf" "$VARIABLE" wdth=100 wght=400 >/dev/null
fonttools varLib.instancer --update-name-table -o "$WORK/Archivo-SemiBold.ttf" "$VARIABLE" wdth=100 wght=600 >/dev/null

subset "$BLACK" "$FONTS_DIR/ArchivoBlack-sub.woff2"
subset "$WORK/Archivo-Regular.ttf" "$FONTS_DIR/Archivo-Regular-sub.woff2"
subset "$WORK/Archivo-SemiBold.ttf" "$FONTS_DIR/Archivo-SemiBold-sub.woff2"
