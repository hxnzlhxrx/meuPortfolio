"""Codifica un búfer RGBA crudo como WebP (lo llama generate.js).

Uso: python encode_webp.py <raw> <ancho> <alto> <salida.webp> <calidad> <calidad_alfa> <opaque|alpha>
Requiere Pillow con soporte WebP. Solo se usa al regenerar las texturas (npm run textures).
"""

import sys

from PIL import Image

raw, width, height, out, quality, alpha_quality, mode = sys.argv[1:8]
with open(raw, "rb") as handle:
    data = handle.read()
image = Image.frombytes("RGBA", (int(width), int(height)), data)
if mode == "opaque":
    image = image.convert("RGB")
image.save(out, "WEBP", quality=int(quality), alpha_quality=int(alpha_quality), method=6)
