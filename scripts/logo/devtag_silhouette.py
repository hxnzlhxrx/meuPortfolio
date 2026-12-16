"""Silueta de </gishikoDev_> en trazados SVG para la pantalla de carga (src/boot/).

Reproduce cómo pinta el navegador la firma del header (DevTag.module.css, .logo):
- Bricolage Grotesque Variable, el subset latin de @fontsource-variable que carga main.jsx;
- wght 700 y opsz 14.4 (0.9rem con font-optical-sizing: auto, que fija opsz = tamaño en px);
- formada con HarfBuzz, el mismo motor de Chrome y Firefox, con sus rasgos por defecto (kern…)
  y sin ligaduras opcionales, que los navegadores apagan cuando hay letter-spacing;
- letter-spacing 0.035em detrás de cada carácter, también del último;
- itálica sintética: la fuente no trae cursiva y el navegador inclina 1/4 (≈ 14°) sobre la
  línea base.

Las medidas salen en px del DevTag, en la caja de su anillo (.glow): 33 px de alto y 5.5 px
fuera del enlace, que lleva 10 px de relleno lateral; el texto queda centrado en vertical
(línea base a (ascendente − descendente) / 2 por debajo del centro).

Uso: npm run logo:silhouette  (python -B scripts/logo/devtag_silhouette.py)
Requiere: pip install fonttools brotli uharfbuzz (solo para regenerar; el resultado se versiona).
"""

from io import BytesIO
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
FONT = ROOT / "node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2"
OUT = ROOT / "src/boot/devtagSilhouette.js"

TEXT = "</gishikoDev_>"
FONT_SIZE = 14.4  # px: 0.9rem
WEIGHT = 700
LETTER_SPACING = 0.035  # em
SKEW = 0.25  # itálica sintética de Skia (Chrome): tan(θ) = 1/4
RING_HEIGHT = 33  # px: --devtag-glow-h
TEXT_X = 10 + 5.5  # relleno del enlace + lo que sobresale el anillo
NO_LIGATURES = {"liga": False, "clig": False, "dlig": False, "hlig": False, "calt": False}


def fmt(value):
    """Número compacto: dos decimales sin ceros sobrantes."""
    text = f"{value:.2f}".rstrip("0").rstrip(".")
    return "0" if text in ("-0", "") else text


def load_font():
    ttf = TTFont(FONT)
    ttf.flavor = None
    buffer = BytesIO()
    ttf.save(buffer)
    os2 = ttf["OS/2"]
    return buffer.getvalue(), ttf["head"].unitsPerEm, os2.sTypoAscender, -os2.sTypoDescender


class BoundsPen(TransformPen):
    """TransformPen que además apunta los límites de los puntos ya transformados."""

    def __init__(self, out, matrix, bounds):
        super().__init__(out, matrix)
        self.bounds = bounds

    def _track(self, *points):
        for x, y in (self._transformPoint(p) for p in points):
            self.bounds[0] = min(self.bounds[0], x)
            self.bounds[1] = min(self.bounds[1], y)
            self.bounds[2] = max(self.bounds[2], x)
            self.bounds[3] = max(self.bounds[3], y)

    def moveTo(self, pt):
        self._track(pt)
        super().moveTo(pt)

    def lineTo(self, pt):
        self._track(pt)
        super().lineTo(pt)

    def curveTo(self, *points):
        self._track(*points)
        super().curveTo(*points)

    def qCurveTo(self, *points):
        self._track(*(p for p in points if p is not None))
        super().qCurveTo(*points)


def main():
    data, upm, ascender, descender = load_font()
    face = hb.Face(data)
    font = hb.Font(face)
    font.scale = (upm, upm)
    font.set_variations({"wght": WEIGHT, "opsz": FONT_SIZE})

    buf = hb.Buffer()
    buf.add_str(TEXT)
    buf.guess_segment_properties()
    hb.shape(font, buf, NO_LIGATURES)

    scale = FONT_SIZE / upm
    spacing = LETTER_SPACING * upm
    baseline = RING_HEIGHT / 2 + scale * (ascender - descender) / 2
    bounds = [float("inf"), float("inf"), float("-inf"), float("-inf")]
    glyphs = []
    pen_x = 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        origin_x = pen_x + pos.x_offset
        origin_y = pos.y_offset
        svg = SVGPathPen(None, ntos=fmt)
        # Fuente (y hacia arriba) → SVG (y hacia abajo), con el sesgo de la itálica sintética
        matrix = (
            scale,
            0,
            SKEW * scale,
            -scale,
            TEXT_X + scale * (origin_x + SKEW * origin_y),
            baseline - scale * origin_y,
        )
        font.draw_glyph_with_pen(info.codepoint, BoundsPen(svg, matrix, bounds))
        glyphs.append(svg.getCommands())
        pen_x += pos.x_advance + spacing

    text_width = scale * pen_x
    width = TEXT_X * 2 + text_width
    lines = [
        "// Generado por scripts/logo/devtag_silhouette.py — no editar a mano.",
        "// </gishikoDev_> tal como lo pinta el DevTag del header (Bricolage Grotesque 700, opsz 14.4,",
        "// letter-spacing 0.035em, itálica sintética), en px del DevTag a 0.9rem: caja del anillo",
        "// (33 px de alto) y límites de la tinta de las letras.",
        "export const DEVTAG_SILHOUETTE = {",
        f"  text: '{TEXT}',",
        f"  width: {fmt(width)},",
        f"  height: {RING_HEIGHT},",
        "  ink: {",
        f"    left: {fmt(bounds[0])},",
        f"    top: {fmt(bounds[1])},",
        f"    right: {fmt(bounds[2])},",
        f"    bottom: {fmt(bounds[3])},",
        "  },",
        "  glyphs: [",
        *(f"    '{glyph}'," for glyph in glyphs),
        "  ],",
        "};",
        "",
    ]
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("\n".join(lines), encoding="utf-8", newline="\n")
    print(f"{OUT.relative_to(ROOT)}: {len(glyphs)} glifos, {fmt(width)}×{RING_HEIGHT} px, {OUT.stat().st_size} bytes")


if __name__ == "__main__":
    main()
