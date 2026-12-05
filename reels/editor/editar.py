"""Editor automático de reels a partir de clips reales.

Uso:
  SSL_CERT_FILE=/root/.ccr/ca-bundle.crt python3 reels/editor/editar.py reels/oxido-coca-vinagre [edicion.json]

Lee <proyecto>/edicion.json y los clips en <proyecto>/clips/. Para cada toma:
voz en off (edge-tts, sin silencios largos) -> la toma dura lo que dura su frase;
el clip se recorta, se acelera/ralentiza, se encuadra vertical 1080x1920 con zoom lento.
Encima: gancho, etiquetas y subtítulos palabra por palabra (ASS/libass).
Audio: voz + sonido original de la toma (bajito, se agacha bajo la voz) + efectos de corte.
"""
import asyncio, json, os, re, subprocess, sys, wave
import numpy as np
import edge_tts

SR = 48000
FPS = 30
W, H = 1080, 1920
MAX_GAP = 0.24
FONTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts")
EMOJI = re.compile("[\U0001F000-\U0001FFFF☀-➿️]")


def run(*a):
    subprocess.check_call(a)


def probe(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type:format=duration",
                                   "-of", "json", path])
    j = json.loads(out)
    return float(j["format"]["duration"]), any(s["codec_type"] == "audio" for s in j["streams"])


# ---------------- voz ----------------
async def tts(text, voice, rate, path):
    comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY"))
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
    pieces, out, cur = [], [], 0.0
    seg = max(0.0, words[0]["t"] - 0.03)
    for i, w in enumerate(words):
        nw = dict(w); nw["t"] = cur + (w["t"] - seg); out.append(nw)
        end = w["t"] + w["d"]
        nxt = words[i + 1]["t"] if i + 1 < len(words) else None
        if nxt is None:
            stop = min(len(audio) / SR, end + 0.08)
            pieces.append(audio[int(seg * SR):int(stop * SR)]); cur += stop - seg
        elif nxt - end > MAX_GAP:
            a, b = end + MAX_GAP / 2, nxt - MAX_GAP / 2
            pieces.append(audio[int(seg * SR):int(a * SR)]); cur += a - seg; seg = b
    f = int(0.008 * SR)
    for p in pieces:
        if len(p) > 2 * f:
            p[:f] *= np.linspace(0, 1, f); p[-f:] *= np.linspace(1, 0, f)
    return np.concatenate(pieces), out, cur


def write_wav(path, x):
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


# ---------------- video por toma ----------------
def atempo(v):
    parts = []
    while v > 2.0:
        parts.append("atempo=2.0"); v /= 2.0
    while v < 0.5:
        parts.append("atempo=0.5"); v /= 0.5
    parts.append(f"atempo={v:.4f}")
    return ",".join(parts)


def render_shot(src, desde, vel, zoom, dur, vol, out):
    _, has_audio = probe(src)
    n = int(round(dur * FPS))
    step = 0.10 / max(1, n)  # 10 % de zoom a lo largo de la toma
    if zoom == "out":
        z = f"if(eq(on,0),1.10,max(zoom-{step:.6f},1.0))"
    elif zoom == "in":
        z = f"min(1.0+{step:.6f}*on,1.10)"
    else:
        z = "1.0"
    vf = (f"setpts=(PTS-STARTPTS)/{vel},fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
          f"zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},"
          f"tpad=stop_mode=clone:stop_duration={dur:.3f},trim=duration={dur:.3f},setsar=1,format=yuv420p")
    args = ["ffmpeg", "-y", "-v", "error", "-ss", str(desde), "-i", src]
    if has_audio and vol > 0:
        af = f"asetpts=PTS-STARTPTS,{atempo(vel)},volume={vol},aresample={SR},apad,atrim=duration={dur:.3f}"
        args += ["-filter_complex", f"[0:v]{vf}[v];[0:a]{af}[a]", "-map", "[v]", "-map", "[a]"]
    else:
        args += ["-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=stereo", "-filter_complex", f"[0:v]{vf}[v]",
                 "-map", "[v]", "-map", "1:a", "-t", f"{dur:.3f}"]
    args += ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-r", str(FPS), "-c:a", "pcm_s16le", "-ac", "2", "-ar", str(SR), out]
    run(*args)


# ---------------- textos (ASS) ----------------
def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def esc(s):
    return EMOJI.sub("", s).replace("{", "(").replace("}", ")").strip()


ASS_HEAD = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Gancho,Anton,104,&H00111111,&H00111111,&H0000D4FF,&H0000D4FF,0,0,0,0,100,100,1,0,3,22,0,8,70,70,250,1
Style: Etiqueta,Anton,86,&H00FFFFFF,&H00FFFFFF,&H00141414,&H00141414,0,0,0,0,100,100,2,0,3,18,0,8,70,70,280,1
Style: Sub,Anton,96,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,0,0,0,0,100,100,1,0,1,7,3,2,60,60,520,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

AMARILLO = "&H0000D4FF&"  # BGR


def chunks(words, end_scene):
    out, g = [], []
    for i, w in enumerate(words):
        n = words[i + 1] if i + 1 < len(words) else None
        g.append(w)
        chars = sum(len(x["w"]) + 1 for x in g)
        if len(g) >= 3 or chars > 14 or n is None or n["t"] - (w["t"] + w["d"]) > 0.18:
            out.append((g, n["t"] if n else end_scene)); g = []
    return out


def build_ass(cfg, shots, path):
    ev = []
    gancho_fin = min(shots[0]["end"] + 0.6, 3.2)
    if cfg.get("gancho"):
        ev.append(f"Dialogue: 2,{ts(0)},{ts(gancho_fin)},Gancho,,0,0,0,,"
                  f"{{\\fad(0,150)\\t(0,120,\\fscx112\\fscy112)\\t(120,240,\\fscx100\\fscy100)}}{esc(cfg['gancho'])}")
    for s in shots:
        lab = esc(s.get("etiqueta", ""))
        if lab:
            a = max(s["start"], gancho_fin if s is shots[0] else s["start"])
            ev.append(f"Dialogue: 1,{ts(a)},{ts(s['end'])},Etiqueta,,0,0,0,,"
                      f"{{\\fscx60\\fscy60\\t(0,140,\\fscx106\\fscy106)\\t(140,240,\\fscx100\\fscy100)}}{lab}")
        for g, fin in chunks(s["words"], s["end"]):
            texts = [esc(w["w"]).upper() for w in g]
            for i, w in enumerate(g):
                a = w["t"] if i else max(s["start"], w["t"] - 0.03)
                b = g[i + 1]["t"] if i + 1 < len(g) else fin
                parts = []
                for j, tx in enumerate(texts):
                    if j == i:
                        parts.append(f"{{\\c{AMARILLO}\\t(0,90,\\fscx114\\fscy114)\\t(90,180,\\fscx100\\fscy100)}}{tx}{{\\c&H00FFFFFF&}}")
                    elif j < i:
                        parts.append(tx)
                    else:
                        parts.append(f"{{\\alpha&H70&}}{tx}{{\\alpha&H00&}}")
                pop = "{\\fscx88\\fscy88\\t(0,110,\\fscx100\\fscy100)}" if i == 0 else ""
                ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},Sub,,0,0,0,,{pop}" + " ".join(parts))
    open(path, "w", encoding="utf-8").write(ASS_HEAD + "\n".join(ev) + "\n")


# ---------------- efectos de corte ----------------
def sfx_track(cuts, total, path):
    rng = np.random.default_rng(5)
    buf = np.zeros(int((total + 1) * SR))
    n = int(0.35 * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n); y = np.zeros(n); v = 0.0; a = np.linspace(.03, .3, n)
    for i in range(n):
        v += a[i] * (x[i] - v); y[i] = v
    whoosh = y * np.sin(np.pi * t / t[-1]) ** 2 * 0.35
    for c in cuts:
        i = int(max(0, c - 0.2) * SR); buf[i:i + n] += whoosh[: len(buf) - i]
    write_wav(path, buf[: int(total * SR)])


# ---------------- principal ----------------
async def main(proj, cfgname="edicion.json"):
    cfg = json.load(open(os.path.join(proj, cfgname), encoding="utf-8"))
    build = os.path.join(proj, "build"); os.makedirs(build, exist_ok=True)
    shots, t = [], 0.0
    voice = []
    for i, tk in enumerate(cfg["tomas"]):
        mp3 = os.path.join(build, f"voz_{i}.mp3")
        words = await tts(tk["voz"], cfg["voz"], cfg.get("rate", "+0%"), mp3)
        audio, words, d = tighten(decode(mp3), words)
        dur = d + tk.get("extra", 0.06)
        for w in words:
            w["t"] = round(w["t"] + t, 3)
        shots.append(dict(tk, start=t, end=t + dur, dur=dur, words=words))
        voice.append((t, audio)); t += dur
        print(f"toma {i + 1}: {dur:5.2f}s  {tk['archivo']}")
    total = t + 0.3
    vt = np.zeros(int(total * SR) + SR, dtype=np.float32)
    for st, a in voice:
        k = int(st * SR); vt[k:k + len(a)] += a
    vt *= 0.95 / max(1e-6, np.abs(vt).max())
    write_wav(os.path.join(build, "voz.wav"), vt[: int(total * SR)])

    segs = []
    for i, s in enumerate(shots):
        out = os.path.join(build, f"toma_{i}.mov")
        dur = s["dur"] + (0.3 if i == len(shots) - 1 else 0)
        render_shot(os.path.join(proj, s["archivo"]), s.get("desde", 0), s.get("velocidad", 1.0), s.get("zoom"),
                    dur, s.get("audio_original", 0.0), out)
        segs.append(out)
    lst = os.path.join(build, "lista.txt")
    open(lst, "w").write("\n".join(f"file '{os.path.abspath(p)}'" for p in segs))
    base = os.path.join(build, "base.mov")
    run("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", base)

    ass = os.path.join(build, "textos.ass"); build_ass(cfg, shots, ass)
    sfx = os.path.join(build, "sfx.wav"); sfx_track([s["start"] for s in shots[1:]], total, sfx)
    salida = os.path.join(proj, cfg.get("salida", "reel.mp4"))
    marca = cfg.get("marca_agua", "")
    vf = f"ass='{ass}':fontsdir='{FONTS}'"
    if marca:
        vf += (f",drawtext=fontfile='{FONTS}/Anton-Regular.ttf':text='{marca}':fontsize=60:fontcolor=white@0.35:"
               f"x=(w-text_w)/2:y=h*0.40")
    run("ffmpeg", "-y", "-v", "error", "-i", base, "-i", os.path.join(build, "voz.wav"), "-i", sfx,
        "-filter_complex",
        f"[0:v]{vf}[v];"
        "[1:a]aformat=channel_layouts=stereo,asplit=2[vo][key];"
        "[0:a][key]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=300[amb];"
        "[2:a]aformat=channel_layouts=stereo,volume=0.6[fx];"
        "[vo][amb][fx]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
        "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", str(SR), "-movflags", "+faststart", "-shortest", salida)
    print(f"listo: {salida}  ({total:.1f}s)")


asyncio.run(main(*sys.argv[1:3]))
