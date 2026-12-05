#!/usr/bin/env python3
"""
Formato "casa corriendo" (regla del creador, 5 dic): el video de la casa corre todo el tiempo, el creador
arriba (chico, sin sonido) y comenta con su voz clonada ENCIMA del clip (el audio de la casa baja),
con motion graphics pequeños montados. Sin dibujos animados. 35–40 s.

  python3 studio/casa.py studio/guiones/<guion>.json salida.mp4

Guion:
 {"titulo": "...", "tramos": [{"fuente": mp4, "desde": s, "hasta": s, "recorte": [x0,y0,x1,y1],
                               "tapar": [[x0,y0,x1,y1]], "limpiar": true,
                               "voz": "comentario encima (opcional)", "voz_en": 0.3,
                               "graficos": [{"en": 0.5, "tipo": "sticker"|"emoji", "texto"/"emoji": ..., "dur": 1.5}],
                               "reaccion": "risa"}]}
Los tramos se recortan solos por palabra (sin silencios ni muletillas) salvo "limpiar": false.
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
import animado  # noqa: E402
import efectos  # noqa: E402
from efectos import SR  # noqa: E402

REAC_H = 500                       # franja del creador (px de 1920)
PANEL = (1080, 1920 - REAC_H)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("guion")
    ap.add_argument("salida")
    a = ap.parse_args()
    g = json.load(open(a.guion))
    tmp = tempfile.mkdtemp(prefix="casa_")
    print("[casa] carpeta temporal", tmp, flush=True)
    animado.HUECO = (0, REAC_H, PANEL[0], PANEL[1])
    partes, audios, palabras, voces, eventos, reacciones, t = [], [], [], [], [], [], 0.0
    for k, tr in enumerate(g["tramos"]):
        mp4, au, pal = animado.preparar_clip(tr, k, tmp)
        fix = {x.lower(): y for x, y in g.get("corregir", {}).items()}
        for p in pal:                                    # whisper a veces traduce palabras en inglés
            limpio = p["t"].lower().strip(".,¡!¿?")
            if limpio in fix:
                p["t"] = p["t"].lower().replace(limpio, fix[limpio])
        d = len(au) / SR
        partes.append(mp4)
        audios.append(au)
        palabras += [dict(p, a=p["a"] + t, b=p["b"] + t) for p in pal]
        if tr.get("voz"):
            voces.append(dict(t=round(t + tr.get("voz_en", 0.2), 2), texto=tr["voz"]))
        for gr in tr.get("graficos", []):
            ev = dict(gr, t=round(t + gr.get("en", 0.3), 2))
            ev.pop("en", None)
            ev.setdefault("dur", 1.6)
            if ev["tipo"] == "sticker":
                ev.setdefault("fondo", "#FFE600")
                ev.setdefault("sfx", "pop")
                ev.setdefault("vol", 0.3)
            eventos.append(ev)
        if tr.get("reaccion"):
            reacciones.append(dict(t=round(t + max(0.0, d - 1.2), 2), tipo=tr["reaccion"], dur=1.1))
        print(f"[casa] tramo {k}: {d:.1f}s", flush=True)
        t += d
    # unir los tramos (video + audio original ya limpio)
    lista = os.path.join(tmp, "lista.txt")
    open(lista, "w").write("".join(f"file '{p}'\n" for p in partes))
    mudo = os.path.join(tmp, "unido_mudo.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", mudo], check=True)
    au = np.concatenate(audios)
    wav = os.path.join(tmp, "unido.wav")
    with wave.open(wav, "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(au, -1, 1) * 32767).astype(np.int16).tobytes())
    entrada = os.path.join(tmp, "entrada.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mudo, "-i", wav, "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", entrada], check=True)
    pj = os.path.join(tmp, "palabras.json")
    json.dump(palabras, open(pj, "w"), ensure_ascii=False)
    plan = {"tema": "auto", "quitar_silencios": False, "sfx_transiciones": False,
            "base": {"formato": "split", "titulo": g.get("titulo"), "claves": g.get("claves", []),
                     "eventos": eventos, "voces": voces, "reacciones": reacciones,
                     "split": {"reac_h": REAC_H / 1920}},
            "secuencia": [{"orig": [0.0, round(t, 3)]}]}
    pp = os.path.join(tmp, "plan.json")
    json.dump(plan, open(pp, "w"), ensure_ascii=False, indent=1)
    print(f"[casa] {t:.1f}s de casa, {len(voces)} comentarios, {len(eventos)} gráficos", flush=True)
    subprocess.run([sys.executable, os.path.join(AQUI, "montaje.py"), entrada, a.salida, "--plan", pp,
                    "--palabras", pj, "--usar-config"], check=True)


if __name__ == "__main__":
    main()
