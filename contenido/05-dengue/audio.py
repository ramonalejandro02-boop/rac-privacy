"""Audio del video 05 (dengue): lo-fi tenso (92 BPM con swing, mi dórico) + voz en off continua en español latino.
Voz: Kokoro (em_alex, es-419) desde vo/guion.txt -> vo/voz.wav (generar con vo/generar_voz.py).
Los cortes (C) siguen las palabras de la voz (vo/words.json + 0.3 s). La música baja mientras habla la voz."""
import subprocess
from audio_lib import Mix, note as n, chord, scale

DUR, BPM = 27.3, 92
B = 60 / BPM
VO = 0.3
C = [0, 1.49, 2.75, 4.01, 5.63, 9.71, 12.55, 15.35, 18.35, 20.75, 23.39]
m = Mix(duration=DUR, bpm=BPM, seed=21)
E1, G1, A1, D1 = n(-29), n(-26), n(-24), n(-31)
sc = scale('E', 'dorian', 4, 10)

m.vinyl(0, DUR, 0.015)
m.pad(chord('Em9', 3), 0, C[4], 0.04)
m.pad(chord('Cmaj7', 3), C[4], C[6], 0.045)
m.pad(chord('Am9', 3), C[6], C[8], 0.045)
m.pad(chord('Dsus4', 3), C[8], C[9], 0.045)
m.pad(chord('Em9', 3), C[9], DUR, 0.05)

# zumbido de zancudo muy bajo al inicio (pluck agudo repetido)
for k in range(10): m.tick(0.15 + k * 0.38, 0.015)
# ritmo continuo
m.beat(C[3], C[6], E1, kick=0.16, bass=0.08, hat=0.016, snare=0.04, swing=0.3, pattern='half')
m.beat(C[6] - (C[6] - C[3]) % B + B, C[10], A1, kick=0.19, bass=0.09, hat=0.02, snare=0.05, swing=0.3, clap=True)
m.beat(C[10], DUR - 1.2, E1, kick=0.12, bass=0.06, hat=0.012, snare=0, swing=0.3, pattern='half')

# acentos en cada corte
for i, tc in enumerate(C):
    m.boom(tc, [.2, .28, .32, .3, .45, .3, .32, .4, .3, .3, .45][i])
for k, tc in enumerate(C[:3]):
    m.pluck(tc, sc[[0, 2, 4][k]], 0.1, 0.8)
m.whoosh(C[3] + 0.3, 1.0, 0.06, 1500, 6000)                  # el zancudo sale volando
m.chord_hit(C[4], chord('Cmaj7', 3), 'piano', 0.08, 1.8)
m.typing(C[4] + 0.5, C[4] + 2.9, 22, 0.02)                    # contador
m.arp(C[5], C[6], [sc[0], sc[2], sc[4], sc[7]], amp=0.045, voice='pluck', order='up')
for i in range(4): m.tick(C[6] + 0.1 + i * 0.6, 0.05)          # etapas del ciclo
m.snare(C[6] + 0.4, 0.06)                                     # sello 10 DÍAS
for k, tb in enumerate([0, .85, 1.7]):                        # síntomas
    m.kick(C[7] + tb, 0.24); m.snare(C[7] + tb, 0.05); m.pluck(C[7] + tb, sc[[7, 6, 4][k]], 0.1, 0.5)
m.snare(C[8] + 1.25, 0.07)                                    # sello NO TE AUTOMEDIQUÉS
for k, t0 in enumerate([.55, 1.21, 1.61, 2.15]):              # tapá lavá volteá tirá
    m.kick(C[9] + t0, 0.16); m.pluck(C[9] + t0, sc[2 + k * 2], 0.11, 0.7)
m.riser(C[10], 0.5, 0.1)
m.bell(C[10], sc[0], 0.1, 2.5); m.bell(C[10] + 0.02, sc[4], 0.07, 2.5)
m.bell(C[10] + 0.8, sc[7], 0.09, 2.2); m.piano(C[10] + 0.8, E1 * 2, 0.08, 2.5)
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
