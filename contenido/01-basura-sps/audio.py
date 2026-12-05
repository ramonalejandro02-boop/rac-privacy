"""Audio del video 01: lo-fi oscuro (96 BPM con swing, re frigio) + voz en off continua en español latino.
Voz: Kokoro (voz em_alex, fonética es-419) generada desde vo/guion.txt -> vo/voz.wav, con los silencios recortados.
Los cortes de imagen (C) siguen las palabras de la voz (vo/words.json + 0.3 s). La música baja mientras habla la voz."""
import subprocess
from audio_lib import Mix, note as n, chord, scale

DUR, BPM = 31.2, 96
B = 60 / BPM
VO = 0.3                                    # inicio de la voz
C = [0, 3.97, 5.89, 8.89, 13.85, 15.09, 17.29, 19.47, 21.91, 26.67]
m = Mix(duration=DUR, bpm=BPM, seed=11)
D1, Eb1, C1, Bb0 = n(-31), n(-30), n(-33), n(-35)
sc = scale('D', 'phrygian', 4, 10)

m.vinyl(0, DUR, 0.016)
m.pad(chord('Dm7', 3), 0, C[2], 0.04)
m.pad(chord('Ebmaj7', 3), C[2], C[4], 0.045)
m.pad(chord('Dm9', 3), C[4], C[6], 0.045)
m.pad(chord('Cm7', 3), C[6], C[8], 0.045)
m.pad(chord('Bbmaj7', 3), C[8], C[9], 0.045)
m.pad(chord('Dm9', 3), C[9], DUR, 0.05)

# ritmo continuo (no se reinicia en cada corte, para que el pulso no tropiece)
m.beat(2.4, C[2], D1, kick=0.15, bass=0.07, hat=0.014, snare=0.035, swing=0.35, pattern='half')
m.beat(C[2] - (C[2] - 2.4) % B + B, C[5] + 0.85, Eb1, kick=0.18, bass=0.09, hat=0.018, snare=0.045, swing=0.35)
m.beat(C[5] + 0.85, C[9], D1, kick=0.2, bass=0.1, hat=0.02, snare=0.05, swing=0.35, clap=True)
m.beat(C[9], DUR - 1.2, D1, kick=0.12, bass=0.06, hat=0.012, snare=0, swing=0.35, pattern='half')

# 01 calendario: un golpe por hoja
for k, tf in enumerate([0, .81, 1.45, 2.09]):
    m.kick(tf, 0.22 if k else 0.12); m.tick(tf, 0.06); m.piano(tf, sc[[0, 1, 0, 3][k]] / 2, 0.08 if k else 0.04, 1.2)
m.boom(2.09, 0.3)
# acentos en cada corte
for i, tc in enumerate(C[1:], 1):
    m.boom(tc, [0, .3, .45, .3, .3, .35, .3, .3, .28, .45][i])
m.chord_hit(C[2], chord('Ebmaj7', 3), 'piano', 0.08, 1.6)
m.snare(C[2] + 2.2, 0.06)                                     # sello CADA DÍA
m.arp(C[3], C[4], [sc[0], sc[2], sc[4], sc[6]], amp=0.045, voice='pluck', order='updown')
m.snare(C[4] + 0.45, 0.06)                                    # TAPADOS
m.whoosh(C[5], 0.85, 0.05, 2000, 8000)                        # lluvia
m.boom(C[5] + 0.85, 0.6); m.sub(C[5] + 0.85, D1 * 2, 0.3, 1.2)  # la ola
m.chord_hit(C[5] + 0.85, chord('Dm9', 3), 'piano', 0.09, 2.0)
for k, tb in enumerate([0, .64, 1.12, 1.48]):                 # tarjetas estroboscópicas
    m.kick(C[6] + tb, 0.24); m.snare(C[6] + tb, 0.05); m.pluck(C[6] + tb, sc[[7, 6, 5, 4][k]], 0.1, 0.5)
m.whoosh(C[7] + 1.2, 0.3, 0.07); m.snare(C[7] + 1.3, 0.06)    # cambio de fase del manifiesto
for i, t0 in enumerate([0, 1.75, 3.38]):                      # palomitas
    m.pluck(C[8] + t0 + 0.45, sc[2 + i * 2], 0.11, 0.9)
m.riser(C[9], 0.5, 0.1)
m.bell(C[9], sc[0], 0.1, 2.5); m.bell(C[9] + 0.02, sc[4], 0.07, 2.5)
m.bell(C[9] + 0.8, sc[7], 0.09, 2.2); m.piano(C[9] + 0.8, D1 * 2, 0.08, 2.5)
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
