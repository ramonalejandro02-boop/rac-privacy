# Reel: Los trucos de mi abuela (2:07, 1080x1920)

Voz en off: es-MX-DaliaNeural (español de México). Música y efectos sintetizados (sin derechos de autor).

Para hacer otro reel, edita `guion.json` (textos, emojis, pasos) y ejecuta:

```bash
SSL_CERT_FILE=/root/.ccr/ca-bundle.crt python3 tts.py   # voz + tiempos por palabra
python3 musica.py                                        # música + efectos
node render.js --stills 8,30                            # capturas de prueba (opcional)
node render.js                                          # video final -> reel_trucos_abuela.mp4
```
