"""Sintetiza la música (piano emotivo + pad + ritmo suave en los hacks) y los efectos de sonido.

Lee build/timeline.json. Salida: build/musica.wav, build/sfx.wav (48 kHz estéreo).
"""
import json, os, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
SR = 48000
tl = json.load(open(os.path.join(BUILD, "timeline.json"), encoding="utf-8"))
TOTAL = tl["total"]
N = int(TOTAL * SR)
rng = np.random.default_rng(7)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def piano(m, dur, vel=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    sig = sum(a * np.sin(2 * np.pi * f * k * t + k) for k, a in [(1, 1), (2, .45), (3, .22), (4, .1), (5, .05)])
    env = np.exp(-t * (2.2 + m / 40)) * np.minimum(1, t / 0.006)
    rel = np.minimum(1, (dur - t) / 0.08).clip(0, 1)
    return sig * env * rel * vel


def pad(ms, dur, vel=0.08):
    n = int(dur * SR)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for m in ms:
        for det in (-0.12, 0.0, 0.12):
            sig += np.sin(2 * np.pi * hz(m + det) * t)
    att = np.minimum(1, t / 0.9) * np.minimum(1, (dur - t) / 0.9).clip(0, 1)
    return sig * att * vel / (3 * len(ms))


def add(buf, sig, at, pan=0.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    s = sig[: j - i]
    buf[i:j, 0] += s * (1 - max(0, pan))
    buf[i:j, 1] += s * (1 + min(0, pan))


# --- Música -----------------------------------------------------------
BPM = 78
beat = 60 / BPM
bar = beat * 4
# Am - F - C - G  (emotivo)  -> raíces y acordes en MIDI
prog = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [55, 60, 64]), (55, [55, 59, 62])]
mus = np.zeros((N, 2))

def section_at(t):
    for s in tl["scenes"]:
        if s["start"] <= t < s["end"]:
            return s["tipo"]
    return "cierre"

nbars = int(TOTAL / bar) + 1
for b in range(nbars):
    t0 = b * bar
    root, ch = prog[b % 4]
    kind = section_at(t0 + 0.1)
    energetic = kind in ("hack", "seccion")
    add(mus, pad([m + 12 for m in ch], bar + 0.9, 0.10), t0)
    add(mus, piano(root - 12, bar, 0.30), t0)
    # arpegio de piano
    arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[0] + 24, ch[2] + 12, ch[1] + 12, ch[2] + 12]
    step = beat / 2
    for k, m in enumerate(arp):
        v = 0.17 if energetic else 0.13
        add(mus, piano(m, step * 2.5, v * (1.15 if k % 2 == 0 else 0.85)), t0 + k * step, pan=(-.3 if k % 2 else .3))
    if energetic:
        for k in range(4):
            # bombo suave
            n = int(0.25 * SR); t = np.arange(n) / SR
            kick = np.sin(2 * np.pi * (50 + 90 * np.exp(-t * 30)) * t) * np.exp(-t * 14) * 0.35
            add(mus, kick, t0 + k * beat)
            # shaker en contratiempo
            n = int(0.07 * SR); t = np.arange(n) / SR
            sh = rng.standard_normal(n) * np.exp(-t * 60) * 0.045
            sh = np.diff(sh, prepend=0)
            add(mus, sh, t0 + k * beat + beat / 2, pan=.4)
            # chasquido en 2 y 4
            if k % 2 == 1:
                n = int(0.12 * SR); t = np.arange(n) / SR
                cl = rng.standard_normal(n) * np.exp(-t * 35) * 0.06
                add(mus, np.diff(cl, prepend=0), t0 + k * beat, pan=-.2)

# fade in/out
fi = int(1.5 * SR); fo = int(3.0 * SR)
mus[:fi] *= np.linspace(0, 1, fi)[:, None]
mus[-fo:] *= np.linspace(1, 0, fo)[:, None]

# --- Efectos ----------------------------------------------------------
sfx = np.zeros((N, 2))

def whoosh(dur=0.55, vel=0.22):
    n = int(dur * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    # filtro paso-banda barrido (aproximación con media móvil variable)
    out = np.zeros(n); y = 0.0
    a = np.linspace(0.02, 0.35, n) ** 1.2
    for i in range(n):
        y += a[i] * (noise[i] - y); out[i] = y
    env = np.sin(np.pi * np.minimum(1, t / dur)) ** 2
    return out * env * vel * 3

def pop(f=880, vel=0.18):
    n = int(0.12 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * (1 + 0.6 * np.exp(-t * 40)) * t) * np.exp(-t * 32) * vel

def ding(vel=0.16):
    n = int(1.2 * SR); t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * t) for f, a in [(1318.5, 1), (1975.5, .5), (2637, .25)]) * np.exp(-t * 4) * vel

W = whoosh()
for s in tl["scenes"]:
    st = s["start"]
    if s["tipo"] in ("hack", "seccion", "cierre", "cta"):
        add(sfx, W, st - 0.3)
    if s["tipo"] == "hack":
        add(sfx, ding(), st + 0.25)
        dur = s["end"] - s["start"]
        for k in range(3):
            add(sfx, pop(700 + 150 * k), st + 1.4 + k * (dur - 2.2) / 3, pan=(-.3 + .3 * k))

def write(path, buf):
    buf = np.clip(buf, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((buf * 32767).astype("<i2").tobytes())

peak = np.abs(mus).max(); mus *= 0.8 / peak
write(os.path.join(BUILD, "musica.wav"), mus)
write(os.path.join(BUILD, "sfx.wav"), sfx)
print("ok", TOTAL)
