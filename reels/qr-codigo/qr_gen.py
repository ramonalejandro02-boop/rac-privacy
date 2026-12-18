"""Genera la matriz del QR real (nivel H, texto 'InventosRac') y un trozo arrancado del lado derecho.
Comprueba con OpenCV que el QR roto se sigue leyendo. Salida: rm/src/qr.json y build/qr_roto.png"""
import json, segno, numpy as np, cv2
q = segno.make("InventosRac", error="h", micro=False)
M = np.array([[1 if c else 0 for c in row] for row in q.matrix], dtype=np.uint8)
n = M.shape[0]

def img(m, scale=16, qz=4):
    a = np.pad(m, qz, constant_values=0)
    return np.kron(1 - a, np.ones((scale, scale), dtype=np.uint8)) * 255

def dec(m):
    txt, _, _ = cv2.QRCodeDetector().detectAndDecode(img(m)); return txt

rng = np.random.RandomState(5)
best = None
for r in np.arange(2, 14, 0.5):
    T = np.zeros((n, n), np.uint8)
    for y in range(7, n - 3):
        for x in range(n):
            if x > n - r + rng.uniform(-.6, .6): T[y, x] = 1
    if dec(M * (1 - T)) == "InventosRac": best = T
T = best
print("versión", q.version, "módulos", n, "área arrancada", round(T.mean() * 100, 1), "%", "lee:", dec(M * (1 - T)), "| limpio:", dec(M))
json.dump({"n": n, "m": M.tolist(), "tear": T.tolist()}, open("rm/src/qr.json", "w"))
cv2.imwrite("build/qr_roto.png", img(M * (1 - T)))
