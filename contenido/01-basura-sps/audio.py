"""Audio del video 01: lo-fi oscuro (96 BPM con swing, re frigio) + voz en off en español latino.
Los tiempos están copiados de index.html. La música baja (ducking) mientras habla la voz.
La voz se genera con Piper (voz es_MX-claude-high) a partir de vo/lines.txt -> vo/l1..l10.wav."""
import subprocess
from audio_lib import Mix, note as n, chord, scale

DUR, BPM = 45, 96
B = 60 / BPM
C = [b * B for b in [0, 9, 14, 22, 32, 36, 42, 48, 54, 66, 72]]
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

# 01 calendario: un golpe por hoja
for k, tf in enumerate([0, 1.1, 2.2, 3.4]):
    m.kick(tf, 0.22); m.tick(tf, 0.06); m.piano(tf, sc[[0, 1, 0, 3][k]] / 2, 0.08, 1.2)
m.boom(3.4, 0.35); m.snare(3.4, 0.05)
m.beat(4.0, C[1], D1, kick=0.12, bass=0.06, hat=0.012, snare=0, swing=0.35, pattern='half')
m.riser(C[1], 0.5, 0.1)
# 02 bolsas
m.boom(C[1], 0.3)
m.beat(C[1], C[2], D1, kick=0.18, bass=0.08, hat=0.015, snare=0.04, swing=0.35, pattern='half')
for k in range(6): m.kick(C[1] + 0.1 + k * 0.17, 0.08)
m.whoosh(C[2] - 0.15, 0.35, 0.09)
# 03 1,100
m.boom(C[2], 0.45); m.chord_hit(C[2], chord('Ebmaj7', 3), 'piano', 0.08, 1.6)
m.beat(C[2], C[3], Eb1, kick=0.2, bass=0.1, hat=0.02, snare=0.05, swing=0.35, clap=True)
m.boom(C[2] + 3.0, 0.3); m.snare(C[2] + 3.0, 0.06)
# 04 ríos
m.boom(C[3], 0.3)
m.arp(C[3], C[4], [sc[0], sc[2], sc[4], sc[6]], amp=0.05, voice='pluck', order='updown')
m.beat(C[3], C[4], Eb1, kick=0.16, bass=0.08, hat=0.018, snare=0.04, swing=0.35, pattern='break')
# 05 tapados
m.boom(C[4], 0.32); m.snare(C[4] + 0.45, 0.07)
m.beat(C[4], C[5], D1, kick=0.18, bass=0.09, hat=0.02, snare=0, swing=0.35)
m.riser(C[5] + 1.0, 0.9, 0.14)
# 06 clímax
m.boom(C[5], 0.35); m.kick(C[5], 0.22)
m.whoosh(C[5], 1.0, 0.06, 2000, 8000)
m.boom(C[5] + 1.0, 0.6); m.sub(C[5] + 1.0, D1 * 2, 0.3, 1.2)
m.chord_hit(C[5] + 1.0, chord('Dm9', 3), 'piano', 0.09, 2.0)
m.beat(C[5] + 1.0, C[6], D1, kick=0.24, bass=0.12, hat=0.025, snare=0.06, swing=0.35, clap=True)
# 07 estrobo (una tarjeta cada 0.72 s)
for k in range(4):
    tb = C[6] + k * 0.72; m.kick(tb, 0.24); m.snare(tb, 0.05); m.pluck(tb, sc[[7, 6, 5, 4][k]], 0.1, 0.5)
# 08 manifiesto
m.boom(C[7], 0.3)
m.beat(C[7], C[8], C1, kick=0.18, bass=0.09, hat=0.02, snare=0.05, swing=0.35)
m.whoosh(C[7] + 3 * B - 0.1, 0.3, 0.08); m.snare(C[7] + 3 * B, 0.06)
# 09 acciones
m.boom(C[8], 0.28)
m.beat(C[8], C[9], Bb0, kick=0.15, bass=0.08, hat=0.018, snare=0.04, swing=0.35, pattern='half')
for i, t0 in enumerate([0.1, 2.5, 4.9]):
    m.tick(C[8] + t0, 0.05); m.pluck(C[8] + t0 + 0.45, sc[2 + i * 2], 0.11, 0.9)
m.riser(C[9], 0.6, 0.12)
# 10 cierre
m.boom(C[9], 0.45); m.bell(C[9], sc[0], 0.1, 2.5); m.bell(C[9] + 0.02, sc[4], 0.07, 2.5)
m.whoosh(C[9] + 0.2, 1.2, 0.07)
m.bell(C[9] + 1.2, sc[7], 0.09, 2.2); m.piano(C[9] + 1.2, D1 * 2, 0.08, 2.5)
m.render('music.wav', rms=0.15)

# ---------- voz en off + ducking ----------
VO_START = [C[i] + 0.1 for i in range(10)]
inputs, filt = ['-i', 'music.wav'], []
for i, t in enumerate(VO_START):
    inputs += ['-i', f'vo/l{i + 1}.wav']
    filt.append(f'[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={int(t * 1000)}|{int(t * 1000)}[v{i}]')
filt.append(''.join(f'[v{i}]' for i in range(10)) + 'amix=inputs=10:normalize=0,volume=1.9,'
            'highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80[vo]')
filt.append('[vo]asplit[vo1][vo2]')
filt.append('[0:a][vo1]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350[duck]')
filt.append('[duck][vo2]amix=inputs=2:normalize=0,alimiter=limit=0.93,apad,atrim=0:%s[out]' % DUR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', ';'.join(filt),
                '-map', '[out]', '-ar', '48000', '-ac', '2', 'audio.wav'], check=True)
print('audio.wav: música + voz en off mezcladas')
