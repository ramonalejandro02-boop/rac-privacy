"""Audio del video 08 (parqueo): pop enérgico (108 BPM, sol mayor) + voz en off continua en español latino.
Voz: Kokoro (em_alex, es-419) desde vo/guion.txt -> vo/voz.wav (generar con vo/generar_voz.py).
Los cortes (C) siguen las palabras de la voz (vo/words.json + 0.3 s). La música baja mientras habla la voz."""
import subprocess
from audio_lib import Mix, note as n, chord, scale

DUR, BPM = 40.5, 108
B = 60 / BPM
VO = 0.3
C = [0, 3.62, 6.64, 8.02, 14.06, 19.72, 25.34, 31.18, 33.48]
m = Mix(duration=DUR, bpm=BPM, seed=51)
G1, E1, C1, D1 = n(-38), n(-41), n(-45), n(-43)
sc = scale('G', 'major', 4, 10)

m.pad(chord('Gmaj7', 3), 0, C[2], 0.035)
m.pad(chord('Em7', 3), C[2], C[4], 0.035)
m.pad(chord('Cmaj7', 3), C[4], C[6], 0.04)
m.pad(chord('D6', 3), C[6], C[8], 0.04)
m.pad(chord('Gmaj7', 3), C[8], DUR, 0.045)
m.beat(0.15, C[4], G1, kick=0.17, bass=0.08, hat=0.02, snare=0.045, swing=0.1, clap=True)
m.beat(C[4] - (C[4] - 0.15) % B + B, C[8], C1 * 2, kick=0.19, bass=0.09, hat=0.022, snare=0.05, swing=0.1, clap=True)
m.beat(C[8], DUR - 1.4, G1, kick=0.13, bass=0.06, hat=0.014, snare=0, swing=0.1, pattern='half')
for i, tc in enumerate(C):
    m.boom(tc, [.2, .35, .35, .3, .35, .35, .3, .35, .35][i])
m.whoosh(0.4, 0.9, 0.08, 300, 3000)                                   # llega el carro
for k in range(2):                                                    # pito
    m.lead(1.25 + k * 0.28, sc[4], 0.2, 0.07, 2600); m.lead(1.25 + k * 0.28, sc[6] * 1.06, 0.2, 0.05, 2600)
m.snare(0.15, 0.07); m.kick(2.3, 0.25); m.snare(2.3, 0.07)
m.snare(C[1] + 2.2, 0.08)                                             # tache del mito
m.whoosh(C[2], 1.2, 0.07, 400, 4000)
for k, tb in enumerate([1.0, 2.0]): m.pluck(C[3] + tb, sc[2 + 2 * k], 0.11, 0.8)
m.chord_hit(C[3] + 4.6, chord('Gmaj7', 3), 'piano', 0.08, 1.6); m.kick(C[3] + 4.6, 0.25)
m.whoosh(C[4] + 1.0, 0.8, 0.05, 200, 2000)                            # portón que sube
m.kick(C[4] + 3.5, 0.28); m.snare(C[4] + 3.5, 0.08)
m.tick(C[4] + 4.3, 0.08); m.whoosh(C[4] + 4.9, 0.6, 0.08, 300, 3000)   # multa y grúa
for k, tb in enumerate([.55, .65, 1.1, 1.5]): m.pluck(C[5] + tb, sc[[0, 2, 4, 6][k]], 0.1, 0.6)
m.snare(C[5] + 3.2, 0.07); m.kick(C[5] + 4.7, 0.25); m.snare(C[5] + 4.7, 0.08)
m.pluck(C[6] + .35, sc[2], 0.1, 0.8); m.pluck(C[6] + 2.0, sc[4], 0.1, 0.8)
for i in range(6): m.tick(C[6] + 4.1 + i * 0.09, 0.05)                 # teléfono
m.chord_hit(C[7], chord('Em7', 3), 'piano', 0.07, 1.5)
m.riser(C[8], 0.5, 0.08)
m.bell(C[8] + 1.45, sc[0], 0.09, 2.5); m.bell(C[8] + 1.47, sc[4], 0.07, 2.5); m.bell(C[8] + 2.1, sc[7], 0.07, 2.5)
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
