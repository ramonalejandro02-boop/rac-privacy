"""Sonidos sintetizados (sin licencias): servo, bomba de vacío, liberación de aire."""
import numpy as np, wave, os
SR = 48000
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "rm/public/foley")
rng = np.random.default_rng(7)

def save(name, x):
    x = x / max(1e-9, np.abs(x).max()) * 0.8
    w = wave.open(os.path.join(OUT, name), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()

def lp(x, a):  # paso bajo de un polo
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y

def bandnoise(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, n)

def env(n, a, r):
    e = np.ones(n); ia, ir = int(a * SR), int(r * SR)
    e[:ia] = np.linspace(0, 1, ia) ** 2; e[n - ir:] = np.linspace(1, 0, ir) ** 2; return e

def servo(dur, f0, f1, name, grit=0.25):
    n = int(dur * SR); t = np.arange(n) / SR
    p = np.sin(np.linspace(0, np.pi, n)) ** 0.6
    f = f0 + (f1 - f0) * p + 6 * np.sin(2 * np.pi * 5.5 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = sum(np.sin(k * ph) / k ** 1.3 for k in range(1, 7))
    gear = bandnoise(n, 900, 3800) * (0.6 + 0.4 * np.sin(ph * 3))
    x = (tone * 0.6 + gear * grit) * env(n, 0.18, 0.3) * (0.7 + 0.3 * p)
    save(name, x)

servo(3.6, 140, 230, "servo.wav")
servo(2.4, 70, 110, "servo_lento.wav", grit=0.15)
servo(2.2, 120, 170, "servo_baja.wav")

# bomba de vacío: pistón (~14 Hz) + siseo que se apaga cuando ya no queda aire
n = int(2.8 * SR); t = np.arange(n) / SR
puls = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * t))) ; puls = lp(puls, 0.02)
motor = np.sin(2 * np.pi * 58 * t) + 0.5 * np.sin(2 * np.pi * 116 * t)
hiss = bandnoise(n, 1500, 7000) * np.exp(-t * 1.1)
save("bomba.wav", (motor * 0.5 * puls + hiss * 0.9) * env(n, 0.05, 0.4))

# entrada de aire: "pfff" con ataque rápido y caída
n = int(1.4 * SR); t = np.arange(n) / SR
x = bandnoise(n, 1800, 9000) * np.exp(-t * 3.2) + bandnoise(n, 400, 1500) * np.exp(-t * 6) * 0.6
save("aire.wav", x * env(n, 0.012, 0.2))
print("ok", os.listdir(OUT))
