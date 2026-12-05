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

PAUSA = 0.12          # aire entre frases (sin silencios largos)
INICIO = 0.05
MULETILLAS = {"eh", "ehh", "em", "mm", "mmm", "este", "ah", "ahh", "ajá", "aja", "osea", "eeh", "hmm"}
HUECO = (90, 470, 900, 1000)   # dónde va el clip real dentro de la escena "clip" (x, y, ancho, alto)
PANEL_Y = 600                  # formato split: el creador arriba (0..PANEL_Y), escena/clip abajo


def poner_creador(video, salida, escenas, titulo, catalogo):
    """Formato split: pega arriba el video del creador (sin sonido; 'habla' mientras narra, atento/risa en los
    clips) y la franja del título en la unión."""
    import cv2
    from reaccion import Reaccion
    import efectos
    reac = Reaccion(catalogo, 1080, PANEL_Y)
    evs = []
    for e in escenas:
        if e["tipo"] == "clip":
            if e.get("reaccion"):
                evs.append(dict(t=e["t0"] + max(0.0, e["dur"] - 1.2), tipo=e["reaccion"], dur=1.2))
        else:
            evs.append(dict(t=e["t0"], tipo="habla", dur=e["dur"]))
    efectos.TEMA = None
    img = efectos.a_bgra(efectos.sticker_pil(titulo, 70, "#FFE600", "#111111", rot=0, max_w=1000)) if titulo else None
    cap = cv2.VideoCapture(video)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920",
                            "-r", str(fps), "-i", "-", "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", salida],
                           stdin=subprocess.PIPE)
    i = 0
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        t = i / fps
        fr[:PANEL_Y] = reac.cuadro(t, evs)
        if img is not None:
            efectos.superponer(fr, img, 540, PANEL_Y - 2, 1.0)
        enc.stdin.write(fr.tobytes())
        i += 1
    enc.stdin.close()
    enc.wait()



def recortar_repeticion(vo, texto, tmp, k):
    """Si la voz clonada salió mucho más larga de lo normal (repitió la frase o agregó ruido),
    la transcribe y corta justo después de la primera vez que termina la frase."""
    n = len(texto.split())
    esperado = n / 2.4 + 0.8
    if len(vo) / SR <= esperado * 1.45:
        return vo
    from transformar import transcribir
    w16 = os.path.join(tmp, f"vo{k}_chk.wav")
    y = (np.clip(vo, -1, 1) * 32767).astype(np.int16)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ar", "16000", w16],
                   input=y.tobytes(), check=True)
    pal = transcribir(w16, "es", "large-v3-turbo")
    if len(pal) >= n:
        fin = pal[n - 1]["b"] + 0.12
        print(f"[animado] voz repetida en escena {k}: {len(vo) / SR:.1f}s -> {fin:.1f}s", flush=True)
        return vo[:int(fin * SR)]
    return vo


def preparar_clip(e, k, tmp):
    """Fragmento real del en vivo (2-3 s): tapa textos/marcas, recorta a las personas, audio original
    con piii en groserías. Devuelve (video sin audio, audio, palabras con tiempo relativo)."""
    import cv2
    from transformar import transcribir
    from efectos import es_groseria, tapar_palabra
    a, b = e["desde"], e["hasta"]
    cap = cv2.VideoCapture(e["fuente"])
    sw, sh = int(cap.get(3)), int(cap.get(4))
    x0, y0, x1, y1 = e.get("recorte", [0, 0, 1, 1])
    x0, y0, x1, y1 = int(x0 * sw), int(y0 * sh), int(x1 * sw), int(y1 * sh)
    hx, hy, hw, hh = HUECO
    # recorte con la forma del hueco, centrado en la caja pedida
    cw, ch = x1 - x0, y1 - y0
    if cw / ch > hw / hh:
        nw = int(ch * hw / hh); x0 += (cw - nw) // 2; cw = nw
    else:
        nh = int(cw * hh / hw); y0 += (ch - nh) // 2; ch = nh
    w16 = os.path.join(tmp, f"clip{k}_16k.wav")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(a), "-i", e["fuente"], "-t", str(b - a),
                    "-ac", "1", "-ar", "16000", w16], check=True)
    palabras = transcribir(w16, "es", "large-v3-turbo")
    # tramos que se quedan: solo palabras de verdad (sin muletillas), sin huecos entre frases
    limpias = [p for p in palabras if p["t"].lower().strip(".,¡!¿?…") not in MULETILLAS]
    if limpias and e.get("limpiar", True):
        tramos = []
        for p in limpias:
            s0, s1 = max(0.0, p["a"] - 0.05), min(b - a, p["b"] + 0.08)
            if tramos and s0 - tramos[-1][1] < 0.1:
                tramos[-1][1] = max(tramos[-1][1], s1)
            else:
                tramos.append([s0, s1])
    else:
        tramos = [[0.0, b - a]]
    # nuevo tiempo de cada palabra en el clip ya recortado
    nuevas, base = [], 0.0
    for s0, s1 in tramos:
        for p in limpias if limpias else []:
            if s0 <= p["a"] < s1:
                nuevas.append(dict(t=p["t"], a=base + p["a"] - s0, b=base + min(p["b"], s1) - s0))
        base += s1 - s0
    salida = os.path.join(tmp, f"clip{k}.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{hw}x{hh}",
                           "-r", "30", "-i", "-", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", salida],
                          stdin=subprocess.PIPE)
    tiempos = [a + s0 + i / 30 for s0, s1 in tramos for i in range(int(round((s1 - s0) * 30)))]
    for tt in tiempos:
        cap.set(cv2.CAP_PROP_POS_MSEC, tt * 1000)
        ok, fr = cap.read()
        if not ok:
            break
        for c in e.get("tapar", []):
            bx0, by0, bx1, by1 = int(c[0] * sw), int(c[1] * sh), int(c[2] * sw), int(c[3] * sh)
            z = fr[by0:by1, bx0:bx1]
            if z.size:
                peq = cv2.resize(z, (max(1, z.shape[1] // 40), max(1, z.shape[0] // 40)), interpolation=cv2.INTER_AREA)
                fr[by0:by1, bx0:bx1] = cv2.GaussianBlur(cv2.resize(peq, (z.shape[1], z.shape[0])), (0, 0), 14)
        im = cv2.resize(fr[y0:y0 + ch, x0:x0 + cw], (hw, hh), interpolation=cv2.INTER_CUBIC)
        ff.stdin.write(im.tobytes())
    ff.stdin.close()
    ff.wait()
    wsr = os.path.join(tmp, f"clip{k}.wav")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(a), "-i", e["fuente"], "-t", str(b - a),
                    "-ac", "1", "-ar", str(SR), "-af", "loudnorm=I=-16", wsr], check=True)
    with wave.open(wsr) as w:
        todo = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    piezas = []
    for s0, s1 in tramos:
        y = todo[int(s0 * SR):int(s1 * SR)].copy()
        f = min(len(y) // 2, int(0.012 * SR))
        if f:
            y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
        piezas.append(y)
    audio = np.concatenate(piezas) if piezas else todo
    audio = audio[:int(len(tiempos) / 30 * SR)]
    palabras = nuevas
    for p in palabras:                                  # piii en groserías
        if es_groseria(p["t"]):
            i0, i1 = int(p["a"] * SR), int(p["b"] * SR)
            tt = np.arange(i1 - i0) / SR
            audio[i0:i1] = 0.25 * np.sin(2 * np.pi * 1000 * tt)
            p["t"] = tapar_palabra(p["t"])
    return salida, audio, palabras



def resolver(v, pers):
    if isinstance(v, str) and v in pers:
        return resolver(dict(pers[v]), pers) if "ref" in pers[v] else dict(pers[v])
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
    global HUECO
    if g.get("formato") == "split":
        HUECO = (0, PANEL_Y, 1080, 1920 - PANEL_Y)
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
    clips = []
    for k, e in enumerate(g["escenas"]):
        e = resolver(e, pers)
        vo = np.zeros(0, np.float32)
        if e["tipo"] == "clip":                          # fragmento real: se calla la narración, suena el clip
            mp4, vo, pal = preparar_clip(e, k, tmp)
            clips.append((mp4, t))
            palabras += [dict(p, a=p["a"] + t, b=p["b"] + t) for p in pal]
            e["min"] = len(vo) / SR
        if e.get("voz"):
            vo = montaje.voz_en_off(e["voz"], os.path.join(tmp, f"vo{k}.wav"), e.get("velocidad", 0.9))
            vo = recortar_repeticion(vo, e["voz"], tmp, k)                 # a veces el clon repite la frase
            env = np.convolve(np.abs(vo), np.ones(441) / 441, "same")          # cortar la cola muda del final
            act = np.flatnonzero(env > env.max() * 0.05)
            if len(act):
                vo = vo[:min(len(vo), act[-1] + int(0.06 * SR))]
            palabras += montaje.palabras_vo(e["voz"], vo, t + INICIO)
        clip = e["tipo"] == "clip"
        dur = e["min"] if clip else max(e.get("min", 1.5), INICIO + len(vo) / SR + PAUSA)
        seg = np.zeros(int(dur * SR) + 1, np.float32)
        b = 0 if clip else int(INICIO * SR)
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

    datos = dict(escenas=escenas, palabras=palabras, grupo=g.get("grupo", 3), tema=g.get("tema", {}),
                 split=dict(panel_y=PANEL_Y) if g.get("formato") == "split" else None)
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
    if clips:                                            # meter los clips reales en su marco
        hx, hy, hw, hh = HUECO
        ins, fc, prev = ["-i", mudo], "", "0:v"
        for j, (mp4, t0) in enumerate(clips):
            ins += ["-i", mp4]
            fc += (f"[{j + 1}:v]setpts=PTS-STARTPTS+{t0:.3f}/TB[c{j}];"
                   f"[{prev}][c{j}]overlay={hx}:{hy}:eof_action=pass:enable='between(t,{t0:.3f},{t0 + 30:.3f})'[v{j}];")
            prev = f"v{j}"
        con = os.path.join(tmp, "con_clips.mp4")
        subprocess.run(["ffmpeg", "-y", "-v", "error"] + ins + ["-filter_complex", fc.rstrip(";"), "-map", f"[{prev}]",
                        "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", con], check=True)
        mudo = con
    if g.get("formato") == "split":
        con = os.path.join(tmp, "con_creador.mp4")
        print("[animado] poniendo al creador arriba...", flush=True)
        poner_creador(mudo, con, escenas, g.get("titulo"), cfg["reaccion"])
        mudo = con
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mudo, "-i", wav, "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5", "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
                    "-shortest", "-movflags", "+faststart", a.salida], check=True)
    print(f"[animado] listo -> {a.salida} ({t:.1f}s)")


if __name__ == "__main__":
    main()
