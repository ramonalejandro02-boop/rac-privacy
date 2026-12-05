# Reel v2: Los trucos de mi abuela (2:01, 1080x1920)

Estilo sobrio: fondo oscuro, un solo acento naranja, íconos lineales (Tabler Icons, MIT) que se dibujan,
tipografía condensada (Anton / Oswald). Sin música; solo voz en-US-BrianMultilingualNeural (hablando español) y efectos discretos.
Los silencios de más de 0.26 s entre palabras se recortan automáticamente.

```bash
SSL_CERT_FILE=/root/.ccr/ca-bundle.crt python3 tts.py
python3 sfx.py
node render.js --stills 6,16     # opcional
node render.js                   # -> reel_trucos_abuela_v2.mp4
```
