"""Efectos de sonido sintetizados (sin música) a partir de build/events.json que exporta la escena.
Tipos: whoosh (cámara), pop (tarjeta), tick (elemento), draw, hit (golpe), unlock (desbloqueo), air (aire)."""
import json, os, sys, wave
import numpy as np

D = sys.argv[1] if len(sys.argv) > 1 else "."
B = os.path.join(D, "build"); SR = 48000
tl = json.load(open(os.path.join(B, "timeline.json"), encoding="utf-8"))
ev = json.load(open(os.path.join(B, "events.json")))
buf = np.zeros(int((tl["total"] + 2) * SR)); rng = np.random.default_rng(7)
tt = lambda d: np.arange(int(d * SR)) / SR


def lp(x, a):
    y = np.zeros_like(x); v = 0.
    for i in range(len(x)):
        v += a[i] * (x[i] - v); y[i] = v
    return y


def whoosh():
    n = int(.5 * SR); a = np.concatenate([np.linspace(.02, .3, n // 2), np.linspace(.3, .03, n - n // 2)])
    return lp(rng.standard_normal(n), a) * np.sin(np.pi * np.arange(n) / n) ** 2 * .55


def pop():
    t = tt(.09); f = 520 + 500 * (t / .09)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 45) * .22


def tick():
    t = tt(.03); return (rng.standard_normal(len(t)) * .3 + np.sin(2 * np.pi * 3200 * t)) * np.exp(-t * 220) * .10


def hit():
    t = tt(.45); return np.sin(2 * np.pi * (45 + 80 * np.exp(-t * 20)) * t) * np.exp(-t * 8) * .5


def unlock():
    t = tt(.5); s = np.sin(2 * np.pi * 988 * t) * np.exp(-t * 9) * (t < .5)
    t2 = tt(.5); s2 = np.sin(2 * np.pi * 1480 * t2) * np.exp(-t2 * 8)
    out = np.zeros(int(.62 * SR)); out[:len(s)] += s * .16; out[int(.09 * SR):int(.09 * SR) + len(s2)] += s2 * .16; return out


def air():
    n = int(1.2 * SR); return lp(rng.standard_normal(n), np.full(n, .08)) * np.sin(np.pi * np.arange(n) / n) * .16


GEN = dict(whoosh=whoosh, pop=pop, tick=tick, draw=tick, hit=hit, unlock=unlock, air=air)
last = {}
for e in sorted(ev, key=lambda e: e["t"]):
    k = e["type"]
    if k not in GEN or e["t"] < 0.3: continue
    if e["t"] - last.get(k, -9) < (.35 if k == "whoosh" else .12): continue
    last[k] = e["t"]; s = GEN[k](); i = int((e["t"] + (.6 if k == "air" else 0)) * SR)
    buf[i:i + len(s)] += s[:max(0, len(buf) - i)]  # el aire entra 0,6 s después de la palabra para no taparla
with wave.open(os.path.join(B, "sfx.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes())
print("sfx ok", len(ev), "eventos")
