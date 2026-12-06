"""Audio del video 06 (sarampión): pulso cálido (100 BPM con swing, la dórico) + voz en off continua en español latino.
Voz: Kokoro (em_alex, es-419) desde vo/guion.txt -> vo/voz.wav (generar con vo/generar_voz.py).
Los cortes (C) siguen las palabras de la voz (vo/words.json + 0.3 s). La música baja mientras habla la voz."""
import subprocess
from audio_lib import Mix, note as n, chord, scale

DUR, BPM = 33.3, 100
B = 60 / BPM
VO = 0.3
C = [0, 5.0, 6.74, 10.56, 12.54, 15.14, 20.24, 23.04, 26.62, 29.2]
m = Mix(duration=DUR, bpm=BPM, seed=31)
A1, F1, G1, D1 = n(-36), n(-40), n(-38), n(-43)
sc = scale('A', 'dorian', 4, 10)

m.vinyl(0, DUR, 0.012)
m.pad(chord('Am9', 3), 0, C[2], 0.04)
m.pad(chord('Fmaj7', 3), C[2], C[5], 0.045)
m.pad(chord('Dm9', 3), C[5], C[7], 0.045)
m.pad(chord('Fmaj7', 3), C[7], C[9], 0.05)
m.pad(chord('Cmaj7', 3), C[9], DUR, 0.055)

m.beat(0.3, C[2], A1, kick=0.14, bass=0.07, hat=0.014, snare=0.035, swing=0.25, pattern='half')
m.beat(C[2] - (C[2] - 0.3) % B + B, C[7], F1, kick=0.18, bass=0.09, hat=0.018, snare=0.045, swing=0.25)
m.beat(C[7] - (C[7] - 0.3) % B + B, C[9], F1, kick=0.19, bass=0.09, hat=0.02, snare=0.05, swing=0.25, clap=True)
m.beat(C[9], DUR - 1.4, A1, kick=0.12, bass=0.06, hat=0.012, snare=0, swing=0.25, pattern='half')

for i, tc in enumerate(C):
    m.boom(tc, [.15, .35, .4, .3, .3, .35, .3, .4, .3, .45][i])
for k, tb in enumerate([0, 2.34, 2.9, 3.86]):                  # síntomas
    m.pluck(tb, sc[[0, 2, 4, 6][k]], 0.1 if k else 0.05, 0.6)
    if k: m.kick(tb, 0.2); m.snare(tb, 0.04)
m.chord_hit(C[1], chord('Am9', 3), 'piano', 0.08, 1.6)
m.typing(C[2] + 0.4, C[2] + 2.5, 14, 0.02)                       # contador
m.snare(C[2] + 2.5, 0.06)
m.whoosh(C[3], 0.4, 0.05, 1500, 6000); m.tick(C[3] + 0.5, 0.06)  # cae el pin
m.arp(C[4], C[5], [sc[0], sc[2], sc[4], sc[7]], amp=0.045, voice='pluck', order='up')
for i in range(9): m.tick(C[5] + 1.96 + i * 0.07, 0.04)          # 9 de 10
m.chord_hit(C[5] + 1.86, chord('Dm9', 3), 'piano', 0.08, 1.8)
for k, tb in enumerate([1.14, 1.66, 2.28]):                      # toser, estornudar, hablar
    m.whoosh(C[6] + tb, 0.3, [0.05, 0.08, 0.03][k], 2000, 8000)
m.snare(C[7] + 1.92, 0.07)                                       # sello GRATIS
for i in range(4): m.pluck(C[8] + 0.8 + i * 0.3, sc[2 + i * 2], 0.1, 0.7)   # palomitas
m.riser(C[9], 0.5, 0.1)
m.bell(C[9], sc[0], 0.1, 2.5); m.bell(C[9] + 0.02, sc[4], 0.07, 2.5)
m.bell(C[9] + 0.8, sc[7], 0.09, 2.2); m.piano(C[9] + 0.8, A1 * 4, 0.08, 2.5)
m.render('music.wav', rms=0.15)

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
