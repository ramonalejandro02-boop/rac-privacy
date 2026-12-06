"""marca.py · tu marca para los cierres (CTA) de las dos skills del kit: logo o foto de perfil, nombre y palabra para «Comenta X».

  python marca.py                                         → enseña la marca que hay ahora
  python marca.py --logo C:/ruta/mi-logo.png --nombre "@micuenta"
  python marca.py --desde https://www.youtube.com/@micanal --nombre "@micanal"   (baja la foto de perfil del canal)
  python marca.py --desde https://www.twitch.tv/micanal      (o un perfil de Instagram/TikTok: si la web no deja, pásale el archivo)
  python marca.py --palabra GTA --texto "y te paso el directo completo" --texto-curiosidades "y te paso la guía completa"
  python marca.py --en "Comenta GTA"     (curiosidades: la frase de la voz donde entra el cierre)
  python marca.py --quitar                                  → sin marca (los clips acaban sin cierre)

Guarda la marca en <clips-de-directos>/marca/ (logo.png redondo + marca.json) y la copia al kit de gta6-curiosidades
(kit/marca/), así el cierre de los clips y el de los vídeos de curiosidades llevan tu logo y tu nombre. Nada se sube a internet.
"""
import argparse, glob, json, os, re, shutil, subprocess, sys, tempfile, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import escribir, leer  # noqa: E402

AQUI = os.path.dirname(os.path.abspath(__file__))
SKILL = os.path.dirname(AQUI)
DIR = os.path.join(SKILL, 'marca')
GTA = os.path.join(os.path.dirname(SKILL), 'gta6-curiosidades', 'kit', 'marca')
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36'}
VACIA = {'nombre': '', 'logo': '', 'palabra': '', 'texto': 'y te paso el directo completo', 'texto_curiosidades': 'y te paso la guía completa', 'en': ''}


def bajar(url, destino):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r, open(destino, 'wb') as f:
        f.write(r.read())
    return destino


def foto_de_perfil(url, carpeta):
    """La foto de perfil de un canal: YouTube con yt-dlp (avatar); el resto, la imagen de la página (og:image)."""
    if re.search(r'youtube\.com|youtu\.be', url):
        r = subprocess.run([sys.executable, '-m', 'yt_dlp', '-J', '--flat-playlist', '--playlist-items', '0', url],
                           capture_output=True, text=True, encoding='utf-8', errors='replace')
        try:
            th = json.loads(r.stdout).get('thumbnails') or []
            av = next((t for t in th if 'avatar' in str(t.get('id', ''))), None) or (th[-1] if th else None)
            if av and av.get('url'):
                return bajar(av['url'], os.path.join(carpeta, 'perfil.jpg'))
        except ValueError:
            pass
    req = urllib.request.Request(url, headers=UA)
    html = urllib.request.urlopen(req, timeout=30).read().decode('utf-8', 'replace')
    m = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)', html) or \
        re.search(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image', html)
    if not m:
        sys.exit('✗ Esa página no deja ver la foto de perfil (pasa en Instagram sin sesión). Descárgala tú y usa --logo archivo.png')
    return bajar(m.group(1).replace('&amp;', '&'), os.path.join(carpeta, 'perfil.jpg'))


def redondo(origen, destino, lado=512):
    """Logo cuadrado y redondo con fondo transparente (si ya es PNG con transparencia, se respeta tal cual)."""
    from PIL import Image, ImageDraw
    im = Image.open(origen).convert('RGBA')
    transparente = im.getextrema()[3][0] < 250
    w, h = im.size
    c = min(w, h)
    im = im.crop(((w - c) // 2, (h - c) // 2, (w - c) // 2 + c, (h - c) // 2 + c)).resize((lado, lado), Image.LANCZOS)
    if not transparente:
        mask = Image.new('L', (lado * 4, lado * 4), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, lado * 4 - 1, lado * 4 - 1), fill=255)
        im.putalpha(mask.resize((lado, lado), Image.LANCZOS))
    im.save(destino)
    return destino


def guardar(m):
    os.makedirs(DIR, exist_ok=True)
    escribir(os.path.join(DIR, 'marca.json'), m)
    if os.path.isdir(os.path.dirname(GTA)):
        os.makedirs(GTA, exist_ok=True)
        g = dict(m)
        if m.get('logo'):
            shutil.copy(os.path.join(DIR, m['logo']), os.path.join(GTA, 'logo.png'))
            g['logo'] = 'kit/marca/logo.png'
        escribir(os.path.join(GTA, 'marca.json'), g)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--logo', help='tu logo o foto de perfil (png/jpg)')
    ap.add_argument('--desde', help='enlace de tu canal o perfil (YouTube, Twitch, Instagram, TikTok…) para bajar la foto')
    ap.add_argument('--nombre', help='el nombre que sale en el cierre (@micuenta)')
    ap.add_argument('--palabra', help='la palabra de «Comenta X» (por ejemplo GTA)')
    ap.add_argument('--texto', help='lo que prometes al comentar (por defecto: y te paso el directo completo)')
    ap.add_argument('--texto-curiosidades', help='la promesa en los vídeos de curiosidades (por defecto: y te paso la guía completa)')
    ap.add_argument('--en', help='curiosidades: la frase de la voz donde entra el cierre (por ejemplo «Sígueme en @micuenta»)')
    ap.add_argument('--quitar', action='store_true')
    a = ap.parse_args()
    m = dict(VACIA, **(leer(os.path.join(DIR, 'marca.json'), {}) or {}))
    if a.quitar:
        guardar(dict(VACIA))
        print('✓ Marca quitada: los clips y los vídeos acaban sin cierre de cuenta.')
        return
    if a.logo or a.desde:
        tmp = tempfile.mkdtemp(prefix='marca-')
        origen = a.logo if a.logo else foto_de_perfil(a.desde, tmp)
        os.makedirs(DIR, exist_ok=True)
        redondo(origen, os.path.join(DIR, 'logo.png'))
        m['logo'] = 'logo.png'
        shutil.rmtree(tmp, ignore_errors=True)
    for k in ('nombre', 'palabra', 'texto', 'texto_curiosidades', 'en'):
        if getattr(a, k) is not None:
            m[k] = getattr(a, k).strip()
    if any(getattr(a, k) for k in ('logo', 'desde', 'nombre', 'palabra', 'texto', 'texto_curiosidades', 'en')):
        guardar(m)
        print('✓ Marca guardada (clips y curiosidades).')
    print(f'  nombre: {m.get("nombre") or "—"} · logo: {os.path.join(DIR, m["logo"]) if m.get("logo") else "—"} · '
          f'«Comenta {m.get("palabra") or "—"}» {m.get("texto") or ""}')
    if not m.get('logo') and not m.get('nombre'):
        print('  (sin marca: pásale a Claude tu logo, tu foto de perfil o el enlace de tu canal para ponerla)')


if __name__ == '__main__':
    main()
