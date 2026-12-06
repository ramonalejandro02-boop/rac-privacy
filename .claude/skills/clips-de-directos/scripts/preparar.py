"""preparar.py · comprueba el equipo para el kit GTA 6 de Viegas Estudio y, CON PERMISO, instala lo que falte.

El mismo archivo va en las dos skills del kit (clips-de-directos y gta6-curiosidades). Mira la carpeta en la que está
para saber qué comprobar; con --kit comprueba las dos.

  python preparar.py                 → lista clara: qué hay, qué falta, qué es cada cosa y para qué sirve
  python preparar.py --kit           → lo mismo para las dos skills del kit
  python preparar.py --json          → lo mismo en JSON (para Claude)
  python preparar.py --instalar      → instala lo que falta: pregunta «¿lo instalo?» antes de CADA cosa
  python preparar.py --instalar --si → instala sin preguntar (solo cuando la persona ya ha dicho que sí en el chat)
  python preparar.py --instalar --con-opcionales   → además lo opcional (Whisper en la tarjeta, modelo de Whisper…)

Instala con winget (Windows), Homebrew (Mac), pip (paquetes de Python) y npm (Playwright). En Linux solo dice la orden.
Nunca pide ni escribe contraseñas ni claves: la de ElevenLabs la pone la persona (ver la guía de la skill).
Solo usa la biblioteca estándar de Python, así que funciona aunque falte todo lo demás.
"""
import argparse, glob, importlib.util, json, os, pathlib, platform, shutil, subprocess, sys

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:   # noqa: BLE001
    pass

AQUI = pathlib.Path(__file__).resolve().parent
SKILL = AQUI.parent
SKILLS = SKILL.parent
WIN, MAC = sys.platform == 'win32', sys.platform == 'darwin'
SO = 'windows' if WIN else ('mac' if MAC else 'linux')
CASA = pathlib.Path.home()
DOCS = CASA / ('Documents' if (CASA / 'Documents').exists() else 'Documentos')
TRABAJO = DOCS / 'Videos explicativos'          # aquí se instala Playwright una vez (lo busca render.mjs)
ELEVEN_AFILIADO = 'https://try.elevenlabs.io/1g3b3lh61c6s'
CHROMES = [os.environ.get('CHROME_PATH'), 'C:/Program Files/Google/Chrome/Application/chrome.exe',
           'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
           os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Google/Chrome/Application/chrome.exe'),
           '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium']


def correr(cmd, timeout=40, **k):
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=timeout,
                           shell=WIN and cmd[0] in ('npm', 'npx'), creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0), **k)
        return r.returncode, ((r.stdout or '') + (r.stderr or '')).strip()
    except Exception as e:   # noqa: BLE001
        return -1, str(e)


def hay(mod, py=None):
    """¿Está este paquete en este Python (o en otro Python que se le pase)?"""
    if py is None or os.path.abspath(py) == os.path.abspath(sys.executable):
        try:
            return importlib.util.find_spec(mod) is not None
        except Exception:   # noqa: BLE001
            return False
    c, _ = correr([py, '-c', f'import importlib.util,sys; sys.exit(0 if importlib.util.find_spec("{mod}") else 1)'])
    return c == 0


def pythons():
    """Otros Python del equipo (pasa mucho: uno tiene Whisper y la tarjeta, otro no)."""
    c = []
    if WIN:
        code, o = correr(['py', '-0p'])
        if code == 0:
            c += [l.split()[-1] for l in o.splitlines() if l.strip().lower().endswith('.exe')]
        c += glob.glob(os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Python', 'pythoncore-*', 'python.exe'))
        c += glob.glob(os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Programs', 'Python', 'Python3*', 'python.exe'))
    c += [shutil.which(n) for n in ('python3.13', 'python3.12', 'python3.11', 'python3.10', 'python3', 'python')]
    vistos, out = set(), []
    for p in c:
        if p and os.path.exists(p) and os.path.abspath(p).lower() not in vistos:
            vistos.add(os.path.abspath(p).lower())
            out.append(p)
    return out


def nvidia():
    c, o = correr(['nvidia-smi', '--query-gpu=name,memory.total', '--format=csv,noheader'])
    return o.splitlines()[0].strip() if c == 0 and o else ''


def modelo_whisper_bajado():
    raices = [CASA / '.cache' / 'huggingface' / 'hub', pathlib.Path(os.environ.get('HF_HOME', '')) / 'hub' if os.environ.get('HF_HOME') else None]
    for r in raices:
        if r and r.exists() and any('large-v3-turbo' in d.name for d in r.iterdir()):
            return True
    return False


def arial_black():
    rutas = ['C:/Windows/Fonts/ariblk.ttf', '/Library/Fonts/Arial Black.ttf', '/System/Library/Fonts/Supplemental/Arial Black.ttf',
             '/usr/share/fonts/truetype/msttcorefonts/Arial_Black.ttf']
    return any(os.path.exists(r) for r in rutas)


# ------------------------------------------------------------------------------------------------ lista de comprobaciones
# Cada cosa: nombre · qué es (en sencillo) · para qué la usa la skill · cómo se instala · tamaño aproximado · obligatoria u opcional
INSTALAR = {
    # nombre: {windows: (tipo, dato), mac: (...), linux: texto}
    'ffmpeg': {'windows': ('winget', 'Gyan.FFmpeg'), 'mac': ('brew', 'ffmpeg'), 'linux': 'sudo apt install ffmpeg'},
    'Node.js': {'windows': ('winget', 'OpenJS.NodeJS.LTS'), 'mac': ('brew', 'node'), 'linux': 'sudo apt install nodejs npm'},
    'Google Chrome': {'windows': ('winget', 'Google.Chrome'), 'mac': ('brew-cask', 'google-chrome'), 'linux': 'sudo apt install chromium'},
    'Deno': {'windows': ('winget', 'DenoLand.Deno'), 'mac': ('brew', 'deno'), 'linux': 'curl -fsSL https://deno.land/install.sh | sh'},
}


def comprobar(cuales):
    py = sys.executable
    otros = [p for p in pythons() if os.path.abspath(p).lower() != os.path.abspath(py).lower()]
    gpu = nvidia()
    it = []

    def add(nombre, que, para, ok, detalle='', como=None, tam='', opcional=False, skill='las dos'):
        it.append({'nombre': nombre, 'que_es': que, 'para': para, 'ok': bool(ok), 'detalle': detalle, 'como': None if ok else como,
                   'tam': tam, 'opcional': opcional, 'skill': skill})

    # --- común
    add('Python 3.10 o más', 'el lenguaje en el que están escritos los scripts', 'ejecutar los pasos de la skill',
        sys.version_info >= (3, 10), f'{platform.python_version()} · {py}', ('aviso', 'Instala Python 3.11 o 3.12 desde python.org (marca «Add to PATH»)'))
    ff = bool(shutil.which('ffmpeg') and shutil.which('ffprobe'))
    add('ffmpeg', 'la navaja suiza del vídeo: corta, monta, pone subtítulos y deja el sonido a −14 LUFS', 'todo el vídeo y el audio',
        ff, shutil.which('ffmpeg') or 'no está', ('sistema', 'ffmpeg'), '≈ 200 MB')
    if ff:
        c, o = correr(['ffmpeg', '-hide_banner', '-encoders'])
        nv = 'h264_nvenc' in o
        add('Codificador de la tarjeta (NVENC)', 'que la tarjeta NVIDIA haga el MP4 (mucho más rápido)', 'renderizar rápido',
            nv, 'sí' if nv else 'no: se usa el procesador (x264), funciona igual pero más lento', None, '', opcional=True)
    libre = shutil.disk_usage(str(CASA)).free / 1e9
    add('Espacio en disco', 'sitio para descargas y archivos de trabajo', 'un directo de 10 min a 1080p ocupa ≈ 500 MB',
        libre > 10, f'{libre:.0f} GB libres', ('aviso', 'Libera espacio o trabaja en otro disco'), '')

    if 'clips' in cuales:
        s = 'clips-de-directos'
        add('yt-dlp', 'el descargador de vídeos de YouTube y Twitch', 'bajar el directo o solo un tramo, con su chat y «lo más visto»',
            hay('yt_dlp'), '', ('pip', 'yt-dlp'), '≈ 3 MB', skill=s)
        add('Deno', 'un motor de JavaScript que yt-dlp necesita para YouTube desde noviembre de 2025', 'que YouTube deje descargar',
            shutil.which('deno'), shutil.which('deno') or 'no está', ('sistema', 'Deno'), '≈ 40 MB', skill=s)
        add('numpy', 'cálculo rápido con números', 'medir los gritos y picos de voz y del chat', hay('numpy'), '', ('pip', 'numpy'), '≈ 20 MB', skill=s)
        add('OpenCV', 'visión por ordenador', 'encontrar la cámara del streamer (la cara) dentro del vídeo',
            hay('cv2'), '', ('pip', 'opencv-python'), '≈ 40 MB', skill=s)
        add('faster-whisper', 'la IA que escucha y escribe lo que se dice, palabra a palabra', 'buscar risas y exclamaciones y hacer los subtítulos',
            hay('faster_whisper'), '', ('pip', 'faster-whisper'), '≈ 100 MB', skill=s)
        add('Modelo de Whisper (large-v3-turbo)', 'el «cerebro» de Whisper; se baja solo la primera vez que se usa', 'transcribir con buena calidad',
            modelo_whisper_bajado(), 'ya descargado' if modelo_whisper_bajado() else 'se descargará solo al primer clip',
            ('modelo', ''), '≈ 1,6 GB', opcional=True, skill=s)
        if gpu:
            tc = False
            if hay('torch'):
                c, o = correr([py, '-c', 'import torch;print(torch.cuda.is_available())'], timeout=90)
                tc = 'True' in o
            otro_tc = None
            if not tc:   # ¿otro Python del equipo ya lo tiene? Entonces mejor usar ese que bajar 2,5 GB
                for p in otros:
                    c, o = correr([p, '-c', 'import torch, faster_whisper; print(torch.cuda.is_available())'], timeout=90)
                    if c == 0 and 'True' in o:
                        otro_tc = p
                        break
            add('PyTorch con CUDA', f'el puente para que Whisper use tu tarjeta ({gpu})', 'transcribir unas 10 veces más rápido',
                tc, 'usa la tarjeta' if tc else ('en ESTE Python no, pero sí en ' + otro_tc + ': usa ese Python para la skill' if otro_tc
                                                  else 'sin CUDA: Whisper irá por el procesador (más lento)'),
                ('aviso', f'Usa este Python para los scripts: "{otro_tc}"') if otro_tc else ('torch', ''), '≈ 2,5 GB', opcional=True, skill=s)
        add('Letra Arial Black', 'la tipografía gruesa de los subtítulos y el título del clip', 'que los subtítulos se lean bien',
            arial_black(), 'viene con Windows y Mac', ('aviso', 'En Linux: sudo apt install ttf-mscorefonts-installer'), '', skill=s)
        add('TwitchDownloaderCLI', 'programa aparte para bajar el chat de un VOD de Twitch', 'sumar las risas del chat de Twitch (opcional)',
            shutil.which('TwitchDownloaderCLI'), 'no hace falta para YouTube',
            ('aviso', 'Opcional: descárgalo de github.com/lay295/TwitchDownloader (Releases) si quieres el chat de Twitch'), '≈ 70 MB', opcional=True, skill=s)

    if 'curiosidades' in cuales:
        s = 'gta6-curiosidades'
        exp = SKILLS / 'videos-explicativos-claude'
        add('Skill videos-explicativos-claude', 'el motor de animación, voz, render y mezcla en el que se apoya el kit GTA 6',
            'convertir la escena en vídeo', (exp / 'scripts' / 'render.mjs').exists(), str(exp),
            ('aviso', 'Viene en el zip del kit GTA 6: descomprímela junto a esta skill, en ~/.claude/skills/'), '', skill=s)
        c, o = correr(['node', '--version'])
        mayor = int(o.lstrip('v').split('.')[0]) if c == 0 and o.startswith('v') else 0
        add('Node.js 18 o más', 'el programa que mueve las animaciones', 'hacer las fotos de cada fotograma', mayor >= 18,
            o if c == 0 else 'no está', ('sistema', 'Node.js'), '≈ 80 MB', skill=s)
        ch = next((p for p in CHROMES if p and os.path.exists(p)), None)
        add('Google Chrome', 'el navegador; se usa «sin ventana» para dibujar cada fotograma', 'pintar la escena a 1080×1920',
            ch, ch or 'no está', ('sistema', 'Google Chrome'), '≈ 400 MB', skill=s)
        pw = (TRABAJO / 'node_modules' / 'playwright').exists() or (DOCS / 'Motion Graphics' / 'node_modules' / 'playwright').exists()
        add('Playwright', 'el «mando a distancia» de Chrome', 'que Claude controle Chrome sin ventana durante el render',
            pw, str(TRABAJO / 'node_modules' / 'playwright'), ('npm', 'playwright'), '≈ 10 MB', skill=s)
        add('numpy + scipy', 'cálculo y sonido con Python', 'componer la música propia (outrun, synthwave, trap) y mezclarla bajo la voz',
            hay('numpy') and hay('scipy'), '', ('pip', 'numpy scipy'), '≈ 60 MB', skill=s)
        clave = bool(os.environ.get('ELEVENLABS_API_KEY')) or (CASA / '.viegas' / 'elevenlabs.env').exists()
        add('Voz de ElevenLabs', 'la voz en off (David Martin) con sus tiempos palabra a palabra',
            'la narración del vídeo (o el conector de ElevenLabs en Claude, sin claves)', clave,
            'clave guardada (no se muestra)' if clave else 'sin clave en este equipo: vale el conector de ElevenLabs en Claude',
            ('aviso', f'Crea tu cuenta de ElevenLabs (enlace de afiliado: {ELEVEN_AFILIADO}) y conecta el conector en Claude, '
                      'o guarda tu clave TÚ en ~/.viegas/elevenlabs.env (ELEVENLABS_API_KEY=...). Nunca la pegues en el chat.'),
            '', opcional=True, skill=s)
        add('faster-whisper', 'la IA que escucha y escribe lo que se dice', 'solo si pones TU voz grabada: saca sus tiempos',
            hay('faster_whisper') or hay('whisper'), '', ('pip', 'faster-whisper'), '≈ 100 MB', opcional=True, skill=s)
        kit = SKILL.parent / 'gta6-curiosidades' / 'kit'
        fuentes_ok = (kit / 'fuentes' / 'anton-400.woff2').exists() and (kit / 'fuentes' / 'bebasneue-400.ttf').exists()
        add('Letras Anton y Bebas Neue', 'las tipografías del kit (libres, vienen dentro de la skill)', 'titulares y tarjetas',
            fuentes_ok, str(kit / 'fuentes'), ('aviso', 'Vuelve a descomprimir la skill: faltan archivos del kit'), '', skill=s)

    # ¿hay otro Python que ya tenga lo pesado? (así no se instala dos veces)
    sugerido = None
    falta_py = [i for i in it if not i['ok'] and (i['como'] or (None,))[0] == 'pip']
    if falta_py:
        for p in otros:
            if all(hay(m, p) for m in (['faster_whisper', 'cv2', 'yt_dlp'] if 'clips' in cuales else ['numpy', 'scipy'])):
                sugerido = p
                break
    sistema = f'{platform.system()} {platform.release()}'
    if WIN:
        try:
            sistema = 'Windows 11' if int(platform.version().split('.')[-1]) >= 22000 else sistema
        except ValueError:
            pass
    elif MAC:
        sistema = f'macOS {platform.mac_ver()[0]}'
    return it, {'python': py, 'python_sugerido': sugerido, 'grafica': gpu or 'no detectada', 'sistema': sistema}


def orden_instalar(i, py):
    tipo, dato = i['como']
    if tipo == 'pip':
        return [py, '-m', 'pip', 'install', '-U', *dato.split()]
    if tipo == 'npm':
        return ['npm', 'i', 'playwright', '--no-audit', '--no-fund']
    if tipo == 'torch':
        return [py, '-m', 'pip', 'install', '-U', 'torch', '--index-url', 'https://download.pytorch.org/whl/cu128']
    if tipo == 'modelo':
        return [py, '-c', "from faster_whisper import WhisperModel; WhisperModel('large-v3-turbo', device='cpu', compute_type='int8'); print('modelo listo')"]
    if tipo == 'sistema':
        m = INSTALAR[dato].get(SO)
        if isinstance(m, tuple):
            if m[0] == 'winget':
                return ['winget', 'install', '-e', '--id', m[1], '--accept-source-agreements', '--accept-package-agreements']
            if m[0] == 'brew':
                return ['brew', 'install', m[1]]
            if m[0] == 'brew-cask':
                return ['brew', 'install', '--cask', m[1]]
        return None
    return None


def texto_como(i, py):
    if not i['como']:
        return ''
    if i['como'][0] == 'aviso':
        return i['como'][1]
    o = orden_instalar(i, py)
    if o is None and i['como'][0] == 'sistema':
        return INSTALAR[i['como'][1]].get(SO) if isinstance(INSTALAR[i['como'][1]].get(SO), str) else ''
    return ' '.join(f'"{x}"' if ' ' in x else x for x in (o or []))


def main():
    ap = argparse.ArgumentParser(description='Comprueba el equipo del kit GTA 6 y, con permiso, instala lo que falte.')
    ap.add_argument('--kit', action='store_true', help='comprobar las dos skills (clips y curiosidades)')
    ap.add_argument('--json', action='store_true')
    ap.add_argument('--instalar', action='store_true', help='instalar lo que falta (pregunta antes de cada cosa)')
    ap.add_argument('--si', action='store_true', help='no preguntar (solo si la persona ya dijo que sí en el chat)')
    ap.add_argument('--con-opcionales', action='store_true', help='instalar también lo opcional')
    a = ap.parse_args()
    nombre = SKILL.name
    cuales = {'clips', 'curiosidades'} if a.kit else ({'curiosidades'} if 'curiosidades' in nombre else {'clips'})
    it, eq = comprobar(cuales)
    faltan = [i for i in it if not i['ok'] and not i['opcional']]
    if a.json and not a.instalar:
        for i in it:
            i['como_texto'] = texto_como(i, sys.executable)
            i['como'] = i['como'][0] if i['como'] else None
        print(json.dumps({**eq, 'listo': not faltan, 'faltan': [i['nombre'] for i in faltan], 'cosas': it}, ensure_ascii=False, indent=1))
        return
    titulo = 'kit GTA 6 (clips + curiosidades)' if a.kit else nombre
    print(f'\nEquipo para {titulo} · {eq["sistema"]} · tarjeta: {eq["grafica"]}\nPython: {eq["python"]}\n')
    for i in it:
        marca = '✅' if i['ok'] else ('·' if i['opcional'] else '❌')
        print(f'  {marca} {i["nombre"]}{" (opcional)" if i["opcional"] else ""} — {i["que_es"]}.')
        print(f'       Para: {i["para"]}.' + (f'  [{i["detalle"]}]' if i['detalle'] else ''))
        if not i['ok'] and i['como']:
            print(f'       → {texto_como(i, sys.executable)}' + (f'  ({i["tam"]})' if i['tam'] and i['como'][0] != 'aviso' else ''))
    if eq['python_sugerido']:
        print(f'\nAVISO: este Python no tiene algunos paquetes, pero este otro sí: {eq["python_sugerido"]}\n'
              f'       Usa ese para los scripts de la skill y no hace falta instalarlos otra vez.')
    if not faltan:
        print('\nTodo lo necesario está listo ✅' + (' (lo marcado con · es opcional)' if any(not i['ok'] for i in it) else ''))
    else:
        print('\nFalta: ' + ', '.join(i['nombre'] for i in faltan))
    if not a.instalar:
        if faltan:
            print('Para instalarlo: pide permiso y ejecuta  python preparar.py --instalar' + (' --kit' if a.kit else ''))
        return
    # ------------------------------------------------------------------------------------------ instalar (con permiso)
    lista = [i for i in it if not i['ok'] and i['como'] and i['como'][0] != 'aviso' and (not i['opcional'] or a.con_opcionales)]
    if not lista:
        print('\nNo hay nada que instalar de forma automática.' + ('' if not faltan else ' Lo que falta se hace a mano: mira las flechas →.'))
        return
    print('\nVoy a instalar:')
    for i in lista:
        print(f'  · {i["nombre"]} ({i["tam"] or "pequeño"}): {i["que_es"]}')
    if TRABAJO and any(i['como'][0] == 'npm' for i in lista):
        TRABAJO.mkdir(parents=True, exist_ok=True)
    hechos, fallos = [], []
    for i in lista:
        orden = orden_instalar(i, sys.executable)
        if not orden:
            print(f'\n· {i["nombre"]}: en este sistema se instala a mano → {texto_como(i, sys.executable)}')
            continue
        if not a.si:
            r = input(f'\n¿Instalo {i["nombre"]} ({i["tam"] or "pequeño"})? [s/N] ').strip().lower()
            if r not in ('s', 'si', 'sí', 'y', 'yes'):
                print('  (no se instala)')
                continue
        print(f'\n→ Instalando {i["nombre"]}…', flush=True)
        r = subprocess.run(orden, cwd=str(TRABAJO) if i['como'][0] == 'npm' else None, shell=WIN and orden[0] == 'npm')
        (hechos if r.returncode == 0 else fallos).append(i['nombre'])
    print('\nHecho: ' + (', '.join(hechos) or 'nada') + ('' if not fallos else '\nNo se pudo: ' + ', '.join(fallos)))
    if any(n in hechos for n in ('ffmpeg', 'Node.js 18 o más', 'Deno', 'Google Chrome')):
        print('Si acabas de instalar ffmpeg, Node o Deno, cierra y abre la terminal (o Claude Code) para que se vean.')


if __name__ == '__main__':
    main()
