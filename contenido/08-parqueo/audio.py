"""Audio del video 08 (parqueo), versión institucional: cama musical suave (96 BPM, sol mayor) + voz en off.
Voz: Kokoro (em_alex, es-419) desde vo/guion.txt -> vo/voz.wav (generar con vo/generar_voz.py).
Regla de mezcla: la música va BAJITA y siempre por debajo de la voz (unos 18-20 dB menos), y además baja
cuando la voz habla (ducking). Así la voz se escucha clara y no se distorsiona."""
import subprocess
from audio_lib import Mix, note as n, chord, scale

DUR, BPM = 40.5, 96
VO = 0.3
C = [0, 3.62, 6.64, 8.02, 14.06, 19.72, 25.34, 31.18, 33.48]
m = Mix(duration=DUR, bpm=BPM, seed=52)
G1, C1 = n(-38), n(-45)
sc = scale('G', 'major', 4, 10)

m.pad(chord('Gmaj7', 3), 0, C[2], 0.035)
m.pad(chord('Em7', 3), C[2], C[4], 0.035)
m.pad(chord('Cmaj7', 3), C[4], C[6], 0.035)
m.pad(chord('D6', 3), C[6], C[8], 0.035)
m.pad(chord('Gmaj7', 3), C[8], DUR, 0.04)
m.beat(0.2, DUR - 1.5, G1, kick=0.1, bass=0.05, hat=0.012, snare=0, swing=0.05, pattern='half')
for tc in C[1:]:
    m.tick(tc, 0.03)                                                  # marca discreta en cada corte
m.chord_hit(C[3] + 4.6, chord('Gmaj7', 3), 'piano', 0.05, 1.6)        # "no es infracción"
m.chord_hit(C[8] + 1.45, chord('Gmaj7', 3), 'piano', 0.05, 2.5)       # CONAFEPH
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
