"""Audio del video 07 (portones): pulso institucional ligero (96 BPM, do mayor) + voz en off continua en español latino.
Voz: Kokoro (em_alex, es-419) desde vo/guion.txt -> vo/voz.wav (generar con vo/generar_voz.py).
Los cortes (C) siguen las palabras de la voz (vo/words.json + 0.3 s). La música baja mientras habla la voz."""
import subprocess
from audio_lib import Mix, note as n, chord, scale

DUR, BPM = 45.0, 96
B = 60 / BPM
VO = 0.3
C = [0, 2.22, 5.70, 10.26, 15.70, 17.92, 21.98, 27.60, 30.62, 35.30, 38.66]
m = Mix(duration=DUR, bpm=BPM, seed=41)
C1, A1, F1, G1 = n(-45), n(-36), n(-40), n(-38)
sc = scale('C', 'major', 4, 10)

m.pad(chord('Cmaj9', 3), 0, C[2], 0.035)
m.pad(chord('Am9', 3), C[2], C[4], 0.035)
m.pad(chord('Fmaj7', 3), C[4], C[7], 0.04)
m.pad(chord('G6', 3), C[7], C[9], 0.04)
m.pad(chord('Cmaj9', 3), C[9], C[10], 0.045)
m.pad(chord('Fmaj7', 3), C[10], DUR, 0.05)
m.beat(0.3, C[4], C1 * 2, kick=0.13, bass=0.06, hat=0.014, snare=0.03, swing=0.15, pattern='half')
m.beat(C[4] - (C[4] - 0.3) % B + B, C[10], F1, kick=0.15, bass=0.07, hat=0.016, snare=0.04, swing=0.15)
m.beat(C[10], DUR - 1.6, C1 * 2, kick=0.11, bass=0.05, hat=0.012, snare=0, swing=0.15, pattern='half')
for i, tc in enumerate(C):
    m.boom(tc, [.1, .25, .25, .25, .35, .25, .25, .3, .25, .3, .35][i])
m.kick(1.25, 0.2); m.snare(1.25, 0.06); m.tick(1.25, 0.08)              # se cierra el portón
for k, tb in enumerate([C[1] + .66, C[1] + 2.08]):
    m.pluck(tb, sc[[2, 4][k]], 0.1, 0.8)
m.pluck(C[2] + 1.6, sc[4], 0.09, 0.8)                                    # escudo
for i in range(8): m.tick(C[3] + 4.1 + i * 0.12, 0.03)                    # reloj
m.chord_hit(C[4], chord('Fmaj7', 3), 'piano', 0.07, 1.6)
m.snare(C[4] + 0.75, 0.05)                                               # DEPENDE
m.snare(C[5] + 1.0, 0.07); m.kick(C[5] + 1.0, 0.15); m.snare(C[6] + 1.0, 0.07); m.kick(C[6], 0.15); m.kick(C[7], 0.15)                      # sellos
m.pluck(C[8] + 0.6, sc[4], 0.1, 0.8); m.pluck(C[8] + 3.2, sc[1], 0.1, 0.8)
m.pluck(C[9] + 0.6, sc[4], 0.1, 0.8); m.pluck(C[9] + 0.85, sc[2], 0.1, 0.8)
m.riser(C[10], 0.5, 0.08)
m.bell(C[10] + 1.5, sc[0], 0.09, 2.5); m.bell(C[10] + 1.52, sc[4], 0.07, 2.5); m.bell(C[10] + 2.2, sc[7], 0.07, 2.5)
m.render('music.wav', rms=0.14)

# ---------- voz en off + ducking ----------
d = int(VO * 1000)
filt = [f'[1:a]aresample=48000,aformat=channel_layouts=stereo,adelay={d}|{d},volume=1.7,'
        'highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80[vo]',
        '[vo]asplit[vo1][vo2]',
        '[0:a][vo1]sidechaincompress=threshold=0.02:ratio=10:attack=5:release=300[duck]',
        f'[duck][vo2]amix=inputs=2:normalize=0,volume=1.45,alimiter=limit=0.93,apad,atrim=0:{DUR}[out]']
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'music.wav', '-i', 'vo/voz.wav',
                '-filter_complex', ';'.join(filt), '-map', '[out]', '-ar', '48000', '-ac', '2', 'audio.wav'], check=True)
print('audio.wav: música + voz en off mezcladas')
