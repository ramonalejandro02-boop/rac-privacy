"""miniatura.py · miniatura vertical (portada) de cada clip, automática: el mejor fotograma + el título grande + tu logo.

  python miniatura.py <clip.mp4>                     → <clip>-miniatura.jpg al lado del clip (1080×1920)
  python miniatura.py <carpeta>                      → todas las que falten en esa carpeta (y subcarpetas)
  python miniatura.py <clip.mp4> --titulo "SE LE HUNDE EL COCHE" --t 652.3 --rehacer

El fotograma sale del vídeo ORIGINAL con el mismo encuadre del clip (cámara arriba, juego abajo…) y SIN subtítulos: se miran
~14 instantes del momento y gana el más nítido, con cara y bien iluminado (--t lo fija a mano, en segundos del vídeo original).
El texto es el título de la ficha (o --titulo), en 2-3 líneas grandes con la última en amarillo; el logo de marca/ va arriba.
Deja la ruta en la ficha (<clip>.json → "miniatura") y el panel la enseña con su botón de descargar.
"""
import argparse, glob, os, re, subprocess, sys, tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import correr, escribir, leer, sondear  # noqa: E402

W, H = 1080, 1920
SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FUENTES = ['C:/Windows/Fonts/ariblk.ttf', '/System/Library/Fonts/Supplemental/Arial Black.ttf', '/Library/Fonts/Arial Black.ttf',
           'C:/Windows/Fonts/impact.ttf', '/System/Library/Fonts/Supplemental/Impact.ttf', '/usr/share/fonts/truetype/msttcorefonts/Arial_Black.ttf']


def fuente(tam):
    from PIL import ImageFont
    for f in FUENTES:
        if os.path.isfile(f):
            return ImageFont.truetype(f, tam)
    return ImageFont.load_default(size=tam)


def fotograma(ficha, t, destino):
    """Un fotograma 1080×1920 sin subtítulos: del vídeo original con el encuadre del clip; si no está, del propio clip."""
    import clip as CL
    d = ficha.get('carpeta_fuente') or ''
    info = leer(os.path.join(d, 'info.json'), {}) or {}
    video = os.path.join(d, info.get('video') or 'video.mp4')
    if d and os.path.isfile(video):
        S = sondear(video)
        cam = leer(os.path.join(d, 'camara.json'), {}) or {}
        vf = CL.filtro(ficha.get('diseno') or 'juego', S, cam)
        c, s = correr(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', video, '-filter_complex', vf, '-map', '[v]', '-frames:v', '1', destino])
        if not c and os.path.isfile(destino):
            return destino
    return None


def nota(png):
    """Nitidez + cara + luz: cuanto más alto, mejor portada."""
    import cv2
    import numpy as np
    im = cv2.imread(png)
    if im is None:
        return -1
    g = cv2.cvtColor(cv2.resize(im, (540, 960)), cv2.COLOR_BGR2GRAY)
    nit = min(1.0, cv2.Laplacian(g, cv2.CV_64F).var() / 900)
    luz = 1 - abs(float(g.mean()) - 115) / 115
    cas = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    caras = cas.detectMultiScale(g, 1.1, 6, minSize=(40, 40))
    cara = min(1.0, max((w * h for (_, _, w, h) in caras), default=0) / 9000)
    return 0.45 * nit + 0.25 * max(0, luz) + 0.30 * cara


def instantes(ficha, n=14):
    """Instantes del vídeo original dentro del clip (sin los trozos cortados ni el cierre)."""
    t0, t1 = float(ficha.get('t0', 0)), float(ficha.get('t1', 0))
    fin = t1 - 3.5 if t1 - t0 > 10 else t1 - 0.5
    cortes = ficha.get('cortes') or []
    out = []
    for i in range(n):
        t = t0 + 0.8 + (fin - t0 - 0.8) * i / max(1, n - 1)
        if not any(a <= t <= b for a, b in cortes):
            out.append(round(t, 2))
    return out or [t0 + 1]


def partir(titulo, fnt, ancho):
    from PIL import ImageDraw, Image
    dr = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    pal, lin, cur = titulo.split(), [], ''
    for w in pal:
        prueba = (cur + ' ' + w).strip()
        if dr.textlength(prueba, font=fnt) <= ancho or not cur:
            cur = prueba
        else:
            lin.append(cur)
            cur = w
    if cur:
        lin.append(cur)
    return lin


def componer(base, titulo, destino, marca):
    from PIL import Image, ImageDraw, ImageFilter
    im = Image.open(base).convert('RGB').resize((W, H))
    # degradado oscuro abajo para que el texto se lea
    grad = Image.new('L', (1, H))
    for y in range(H):
        grad.putpixel((0, y), int(max(0, min(235, (y - H * 0.42) / (H * 0.5) * 235))))
    negro = Image.new('RGB', (W, H), (8, 6, 12))
    im = Image.composite(negro, im, grad.resize((W, H)))
    dr = ImageDraw.Draw(im)
    titulo = re.sub(r'\s+', ' ', titulo.upper()).strip()
    tam = 150
    while tam > 70:
        fnt = fuente(tam)
        lin = partir(titulo, fnt, W - 190)
        from PIL import ImageDraw, Image
        largo = max(ImageDraw.Draw(Image.new('RGB', (10, 10))).textlength(l, font=fnt) for l in lin)
        if len(lin) <= 3 and largo <= W - 150:
            break
        tam -= 8
    alto = int(tam * 1.08)
    y = int(H * 0.80) - alto * len(lin)
    for i, l in enumerate(lin):
        color = (255, 193, 77) if i == len(lin) - 1 and len(lin) > 1 else (255, 255, 255)
        w = dr.textlength(l, font=fnt)
        dr.text(((W - w) / 2, y + i * alto), l, font=fnt, fill=color, stroke_width=max(6, tam // 14), stroke_fill=(10, 8, 14))
    # logo de la persona arriba a la izquierda
    logo = os.path.join(SKILL, 'marca', marca['logo']) if marca.get('logo') else ''
    if logo and os.path.isfile(logo):
        lg = Image.open(logo).convert('RGBA').resize((150, 150))
        sombra = Image.new('RGBA', (170, 170), (0, 0, 0, 0))
        ImageDraw.Draw(sombra).ellipse((5, 8, 165, 168), fill=(0, 0, 0, 140))
        im.paste(sombra.filter(ImageFilter.GaussianBlur(6)), (40, 60), sombra.filter(ImageFilter.GaussianBlur(6)))
        im.paste(lg, (50, 66), lg)
    im.save(destino, quality=90, optimize=True)
    return destino


def hacer(mp4, titulo=None, t=None, rehacer=False):
    fj = os.path.splitext(mp4)[0] + '.json'
    ficha = leer(fj, {}) or {}
    destino = os.path.splitext(mp4)[0] + '-miniatura.jpg'
    if os.path.isfile(destino) and not rehacer and ficha.get('miniatura'):
        return None
    marca = leer(os.path.join(SKILL, 'marca', 'marca.json'), {}) or {}
    tmp = tempfile.mkdtemp(prefix='mini-')
    mejor, nm = None, -1
    for i, ti in enumerate([t] if t is not None else instantes(ficha)):
        png = fotograma(ficha, ti, os.path.join(tmp, f'f{i}.png'))
        if not png:
            break
        n = nota(png)
        if n > nm:
            mejor, nm, tbueno = png, n, ti
    if not mejor:   # sin el vídeo original: un fotograma del propio clip (lleva los subtítulos)
        mejor = os.path.join(tmp, 'clip.png')
        correr(['ffmpeg', '-v', 'error', '-y', '-ss', '1.0', '-i', mp4, '-frames:v', '1', mejor])
        tbueno = None
    componer(mejor, titulo or ficha.get('titulo') or os.path.splitext(os.path.basename(mp4))[0], destino, marca)
    ficha['miniatura'] = os.path.basename(destino)
    if tbueno is not None:
        ficha['miniatura_t'] = tbueno
    if os.path.isfile(fj) or ficha:
        escribir(fj, ficha)
    return destino


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('objetivo', help='un clip .mp4 o una carpeta')
    ap.add_argument('--titulo')
    ap.add_argument('--t', type=float, help='instante del vídeo original para el fotograma (segundos)')
    ap.add_argument('--rehacer', action='store_true')
    a = ap.parse_args()
    if os.path.isdir(a.objetivo):
        mp4s = [m for m in sorted(glob.glob(os.path.join(a.objetivo, '**', '*.mp4'), recursive=True))
                if os.sep + 'fuentes' + os.sep not in m and os.path.isfile(os.path.splitext(m)[0] + '.json')]
        n = 0
        for m in mp4s:
            r = hacer(m, rehacer=a.rehacer)
            if r:
                n += 1
                print(f'✓ {os.path.relpath(r, a.objetivo)}', flush=True)
        print(f'{n} miniatura(s) nuevas de {len(mp4s)} clips.')
        return
    r = hacer(a.objetivo, a.titulo, a.t, rehacer=True)
    print(f'✓ {r}')


if __name__ == '__main__':
    main()
