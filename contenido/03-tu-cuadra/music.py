"""Música del video 03: alegre y esperanzadora, 100 BPM, do mayor. Escenas: 0, 6.5, 13.5, 20.5, 28, 35, 42 s."""
from audio_lib import Mix, chord, scale, note as n
DUR, BPM = 42, 100
B = 60 / BPM
m = Mix(duration=DUR, bpm=BPM, seed=8)
S = [0, 6.5, 13.5, 20.5, 28, 35, 42]
sc = scale('C', 'major', 4, 12)
# escena 1 (problema): menor, sobria
m.pad(chord('Am7', 3), 0, 6.5, 0.045)
for k in range(8): m.piano(0.3 + k * B, sc[[5, 4, 2, 4, 5, 4, 2, 0][k]] / 2, 0.06, 1.4)
# escena 2 en adelante: se ilumina
prog = [('Fmaj7', 6.5, 13.5), ('C', 13.5, 20.5), ('Am7', 20.5, 24.2), ('G', 24.2, 28), ('Fmaj9', 28, 35), ('C', 35, 42)]
for c, a, b in prog: m.pad(chord(c, 3), a, b, 0.045)
m.arp(6.5, 13.5, [sc[0], sc[2], sc[4], sc[7]], step=B / 2, amp=0.05, voice='pluck')
m.beat(13.5, 20.5, n(-33), kick=0.12, bass=0.06, hat=0.014, snare=0.03, swing=0.15, pattern='half')
m.beat(20.5, 35, n(-33), kick=0.15, bass=0.07, hat=0.018, snare=0.045, swing=0.15, clap=True)
m.arp(20.5, 35, [sc[4], sc[7], sc[9], sc[11]], step=B / 2, amp=0.045, voice='bell')
m.beat(35, 41, n(-33), kick=0.13, bass=0.06, hat=0.014, snare=0.035, swing=0.15, pattern='half')
for i, t in enumerate(S[1:-1]):
    m.riser(t, 0.5, 0.05); m.boom(t, 0.15); m.bell(t, sc[[2, 4, 7, 9, 11][i]] * 2, 0.07, 1.8)
m.bell(35 + 1.0, sc[7] * 2, 0.08, 2.5); m.bell(35 + 1.05, sc[11] * 2, 0.06, 2.5)
m.render('audio.wav', rms=0.14)
