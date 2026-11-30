#!/usr/bin/env python3
"""
Biblioteca de insertos (1-2 s de risa, sorpresa, caos...) para meter entre partes del clip.

  python3 studio/insertos.py            # baja las fuentes y corta todos los insertos
  python3 studio/insertos.py --lista    # muestra los insertos y para qué sirven

Catálogo: studio/insertos.json (solo dominio público / licencia libre, con la página de la licencia).
Archivos:  ~/.estudio/insertos/<nombre>.mp4
En un plan: {"inserto": "risa_jurado"} dentro de "secuencia" (opcional "dur", "vol").
"""
import argparse
import json
import os
import subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
CARPETA = os.path.join(os.path.expanduser("~"), ".estudio", "insertos")


def catalogo():
    return json.load(open(os.path.join(AQUI, "insertos.json")))


def ruta(nombre):
    return os.path.join(CARPETA, nombre + ".mp4")


def preparar():
    cat = catalogo()
    os.makedirs(os.path.join(CARPETA, "fuentes"), exist_ok=True)
    for k, f in cat["fuentes"].items():
        dst = os.path.join(CARPETA, "fuentes", k + ".webm")
        if not os.path.exists(dst) or os.path.getsize(dst) < 100000:
            print("bajando", f["titulo"])
            subprocess.run(["curl", "-sL", "-A", "estudio-clips/1.0", "-o", dst, f["url"]], check=True)
    for k, i in cat["insertos"].items():
        if os.path.exists(ruta(k)):
            continue
        src = os.path.join(CARPETA, "fuentes", i["fuente"] + ".webm")
        a, b = i["t"]
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(a), "-i", src, "-t", str(b - a),
                        "-c:v", "libx264", "-crf", "16", "-r", "30", "-c:a", "aac", "-ar", "44100", "-ac", "2",
                        ruta(k)], check=True)
        print("listo", k)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lista", action="store_true")
    a = ap.parse_args()
    if a.lista:
        for k, i in catalogo()["insertos"].items():
            print(f"{k:16s} [{i['cat']}] {i['uso']}")
        return
    preparar()


if __name__ == "__main__":
    main()
