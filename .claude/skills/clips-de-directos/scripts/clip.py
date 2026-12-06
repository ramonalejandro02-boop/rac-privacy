"""clip.py · hace el clip vertical (1080×1920) de un momento: cámara arriba y juego abajo, con subtítulos y sonido a −14 LUFS.

  python clip.py <carpeta de bajar.py> --t0 754.2 --t1 790.5 [--salida clips/01.mp4] [--diseno auto|facecam|juego|cara]
                 [--titulo "LO QUE PASÓ EN EL ATRACO"] [--sin-subs] [--credito "@canal"] [--fps 60]
  python clip.py <carpeta> --momento 3      (usa el candidato 3 de momentos.json)
  Cortes dentro del clip:  --cortar (quita silencios de más de --hueco s)  --muletillas (eh, em, mmm…)  --quitar "812.4-819,840-843.5"
  Cada clip deja su ficha al lado (<clip>.json): fuente, tiempos, cortes, texto, título… y la viralidad que ponga Claude (fichas.py).

Diseños:
  facecam  → la cámara del streamer arriba (1080×640) y el juego abajo (1080×1280, recortado al centro de la acción)
  juego    → el juego entero en el centro y el mismo juego desenfocado de fondo (sin cámara)
  cara     → recorte vertical siguiendo la cara (charlas, reacciones a pantalla completa)
  auto     → lo que diga camara.json (si no existe, lo calcula)
Subtítulos: Whisper palabra a palabra, 1-3 palabras por golpe, en mayúsculas grandes, la palabra que suena en amarillo, entre la
cámara y el juego (o en el centro). Crédito del canal original abajo (obligatorio si el clip no es tuyo).
"""
import argparse, os, re, sys, tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import datetime, shutil
from comun import audio16k, codificador, correr, escribir, leer, modelo_whisper, sondear, transcribir  # noqa: E402
import camara as CAM  # noqa: E402

W, H = 1080, 1920
TOP = 640   # alto de la cámara en el diseño facecam


def ass_tiempo(t):
    t = max(0, t)
    return f'{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}'


def subtitulos_ass(palabras, y, archivo, credito=''):
    """ASS con trozos de 1-3 palabras; la palabra que suena, en amarillo (karaoke por golpes)."""
    cab = ('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\n\n[V4+ Styles]\n'
           'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'
           'Style: S,Arial Black,92,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,1,0,0,0,100,100,0,0,1,7,3,5,60,60,0,1\n'
           'Style: C,Arial,34,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,1,0,0,0,100,100,0,0,1,3,0,2,40,40,46,1\n\n'
           '[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n')
    trozos, cur = [], []
    for i, p in enumerate(palabras):
        cur.append(p)
        sig = palabras[i + 1] if i + 1 < len(palabras) else None
        if len(cur) >= 3 or not sig or re.search(r'[.,;:!?…]$', p['w']) or (sig and sig['start'] - p['end'] > 0.35):
            trozos.append(cur)
            cur = []
    lin = []
    for j, tr in enumerate(trozos):
        fin_tr = trozos[j + 1][0]['start'] if j + 1 < len(trozos) else tr[-1]['end'] + 0.4
        for k, p in enumerate(tr):
            a = p['start']
            b = tr[k + 1]['start'] if k + 1 < len(tr) else fin_tr
            if b - a < 0.05:
                continue
            txt = ' '.join((r'{\c&H00D7FF&}' + re.sub(r'[{}]', '', q['w'].upper()) + r'{\c&HFFFFFF&}') if q is p else re.sub(r'[{}]', '', q['w'].upper()) for q in tr)
            # que quepa a lo ancho: Arial Black en mayúsculas ≈ 0,74 em por letra y unos 960 px útiles
            n = len(' '.join(q['w'] for q in tr))
            fs = int(max(52, min(92, 960 / (0.74 * max(1, n)))))
            lin.append(f'Dialogue: 0,{ass_tiempo(a)},{ass_tiempo(b)},S,,0,0,0,,{{\\pos(540,{y})\\fs{fs}}}{txt}')
    if credito:
        lin.append(f'Dialogue: 1,{ass_tiempo(0)},{ass_tiempo(36000)},C,,0,0,0,,{credito}')
    with open(archivo, 'w', encoding='utf-8') as f:
        f.write(cab + '\n'.join(lin) + '\n')


MULETILLAS = {'eh', 'ehh', 'eeh', 'em', 'emm', 'ehm', 'mm', 'mmm', 'hmm', 'mmh', 'uh', 'um', 'umm'}


def nivel(wav, paso=0.1):
    """dB cada 0,1 s del audio del tramo: para no cortar huecos con acción (golpes, choques, gritos del juego)."""
    import numpy as np
    import wave
    with wave.open(wav, 'rb') as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    n = int(sr * paso)
    m = len(x) // n
    return 20 * np.log10(np.sqrt(np.mean(x[:m * n].reshape(m, n) ** 2, axis=1) + 1e-10)), paso


def tramos_a_dejar(pal, t0, t1, hueco=0.7, muletillas=False, quitar=(), margen=0.12, db=None):
    """Partes del clip que se quedan (segundos del vídeo original). Quita: huecos sin voz de más de «hueco» s,
    muletillas sueltas y los tramos de «quitar». Nunca deja trozos de menos de 0,25 s."""
    fuera = [(a, b) for a, b in quitar]
    if muletillas:
        fuera += [(p['start'] - 0.03, p['end'] + 0.03) for p in pal if re.sub(r'[^\wáéíóúñ]', '', p['w'].lower()) in MULETILLAS]
    if hueco:
        habla = [p for p in pal if re.sub(r'[^\wáéíóúñ]', '', p['w'].lower()) not in MULETILLAS] or pal
        prev = t0
        for p in habla + [{'start': t1, 'end': t1}]:
            if p['start'] - prev > hueco:
                accion = False
                if db is not None:
                    import numpy as np
                    niv, paso = db
                    i0, i1 = int((prev - t0) / paso), int((p['start'] - t0) / paso)
                    if i1 > i0:
                        accion = float(np.percentile(niv[i0:i1], 95)) > float(np.percentile(niv, 60))   # algo suena fuerte: se queda
                if not accion:
                    fuera.append((prev + margen, p['start'] - margen))
            prev = max(prev, p['end'])
    fuera = sorted((max(t0, a), min(t1, b)) for a, b in fuera if b > a)
    dejar, cur = [], t0
    for a, b in fuera:
        if a > cur:
            dejar.append((cur, a))
        cur = max(cur, b)
    if cur < t1:
        dejar.append((cur, t1))
    return [(round(a, 3), round(b, 3)) for a, b in dejar if b - a >= 0.25]


def recolocar(pal, dejar):
    """Las palabras con los tiempos del vídeo ya cortado (empieza en 0)."""
    out, off = [], 0.0
    for a, b in dejar:
        for p in pal:
            if a <= p['start'] < b:
                out.append({'w': p['w'], 'start': round(p['start'] - a + off, 3), 'end': round(min(p['end'], b) - a + off, 3)})
        off += b - a
    return out


def filtro(diseno, S, cam):
    """filter_complex que deja [v] en 1080×1920."""
    w0, h0 = S['ancho'], S['alto']
    if diseno == 'facecam' and cam and cam.get('cam'):
        x, y, w, h = cam['cam']
        cw = max(2, int(w * w0)) // 2 * 2
        ch = max(2, int(cw * TOP / W)) // 2 * 2          # misma proporción que la zona de arriba: no hay que recortar después
        if ch > h0:
            ch = h0 // 2 * 2
            cw = int(ch * W / TOP) // 2 * 2
        cx = int(x * w0)
        if cam.get('cara'):
            fx, fy, fw, fh = cam['cara']
            ccx, ccy = (fx + fw / 2) * w0, (fy + fh / 2) * h0
            cx = int(min(max(x * w0, ccx - cw / 2), (x + w) * w0 - cw)) if cw < w * w0 else int(x * w0)
            cy = int(ccy - ch * 0.45)                     # la cara un poco por encima del centro, con la cabeza entera
        else:
            cy = int((y + h / 2) * h0 - ch / 2)
        cx, cy = max(0, min(w0 - cw, cx)), max(0, min(h0 - ch, cy))
        # el juego: el cuadro entero recortado a 1080×1280 (proporción 0,84) centrado; la cámara se tapa recortando por el otro lado
        gw = int(h0 * (W / (H - TOP))) // 2 * 2
        # se aparta del lado donde está la cámara (así la cámara no sale dos veces)
        gx = (w0 - gw) // 2
        c0, c1 = int(x * w0), int((x + w) * w0)
        if gx < c1 and gx + gw > c0:
            gx = c1 if x + w / 2 < 0.5 else c0 - gw
        gx = max(0, min(w0 - gw, gx))
        return (f'[0:v]crop={cw}:{ch}:{cx}:{cy},scale={W}:{TOP}[c];'
                f'[0:v]crop={gw}:{h0}:{gx}:0,scale={W}:{H - TOP}[g];[c][g]vstack=inputs=2,setsar=1[v]')
    if diseno == 'cara' and cam and cam.get('cara'):
        x, y, w, h = cam['cara']
        cw = int(h0 * 9 / 16) // 2 * 2
        cx = max(0, min(w0 - cw, int((x + w / 2) * w0 - cw / 2)))
        return f'[0:v]crop={cw}:{h0}:{cx}:0,scale={W}:{H},setsar=1[v]'
    # juego: centrado con fondo desenfocado
    return (f'[0:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=40:2,eq=brightness=-0.12[f];'
            f'[0:v]scale={W}:-2[g];[f][g]overlay=(W-w)/2:(H-h)/2,setsar=1[v]')


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('fuente')
    ap.add_argument('--t0', type=float)
    ap.add_argument('--t1', type=float)
    ap.add_argument('--momento', type=int)
    ap.add_argument('--salida')
    ap.add_argument('--diseno', default='auto', choices=['auto', 'facecam', 'juego', 'cara'])
    ap.add_argument('--titulo', default='')
    ap.add_argument('--credito', default=None, help='texto del crédito (por defecto, el canal original)')
    ap.add_argument('--sin-subs', action='store_true')
    ap.add_argument('--fps', type=int, default=60)
    ap.add_argument('--idioma', default=None)
    ap.add_argument('--cortar', action='store_true', help='quitar los silencios (huecos sin voz) dentro del clip')
    ap.add_argument('--hueco', type=float, default=0.7, help='con --cortar: huecos sin voz de más de estos segundos')
    ap.add_argument('--muletillas', action='store_true', help='quitar muletillas sueltas (eh, em, mmm…)')
    ap.add_argument('--quitar', default='', help='tramos de relleno a quitar, segundos del vídeo: "812.4-819,840-843.5"')
    ap.add_argument('--descripcion', default='')
    ap.add_argument('--cta', default=None, help='palabra de «Comenta X» al final (por defecto, la de marca/marca.json)')
    ap.add_argument('--cta-texto', default=None, help='lo que prometes al comentar (por defecto: y te paso el directo completo)')
    ap.add_argument('--sin-cta', action='store_true', help='sin cierre de marca ni «Comenta X»')
    a = ap.parse_args()
    d = a.fuente
    info = leer(os.path.join(d, 'info.json'), {})
    video = os.path.join(d, info.get('video') or 'video.mp4')
    t0, t1 = a.t0, a.t1
    if a.momento:
        m = next((x for x in leer(os.path.join(d, 'momentos.json'), []) if x.get('n') == a.momento), None)
        if not m:
            sys.exit(f'✗ No hay momento {a.momento} en momentos.json')
        t0, t1 = t0 if t0 is not None else m['t0'], t1 if t1 is not None else m['t1']
    if t0 is None or t1 is None or t1 - t0 < 2:
        sys.exit('✗ Di el tramo: --t0 y --t1 (segundos) o --momento N')
    S = sondear(video)
    cam = leer(os.path.join(d, 'camara.json'))
    if a.diseno == 'auto' and not cam:
        cam, _ = CAM.analizar(video, max(0, t0 - 30), min(S['dur'], t1 + 30))
    diseno = a.diseno if a.diseno != 'auto' else {'facecam': 'facecam', 'a_camara': 'cara'}.get((cam or {}).get('modo'), 'juego')
    if diseno == 'cara':
        # la cara se mueve: se busca dentro de este tramo para centrar bien el recorte
        local, _ = CAM.analizar(video, t0, t1)
        if local.get('cara'):
            cam = dict(cam or {}, cara=local['cara'])
    salida = a.salida or os.path.join(os.path.dirname(os.path.dirname(d)), 'clips', f'{os.path.basename(d)}-{int(t0)}.mp4')
    os.makedirs(os.path.dirname(os.path.abspath(salida)), exist_ok=True)
    tmp = tempfile.mkdtemp(prefix='clip-')
    momento = next((x for x in leer(os.path.join(d, 'momentos.json'), []) if x.get('n') == a.momento), None) if a.momento else None
    # palabras del tramo (tiempos del vídeo original): para los subtítulos y para los cortes
    pal = []
    if not a.sin_subs or a.cortar or a.muletillas:
        wav = audio16k(video, os.path.join(tmp, 'a.wav'), t0, t1)
        pal, _ = transcribir(wav, a.idioma, modelo_whisper(), desde=t0)
    quitar = [tuple(float(v) for v in r.split('-')) for r in a.quitar.replace(' ', '').split(',') if '-' in r]
    cortes, t0_orig, t1_orig = [], t0, t1
    if a.cortar or a.muletillas or quitar:
        dejar = tramos_a_dejar(pal, t0, t1, a.hueco if a.cortar else 0, a.muletillas, quitar, db=nivel(wav))
        if len(dejar) > 1 or (dejar and (dejar[0][0] > t0 + 0.05 or dejar[-1][1] < t1 - 0.05)):
            # el clip cortado: se unen las partes que se quedan (vídeo y sonido juntos) y se sigue con ese vídeo
            partes = ''.join(f'[0:v]trim={x - t0:.3f}:{y - t0:.3f},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={x - t0:.3f}:{y - t0:.3f},asetpts=PTS-STARTPTS[a{i}];'
                             for i, (x, y) in enumerate(dejar))
            une = ''.join(f'[v{i}][a{i}]' for i in range(len(dejar))) + f'concat=n={len(dejar)}:v=1:a=1[cv][ca]'
            corte = os.path.join(tmp, 'cortado.mkv')
            c, so = correr(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t0:.3f}', '-to', f'{t1:.3f}', '-i', video, '-filter_complex', partes + une,
                            '-map', '[cv]', '-map', '[ca]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-c:a', 'pcm_s16le', corte])
            if c:
                sys.exit(f'✗ No pude hacer los cortes: {so[-600:]}')
            prev = t0
            for x, y in dejar + [(t1, t1)]:
                if x - prev > 0.05:
                    cortes.append([round(prev, 2), round(x, 2)])
                prev = y
            pal = recolocar(pal, dejar)
            video, t0, t1 = corte, 0.0, sum(y - x for x, y in dejar)
            print(f'  cortes: {len(cortes)} · quita {t1_orig - t0_orig - t1:.1f} s · queda {t1:.1f} s', flush=True)
    else:
        pal = [{'w': p['w'], 'start': round(p['start'] - t0, 3), 'end': round(p['end'] - t0, 3)} for p in pal]
    vf = filtro(diseno, S, cam)
    # subtítulos + título del gancho (los 2,5 primeros segundos)
    subs_y = TOP + 120 if diseno == 'facecam' else 1240
    plat = {'twitch': 'Twitch', 'youtube': 'YouTube', 'kick': 'Kick'}.get(re.sub(r'(vod|clips?|live|tab)$', '', str(info.get('extractor') or '').lower().split(':')[0]), info.get('extractor') or '')
    credito = a.credito if a.credito is not None else (f'Clip: {info.get("canal")} · {plat}'.strip(' ·') if info.get('canal') else '')
    cur = 'v'
    # cierre: logo y nombre de la persona (marca/marca.json, se pone con marca.py) y «Comenta X» los últimos 3,2 s
    marca = leer(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'marca', 'marca.json'), {}) or {}
    palabra = (a.cta if a.cta is not None else marca.get('palabra') or '').strip()
    extra_in = []
    dur_final = t1 - t0
    hay_cierre = not a.sin_cta and bool(palabra or marca.get('logo') or marca.get('nombre')) and dur_final > 6
    if not a.sin_subs:
        if hay_cierre:   # los subtítulos se acaban cuando entra el cierre
            pal = [dict(p, end=min(p['end'], dur_final - 3.2)) for p in pal if p['start'] < dur_final - 3.3]
        ass = os.path.join(tmp, 's.ass')
        subtitulos_ass(pal, subs_y, ass, credito)
        rel = ass.replace('\\', '/').replace(':', '\\:')   # ruta para el filtro ass de ffmpeg (C\:/...)
        vf += f";[{cur}]ass='{rel}'[s]"; cur = 's'
    if a.titulo:
        tit = a.titulo.replace("'", '’').replace(':', '\\:')
        ty = 70   # arriba del todo, encima de la cámara (dentro de la zona segura de TikTok/Reels)
        tam = int(max(40, min(84, 1300 / max(8, len(a.titulo)))))   # que quepa a lo ancho con margen (Arial Black en mayúsculas ≈ 0,8 em por letra)
        vf += (f";[{cur}]drawtext=text='{tit}':font='Arial Black':fontsize={tam}:fontcolor=white:borderw=7:bordercolor=black:"
               f"x=(w-text_w)/2:y={ty}:enable='lt(t,2.6)'[t]"); cur = 't'
    if hay_cierre:
        ini = dur_final - 3.2
        en = f"enable='gte(t,{ini:.2f})'"
        esc = lambda x: x.replace('\\', '').replace("'", '’').replace(':', '\\:').replace('%', '\\%')
        vf += f";[{cur}]drawbox=x=0:y=0:w=iw:h=ih:color=black@0.72:t=fill:{en}[cb]"; cur = 'cb'
        y = 700
        logo = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'marca', marca['logo']) if marca.get('logo') else ''
        if logo and os.path.isfile(logo):
            extra_in = ['-loop', '1', '-i', logo]
            vf += f";[1:v]scale=300:300,format=rgba[lg];[{cur}][lg]overlay=(W-w)/2:{y - 330}:shortest=1:{en}[cl]"; cur = 'cl'
        if marca.get('nombre'):
            vf += (f";[{cur}]drawtext=text='{esc(marca['nombre'])}':font='Arial Black':fontsize=54:fontcolor=white:borderw=5:bordercolor=black:"
                   f"x=(w-text_w)/2:y={y}:{en}[cn]"); cur = 'cn'
        if palabra:
            vf += (f";[{cur}]drawtext=text='COMENTA «{esc(palabra.upper())}»':font='Arial Black':fontsize=96:fontcolor=0x111111:"
                   f"box=1:boxcolor=0xFFC14D:boxborderw=28:x=(w-text_w)/2:y={y + 130}:{en}[cp]"); cur = 'cp'
            txt = (a.cta_texto if a.cta_texto is not None else marca.get('texto') or 'y te paso el directo completo').strip()
            if txt:
                vf += (f";[{cur}]drawtext=text='{esc(txt)}':font='Arial Black':fontsize=48:fontcolor=white:borderw=5:bordercolor=black:"
                       f"x=(w-text_w)/2:y={y + 300}:{en}[ct]"); cur = 'ct'
    fps = min(a.fps, round(S['fps']))
    args = ['ffmpeg', '-v', 'error', '-y', '-ss', f'{t0:.3f}', '-to', f'{t1:.3f}', '-i', video, *extra_in, '-filter_complex', vf + f';[{cur}]fps={fps}[vo]',
            '-map', '[vo]', '-map', '0:a?', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', *codificador(), '-c:a', 'aac', '-b:a', '192k',
            '-movflags', '+faststart', salida]
    c, s = correr(args)
    if c:
        sys.exit(f'✗ ffmpeg falló: {s[-800:]}')
    # ficha del clip (la lee el panel; Claude le pone viralidad, título y descripción con fichas.py)
    fj = os.path.splitext(salida)[0] + '.json'
    vieja = leer(fj, {}) or {}
    ficha = dict(vieja)
    ficha.update({
        'archivo': os.path.basename(salida), 'duracion': round(t1 - t0, 1), 'diseno': diseno,
        't0': round(t0_orig, 2), 't1': round(t1_orig, 2), 'tramo_desde': info.get('desde') or 0, 'cortes': cortes,
        'fuente': {'url': info.get('url'), 'canal': info.get('canal'), 'titulo': info.get('titulo'), 'plataforma': plat},
        'texto': ' '.join(p['w'] for p in pal), 'credito': credito, 'cta': palabra if not a.sin_cta else '',
        'carpeta_fuente': os.path.abspath(d),
        'momento': {k: momento.get(k) for k in ('n', 'puntos', 'motivos')} if momento else vieja.get('momento'),
        'actualizado': datetime.datetime.now().isoformat(timespec='seconds'),
    })
    ficha.setdefault('creado', ficha['actualizado'])
    ficha.setdefault('estado', 'por_revisar')
    if a.titulo or not ficha.get('titulo'):
        ficha['titulo'] = a.titulo or ficha.get('titulo') or ''
    if a.descripcion:
        ficha['descripcion'] = a.descripcion
    escribir(fj, ficha)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f'✓ {salida} · {diseno} · {t1 - t0:.1f} s' + (f' · {len(cortes)} cortes' if cortes else ''))


if __name__ == '__main__':
    main()
