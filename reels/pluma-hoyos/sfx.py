"""Efectos discretos (sin música): golpe grave + aire en cada cambio de escena y un clic seco por paso."""
import json, os, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); BUILD = os.path.join(HERE, "build")
SR = 48000
tl = json.load(open(os.path.join(BUILD, "timeline.json"), encoding="utf-8"))
buf = np.zeros(int(tl["total"] * SR) + SR)
rng = np.random.default_rng(3)


def add(sig, at):
    i = int(max(0, at) * SR); buf[i:i + len(sig)] += sig[: len(buf) - i]


def hit(vel=.35):  # golpe grave tipo "tráiler" suave
    t = np.arange(int(.5 * SR)) / SR
    return np.sin(2 * np.pi * (42 + 70 * np.exp(-t * 18)) * t) * np.exp(-t * 7) * vel


def air(dur=.45, vel=.10):
    n = int(dur * SR); x = rng.standard_normal(n); y = np.zeros(n); a = np.linspace(.02, .25, n); v = 0.
    for i in range(n):
        v += a[i] * (x[i] - v); y[i] = v
    return y * np.sin(np.pi * np.arange(n) / n) ** 2 * vel * 4


def click(vel=.12):
    t = np.arange(int(.04 * SR)) / SR
    return (rng.standard_normal(len(t)) * .4 + np.sin(2 * np.pi * 2400 * t)) * np.exp(-t * 160) * vel


A = air()
for s in tl["scenes"]:
    add(A, s["start"] - .3)
    if s["tipo"] in ("hook", "seccion", "cierre"):
        add(hit(), s["start"])
    if s["tipo"] == "hack":
        add(hit(.22), s["start"])

with wave.open(os.path.join(BUILD, "sfx.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes())
print("ok")
