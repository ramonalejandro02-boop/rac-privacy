"""camara.py · encuentra la cámara del streamer (facecam) dentro del vídeo del directo.

  python camara.py <video o carpeta de bajar.py> [--t0 s --t1 s] [--mostrar]

Mira ~40 fotogramas, busca caras (OpenCV) y se queda con la cara que está casi siempre en el MISMO sitio y es pequeña frente al
cuadro: eso es la facecam. Su recuadro se estima alrededor de la cara (una facecam suele ser 16:9 o 4:3, con la cara en el tercio de
arriba) y se ajusta a los bordes que haya cerca (el marco de la cámara). Resultado en camara.json:
  {"modo": "facecam" | "a_camara" | "sin_cara", "cam": [x, y, w, h] (0-1), "cara": [x, y, w, h] (0-1), "confianza": 0-1}
  · facecam  → clip con la cámara arriba y el juego abajo
  · a_camara → la persona ocupa el cuadro (charla, reacción a pantalla completa): recorte vertical siguiendo la cara
  · sin_cara → solo juego: el juego centrado con su propio fondo desenfocado
--mostrar deja camara.jpg con los recuadros pintados para comprobarlo a ojo. Si se equivoca, edita camara.json a mano.
"""
import argparse, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import correr, escribir, leer, sondear  # noqa: E402


def fotogramas(video, t0, t1, n=40):
    import cv2
    cap = cv2.VideoCapture(video)
    out = []
    for i in range(n):
        t = t0 + (i + 0.5) * (t1 - t0) / n
        cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
        ok, f = cap.read()
        if ok:
            out.append((t, f))
    cap.release()
    return out


def caras(f):
    import cv2
    g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
    H, W = g.shape
    esc = 960 / W if W > 960 else 1.0
    gg = cv2.resize(g, (int(W * esc), int(H * esc))) if esc != 1 else g
    cas = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    r = cas.detectMultiScale(gg, scaleFactor=1.1, minNeighbors=6, minSize=(24, 24))
    return [(x / esc / W, y / esc / H, w / esc / W, h / esc / H) for (x, y, w, h) in r]


def borde_cerca(f, caja):
    """Ajusta la caja al marco de la facecam si hay líneas fuertes cerca (bordes del recuadro de la cámara)."""
    import cv2
    import numpy as np
    H, W = f.shape[:2]
    x, y, w, h = caja
    X0, Y0, X1, Y1 = int(max(0, (x - 0.06) * W)), int(max(0, (y - 0.06) * H)), int(min(W, (x + w + 0.06) * W)), int(min(H, (y + h + 0.06) * H))
    zona = cv2.cvtColor(f[Y0:Y1, X0:X1], cv2.COLOR_BGR2GRAY)
    if zona.size == 0:
        return caja
    ed = cv2.Canny(zona, 60, 160)
    col, fil = ed.mean(axis=0), ed.mean(axis=1)
    def mejor(perfil, centro, rango):
        a, b = max(0, centro - rango), min(len(perfil), centro + rango)
        if b - a < 3:
            return None
        i = a + int(np.argmax(perfil[a:b]))
        return i if perfil[i] > 60 else None   # una línea que cruza casi todo el lado
    nx0, nx1 = mejor(col, int((x * W) - X0), int(0.05 * W)), mejor(col, int(((x + w) * W) - X0), int(0.05 * W))
    ny0, ny1 = mejor(fil, int((y * H) - Y0), int(0.05 * H)), mejor(fil, int(((y + h) * H) - Y0), int(0.05 * H))
    x0 = (X0 + nx0) / W if nx0 is not None else x
    x1 = (X0 + nx1) / W if nx1 is not None else x + w
    y0 = (Y0 + ny0) / H if ny0 is not None else y
    y1 = (Y0 + ny1) / H if ny1 is not None else y + h
    if x1 - x0 < 0.08 or y1 - y0 < 0.08:
        return caja
    return [round(x0, 4), round(y0, 4), round(x1 - x0, 4), round(y1 - y0, 4)]


def analizar(video, t0=None, t1=None):
    import numpy as np
    S = sondear(video)
    t0 = 0 if t0 is None else t0
    t1 = S['dur'] if t1 is None else t1
    fs = fotogramas(video, t0, t1)
    todas = []
    for t, f in fs:
        for c in caras(f):
            todas.append(c)
    if not fs:
        return {'modo': 'sin_cara', 'confianza': 0}, None
    if len(todas) < max(4, len(fs) * 0.3):
        return {'modo': 'sin_cara', 'confianza': round(1 - len(todas) / max(1, len(fs)), 2)}, fs[len(fs) // 2][1]
    A = np.array(todas)
    centros = A[:, :2] + A[:, 2:] / 2
    # el grupo más grande de caras en el mismo sitio (±6 % del cuadro)
    mejor, idx = 0, None
    for i, c in enumerate(centros):
        cerca = np.where(np.all(np.abs(centros - c) < 0.06, axis=1))[0]
        if len(cerca) > mejor:
            mejor, idx = len(cerca), cerca
    G = A[idx]
    cara = np.median(G, axis=0)
    conf = round(min(1.0, len(idx) / len(fs)), 2)
    area = cara[2] * cara[3]
    ref = fs[len(fs) // 2][1]
    if conf < 0.45:
        # no hay una cara fija en el mismo sitio (cámara en mano, varias personas, plató): no es una facecam.
        # Si las caras se ven grandes, es una charla → recorte vertical siguiendo la cara (clip.py la busca en cada tramo).
        if float(np.median(A[:, 2] * A[:, 3])) > 0.003:
            return {'modo': 'a_camara', 'cara': [round(float(v), 4) for v in cara], 'confianza': conf,
                    'nota': 'caras que se mueven: sin facecam fija'}, ref
        return {'modo': 'sin_cara', 'confianza': conf, 'nota': 'caras sueltas pequeñas: solo juego'}, ref
    if area > 0.04:
        return {'modo': 'a_camara', 'cara': [round(float(v), 4) for v in cara], 'confianza': conf}, ref
    # recuadro de la facecam: ~3,4 caras de ancho (16:9 en el cuadro), la cara en el tercio de arriba-centro
    Wr, Hr = ref.shape[1], ref.shape[0]
    cw = min(0.45, cara[2] * 3.4)
    ch = min(0.5, cw * (Wr / Hr) * 9 / 16)   # la facecam suele ser 16:9 en píxeles
    cx, cy = cara[0] + cara[2] / 2, cara[1] + cara[3] / 2
    x = min(max(0, cx - cw / 2), 1 - cw)
    y = min(max(0, cy - ch * 0.42), 1 - ch)
    cam = borde_cerca(ref, [float(x), float(y), float(cw), float(ch)])
    return {'modo': 'facecam', 'cam': [round(float(v), 4) for v in cam], 'cara': [round(float(v), 4) for v in cara], 'confianza': conf}, ref


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('fuente')
    ap.add_argument('--t0', type=float)
    ap.add_argument('--t1', type=float)
    ap.add_argument('--mostrar', action='store_true')
    a = ap.parse_args()
    d = a.fuente if os.path.isdir(a.fuente) else os.path.dirname(os.path.abspath(a.fuente))
    info = leer(os.path.join(d, 'info.json'), {})
    video = a.fuente if os.path.isfile(a.fuente) else os.path.join(d, info.get('video') or 'video.mp4')
    r, ref = analizar(video, a.t0, a.t1)
    escribir(os.path.join(d, 'camara.json'), r)
    print(f'✓ {r["modo"]} · confianza {r.get("confianza")} · cam {r.get("cam")} · cara {r.get("cara")}')
    if a.mostrar and ref is not None:
        import cv2
        H, W = ref.shape[:2]
        for k, col in (('cam', (61, 228, 255)), ('cara', (139, 61, 255))):
            if r.get(k):
                x, y, w, h = r[k]
                cv2.rectangle(ref, (int(x * W), int(y * H)), (int((x + w) * W), int((y + h) * H)), col, 4)
        cv2.imwrite(os.path.join(d, 'camara.jpg'), ref)
        print(f'  mira {os.path.join(d, "camara.jpg")}')


if __name__ == '__main__':
    main()
