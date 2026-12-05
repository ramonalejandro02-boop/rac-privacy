"""Música del video 02: piano cálido, 90 BPM, sol mayor/lidio. Cortes: 0, 4, 10, 16.5, 21.5, 26.5 s."""
from audio_lib import Mix, chord, scale, note as n
DUR, BPM = 32, 90
B = 60 / BPM
m = Mix(duration=DUR, bpm=BPM, seed=3)
CUTS = [0, 4, 10, 16.5, 21.5, 26.5]
prog = [('Gmaj7', 0, 4), ('Cmaj9', 4, 10), ('Em9', 10, 16.5), ('Cmaj7', 16.5, 21.5), ('Dsus4', 21.5, 26.5), ('Em9', 26.5, 29.5), ('Cmaj9', 29.5, 32)]
for c, a, b in prog: m.pad(chord(c, 3), a, b, 0.04)
sc = scale('G', 'lydian', 4, 12)
# piano arpegiado suave en todo el video
k = 0; t = 0.0
mel = [0, 4, 7, 4, 2, 4, 6, 4]
while t < DUR - 1:
    m.piano(t, sc[mel[k % 8]], 0.05, 1.4, pan=-0.3 + 0.6 * (k % 2)); k += 1; t += B / 2
for i, tc in enumerate(CUTS):
    m.boom(tc, 0.18 if i else 0.0); m.bell(tc, sc[[0, 4, 7, 9, 11, 7][i]] * 2, 0.07, 2.0)
m.beat(4, 26.5, n(-26), kick=0.1, bass=0.06, hat=0.012, snare=0.025, swing=0.2, pattern='half')
m.typing(4.3, 6.3, 18, 0.02)            # contador
m.riser(10, 0.6, 0.06); m.riser(26.5, 0.8, 0.07)
m.render('public/audio.wav', rms=0.13)
