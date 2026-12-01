#!/usr/bin/env python3
"""
Videos 100 % animados (personajes caricatura + escenarios + narración con tu voz clonada).

  python3 studio/animado.py studio/guiones/<guion>.json salida.mp4 [--vista 2,8,15]

Guion: {"tema": {...colores opcionales...}, "personajes": {"supremo": {...}},
        "escenas": [{"tipo": "portada|versus|chat|podio|calendario|cartel|baile|emojis|cierre",
                     "voz": "frase de la narración", ...parámetros de la escena...}]}
En las escenas, un personaje se puede poner por nombre ("supremo") y se toma de "personajes".
Sin música (regla del creador). Efectos: whoosh al cambiar de escena, pop por cada súper chat, ding al ganador.
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import montaje  # noqa: E402
from efectos import sintetizar, SR  # noqa: E402

PAUSA = 0.35          # aire entre frases


def resolver(v, pers):
    if isinstance(v, str) and v in pers:
        return dict(pers[v])
    if isinstance(v, dict) and v.get("ref") in pers:
        return {**pers[v["ref"]], **{k: x for k, x in v.items() if k != "ref"}}
    if isinstance(v, list):
        return [resolver(x, pers) for x in v]
    if isinstance(v, dict):
        return {k: resolver(x, pers) for k, x in v.items()}
    return v


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("guion")
    ap.add_argument("salida")
    ap.add_argument("--vista", help="solo cuadros de prueba en estos segundos (ej. 2,8,15)")
    ap.add_argument("--fps", type=int, default=30)
    a = ap.parse_args()
    g = json.load(open(a.guion))
    reparto = os.path.join(AQUI, "animado", "reparto.json")      # personajes fijos (se ven igual en todos los videos)
    pers = {**(json.load(open(reparto)) if os.path.exists(reparto) else {}), **g.get("personajes", {})}
    cfg = json.load(open(os.path.join(os.path.expanduser("~"), ".estudio", "config.json")))
    tmp = tempfile.mkdtemp(prefix="animado_")
    print("[animado] carpeta temporal", tmp, flush=True)

    # 1) narración con la voz clonada (con caché)
    ref = os.path.join(tmp, "ref.wav")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", cfg["voz"], "-t", "30", "-ac", "1", "-ar", "24000",
                    "-af", "highpass=f=70,afftdn=nf=-25,loudnorm=I=-18", ref], check=True)
    textos = [e["voz"] for e in g["escenas"] if e.get("voz")]
    montaje.preparar_clon(textos, ref, tmp, cfg["voz"])

    escenas, palabras, pista, t = [], [], [], 0.0
    sfx = []
    for k, e in enumerate(g["escenas"]):
        e = resolver(e, pers)
        vo = np.zeros(0, np.float32)
        if e.get("voz"):
            vo = montaje.voz_en_off(e["voz"], os.path.join(tmp, f"vo{k}.wav"), e.get("velocidad", 0.9))
            palabras += montaje.palabras_vo(e["voz"], vo, t + 0.15)
        dur = max(e.get("min", 1.5), 0.15 + len(vo) / SR + PAUSA)
        seg = np.zeros(int(dur * SR), np.float32)
        b = int(0.15 * SR)
        seg[b:b + len(vo)] = vo[:len(seg) - b]
        pista.append(seg)
        if k:
            sfx.append((t, "whoosh", 0.22))
        if e["tipo"] == "chat":
            for i in range(len(e.get("mensajes", []))):
                sfx.append((t + 0.5 + i * e.get("cada", 0.55), "pop", 0.3))
        if e["tipo"] in ("versus", "podio") and e.get("ganador") is not None:
            sfx.append((t + dur * 0.72, "ding", 0.35))
        e.update(t0=round(t, 3), dur=round(dur, 3))
        e.pop("voz", None)
        escenas.append(e)
        t += dur
    audio = np.concatenate(pista)
    for t0, nombre, vol in sfx:
        y = sintetizar(nombre) * vol
        i = int(t0 * SR)
        audio[i:i + len(y)] += y[:len(audio) - i]
    audio = np.clip(audio, -1, 1)
    wav = os.path.join(tmp, "narracion.wav")
    with wave.open(wav, "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((audio * 32767).astype(np.int16).tobytes())

    datos = dict(escenas=escenas, palabras=palabras, grupo=g.get("grupo", 3), tema=g.get("tema", {}))
    dj = os.path.join(tmp, "datos.json")
    json.dump(datos, open(dj, "w"), ensure_ascii=False)
    rj = os.path.join(AQUI, "animado", "render.js")
    if a.vista:
        subprocess.run(["node", rj, dj, a.salida, "0", a.vista], check=True)
        print("[animado] vista previa ->", a.salida.replace(".png", "_N.png"))
        return
    # 2) animación cuadro por cuadro
    mudo = os.path.join(tmp, "mudo.mp4")
    print(f"[animado] animando {t:.1f}s...", flush=True)
    subprocess.run(["node", rj, dj, mudo, str(a.fps)], check=True)
    # 3) unir con la narración
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mudo, "-i", wav, "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5", "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
                    "-shortest", "-movflags", "+faststart", a.salida], check=True)
    print(f"[animado] listo -> {a.salida} ({t:.1f}s)")


if __name__ == "__main__":
    main()
