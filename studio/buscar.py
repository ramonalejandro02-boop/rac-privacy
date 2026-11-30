#!/usr/bin/env python3
"""
Busca clips nuevos en las cuentas vigiladas (TikTok / Instagram), baja solo lo que no se bajó
antes, lo transcribe y deja un resumen para elegir qué editar.

  python buscar.py [--horas 24] [--max 15]

Cuentas: studio/cuentas.txt (una por línea: URL de perfil de TikTok o Instagram, o @usuario de TikTok).
Estado:  ~/.estudio/vistos.json (ids ya bajados). Clips: ~/.estudio/clips/<fecha>/
Salida:  ~/.estudio/clips/<fecha>/resumen.txt
"""
import argparse
import datetime as dt
import json
import os
import subprocess
import sys
import time

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from transformar import MODELOS  # noqa: E402

BASE = os.path.join(os.path.expanduser("~"), ".estudio")
VISTOS = os.path.join(BASE, "vistos.json")


def cuentas():
    out = []
    for l in open(os.path.join(AQUI, "cuentas.txt")):
        l = l.split("#")[0].strip()
        if not l:
            continue
        if l.startswith("@"):
            l = "https://www.tiktok.com/" + l
        out.append(l)
    return out


def listar(url, n):
    r = subprocess.run(["yt-dlp", "--no-warnings", "--flat-playlist", "--playlist-end", str(n), "--print",
                        "%(id)s|%(timestamp)s|%(view_count)s|%(url)s|%(title).80s", url],
                       capture_output=True, text=True, timeout=120)
    items = []
    for l in r.stdout.splitlines():
        p = l.split("|", 4)
        if len(p) == 5:
            items.append(dict(id=p[0], ts=int(p[1]) if p[1].isdigit() else 0,
                              vistas=int(p[2]) if p[2].isdigit() else 0, url=p[3], titulo=p[4], cuenta=url))
    return items


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--horas", type=float, default=24)
    ap.add_argument("--max", type=int, default=15)
    ap.add_argument("--urls", nargs="*", default=[], help="videos sueltos (links del creador)")
    a = ap.parse_args()
    vistos = json.load(open(VISTOS)) if os.path.exists(VISTOS) else {}
    desde = time.time() - a.horas * 3600
    nuevos = []
    for c in cuentas():
        try:
            for it in listar(c, a.max):
                if it["id"] not in vistos and (it["ts"] == 0 or it["ts"] >= desde):
                    nuevos.append(it)
        except Exception as e:
            print("error", c, e)
    for u in a.urls:
        vid = u.rstrip("/").split("/")[-1].split("?")[0]
        if vid not in vistos:
            nuevos.append(dict(id=vid, ts=0, vistas=0, url=u, titulo="(link del creador)", cuenta=u.split("/video")[0]))
    nuevos.sort(key=lambda x: -x["ts"])
    carpeta = os.path.join(BASE, "clips", dt.date.today().isoformat())
    os.makedirs(carpeta, exist_ok=True)
    from faster_whisper import WhisperModel
    m = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", download_root=os.path.join(MODELOS, "whisper"))
    lineas = []
    for it in nuevos:
        f = os.path.join(carpeta, it["id"] + ".mp4")
        r = subprocess.run(["yt-dlp", "--no-warnings", "-q", "-f", "best[ext=mp4]/best", "-o", f, it["url"]],
                           capture_output=True, text=True, timeout=300)
        if not os.path.exists(f):
            print("no se pudo bajar", it["url"], r.stderr[-200:])
            continue
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                             capture_output=True).stdout
        import numpy as np
        audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
        segs, _ = m.transcribe(audio, language="es", vad_filter=True, condition_on_previous_text=False)
        texto = " ".join(s.text.strip() for s in segs)
        hora = dt.datetime.fromtimestamp(it["ts"], dt.timezone(dt.timedelta(hours=-4))).strftime("%d %H:%M RD") if it["ts"] else "?"
        lineas.append(f"[{hora}] {len(audio) / 16000:.0f}s {it['vistas']} vistas | {it['cuenta']}\n  {f}\n  {it['titulo']}\n  » {texto[:500]}\n")
        vistos[it["id"]] = dict(ts=it["ts"], archivo=f)
        json.dump(vistos, open(VISTOS, "w"))
        print(lineas[-1], flush=True)
    open(os.path.join(carpeta, "resumen.txt"), "a").write("\n".join(lineas))
    print(f"{len(lineas)} clips nuevos -> {carpeta}/resumen.txt")


if __name__ == "__main__":
    main()
