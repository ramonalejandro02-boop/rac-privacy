"""Voz en off es-MX por escena, sin silencios largos, y línea de tiempo palabra por palabra.

Uso: SSL_CERT_FILE=/root/.ccr/ca-bundle.crt python3 tts.py
Salida: build/voz.wav, build/timeline.json
"""
import asyncio, json, os, subprocess, wave
import numpy as np
import edge_tts

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "vo")
os.makedirs(BUILD, exist_ok=True)
SR = 48000
LEAD = 0.25      # silencio inicial del video
PAD = 0.12       # respiro entre escenas
MAX_GAP = 0.26   # pausa máxima permitida entre palabras (recorta silencios internos)


async def tts(text, voice, rate, pitch, path):
    comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary",
                                proxy=os.environ.get("HTTPS_PROXY"))
    words = []
    with open(path, "wb") as f:
        async for ch in comm.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"w": ch["text"], "t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7})
    return words


def decode(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(raw, dtype=np.float32).copy()


def tighten(audio, words):
    """Quita silencio al inicio/final y acorta pausas internas largas, ajustando los tiempos."""
    pieces, out_words, cursor_out = [], [], 0.0
    start = max(0.0, words[0]["t"] - 0.04)
    seg_start = start
    for i, w in enumerate(words):
        nw = dict(w); nw["t"] = cursor_out + (w["t"] - seg_start); out_words.append(nw)
        end_w = w["t"] + w["d"]
        nxt = words[i + 1]["t"] if i + 1 < len(words) else None
        if nxt is None:
            stop = min(len(audio) / SR, end_w + 0.12)
            pieces.append(audio[int(seg_start * SR):int(stop * SR)])
            cursor_out += stop - seg_start
        elif nxt - end_w > MAX_GAP:
            cut_a = end_w + MAX_GAP / 2
            cut_b = nxt - MAX_GAP / 2
            pieces.append(audio[int(seg_start * SR):int(cut_a * SR)])
            cursor_out += cut_a - seg_start
            seg_start = cut_b
    # fundidos cortos en cada unión para evitar clics
    fade = int(0.008 * SR)
    for p in pieces:
        if len(p) > 2 * fade:
            p[:fade] *= np.linspace(0, 1, fade); p[-fade:] *= np.linspace(1, 0, fade)
    return np.concatenate(pieces), out_words, cursor_out


async def main():
    g = json.load(open(os.path.join(HERE, "guion.json"), encoding="utf-8"))
    t = LEAD
    scenes, track = [], []
    for i, e in enumerate(g["escenas"]):
        mp3 = os.path.join(BUILD, f"voz_{i:02d}_{e['id']}.mp3")
        words = await tts(e["texto"], g["voz"], g["rate"], g["pitch"], mp3)
        audio, words, d = tighten(decode(mp3), words)
        for w in words:
            w["t"] = round(w["t"] + t, 3); w["d"] = round(w["d"], 3)
        s = dict(e); s.update(start=round(t, 3), end=round(t + d + PAD, 3), words=words)
        scenes.append(s); track.append((t, audio))
        print(f"{e['id']:8s} {t:6.2f} -> {s['end']:6.2f}  ({d:.2f}s)")
        t = s["end"]
    total = t + 0.6
    mix = np.zeros(int(total * SR) + SR, dtype=np.float32)
    for st, a in track:
        i = int(st * SR); mix[i:i + len(a)] += a
    mix = mix[:int(total * SR)]
    mix *= 0.95 / max(1e-6, np.abs(mix).max())
    with wave.open(os.path.join(BUILD, "vo_raw.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype("<i2").tobytes())
    json.dump({"total": round(total, 3), "scenes": scenes},
              open(os.path.join(BUILD, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"TOTAL {total:.2f}s")


asyncio.run(main())
