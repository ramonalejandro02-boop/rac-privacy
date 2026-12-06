"""panel.py · panel en el navegador (localhost) para ver, ordenar y organizar todos los clips. Sin instalar nada (solo Python).

  python panel.py                         → busca clips en Documentos/Clips (y Documents/Clips)
  python panel.py <carpeta> [<carpeta>…]  → otras carpetas (por ejemplo E:/mis-clips)
  python panel.py --puerto 8770 --no-abrir

Abre http://127.0.0.1:8770 : tablero por estados (Por revisar, Buenos, Para publicar, Publicados, Descartados) que se arrastran,
cuadrícula ordenada por viralidad, reproductor con sonido, título/descripción/hashtags editables y botones de copiar.
Todo se guarda en la ficha de cada clip (<clip>.json, al lado del vídeo). Solo escucha en este ordenador (127.0.0.1): nada sale a internet.
"""
import argparse, glob, hashlib, http.server, json, mimetypes, os, re, socketserver, subprocess, sys, threading, urllib.parse, webbrowser

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import escribir, leer  # noqa: E402

AQUI = os.path.dirname(os.path.abspath(__file__))
HTML = os.path.join(os.path.dirname(AQUI), 'panel', 'panel.html')
EDITABLES = {'estado', 'titulo', 'descripcion', 'hashtags', 'notas', 'favorito', 'orden', 'viral', 'porque', 'cambios'}
NOWIN = getattr(subprocess, 'CREATE_NO_WINDOW', 0)


def raices_por_defecto():
    casa = os.path.expanduser('~')
    rs = [os.path.join(casa, d, 'Clips') for d in ('Documents', 'Documentos')]
    return [r for r in rs if os.path.isdir(r)] or [rs[0]]


class Catalogo:
    def __init__(self, raices):
        self.raices = [os.path.abspath(r) for r in raices]
        self.mapa = {}
        self.lock = threading.Lock()

    def escanear(self):
        mapa, lista = {}, []
        for raiz in self.raices:
            for mp4 in glob.glob(os.path.join(raiz, '**', '*.mp4'), recursive=True):
                partes = os.path.relpath(mp4, raiz).split(os.sep)
                if 'fuentes' in partes or any(p.startswith('.') for p in partes):
                    continue
                cid = hashlib.sha1(os.path.abspath(mp4).lower().encode('utf-8')).hexdigest()[:12]
                mapa[cid] = mp4
                fj = os.path.splitext(mp4)[0] + '.json'
                f = leer(fj, {}) or {}
                st = os.stat(mp4)
                f['tiene_mini'] = os.path.isfile(os.path.splitext(mp4)[0] + '-miniatura.jpg')
                lista.append(dict(f, id=cid, archivo=os.path.basename(mp4), proyecto=partes[0] if len(partes) > 1 else os.path.basename(raiz),
                                  carpeta=os.path.dirname(mp4), tam=st.st_size, fecha=int(st.st_mtime), ficha=os.path.isfile(fj),
                                  estado=f.get('estado') or 'por_revisar'))
        with self.lock:
            self.mapa = mapa
        lista.sort(key=lambda c: -c['fecha'])
        return lista

    def ruta(self, cid):
        with self.lock:
            return self.mapa.get(cid)


def miniatura(mp4):
    d = os.path.join(os.path.dirname(mp4), '.miniaturas')
    jpg = os.path.join(d, os.path.splitext(os.path.basename(mp4))[0] + '.jpg')
    if not os.path.isfile(jpg) or os.path.getmtime(jpg) < os.path.getmtime(mp4):
        os.makedirs(d, exist_ok=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '1.2', '-i', mp4, '-frames:v', '1', '-vf', 'scale=360:-2', '-q:v', '4', jpg],
                       capture_output=True, creationflags=NOWIN)
    return jpg if os.path.isfile(jpg) else None


def hacer_manejador(cat):
    class M(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def enviar(self, codigo, cuerpo, tipo='application/json; charset=utf-8', extra=None):
            if isinstance(cuerpo, (dict, list)):
                cuerpo = json.dumps(cuerpo, ensure_ascii=False).encode('utf-8')
            elif isinstance(cuerpo, str):
                cuerpo = cuerpo.encode('utf-8')
            self.send_response(codigo)
            self.send_header('Content-Type', tipo)
            self.send_header('Content-Length', str(len(cuerpo)))
            self.send_header('Cache-Control', 'no-store')
            for k, v in (extra or {}).items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(cuerpo)

        def archivo(self, ruta, tipo=None, descarga=False):
            tam = os.path.getsize(ruta)
            tipo = tipo or mimetypes.guess_type(ruta)[0] or 'application/octet-stream'
            rng = re.match(r'bytes=(\d*)-(\d*)', self.headers.get('Range') or '')
            a, b = 0, tam - 1
            if rng and (rng.group(1) or rng.group(2)):
                if rng.group(1):
                    a = int(rng.group(1))
                    b = int(rng.group(2)) if rng.group(2) else tam - 1
                else:
                    a = max(0, tam - int(rng.group(2)))
                b = min(b, tam - 1)
                self.send_response(206)
                self.send_header('Content-Range', f'bytes {a}-{b}/{tam}')
            else:
                self.send_response(200)
            self.send_header('Content-Type', tipo)
            self.send_header('Accept-Ranges', 'bytes')
            self.send_header('Content-Length', str(b - a + 1))
            if descarga:
                self.send_header('Content-Disposition', "attachment; filename*=UTF-8''" + urllib.parse.quote(os.path.basename(ruta)))
            self.end_headers()
            with open(ruta, 'rb') as fh:
                fh.seek(a)
                quedan = b - a + 1
                try:
                    while quedan > 0:
                        trozo = fh.read(min(1 << 20, quedan))
                        if not trozo:
                            break
                        self.wfile.write(trozo)
                        quedan -= len(trozo)
                except (ConnectionResetError, BrokenPipeError, ConnectionAbortedError):
                    pass

        def do_GET(self):
            u = urllib.parse.urlparse(self.path)
            p = u.path
            if p in ('/', '/index.html'):
                return self.enviar(200, open(HTML, encoding='utf-8').read(), 'text/html; charset=utf-8')
            if p == '/api/clips':
                return self.enviar(200, {'raices': cat.raices, 'clips': cat.escanear()})
            m = re.match(r'^/(v|m|descargar|mini|bajar-mini)/([0-9a-f]{12})', p)
            if m:
                ruta = cat.ruta(m.group(2))
                if not ruta or not os.path.isfile(ruta):
                    return self.enviar(404, {'error': 'no existe'})
                if m.group(1) in ('mini', 'bajar-mini'):   # la miniatura de verdad (miniatura.py), a tamaño completo
                    jpg = os.path.splitext(ruta)[0] + '-miniatura.jpg'
                    if not os.path.isfile(jpg):
                        return self.enviar(404, {'error': 'sin miniatura'})
                    return self.archivo(jpg, 'image/jpeg', descarga=m.group(1) == 'bajar-mini')
                if m.group(1) == 'm':
                    jpg = miniatura(ruta)
                    return self.archivo(jpg, 'image/jpeg') if jpg else self.enviar(404, {'error': 'sin miniatura'})
                return self.archivo(ruta, 'video/mp4', descarga=m.group(1) == 'descargar')
            return self.enviar(404, {'error': 'no existe'})

        def do_POST(self):
            m = re.match(r'^/api/clip/([0-9a-f]{12})$', urllib.parse.urlparse(self.path).path)
            ruta = cat.ruta(m.group(1)) if m else None
            if not ruta:
                return self.enviar(404, {'error': 'no existe'})
            try:
                cambios = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or b'{}')
            except ValueError:
                return self.enviar(400, {'error': 'datos mal formados'})
            fj = os.path.splitext(ruta)[0] + '.json'
            f = leer(fj, {}) or {'archivo': os.path.basename(ruta)}
            for k, v in cambios.items():
                if k in EDITABLES:
                    f[k] = v
            escribir(fj, f)
            return self.enviar(200, {'ok': True})
    return M


class Servidor(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = sys.platform != 'win32'   # en Windows «reuse» deja abrir dos paneles en el mismo puerto: no


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('carpetas', nargs='*')
    ap.add_argument('--puerto', type=int, default=8770)
    ap.add_argument('--no-abrir', action='store_true')
    a = ap.parse_args()
    raices = a.carpetas or raices_por_defecto()
    for r in raices:
        os.makedirs(r, exist_ok=True)
    cat = Catalogo(raices)
    srv = None
    for puerto in range(a.puerto, a.puerto + 20):
        try:
            srv = Servidor(('127.0.0.1', puerto), hacer_manejador(cat))
            break
        except OSError:
            continue
    if not srv:
        sys.exit('✗ No hay ningún puerto libre entre ' + str(a.puerto) + ' y ' + str(a.puerto + 19))
    url = f'http://127.0.0.1:{srv.server_address[1]}'
    n = len(cat.escanear())
    print(f'✓ Panel de clips en {url} · {n} clip(s) en: ' + ' · '.join(cat.raices), flush=True)
    print('  (deja esta ventana abierta mientras lo usas; Ctrl+C para cerrarlo)', flush=True)
    if not a.no_abrir:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()
