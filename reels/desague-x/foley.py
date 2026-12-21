"""Foley sintetizado: cama de agua corriendo y gotas (plip)."""
import numpy as np, wave, os
SR = 48000; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "rm/public/foley")
rng = np.random.default_rng(11)
def save(n, x, peak=0.8):
    x = x / max(1e-9, np.abs(x).max()) * peak
    w = wave.open(os.path.join(OUT, n), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
def band(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X[(f < lo) | (f > hi)] = 0
    X *= 1 / np.sqrt(np.maximum(f, 50) / 50); return np.fft.irfft(X, n)
# cama de agua: ruido rosado filtrado + modulación lenta + burbujas cortas
dur = 32; n = dur * SR; t = np.arange(n) / SR
bed = band(n, 180, 5000) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.31 * t) * np.sin(2 * np.pi * 0.83 * t + 1))
bub = np.zeros(n)
for k in range(int(dur * 9)):
    t0 = rng.uniform(0, dur - 0.1); f0 = rng.uniform(500, 1600); L = int(rng.uniform(0.02, 0.06) * SR)
    tt = np.arange(L) / SR; ch = np.sin(2 * np.pi * (f0 * tt + f0 * 2.5 * tt * tt)) * np.exp(-tt * 70)
    i0 = int(t0 * SR); bub[i0:i0 + L] += ch * rng.uniform(0.3, 1)
x = bed / np.abs(bed).max() + bub * 0.35
fade = int(0.6 * SR); x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
save("agua.wav", x, 0.6)
# gota
for j in range(3):
    L = int(0.18 * SR); tt = np.arange(L) / SR; f0 = [1300, 1100, 1500][j]
    f = f0 * np.exp(-tt * 9) + 380
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 28) + band(L, 2000, 8000) * np.exp(-tt * 90) * 0.15
    save(f"plip{j}.wav", x)
print(os.listdir(OUT))
