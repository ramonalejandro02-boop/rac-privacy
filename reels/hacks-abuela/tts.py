"""Genera la voz en off (es-MX) por escena y la línea de tiempo con tiempos por palabra.

Uso: SSL_CERT_FILE=/root/.ccr/ca-bundle.crt python3 tts.py
Salida: build/voz_*.mp3, build/voz.wav, build/timeline.json
"""
import asyncio, json, os, subprocess
import edge_tts

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
os.makedirs(BUILD, exist_ok=True)

LEAD = 0.6      # silencio inicial
PAD = 0.45      # respiro entre escenas


def dur(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                   "-of", "csv=p=0", path])
    return float(out)


async def tts(text, voice, rate, path):
    comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary",
                                proxy=os.environ.get("HTTPS_PROXY"))
    words = []
    with open(path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({"w": chunk["text"], "t": chunk["offset"] / 1e7,
                              "d": chunk["duration"] / 1e7})
    return words


async def main():
    g = json.load(open(os.path.join(HERE, "guion.json"), encoding="utf-8"))
    t = LEAD
    scenes = []
    parts = []
    for i, e in enumerate(g["escenas"]):
        mp3 = os.path.join(BUILD, f"voz_{i:02d}_{e['id']}.mp3")
        words = await tts(e["texto"], g["voz"], g["rate"], mp3)
        d = dur(mp3)
        start = t
        end = start + d + PAD
        for w in words:
            w["t"] = round(w["t"] + start, 3)
        s = dict(e)
        s.update(start=round(start, 3), end=round(end, 3), words=words)
        scenes.append(s)
        parts.append((mp3, start))
        t = end
        print(f"{e['id']:8s} {start:6.2f} -> {end:6.2f}  ({d:.2f}s, {len(words)} palabras)")
    total = t + 1.2
    # Mezcla de la voz sobre una pista de silencio con la duración total
    inputs, filt = [], []
    for k, (mp3, start) in enumerate(parts):
        inputs += ["-i", mp3]
        ms = int(start * 1000)
        filt.append(f"[{k}:a]aresample=48000,adelay={ms}|{ms}[a{k}]")
    mix = "".join(f"[a{k}]" for k in range(len(parts)))
    filt.append(f"{mix}amix=inputs={len(parts)}:normalize=0,apad,atrim=0:{total:.3f}[out]")
    subprocess.check_call(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(filt),
                           "-map", "[out]", "-ac", "2", "-ar", "48000", os.path.join(BUILD, "voz.wav")])
    json.dump({"total": round(total, 3), "scenes": scenes},
              open(os.path.join(BUILD, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"TOTAL {total:.2f}s")


asyncio.run(main())
