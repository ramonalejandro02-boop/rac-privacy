"""nuevo.py · crea un proyecto de vídeo de curiosidades/guías de GTA 6 (19-11-2026).

  python nuevo.py "Cómo conseguir el coche X" [--carpeta <dónde>] [--formato vertical|horizontal]
  python nuevo.py --lote temas.json          (muchos de golpe: [{"tema": "...", "fuentes": ["url", ...]}, ...])

Deja en <carpeta>/<AAAA-MM-DD · tema>/:
  escena.html  (la plantilla con el kit GTA: cámbiala con las palabras ancla de voz.txt)
  kit/         (gta.js, gta.css y las fuentes libres)
  voz.txt      (el guion: lo escribe Claude tras investigar)
  fuentes.md   (una URL por dato; lo que no tiene fuente no sale)
  estilo.json  (música y volumen)
El motor, la voz (David Martin, ElevenLabs), el render y la mezcla son los de la skill videos-explicativos-claude.
"""
import argparse, datetime, json, os, re, shutil, sys

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
AQUI = os.path.dirname(os.path.abspath(__file__))
SKILL = os.path.dirname(AQUI)
DEF = os.path.join(os.path.expanduser('~'), 'Documents', 'Videos explicativos', 'GTA 6')


def limpio(t):
    return re.sub(r'[<>:"/\\|?*]+', '', t).strip()[:70]


def crear(tema, carpeta=DEF, fuentes=(), formato='vertical'):
    d = os.path.join(carpeta, f'{datetime.date.today():%Y-%m-%d} · {limpio(tema)}')
    if os.path.exists(os.path.join(d, 'escena.html')):
        print(f'· ya existe: {d}')
        return d
    os.makedirs(os.path.join(d, 'voz'), exist_ok=True)
    shutil.copytree(os.path.join(SKILL, 'kit'), os.path.join(d, 'kit'), dirs_exist_ok=True)
    shutil.copy2(os.path.join(SKILL, 'plantillas', 'escena-gta.html'), os.path.join(d, 'escena.html'))
    with open(os.path.join(d, 'voz.txt'), 'w', encoding='utf-8') as f:
        f.write('')
    with open(os.path.join(d, 'fuentes.md'), 'w', encoding='utf-8') as f:
        f.write(f'# Fuentes · {tema}\n\nUna URL por dato (y si es oficial, de la comunidad o un rumor). Lo que no tiene fuente NO sale en el vídeo.\n\n'
                + ''.join(f'- {u}\n' for u in fuentes))
    with open(os.path.join(d, 'estilo.json'), 'w', encoding='utf-8') as f:
        json.dump({'musica': 'outrun-1', 'musica_db': -22, 'tema': tema, 'formato': formato, 'voz': 'David Martin (ElevenLabs)', 'voz_id': 'Nh2zY9kknu6z4pZy6FhD'},
                  f, ensure_ascii=False, indent=1)
    print(f'✓ {d}')
    return d


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('tema', nargs='?')
    ap.add_argument('--carpeta', default=DEF)
    ap.add_argument('--lote')
    ap.add_argument('--formato', default='vertical', choices=['vertical', 'horizontal'])
    a = ap.parse_args()
    if a.lote:
        for x in json.load(open(a.lote, encoding='utf-8')):
            crear(x['tema'], a.carpeta, x.get('fuentes', []), a.formato)
    elif a.tema:
        crear(a.tema, a.carpeta, (), a.formato)
    else:
        ap.error('Pon un tema o --lote temas.json')


if __name__ == '__main__':
    main()
