"""Escucha la voz de cada escena con Whisper (local, gratis) y avisa de palabras mal pronunciadas.

Uso: python3 ../plano/revisar_voz.py   (desde la carpeta del reel, después de tts.py)
Requiere: pip install faster-whisper   (el modelo 'small' se descarga una vez)
"""
import json, os, re, subprocess, sys, unicodedata, difflib
import numpy as np
from faster_whisper import WhisperModel

NUM = {"cero": "0", "uno": "1", "un": "1", "dos": "2", "tres": "3", "cuatro": "4", "cinco": "5", "seis": "6", "siete": "7", "ocho": "8",
       "nueve": "9", "diez": "10", "quince": "15", "veinte": "20", "treinta": "30", "cuarenta": "40", "cincuenta": "50", "cien": "100", "mil": "1000"}


def norm(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.findall(r"[a-z0-9ñ]+", s)


def main(d="."):
    g = json.load(open(os.path.join(d, "guion.json"), encoding="utf-8"))
    m = WhisperModel("small", device="cpu", compute_type="int8")
    malos = 0
    for i, e in enumerate(g["escenas"]):
        f = os.path.join(d, "build", f"voz_{i:02d}_{e['id']}.mp3")
        a = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"]), dtype=np.float32)
        segs, _ = m.transcribe(a, language="es", beam_size=5)
        ref, hyp = norm(e["texto"]), norm(" ".join(s.text for s in segs))
        errs = [(" ".join(ref[a1:a2]), " ".join(hyp[b1:b2])) for op, a1, a2, b1, b2 in difflib.SequenceMatcher(None, ref, hyp).get_opcodes()
                if op != "equal" and not re.match(r"^\d", " ".join(hyp[b1:b2]) or "x") and not all(w in NUM for w in ref[a1:a2] if ref[a1:a2])]
        errs = [x for x in errs if x[0]]
        malos += len(errs)
        print(f"{e['id']:10s} {'OK' if not errs else 'REVISAR ' + str(errs)}")
    print("TOTAL a revisar:", malos)
    sys.exit(1 if malos else 0)


if __name__ == "__main__":
    main(*sys.argv[1:])
