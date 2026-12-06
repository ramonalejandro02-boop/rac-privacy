#!/usr/bin/env python3
"""
Formato "relato" (estilo pedido por el creador, 5 dic): la voz clonada cuenta la historia de corrido sobre
el video de la casa a pantalla completa, cortes rápidos (~2 s) con zoom suave, subtítulos palabra por palabra
(la palabra clave en verde), etiquetas pequeñas tipo "LE PIDIÓ PERDÓN", y el creador en un círculo chico
arriba a la izquierda. Momentos "real": la narración se calla y suena la casa.

  python3 studio/relato.py studio/guiones/<guion>.json salida.mp4

Guion: {"tramos": [
   {"voz": "frase", "planos": [{"fuente", "desde", "recorte":[x0,y0,x1,y1], "tapar":[[..]], "zoom":[1.0,1.1]}],
    "etiqueta": "LE PIDIÓ PERDÓN", "verde": ["palabra"]},
   {"real": {"fuente", "desde", "hasta", "recorte", "tapar"}}   # suena la casa
 ]}
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
import wave

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import animado  # noqa: E402
import montaje  # noqa: E402
from efectos import SR, sintetizar  # noqa: E402

W, H, FPS = 1080, 1920, 30
FUENTE = os.path.join(AQUI, "fonts", "InterDisplay-ExtraBold.otf")
VERDE = (46, 230, 120)
SUBS_Y = 1250
CIRC = (70, 270, 230)              # x, y, diámetro del creador


def fuente(px):
    return ImageFont.truetype(FUENTE, px)


F_SUB, F_ETQ = fuente(66), fuente(44)


def texto_img(texto, f, color, borde=6):
    d = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    x0, y0, x1, y1 = d.textbbox((0, 0), texto, font=f, stroke_width=borde)
    im = Image.new("RGBA", (x1 - x0 + 8, y1 - y0 + 8), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((4 - x0, 4 - y0), texto, font=f, fill=color, stroke_width=borde, stroke_fill=(0, 0, 0))
    return im


def pegar(fr, im, cx, cy):
    a = np.array(im)
    h, w = a.shape[:2]
    x, y = int(cx - w / 2), int(cy - h / 2)
    x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0:
        return
    sub = a[y0 - y:y1 - y, x0 - x:x1 - x]
    al = sub[:, :, 3:4] / 255.0
    fr[y0:y1, x0:x1] = (fr[y0:y1, x0:x1] * (1 - al) + sub[:, :, 2::-1] * al).astype(np.uint8)


class Fuente:
    def __init__(self):
        self.caps = {}

    def cuadro(self, p, t, u, dur):
        cap = self.caps.setdefault(p["fuente"], cv2.VideoCapture(p["fuente"]))
        cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
        ok, fr = cap.read()
        if not ok:
            return np.zeros((H, W, 3), np.uint8)
        sh, sw = fr.shape[:2]
        for c in p.get("tapar", []):
            a0, b0, a1, b1 = int(c[0] * sw), int(c[1] * sh), int(c[2] * sw), int(c[3] * sh)
            z = fr[b0:b1, a0:a1]
            if z.size:
                peq = cv2.resize(z, (max(1, z.shape[1] // 40), max(1, z.shape[0] // 40)), interpolation=cv2.INTER_AREA)
                fr[b0:b1, a0:a1] = cv2.GaussianBlur(cv2.resize(peq, (z.shape[1], z.shape[0])), (0, 0), 14)
        x0, y0, x1, y1 = p.get("recorte", [0, 0, 1, 1])
        x0, y0, x1, y1 = x0 * sw, y0 * sh, x1 * sw, y1 * sh
        cw, ch = x1 - x0, y1 - y0
        if p.get("caja"):                     # la parte limpia grande al centro, fondo = mismo clip borroso
            fondo = cv2.resize(fr, (W, int(W * sh / sw)))
            fondo = cv2.resize(fondo, (W, H)) if fondo.shape[0] < H else fondo[:H]
            fondo = (cv2.GaussianBlur(cv2.resize(fondo, (W // 8, H // 8)), (0, 0), 3))
            fondo = (cv2.resize(fondo, (W, H)) * 0.55).astype(np.uint8)
            z0, z1 = p.get("zoom", [1.0, 1.06])
            z = z0 + (z1 - z0) * min(1.0, u / max(dur, 0.01))
            nw, nh = cw / z, ch / z
            x0 += (cw - nw) / 2; y0 += (ch - nh) / 2
            bh = int(W * nh / nw)
            M = np.float32([[W / nw, 0, -x0 * W / nw], [0, bh / nh, -y0 * bh / nh]])
            caja = cv2.warpAffine(fr, M, (W, bh), flags=cv2.INTER_LINEAR)
            cy = p.get("centro_y", 860)
            y = max(0, int(cy - bh / 2))
            fondo[y:y + bh] = caja[:H - y]
            cv2.rectangle(fondo, (0, y), (W - 1, y + bh), (255, 230, 0), 4)
            return fondo
        if cw / ch > W / H:
            nw = ch * W / H; x0 += (cw - nw) / 2; cw = nw
        else:
            nh = cw * H / W; y0 += (ch - nh) / 2; ch = nh
        z0, z1 = p.get("zoom", [1.0, 1.08])
        z = z0 + (z1 - z0) * min(1.0, u / max(dur, 0.01))
        fx, fy = p.get("foco", [0.5, 0.4])
        nw, nh = cw / z, ch / z
        x0 += (cw - nw) * fx; y0 += (ch - nh) * fy
        M = np.float32([[W / nw, 0, -x0 * W / nw], [0, H / nh, -y0 * H / nh]])
        return cv2.warpAffine(fr, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("guion")
    ap.add_argument("salida")
    a = ap.parse_args()
    g = json.load(open(a.guion))
    cfg = json.load(open(os.path.join(os.path.expanduser("~"), ".estudio", "config.json")))
    tmp = tempfile.mkdtemp(prefix="relato_")
    print("[relato] carpeta temporal", tmp, flush=True)
    ref = os.path.join(tmp, "ref.wav")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", cfg["voz"], "-t", "30", "-ac", "1", "-ar", "24000",
                    "-af", "highpass=f=70,afftdn=nf=-25,loudnorm=I=-18", ref], check=True)
    montaje.preparar_clon([tr["voz"] for tr in g["tramos"] if tr.get("voz")], ref, tmp, cfg["voz"])
    animado.HUECO = (0, 0, 720, 1280)

    # línea de tiempo: (t0, dur, plano, desde_en_fuente) + pistas de audio
    planos, pal, voz_pista, real_pista, habla, t = [], [], [], [], [], 0.0
    etiquetas = []
    for k, tr in enumerate(g["tramos"]):
        if tr.get("real"):
            r = dict(tr["real"])
            if r.get("caja"):
                x0, y0, x1, y1 = r.get("recorte", [0, 0, 1, 1])
                cp = cv2.VideoCapture(r["fuente"]); sw, sh = cp.get(3), cp.get(4)
                animado.HUECO = (0, 0, 720, int(720 * (y1 - y0) * sh / ((x1 - x0) * sw)) // 2 * 2)
            else:
                animado.HUECO = (0, 0, 720, 1280)
            mp4, au, pw = animado.preparar_clip(r, k, tmp)    # recorta silencios y muletillas
            fix = {x.lower(): y for x, y in g.get("corregir", {}).items()}
            for p in pw:
                limpio = p["t"].lower().strip(".,¡!¿?")
                if limpio in fix:
                    p["t"] = p["t"].lower().replace(limpio, fix[limpio])
            d = len(au) / SR
            planos.append(dict(t0=t, dur=d, p=dict(fuente=mp4, recorte=[0, 0, 1, 1], zoom=[1.0, 1.04],
                                                  caja=r.get("caja", False)), desde=0.0))
            real_pista.append((t, au))
            pal += [dict(p, a=p["a"] + t, b=p["b"] + t, real=True) for p in pw]
            t += d
            continue
        vo = montaje.voz_en_off(tr["voz"], os.path.join(tmp, f"vo{k}.wav"), tr.get("velocidad", 0.88))
        vo = animado.recortar_repeticion(vo, tr["voz"], tmp, k)
        env = np.convolve(np.abs(vo), np.ones(441) / 441, "same")
        act = np.flatnonzero(env > env.max() * 0.05)
        if len(act):
            vo = vo[:act[-1] + int(0.05 * SR)]
        d = len(vo) / SR + 0.08
        voz_pista.append((t, vo))
        habla.append((t, d))
        verdes = {w.lower() for w in tr.get("verde", [])}
        for w in montaje.palabras_vo(tr["voz"], vo, t):
            w["verde"] = w["t"].lower().strip(".,¡!¿?:") in verdes
            pal.append(w)
        if tr.get("etiqueta"):
            import re
            etq = re.sub(r"[^\w\sÁÉÍÓÚÑÜáéíóúñü¡!¿?.,'\"-]", "", tr["etiqueta"]).strip()
            etiquetas.append((t + 0.3, min(d, 2.2), etq))
        ps = tr["planos"]
        n = len(ps)
        for j, p in enumerate(ps):
            pd = d / n
            planos.append(dict(t0=t + j * pd, dur=pd, p=p, desde=p["desde"]))
        t += d
    total = t
    print(f"[relato] {total:.1f}s, {len(planos)} planos", flush=True)

    # audio: narración + casa bajita debajo + casa completa en los "real" + whoosh suave en cortes
    pista = np.zeros(int((total + 0.5) * SR), np.float32)
    for t0, x in voz_pista:
        i = int(t0 * SR); pista[i:i + len(x)] += x[:len(pista) - i] * 1.15
    for t0, x in real_pista:
        i = int(t0 * SR); pista[i:i + len(x)] += x[:len(pista) - i]
    for pl in planos:                                     # ambiente de la casa bajito bajo la voz
        if pl["p"]["fuente"].endswith(".mp4") and not any(abs(pl["t0"] - r[0]) < 0.01 for r in real_pista):
            crudo = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(pl["desde"]), "-t", f"{pl['dur']:.3f}",
                                    "-i", pl["p"]["fuente"], "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                                   capture_output=True).stdout
            x = np.frombuffer(crudo, np.int16).astype(np.float32) / 32768 * 0.10
            i = int(pl["t0"] * SR); pista[i:i + len(x)] += x[:len(pista) - i]
    pista = np.clip(pista[:int(total * SR)], -1, 1)
    wav = os.path.join(tmp, "audio.wav")
    with wave.open(wav, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((pista * 32767).astype(np.int16).tobytes())

    # creador en círculo (habla mientras narra)
    from reaccion import Reaccion
    cx, cy, dia = CIRC
    reac = Reaccion(cfg["reaccion"], dia * 16 // 9 // 2 * 2, dia)
    evs = [dict(t=a0, tipo="habla", dur=d) for a0, d in habla]
    mask = np.zeros((dia, dia), np.uint8)
    cv2.circle(mask, (dia // 2, dia // 2), dia // 2 - 3, 255, -1, cv2.LINE_AA)
    mask = (mask / 255.0)[:, :, None]

    src = Fuente()
    mudo = os.path.join(tmp, "mudo.mp4")
    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
                            "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "18", "-preset", "medium",
                            "-pix_fmt", "yuv420p", mudo], stdin=subprocess.PIPE)
    n = int(total * FPS)
    cache_sub = {}
    for i in range(n):
        tt = i / FPS
        pl = next((p for p in planos if p["t0"] <= tt < p["t0"] + p["dur"]), planos[-1])
        u = tt - pl["t0"]
        fr = src.cuadro(pl["p"], pl["desde"] + u, u, pl["dur"])
        # creador en círculo
        r = reac.cuadro(tt, evs)
        rw = r.shape[1]
        r = r[:, (rw - dia) // 2:(rw - dia) // 2 + dia]
        zona = fr[cy:cy + dia, cx:cx + dia]
        fr[cy:cy + dia, cx:cx + dia] = (zona * (1 - mask) + r * mask).astype(np.uint8)
        cv2.circle(fr, (cx + dia // 2, cy + dia // 2), dia // 2 - 2, (255, 230, 0), 6, cv2.LINE_AA)
        # etiquetas pequeñas
        for e0, ed, txt in etiquetas:
            if e0 <= tt < e0 + ed:
                im = cache_sub.setdefault(("e", txt), texto_img(txt, F_ETQ, VERDE, 5))
                pegar(fr, im, W / 2 - 60, SUBS_Y + 110)
        # subtítulos: grupo de 3 palabras, la activa más grande; claves en verde
        j = next((k for k, w in enumerate(pal) if w["a"] - 0.02 <= tt < w["b"] + 0.15), None)
        if j is not None:
            g0 = j // 3 * 3
            grp = pal[g0:g0 + 3]
            imgs = []
            for k, w in enumerate(grp):
                col = VERDE if w.get("verde") else (255, 255, 255)
                if g0 + k == j:
                    col = VERDE if w.get("verde") else (255, 240, 120)
                imgs.append(cache_sub.setdefault((w["t"], col), texto_img(w["t"], F_SUB, col)))
            ancho = sum(im.width for im in imgs) + 14 * (len(imgs) - 1)
            x = (W - 180) / 2 - ancho / 2
            for im in imgs:
                pegar(fr, im, x + im.width / 2, SUBS_Y)
                x += im.width + 14
        enc.stdin.write(fr.tobytes())
        if i % 300 == 0:
            print(f"[relato] cuadro {i}/{n}", flush=True)
    enc.stdin.close(); enc.wait()
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mudo, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "loudnorm=I=-14:TP=-1.5", "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-shortest",
                    "-movflags", "+faststart", a.salida], check=True)
    print(f"[relato] listo -> {a.salida} ({total:.1f}s)", flush=True)


if __name__ == "__main__":
    main()
