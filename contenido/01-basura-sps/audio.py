"""Música del video 01: lo-fi oscuro, 96 BPM con swing, re frigio. Los tiempos están copiados de index.html."""
from audio_lib import Mix, note as n, chord, scale

DUR, BPM = 22.5, 96
B = 60 / BPM
C = [b * B for b in [0, 4, 6, 10, 14, 16, 20, 22, 26, 31, 36]]
m = Mix(duration=DUR, bpm=BPM, seed=11)
D1, Eb1, C1, Bb0 = n(-31), n(-30), n(-33), n(-35)
sc = scale('D', 'phrygian', 4, 10)

m.vinyl(0, DUR, 0.018)
# armonía: i – bII – i – bVII – i (frigio)
m.pad(chord('Dm7', 3), 0, C[2], 0.045)
m.pad(chord('Ebmaj7', 3), C[2], C[4], 0.05)
m.pad(chord('Dm9', 3), C[4], C[6], 0.05)
m.pad(chord('Cm7', 3), C[6], C[8], 0.05)
m.pad(chord('Bbmaj7', 3), C[8], C[9], 0.05)
m.pad(chord('Dm9', 3), C[9], DUR, 0.055)

# 01 calendario: un golpe por hoja (cada tiempo)
for k in range(4):
    m.kick(k * B, 0.22); m.tick(k * B, 0.06); m.piano(k * B, sc[[0, 1, 0, 3][k]] / 2, 0.08, 1.0)
m.boom(3 * B, 0.35); m.snare(3 * B, 0.05)
m.riser(C[1], 0.5, 0.1)
# 02 bolsas: golpes sordos + ritmo
m.beat(C[1], C[2], D1, kick=0.18, bass=0.08, hat=0.015, snare=0.04, swing=0.35, pattern='half')
for k in range(6): m.kick(C[1] + 0.1 + k * 0.17, 0.08)
m.whoosh(C[2] - 0.15, 0.35, 0.09)
# 03 1,100: golpe fuerte + ritmo completo
m.boom(C[2], 0.45); m.chord_hit(C[2], chord('Ebmaj7', 3), 'piano', 0.08, 1.6)
m.beat(C[2], C[3], Eb1, kick=0.2, bass=0.1, hat=0.02, snare=0.05, swing=0.35, clap=True)
m.boom(C[2] + 1.6, 0.3); m.snare(C[2] + 1.6, 0.06)
# 04 ríos: arpegio de pluck
m.boom(C[3], 0.3)
m.arp(C[3], C[4], [sc[0], sc[2], sc[4], sc[6]], amp=0.06, voice='pluck', order='updown')
m.beat(C[3], C[4], Eb1, kick=0.16, bass=0.08, hat=0.018, snare=0.04, swing=0.35, pattern='break')
# 05 tapados
m.boom(C[4], 0.32); m.snare(C[4] + 0.45, 0.07); m.beat(C[4], C[5], D1, kick=0.18, bass=0.09, hat=0.02, snare=0, swing=0.35)
m.riser(C[5] + 1.0, 0.9, 0.16)
# 06 clímax: lluvia y luego la ola
m.boom(C[5], 0.35); m.kick(C[5], 0.22)
m.whoosh(C[5], 1.0, 0.06, 2000, 8000)
for k in range(2): m.tick(C[5] + k * B, 0.05)
m.boom(C[5] + 1.0, 0.6); m.sub(C[5] + 1.0, D1 * 2, 0.3, 1.2)
m.chord_hit(C[5] + 1.0, chord('Dm9', 3), 'piano', 0.09, 2.0)
m.beat(C[5] + 1.0, C[6], D1, kick=0.24, bass=0.12, hat=0.025, snare=0.06, swing=0.35, clap=True)
# 07 estrobo: medio tiempo
for k in range(4):
    tb = C[6] + k * B / 2; m.kick(tb, 0.24); m.snare(tb, 0.05); m.pluck(tb, sc[[7, 6, 5, 4][k]], 0.1, 0.5)
# 08 manifiesto
m.boom(C[7], 0.3)
m.beat(C[7], C[8], C1, kick=0.18, bass=0.09, hat=0.02, snare=0.05, swing=0.35)
m.whoosh(C[7] + 2 * B - 0.1, 0.3, 0.08); m.snare(C[7] + 2 * B, 0.06)
m.lead(C[7], sc[4], 0.6, 0.04, 1800); m.lead(C[7] + 2 * B, sc[3], 0.6, 0.04, 1800)
# 09 acciones: un pluck por palomita
m.boom(C[8], 0.28)
m.beat(C[8], C[9], Bb0, kick=0.15, bass=0.08, hat=0.018, snare=0.04, swing=0.35, pattern='half')
for i in range(3):
    t0 = C[8] + 0.5 + i * B * 1.25; m.tick(t0, 0.05); m.pluck(t0 + 0.45, sc[2 + i * 2], 0.11, 0.9)
m.riser(C[9], 0.6, 0.12)
# 10 cierre
m.boom(C[9], 0.45); m.bell(C[9], sc[0], 0.1, 2.5); m.bell(C[9] + 0.02, sc[4], 0.07, 2.5)
m.whoosh(C[9] + 0.2, 1.2, 0.07)
m.bell(C[9] + 1.2, sc[7], 0.09, 2.2); m.piano(C[9] + 1.2, D1 * 2, 0.08, 2.5)
m.render('audio.wav')
