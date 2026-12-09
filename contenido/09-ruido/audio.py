"""Audio del video 09 (ruido): cama musical suave (120 BPM, re mayor) + voz en off.
Voz: Kokoro (em_alex, es-419) desde vo/guion.txt -> vo/voz.wav (generar con vo/generar_voz.py).
Regla de mezcla: la música va BAJITA y siempre por debajo de la voz (unos 16 dB menos), y además baja
cuando la voz habla (ducking). Así la voz se escucha clara y no se distorsiona."""
import subprocess
from audio_lib import Mix, note as n, chord, scale

DUR, BPM = 39.5, 120
VO = 0.3
C = [0, 4.68, 7.28, 13.38, 17.16, 20.0, 23.1, 27.18, 31.34, 33.62]
m = Mix(duration=DUR, bpm=BPM, seed=91)
D1, B1, G1, A1 = n(-43), n(-46), n(-38), n(-36)
sc = scale('D', 'major', 4, 10)

# 01: la fiesta del vecino se oye "a través de la pared" (bombo y bajo apagados)
m.pad(chord('Dmaj7', 3), 0, C[1], 0.025)
m.beat(0.0, C[1], D1, kick=0.12, bass=0.06, hat=0.0, snare=0, swing=0, pattern='four')
m.pad(chord('Bm7', 3), C[1], C[3], 0.035)
m.pad(chord('Gmaj7', 3), C[3], C[5], 0.035)
m.pad(chord('A6', 3), C[5], C[7], 0.035)
m.pad(chord('Dmaj7', 3), C[7], DUR, 0.04)
m.beat(C[1], DUR - 1.5, B1, kick=0.1, bass=0.05, hat=0.014, snare=0.02, swing=0.05, pattern='half')
for tc in C[1:]:
    m.whoosh(tc - 0.25, 0.45, 0.03, 300, 3000)                      # barrido de color entre escenas
m.bell(1.1, sc[4], 0.04, 1.5)                                         # se enciende la luz
m.chord_hit(C[3] + 2.25, chord('Gmaj7', 3), 'piano', 0.045, 1.4)      # puede ser multado
for i in range(3): m.tick(C[5] + 1.8 + i * 0.12, 0.04)                # 9-1-1
m.pluck(C[6] + 2.3, sc[2], 0.05, 0.8); m.pluck(C[6] + 3.4, sc[4], 0.05, 0.8)
m.bell(C[9] + 2.2, sc[0], 0.05, 2.5); m.bell(C[9] + 2.25, sc[4], 0.04, 2.5)
m.render('music.wav', rms=0.15)
# ---------- voz en off + música bajita con ducking ----------
d = int(VO * 1000)
filt = [f'[1:a]aresample=48000,aformat=channel_layouts=stereo,adelay={d}|{d},volume=1.7,'
        'highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80[vo]',
        '[vo]asplit[vo1][vo2]',
        '[0:a]volume=0.12[mus]',
        '[mus][vo1]sidechaincompress=threshold=0.015:ratio=12:attack=5:release=350[duck]',
        f'[duck][vo2]amix=inputs=2:normalize=0,volume=1.45,alimiter=limit=0.93,apad,atrim=0:{DUR}[out]']
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'music.wav', '-i', 'vo/voz.wav',
                '-filter_complex', ';'.join(filt), '-map', '[out]', '-ar', '48000', '-ac', '2', 'audio.wav'], check=True)
print('audio.wav: música bajita + voz en off mezcladas')
