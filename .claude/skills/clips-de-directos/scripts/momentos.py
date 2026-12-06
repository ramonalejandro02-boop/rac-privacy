"""momentos.py · busca los momentos destacados o graciosos de un vídeo/directo descargado con bajar.py.

  python momentos.py <proyecto>/fuentes/<id> [--n 12] [--dur 35] [--dur-max 120] [--todo]

Cuatro señales, cada una en «cuánto se sale de lo normal en ese directo» (puntuación z robusta, por segundo):
  1. VOZ: subidas de volumen sobre el nivel del streamer (gritos, risas, momentos de tensión). Siempre.
  2. CHAT: mensajes por segundo y, sobre todo, risas y reacciones (jaja, xd, KEKW, LUL, OMEGALUL, 😂, «no puede ser»…). Si hay chat.
  3. MÁS VISTO: el gráfico de YouTube de lo que más se repite. Si lo hay (cuenta mucho: es lo que la gente volvió a ver).
  4. TEXTO: con Whisper, risas y exclamaciones dentro de cada candidato («jajaja», «¡qué!», «no me lo creo», insultos de broma…).
Los mejores picos se convierten en candidatos de ~«dur» s (con contexto ANTES del pico: el chiste se entiende si se ve cómo empieza),
sin solaparse. Si la acción sigue (la señal se mantiene alta), el candidato se alarga solo hasta «dur-max» (2 min por defecto: TikTok,
Reels y Shorts admiten clips largos si el momento lo merece). momentos.md trae el texto con tiempos [mm:ss] para elegir bordes y cortes. Se transcriben (solo ellos, salvo --todo) y quedan en momentos.json y momentos.md para que Claude ELIJA y AFINE los
bordes leyendo el texto (empezar en una frase, acabar justo después de la reacción). Nada de esto publica ni sube nada.
"""
import argparse, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import audio16k, escribir, leer, mmss, modelo_whisper, sondear, transcribir  # noqa: E402

RISA_CHAT = re.compile(r'(j[aeiou]){2,}|\bxd+\b|kek|lul|omegalul|lmao|lol\b|😂|🤣|💀|icant|no puede ser|no way|wtf|clip it|clipeen|clip|jsjs|ajaj|haha', re.I)
RISA_VOZ = re.compile(r'(j[aeiou]){2,}|\brisas?\b|\bno puede ser\b|\bno me lo creo\b|\bmadre m[ií]a\b|\bwtf\b|\bqu[eé] (es esto|pasa|ha pasado)\b|\bhostia\b|\bostras\b|\bdios\b|\bno no no\b|\bvamos+\b|\bnooo+\b|\bhaha', re.I)


def energia(wav, paso=0.5):
    import numpy as np
    import wave
    with wave.open(wav, 'rb') as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    n = int(sr * paso)
    m = len(x) // n
    rms = np.sqrt(np.mean(x[:m * n].reshape(m, n) ** 2, axis=1) + 1e-10)
    return 20 * np.log10(rms), paso


def z_robusta(v, ventana):
    """Cuánto se sale cada punto de lo normal a su alrededor (mediana y MAD de una ventana móvil)."""
    import numpy as np
    v = np.asarray(v, dtype=float)
    out = np.zeros_like(v)
    h = max(1, ventana // 2)
    for i in range(len(v)):
        a = v[max(0, i - h):i + h + 1]
        med = np.median(a)
        mad = np.median(np.abs(a - med)) * 1.4826 + 1e-6
        out[i] = (v[i] - med) / mad
    return np.clip(out, -3, 6)


def por_segundo(dur, eventos, fn=lambda e: 1.0):
    import numpy as np
    s = np.zeros(int(dur) + 1)
    for e in eventos:
        i = int(e[0])
        if 0 <= i < len(s):
            s[i] += fn(e)
    return s


def con_tiempos(pal, cada=6.0):
    """Texto en líneas de ~6 s con su segundo de inicio: para elegir bordes y qué cortar."""
    lin, cur, ini = [], [], None
    for p in pal:
        if ini is None:
            ini = p['start']
        cur.append(p['w'])
        if p['start'] - ini >= cada or p['w'].endswith(('.', '?', '!')) and p['start'] - ini >= 2.5:
            lin.append(f'[{ini:.1f}] ' + ' '.join(cur))
            cur, ini = [], None
    if cur:
        lin.append(f'[{ini:.1f}] ' + ' '.join(cur))
    return '\n'.join(lin)


def main():
    import numpy as np
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('fuente', help='la carpeta de bajar.py (fuentes/<id>) o un vídeo suelto')
    ap.add_argument('--n', type=int, default=12, help='cuántos candidatos')
    ap.add_argument('--dur', type=float, default=35, help='duración aproximada de cada clip')
    ap.add_argument('--dur-max', type=float, default=120, help='duración máxima si la acción sigue (segundos)')
    ap.add_argument('--todo', action='store_true', help='transcribir el vídeo entero (vídeos cortos)')
    ap.add_argument('--idioma', default=None)
    a = ap.parse_args()
    d = a.fuente if os.path.isdir(a.fuente) else os.path.dirname(os.path.abspath(a.fuente))
    info = leer(os.path.join(d, 'info.json'), {})
    video = a.fuente if os.path.isfile(a.fuente) else os.path.join(d, info.get('video') or 'video.mp4')
    S = sondear(video)
    dur = S['dur']
    print(f'Buscando momentos en «{info.get("titulo") or os.path.basename(video)}» ({mmss(dur)})…', flush=True)
    wav = audio16k(video, os.path.join(d, 'audio16k.wav'))
    db, paso = energia(wav)
    # voz: por segundo (máximo de cada segundo), z frente a los 3 min de alrededor
    k = int(1 / paso)
    voz = np.array([db[i:i + k].max() for i in range(0, len(db), k)])[:int(dur) + 1]
    z_voz = z_robusta(voz, 180)
    motivos = {}
    total = 1.0 * np.clip(z_voz, 0, None)
    # chat
    chat = leer(os.path.join(d, 'chat.json'), []) or []
    if chat:
        msgs = por_segundo(dur, chat)
        risas = por_segundo(dur, [c for c in chat if RISA_CHAT.search(c[2] or '')])
        suav = lambda v: np.convolve(v, np.ones(8) / 8, mode='same')   # el chat reacciona unos segundos tarde
        z_chat = z_robusta(suav(msgs), 300)
        z_risa = z_robusta(suav(risas), 300)
        # el chat va ~3-6 s por detrás del momento: se adelanta
        z_chat, z_risa = np.roll(z_chat, -4), np.roll(z_risa, -4)
        total += 0.8 * np.clip(z_chat, 0, None)[:len(total)] + 1.6 * np.clip(z_risa, 0, None)[:len(total)]
        motivos['chat'] = True
    # más visto
    hm = leer(os.path.join(d, 'mas_visto.json'), []) or []
    if hm:
        mv = np.zeros(len(total))
        for t0, t1, v in hm:
            mv[max(0, int(t0)):max(0, int(t1)) + 1] = v
        total += 3.0 * mv
        motivos['mas_visto'] = True
    # candidatos: picos con contexto antes (2/3 antes del pico, 1/3 después), sin solaparse
    usados = np.zeros(len(total), dtype=bool)
    suave = np.convolve(total, np.ones(9) / 9, mode='same')   # para ver si la acción sigue
    cand = []
    orden = np.argsort(-total)
    for i in orden:
        if len(cand) >= a.n * 2 or total[i] <= 0.5:
            break
        t0 = max(0, i - a.dur * 0.66)
        t1 = min(dur, t0 + a.dur)
        if usados[int(t0):int(t1)].any():
            continue
        # ¿la acción sigue? se alarga mientras la señal (suavizada) se mantenga alta, hasta dur-max
        lim = max(0.6, 0.3 * float(total[i]))
        while t1 - t0 < a.dur_max and t1 < dur and suave[min(int(t1), len(suave) - 1)] > lim and not usados[min(int(t1), len(usados) - 1)]:
            t1 = min(dur, t1 + 1)
        while t1 - t0 < a.dur_max and t0 > 0 and suave[max(0, int(t0) - 1)] > lim and not usados[max(0, int(t0) - 1)]:
            t0 = max(0, t0 - 1)
        usados[int(max(0, t0 - 5)):int(min(len(total), t1 + 5))] = True
        porque = []
        if z_voz[i] > 2:
            porque.append(f'voz +{z_voz[i]:.1f}')
        if motivos.get('chat') and z_risa[min(i, len(z_risa) - 1)] > 1.5:
            porque.append('risas en el chat')
        elif motivos.get('chat') and z_chat[min(i, len(z_chat) - 1)] > 1.5:
            porque.append('el chat se dispara')
        if motivos.get('mas_visto') and mv[i] > 0.6:
            porque.append('de lo más visto')
        cand.append({'t0': round(float(t0), 1), 't1': round(float(t1), 1), 'pico': int(i), 'puntos': round(float(total[i]), 2), 'motivos': porque})
    # texto: Whisper solo en los candidatos (o en todo con --todo)
    m = modelo_whisper()
    if a.todo or dur < 15 * 60:
        pal, idi = transcribir(wav, a.idioma, m)
        escribir(os.path.join(d, 'palabras.json'), pal)
        for c in cand:
            c['palabras'] = [p for p in pal if c['t0'] <= p['start'] < c['t1']]
    else:
        for c in cand:
            tmp = os.path.join(d, 'trozo16k.wav')
            audio16k(video, tmp, c['t0'], c['t1'])
            c['palabras'], _ = transcribir(tmp, a.idioma, m, desde=c['t0'])
    for c in cand:
        txt = ' '.join(p['w'] for p in c['palabras'])
        r = len(RISA_VOZ.findall(txt))
        c['texto'] = txt
        if r:
            c['motivos'].append(f'{r} risa(s)/exclamación(es) en la voz')
            c['puntos'] = round(c['puntos'] + 1.2 * r, 2)
        if len(c['palabras']) < 6:
            c['puntos'] = round(c['puntos'] * 0.6, 2)   # casi sin voz: menos interés (salvo que el chat diga lo contrario)
    cand.sort(key=lambda c: -c['puntos'])
    cand = cand[:a.n]
    for j, c in enumerate(cand, 1):
        c['n'] = j
    escribir(os.path.join(d, 'momentos.json'), [{k: v for k, v in c.items() if k != 'palabras'} | {'palabras': c['palabras']} for c in cand])
    with open(os.path.join(d, 'momentos.md'), 'w', encoding='utf-8') as f:
        f.write(f'# Momentos · {info.get("titulo") or os.path.basename(video)}\n\nFuente: {info.get("url", video)} · canal: {info.get("canal", "?")}'
                + (f' · tramo desde {mmss(info.get("desde") or 0)}' if info.get('desde') else '') + '\n'
                + f'Señales: voz{" · chat" if motivos.get("chat") else ""}{" · más visto" if motivos.get("mas_visto") else ""} · texto (Whisper)\n\n'
                + 'Lee cada uno y ELIGE: ¿se entiende sin contexto?, ¿tiene remate?, ¿es gracioso o sorprendente? Afina t0/t1 (segundos entre corchetes) para empezar en una frase y acabar justo tras la reacción. Dura lo que pida el momento: 15-40 s lo normal, hasta 2 min si la historia lo merece. Con --cortar quita los silencios; con --quitar «a-b» el relleno.\n\n')
        for c in cand:
            f.write(f'## {c["n"]} · {mmss(c["t0"])}–{mmss(c["t1"])} ({c["t1"] - c["t0"]:.0f} s · t0={c["t0"]} t1={c["t1"]}) · {c["puntos"]} puntos · {", ".join(c["motivos"]) or "voz"}\n'
                    + (con_tiempos(c['palabras']) or '(sin voz)') + '\n\n')
    print(f'✓ {len(cand)} candidatos → {os.path.join(d, "momentos.md")}')
    for c in cand[:8]:
        print(f'  {c["n"]:>2}. {mmss(c["t0"])}–{mmss(c["t1"])} · {c["puntos"]:>5} · {", ".join(c["motivos"]) or "voz"} · {c["texto"][:80]}')


if __name__ == '__main__':
    main()
