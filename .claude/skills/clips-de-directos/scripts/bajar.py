"""bajar.py · descarga un vídeo o directo de YouTube/Twitch (entero o un tramo) con su información para buscar momentos.

  python bajar.py <url> --carpeta <proyecto> [--desde 1:02:00 --hasta 1:20:00] [--calidad 1080] [--sin-chat]

Deja en <proyecto>/fuentes/<id>/:
  video.mp4        el vídeo (o el tramo pedido)
  info.json        título, canal, duración, URL, si era un directo
  mas_visto.json   el «más visto» de YouTube (heatmap) si lo tiene: [[t0, t1, valor 0-1], …]
  chat.json        el chat (YouTube Live o Twitch) si se puede: [[t, autor, texto], …] en segundos del vídeo
Si se pide un tramo, todos los tiempos se guardan en segundos DEL TRAMO y «desde» queda en info.json.
"""
import argparse, glob, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import comprobar_equipo, escribir, slug  # noqa: E402


def seg(x):
    if x is None:
        return None
    p = [float(v) for v in str(x).split(':')]
    s = 0.0
    for v in p:
        s = s * 60 + v
    return s


def chat_youtube(f):
    """live_chat.json de yt-dlp (una línea JSON por acción) → [[t, autor, texto]]."""
    out = []
    for linea in open(f, encoding='utf-8', errors='replace'):
        try:
            j = json.loads(linea)
        except ValueError:
            continue
        acc = j.get('replayChatItemAction') or {}
        t = float(acc.get('videoOffsetTimeMsec') or j.get('videoOffsetTimeMsec') or 0) / 1000
        for a in acc.get('actions', []):
            it = (a.get('addChatItemAction') or {}).get('item') or {}
            r = it.get('liveChatTextMessageRenderer') or it.get('liveChatPaidMessageRenderer')
            if not r:
                continue
            txt = ''.join(x.get('text') or (x.get('emoji') or {}).get('shortcuts', [''])[0] for x in (r.get('message') or {}).get('runs', []))
            out.append([round(t, 2), (r.get('authorName') or {}).get('simpleText', ''), txt])
    return out


def chat_twitch(f):
    """rechat de yt-dlp (Twitch VOD) → [[t, autor, texto]]."""
    try:
        j = json.load(open(f, encoding='utf-8'))
    except (OSError, ValueError):
        return []
    lista = j.get('comments') if isinstance(j, dict) else j
    out = []
    for c in lista or []:
        t = c.get('content_offset_seconds') or (c.get('contentOffsetSeconds'))
        msg = c.get('message') or {}
        txt = msg.get('body') or ''.join(fr.get('text', '') for fr in (msg.get('fragments') or []))
        out.append([round(float(t or 0), 2), (c.get('commenter') or {}).get('display_name', ''), txt])
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('url')
    ap.add_argument('--carpeta', required=True)
    ap.add_argument('--desde')
    ap.add_argument('--hasta')
    ap.add_argument('--calidad', type=int, default=1080)
    ap.add_argument('--sin-chat', action='store_true')
    a = ap.parse_args()
    falta = comprobar_equipo()
    if falta:
        sys.exit('✗ Falta: ' + ', '.join(falta))
    import yt_dlp
    from yt_dlp.utils import download_range_func
    desde, hasta = seg(a.desde), seg(a.hasta)
    with yt_dlp.YoutubeDL({'quiet': True, 'no_warnings': True, 'skip_download': True}) as y:
        info = y.extract_info(a.url, download=False)
    vid = slug(f"{info.get('extractor_key', 'web')}-{info.get('id', 'video')}", 80)
    d = os.path.join(a.carpeta, 'fuentes', vid)
    os.makedirs(d, exist_ok=True)
    ops = {
        'outtmpl': os.path.join(d, 'video.%(ext)s'), 'merge_output_format': 'mp4', 'quiet': True, 'no_warnings': True,
        'format': f'bv*[height<={a.calidad}][ext=mp4]+ba[ext=m4a]/bv*[height<={a.calidad}]+ba/b[height<={a.calidad}]/b',
        'noprogress': True,
    }
    if desde is not None or hasta is not None:
        ops['download_ranges'] = download_range_func([], [(desde or 0, hasta or info.get('duration') or 1e9)])
        ops['force_keyframes_at_cuts'] = True
    if not a.sin_chat:
        ops.update({'writesubtitles': True, 'subtitleslangs': ['live_chat', 'rechat'], 'skip_unavailable_fragments': True})
    print(f'Descargando «{info.get("title")}» ({info.get("uploader") or info.get("channel")})'
          + (f' · tramo {a.desde or "0"}–{a.hasta or "fin"}' if desde is not None or hasta is not None else '') + '…', flush=True)
    with yt_dlp.YoutubeDL(ops) as y:
        y.download([a.url])
    mp4 = sorted(glob.glob(os.path.join(d, 'video.*')), key=os.path.getsize)
    mp4 = [m for m in mp4 if m.endswith(('.mp4', '.mkv', '.webm'))]
    if not mp4:
        sys.exit('✗ No se ha descargado el vídeo')
    off = desde or 0.0
    hm = [[round(h['start_time'] - off, 2), round(h['end_time'] - off, 2), round(h['value'], 4)] for h in (info.get('heatmap') or [])
          if (hasta is None or h['start_time'] < hasta) and h['end_time'] > off]
    escribir(os.path.join(d, 'mas_visto.json'), hm)
    chat = []
    for f in glob.glob(os.path.join(d, '*.live_chat.json')):
        chat += chat_youtube(f)
    for f in glob.glob(os.path.join(d, '*.rechat.json')):
        chat += chat_twitch(f)
    if off or hasta is not None:
        chat = [[round(t - off, 2), u, x] for t, u, x in chat if t >= off and (hasta is None or t <= hasta)]
    escribir(os.path.join(d, 'chat.json'), sorted(chat))
    escribir(os.path.join(d, 'info.json'), {'url': a.url, 'titulo': info.get('title'), 'canal': info.get('uploader') or info.get('channel'),
        'canal_url': info.get('uploader_url') or info.get('channel_url'), 'duracion': info.get('duration'), 'era_directo': bool(info.get('was_live') or info.get('is_live')),
        'fecha': info.get('upload_date'), 'desde': off, 'hasta': hasta, 'video': os.path.basename(mp4[-1]), 'extractor': info.get('extractor_key')})
    print(f'✓ {d}\n  vídeo: {os.path.basename(mp4[-1])} · «más visto»: {len(hm)} tramos · chat: {len(chat)} mensajes')


if __name__ == '__main__':
    main()
