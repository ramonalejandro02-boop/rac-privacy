"""Convierte una imagen (fondo IA) en estilo caricatura plana con contornos, para que combine con los personajes.
Uso: python3 caricaturizar.py entrada.png salida.png [colores]"""
import sys
from PIL import Image, ImageFilter, ImageOps, ImageChops, ImageEnhance
src, dst = sys.argv[1], sys.argv[2]; ncol = int(sys.argv[3]) if len(sys.argv) > 3 else 20
im = Image.open(src).convert('RGB')
big = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
flat = big
for _ in range(3): flat = flat.filter(ImageFilter.ModeFilter(7))           # aplana zonas de color
flat = flat.filter(ImageFilter.SMOOTH_MORE)
flat = flat.quantize(colors=ncol, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
flat = ImageEnhance.Color(flat).enhance(1.25)
g = ImageOps.grayscale(big.filter(ImageFilter.GaussianBlur(1.6)))
edges = g.filter(ImageFilter.FIND_EDGES).point(lambda v: 255 if v > 22 else 0).filter(ImageFilter.MaxFilter(3))
ink = Image.new('RGB', flat.size, (27, 20, 16))
out = Image.composite(ink, flat, edges.point(lambda v: int(v * 0.75)))
out.filter(ImageFilter.SMOOTH).save(dst)
