"""fichas.py · la ficha de cada clip: viralidad, título, descripción, hashtags y estado (la lee el panel).

  python fichas.py <carpeta>                    → lista los clips de la carpeta (y subcarpetas) con su ficha
  python fichas.py <carpeta> --pendientes       → solo los que aún no tienen puntuación de viralidad (con su texto, para leerlos)
  python fichas.py <carpeta> --cambios          → los que la persona ha marcado «Pedir cambios» en el panel, con lo que pide
  python fichas.py <clip.mp4> --viral 82 --porque "gancho en 1 s, remate claro" --titulo "…" --descripcion "…" \
                   --hashtags "#gta6 #clips" [--estado bueno] [--notas "…"]

Cada clip tiene al lado su <clip>.json (lo crea clip.py). Claude puntúa con la guía de referencias/viralidad.md: lee el texto del
clip, mira 2-3 fotogramas y pone la nota de 0 a 100, el motivo en una frase, un título gancho y una descripción con el crédito.
Estados: por_revisar · cambios · bueno · publicar · publicado · descartado (el panel los mueve arrastrando).
"""
import argparse, datetime, glob, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import escribir, leer  # noqa: E402

ESTADOS = ('por_revisar', 'cambios', 'bueno', 'publicar', 'publicado', 'descartado')


def clips_en(carpeta):
    out = []
    for mp4 in sorted(glob.glob(os.path.join(carpeta, '**', '*.mp4'), recursive=True)):
        fj = os.path.splitext(mp4)[0] + '.json'
        if os.path.isfile(fj) and os.sep + 'fuentes' + os.sep not in mp4:
            out.append((mp4, fj))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('objetivo', help='una carpeta (lista) o un clip .mp4/.json (lo cambia)')
    ap.add_argument('--pendientes', action='store_true')
    ap.add_argument('--cambios', action='store_true', help='solo los que tienen cambios pedidos')
    ap.add_argument('--viral', type=int)
    ap.add_argument('--porque', default=None)
    ap.add_argument('--titulo', default=None)
    ap.add_argument('--descripcion', default=None)
    ap.add_argument('--hashtags', default=None)
    ap.add_argument('--estado', choices=ESTADOS)
    ap.add_argument('--notas', default=None)
    a = ap.parse_args()
    if os.path.isdir(a.objetivo):
        cs = clips_en(a.objetivo)
        n = 0
        for mp4, fj in cs:
            f = leer(fj, {}) or {}
            if a.pendientes and f.get('viral') is not None:
                continue
            if a.cambios and f.get('estado') != 'cambios':
                continue
            n += 1
            print(f'\n■ {os.path.relpath(mp4, a.objetivo)} · {f.get("duracion", "?")} s · viral {f.get("viral", "—")} · {f.get("estado", "por_revisar")}')
            print(f'  título: {f.get("titulo") or "—"}')
            m = f.get('momento') or {}
            if m:
                print(f'  señales: {m.get("puntos")} puntos · {", ".join(m.get("motivos") or []) or "voz"}')
            if a.pendientes:
                print(f'  texto: {(f.get("texto") or "")[:900]}')
            if a.cambios:
                print(f'  pide: {f.get("cambios") or "—"}')
                print(f'  rehacer con: clip.py {f.get("carpeta_fuente") or "<fuente>"} --t0 {f.get("t0")} --t1 {f.get("t1")} --salida {mp4}')
        print(f'\n{n} clip(s){" sin puntuar" if a.pendientes else ""} de {len(cs)}.')
        return
    fj = os.path.splitext(a.objetivo)[0] + '.json'
    if not os.path.isfile(fj):
        sys.exit(f'✗ No hay ficha: {fj} (se crea al hacer el clip con clip.py)')
    f = leer(fj, {}) or {}
    if a.viral is not None:
        f['viral'] = max(0, min(100, a.viral))
    for k in ('porque', 'titulo', 'descripcion', 'notas'):
        v = getattr(a, k)
        if v is not None:
            f[k] = v.strip()
    if a.hashtags is not None:
        f['hashtags'] = [h if h.startswith('#') else '#' + h for h in a.hashtags.replace(',', ' ').split() if h.strip('#')]
    if a.estado:
        f['estado'] = a.estado
    f['actualizado'] = datetime.datetime.now().isoformat(timespec='seconds')
    escribir(fj, f)
    print(f'✓ {os.path.basename(a.objetivo)} · viral {f.get("viral", "—")} · {f.get("titulo", "")}')


if __name__ == '__main__':
    main()
