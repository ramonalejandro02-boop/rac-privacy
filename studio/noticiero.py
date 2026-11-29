#!/usr/bin/env python3
"""
Formato NOTICIERO / RESUMEN: el creador narra la historia con su voz (clonada) sobre clips del
reality a pantalla completa 9:16, con cortes rápidos, motion graphics, música suave y, en los
mejores momentos, el audio original a todo volumen.

  python noticiero.py plan.json salida.mp4 [--usar-config]

Plan:
{
 "titulo": "EL CONCURSO DE CULTURA GENERAL 🧠", "marca": "CHISMOTECA CATRACHA", "tema": "auto",
 "claves": ["honduras", ...],
 "clips": {"agua": {"archivo": "agua.mp4", "palabras": "agua.json", "tapar": [[x0,y0,x1,y1]]}, ...},
 "items": [
   {"narra": "texto de la narración", "clip": "agua", "desde": 0.0,
    "sticker": {"texto": "...", "fondo": "#FFE600"}, "emojis": ["💧"]},
   {"orig": "agua", "desde": 25.8, "hasta": 29.1, "sticker": {...}, "emojis": [...]}
 ]
}
"""
import argparse
import json
import math
import os
import subprocess
import sys
import tempfile
import wave

import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import efectos  # noqa: E402
import montaje  # noqa: E402
from efectos import (H, SR, W, Subs, a_bgra, ease_back, es_groseria, sintetizar,  # noqa: E402
                     sticker_pil, superponer, texto_pil, usar_tema)
from transformar import ESTILOS, log  # noqa: E402

FPS = 30


def audio_clip(archivo, a, b):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{a:.3f}", "-t", f"{max(0.05, b - a):.3f}", "-i", archivo,
                          "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def musica(dur, bpm=96):
    """Base rítmica suave sintetizada (sin derechos de autor)."""
    n = int(dur * SR)
    y = np.zeros(n, np.float32)
    beat = 60 / bpm
    t = np.arange(int(0.25 * SR)) / SR
    kick = np.sin(2 * np.pi * (50 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 14)
    th = np.arange(int(0.05 * SR)) / SR
    rng = np.random.default_rng(3)
    hat = rng.standard_normal(len(th)) * np.exp(-th * 90) * 0.25
    hat = hat - np.convolve(hat, np.ones(8) / 8, "same")
    notas = [55.0, 55.0, 65.4, 49.0]
    k = 0
    tb = 0.0
    while tb < dur:
        i = int(tb * SR)
        y[i:i + len(kick)] += kick[:max(0, n - i)] * 0.9
        j = int((tb + beat / 2) * SR)
        y[j:j + len(hat)] += hat[:max(0, n - j)]
        if k % 2 == 0:                                   # bajo cada dos tiempos
            bt = np.arange(int(beat * 1.8 * SR)) / SR
            f = notas[(k // 4) % len(notas)]
            bajo = np.sin(2 * np.pi * f * bt) * np.exp(-bt * 2.5) * 0.5
            y[i:i + len(bajo)] += bajo[:max(0, n - i)]
        k += 1
        tb += beat
    return y / (np.abs(y).max() + 1e-6)


class Fuente:
    """Lee un clip y devuelve el cuadro 9:16 compuesto (relleno desenfocado + clip sin estirar de más)."""

    def __init__(self, info):
        self.info = info
        self.cap = cv2.VideoCapture(info["archivo"])
        self.fps = self.cap.get(cv2.CAP_PROP_FPS) or 30
        self.n = int(self.cap.get(cv2.CAP_PROP_FRAME_COUNT))
        self.pos = -1
        self.ultimo = None

    def leer(self, t):
        idx = min(int(t * self.fps), self.n - 1)
        if idx != self.pos + 1:
            self.cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
        else:
            pass
        ok, fr = self.cap.read()
        self.pos = idx
        if not ok:
            return self.ultimo
        for caja in self.info.get("tapar", []):
            x0, y0, x1, y1 = caja[:4]
            if len(caja) >= 6 and not (caja[4] <= t <= caja[5]):
                continue
            h, w = fr.shape[:2]
            a0, b0, a1, b1 = int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)
            z = fr[b0:b1, a0:a1]
            if z.size:
                p = cv2.resize(z, (max(1, z.shape[1] // 40), max(1, z.shape[0] // 40)), interpolation=cv2.INTER_AREA)
                fr[b0:b1, a0:a1] = cv2.GaussianBlur(cv2.resize(p, (z.shape[1], z.shape[0])), (0, 0), 14)
        self.ultimo = fr
        return fr


def componer(fr, kb, W=W, H=H):
    h, w = fr.shape[:2]
    fx = max(W / w, H / h)
    chico = cv2.resize(fr, (max(1, int(w * fx / 10)), max(1, int(h * fx / 10))), interpolation=cv2.INTER_AREA)
    grande = cv2.resize(cv2.GaussianBlur(chico, (0, 0), 3), (int(w * fx) + 2, int(h * fx) + 2))
    gx, gy = (grande.shape[1] - W) // 2, (grande.shape[0] - H) // 2
    cv = (grande[gy:gy + H, gx:gx + W].astype(np.float32) * 0.45).astype(np.uint8)
    s = min(W / w, H / h, 1.5) * kb                    # anti-pixelado: máximo ~1.5x (+ zoom suave)
    fw, fh = int(w * s), int(h * s)
    fg = cv2.resize(fr, (fw, fh), interpolation=cv2.INTER_CUBIC if s > 1 else cv2.INTER_AREA)
    x0, y0 = (W - fw) // 2, (H - fh) // 2
    ax0, ay0 = max(0, x0), max(0, y0)
    bx0, by0 = ax0 - x0, ay0 - y0
    ww, hh = min(W - ax0, fw - bx0), min(H - ay0, fh - by0)
    cv[ay0:ay0 + hh, ax0:ax0 + ww] = fg[by0:by0 + hh, bx0:bx0 + ww]
    return cv


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("plan")
    ap.add_argument("salida")
    ap.add_argument("--usar-config", action="store_true")
    ap.add_argument("--mi-voz")
    args = ap.parse_args()
    plan = json.load(open(args.plan))
    tmp = tempfile.mkdtemp(prefix="noticiero_")
    log(f"carpeta temporal: {tmp}")
    if args.usar_config:
        cfg = json.load(open(os.path.join(os.path.expanduser("~"), ".estudio", "config.json")))
        args.mi_voz = args.mi_voz or cfg.get("voz")
    cfg = json.load(open(os.path.join(os.path.expanduser("~"), ".estudio", "config.json"))) \
        if os.path.exists(os.path.join(os.path.expanduser("~"), ".estudio", "config.json")) else {}
    tema = usar_tema(plan.get("tema", "auto"), plan.get("titulo", ""))
    est = ESTILOS[efectos.TEMA["base"]]
    log(f"tema: {tema}")

    # voz clonada para todas las narraciones
    textos = [it["narra"] for it in plan["items"] if "narra" in it]
    if args.mi_voz:
        ref = os.path.join(tmp, "ref.wav")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", args.mi_voz, "-t", "30", "-ac", "1", "-ar", "24000",
                        "-af", "highpass=f=70,afftdn=nf=-25,loudnorm=I=-18", ref], check=True)
        montaje.preparar_clon(textos, ref, tmp, args.mi_voz)

    clips = {k: dict(v) for k, v in plan["clips"].items()}
    for k, v in clips.items():
        v["palabras_l"] = json.load(open(v["palabras"])) if v.get("palabras") else []

    # línea de tiempo
    t = 0.0
    palabras, censuras = [], []
    for k, it in enumerate(plan["items"]):
        it["_t0"] = t
        if "narra" in it:
            it["_vo"] = montaje.voz_en_off(it["narra"], os.path.join(tmp, f"vo{k}.wav"), it.get("velocidad", 0.85))
            it["_d"] = 0.1 + len(it["_vo"]) / SR + 0.15
            palabras += montaje.palabras_vo(it["narra"], it["_vo"], t + 0.1)
            it["_clip"] = it["clip"]
        else:
            it["_d"] = it["hasta"] - it["desde"]
            it["_clip"] = it["orig"]
            for w in clips[it["orig"]]["palabras_l"]:
                if it["desde"] <= w["a"] < it["hasta"] - 0.05:
                    nw = dict(w, a=w["a"] - it["desde"] + t, b=min(w["b"], it["hasta"]) - it["desde"] + t)
                    if es_groseria(w["t"]):
                        censuras.append((nw["a"] - 0.03, nw["b"] + 0.05))
                    palabras.append(nw)
        log(f"  [{t:5.1f}s] {'NARRA' if 'narra' in it else 'ORIG '} {it['_d']:.1f}s  {it.get('narra', it.get('orig'))}")
        t += it["_d"]
    dur = t
    palabras.sort(key=lambda w: w["a"])
    G = efectos.SPLIT
    subs = Subs(palabras, plan.get("claves", []), est["palabra"], px=72, y=G["subs_y"], x=0.5, ancho=G["subs_ancho"])
    titulo = None
    if plan.get("titulo"):
        tf, tc = efectos.TEMA["titulo"]
        _t = efectos.TEMA
        efectos.TEMA = None
        titulo = a_bgra(sticker_pil(plan["titulo"], 74, tf, tc, rot=0, max_w=880))
        efectos.TEMA = _t
    marca = None
    if plan.get("marca"):
        m = texto_pil(plan["marca"], 30, fill=(255, 255, 255), stroke=(0, 0, 0), sw=2, fuente=efectos.FUENTE_STICKER,
                      sombra=True)
        marca = a_bgra(m)
    for it in plan["items"]:
        if it.get("sticker"):
            s = it["sticker"]
            it["_st"] = a_bgra(sticker_pil(s["texto"], 56, s.get("fondo", "#FFE600"), s.get("color", "#111111"),
                                           rot=s.get("rot", -2), max_w=G["sticker_max_w"]))
        it["_em"] = [a_bgra(texto_pil(e, 110, stroke=None, sw=0)) for e in it.get("emojis", [])[:2]]

    fuentes = {k: Fuente(v) for k, v in clips.items()}
    G = efectos.SPLIT
    con_pres = plan.get("presentador", True) and (plan.get("catalogo_reaccion") or cfg.get("reaccion"))
    if con_pres:
        from reaccion import Reaccion
        reac_h = int(G["reac_h"] * H)
        panel_y = int(G["panel_y"] * H)
        reac = Reaccion(plan.get("catalogo_reaccion") or cfg.get("reaccion"), W, reac_h)
        reac_ev = []
        for k, it in enumerate(plan["items"]):
            if "narra" in it:                            # mientras narra: se le ve hablando
                reac_ev.append(dict(t=it["_t0"], tipo="habla", dur=it["_d"], version=k))
            elif it.get("reaccion"):                     # en el audio original: risa, "no puede ser"...
                reac_ev.append(dict(t=it["_t0"] + it.get("reaccion_t", 0.3), tipo=it["reaccion"],
                                    dur=it.get("reaccion_dur", 1.4)))
    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
                            "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                            "-pix_fmt", "yuv420p", os.path.join(tmp, "v.mp4")], stdin=subprocess.PIPE)
    nf = int(dur * FPS)
    k = 0
    for i in range(nf):
        tt = i / FPS
        while k < len(plan["items"]) - 1 and tt >= plan["items"][k + 1]["_t0"]:
            k += 1
        it = plan["items"][k]
        u = tt - it["_t0"]
        f = fuentes[it["_clip"]]
        fr = f.leer(it["desde"] + u)
        kb = 1.0 + 0.05 * (u / max(it["_d"], 0.1))      # zoom lento en cada toma
        if con_pres:
            cv = np.zeros((H, W, 3), np.uint8)
            cv[panel_y:] = componer(fr, kb, W, H - panel_y)
            cv[:reac_h] = reac.cuadro(tt, reac_ev)
        else:
            cv = componer(fr, kb)
        if it.get("_st") is not None:
            superponer(cv, it["_st"], W / 2, G["sticker_y"] * H - 30, ease_back((u - 0.15) / 0.3))
        for j, em in enumerate(it["_em"]):
            x = 0.15 if j == 0 else 0.85
            superponer(cv, em, x * W, (0.56 if con_pres else 0.48) * H - 10 * math.sin(u * 3),
                       ease_back((u - 0.2 - 0.3 * j) / 0.3),
                       8 * math.sin(u * 2 + j))
        ty = G["titulo_y"] if con_pres else 0.165
        if titulo is not None:
            superponer(cv, titulo, W / 2, ty * H, 1 + 0.01 * math.sin(tt * 2))
        if marca is not None:
            superponer(cv, marca, W / 2, (ty + 0.045) * H, 1.0, alpha=0.85)
        subs.dibujar(cv, tt)
        if u < 2 / FPS and k > 0:                       # flash corto en cada corte
            cv = cv2.addWeighted(cv, 0.65, np.full_like(cv, 255), 0.35, 0)
        enc.stdin.write(cv.tobytes())
        if i % 150 == 0:
            log(f"  cuadro {i}/{nf}")
    enc.stdin.close()
    enc.wait()

    # audio
    n = int((dur + 1) * SR)
    voz = np.zeros(n, np.float32)
    amb = np.zeros(n, np.float32)
    fx = np.zeros(n, np.float32)
    for k, it in enumerate(plan["items"]):
        i0 = int(it["_t0"] * SR)
        c = audio_clip(clips[it["_clip"]]["archivo"], it["desde"], it["desde"] + it["_d"])
        g = 1.0 if "orig" in it else 0.12
        amb[i0:i0 + len(c)] += c[:max(0, n - i0)] * g
        if "narra" in it:
            j0 = int((it["_t0"] + 0.1) * SR)
            voz[j0:j0 + len(it["_vo"])] += it["_vo"][:max(0, n - j0)]
        if k > 0:
            y = sintetizar("whoosh") * 0.22
            fx[i0:i0 + len(y)] += y[:max(0, n - i0)]
        if it.get("sticker"):
            y = sintetizar(it["sticker"].get("sfx", "pop")) * 0.3
            j0 = int((it["_t0"] + 0.15) * SR)
            fx[j0:j0 + len(y)] += y[:max(0, n - j0)]
    for a, b in censuras:                               # piii en groserías del audio original
        i0, i1 = int(a * SR), int(b * SR)
        amb[i0:i1] = 0
        tb = np.arange(i1 - i0) / SR
        fx[i0:i1] += np.sin(2 * np.pi * 1000 * tb) * 0.35
    mus = musica(dur + 1)[:n] * plan.get("vol_musica", 0.09)
    mezcla = np.clip(voz * 1.0 + amb + fx + mus, -1, 1)[:int(dur * SR)]
    aw = os.path.join(tmp, "a.wav")
    with wave.open(aw, "w") as wv:
        wv.setnchannels(1)
        wv.setsampwidth(2)
        wv.setframerate(SR)
        wv.writeframes((mezcla * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(tmp, "v.mp4"), "-i", aw, "-c:v", "copy",
                    "-af", "loudnorm=I=-14:TP=-1.5", "-c:a", "aac", "-b:a", "192k", "-ar", str(SR), "-ac", "2",
                    "-movflags", "+faststart", "-shortest", args.salida], check=True)
    log(f"listo -> {args.salida} ({dur:.1f}s)")


if __name__ == "__main__":
    main()
