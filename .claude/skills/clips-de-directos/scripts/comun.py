"""comun.py · ayudas compartidas de la skill clips-de-directos (19-11-2026)."""
import json, os, re, shutil, subprocess, sys

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')

NOWIN = getattr(subprocess, 'CREATE_NO_WINDOW', 0)


def correr(args, **k):
    """Ejecuta una orden y devuelve (código, salida+errores)."""
    r = subprocess.run(args, capture_output=True, text=True, encoding='utf-8', errors='replace', creationflags=NOWIN, **k)
    return r.returncode, (r.stdout or '') + (r.stderr or '')


def sondear(video):
    """{dur, ancho, alto, fps, audio} con ffprobe."""
    c, s = correr(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height,r_frame_rate',
                   '-of', 'json', video])
    if c:
        raise SystemExit(f'✗ No puedo leer {video}: {s[-300:]}')
    j = json.loads(s)
    v = next((x for x in j.get('streams', []) if x.get('codec_type') == 'video'), {})
    a = any(x.get('codec_type') == 'audio' for x in j.get('streams', []))
    fr = v.get('r_frame_rate', '30/1').split('/')
    fps = float(fr[0]) / float(fr[1] or 1) if len(fr) == 2 and float(fr[1] or 0) else 30.0
    return {'dur': float(j.get('format', {}).get('duration') or 0), 'ancho': v.get('width', 0), 'alto': v.get('height', 0),
            'fps': fps if 1 < fps < 241 else 30.0, 'audio': a}


def hay_nvenc():
    c, s = correr(['ffmpeg', '-hide_banner', '-encoders'])
    return 'h264_nvenc' in s


def codificador():
    """Parámetros de vídeo: NVIDIA si hay, si no x264."""
    if hay_nvenc():
        return ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '19', '-b:v', '12M', '-maxrate', '20M', '-pix_fmt', 'yuv420p']
    return ['-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p']


def _dlls_cuda():
    """Windows: CTranslate2 (faster-whisper) necesita cublas64_12.dll y cudnn: valen las de PyTorch (como escuchar.py de la skill de YouTube)."""
    if sys.platform != 'win32' or getattr(_dlls_cuda, 'hecho', False):
        return
    _dlls_cuda.hecho = True
    import importlib.util
    for paq in ('torch', 'nvidia.cublas', 'nvidia.cudnn'):
        try:
            sp = importlib.util.find_spec(paq)
        except Exception:   # noqa: BLE001
            sp = None
        for raiz in (getattr(sp, 'submodule_search_locations', None) or []):
            for sub in ('lib', 'bin'):
                d = os.path.join(raiz, sub)
                if os.path.isdir(d):
                    try:
                        os.add_dll_directory(d)
                    except OSError:
                        pass
                    if d not in os.environ.get('PATH', ''):
                        os.environ['PATH'] = d + os.pathsep + os.environ.get('PATH', '')


def modelo_whisper(nombre='large-v3-turbo', cpu=False):
    """faster-whisper en la tarjeta si cabe; si no, por el procesador."""
    _dlls_cuda()
    from faster_whisper import WhisperModel
    if not cpu:
        try:
            return WhisperModel(nombre, device='cuda', compute_type='float16')
        except Exception:   # noqa: BLE001
            pass
    return WhisperModel('small' if nombre.startswith('large') else nombre, device='cpu', compute_type='int8')


def transcribir(wav, idioma=None, modelo=None, desde=0.0):
    """[{w, start, end}] palabra a palabra (segundos del archivo + desde)."""
    m = modelo or modelo_whisper()
    try:
        segs, info = m.transcribe(wav, language=idioma, word_timestamps=True, vad_filter=True, beam_size=5)
        segs = list(segs)
    except RuntimeError as e:   # la tarjeta no ha podido (librería de CUDA, memoria): por el procesador
        print(f'  (Whisper por el procesador: {str(e)[:80]})', flush=True)
        segs, info = modelo_whisper(cpu=True).transcribe(wav, language=idioma, word_timestamps=True, vad_filter=True, beam_size=5)
    out = []
    for s in segs:
        for w in s.words or []:
            out.append({'w': w.word.strip(), 'start': round(w.start + desde, 3), 'end': round(w.end + desde, 3)})
    return out, getattr(info, 'language', idioma)


def audio16k(video, salida, desde=None, hasta=None):
    args = ['ffmpeg', '-v', 'error', '-y']
    if desde is not None:
        args += ['-ss', f'{desde:.3f}']
    if hasta is not None:
        args += ['-to', f'{hasta:.3f}']
    args += ['-i', video, '-vn', '-ac', '1', '-ar', '16000', salida]
    c, s = correr(args)
    if c:
        raise SystemExit(f'✗ No pude sacar el audio: {s[-300:]}')
    return salida


def slug(t, n=60):
    t = re.sub(r'[^\w\s-]', '', str(t), flags=re.U).strip().lower()
    return re.sub(r'[\s_-]+', '-', t)[:n] or 'video'


def mmss(t):
    t = max(0, float(t))
    h, r = divmod(int(t), 3600)
    return (f'{h}:' if h else '') + f'{r // 60:02d}:{r % 60:02d}'


def leer(f, d=None):
    try:
        return json.load(open(f, encoding='utf-8'))
    except (OSError, ValueError):
        return d


def escribir(f, x):
    os.makedirs(os.path.dirname(os.path.abspath(f)), exist_ok=True)
    with open(f, 'w', encoding='utf-8') as fh:
        json.dump(x, fh, ensure_ascii=False, indent=1)


def comprobar_equipo():
    falta = [p for p in ('ffmpeg', 'ffprobe') if not shutil.which(p)]
    try:
        import yt_dlp  # noqa: F401
    except ImportError:
        falta.append('yt-dlp (python -m pip install -U yt-dlp)')
    return falta
