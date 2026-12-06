"""House minimalista 84 BPM en La menor (Am–F–C–G) + voces es-MX con ducking -> audio.wav"""
import json, os, subprocess
from audio_lib import Mix, chord, scale
TL = json.load(open('timeline.json'))
DUR, BPM, B = TL['total'], 84, TL['B']
S = {s['name']: (s['a'], s['b']) for s in TL['shots']}
m = Mix(duration=DUR + .3, bpm=BPM, seed=55)
PROG = ['Am', 'F', 'C', 'G']; ROOT = {'Am': chord('Am', 2)[1], 'F': chord('F', 2)[1], 'C': chord('C', 2)[1], 'G': chord('G', 2)[1]}
def ch_at(t): return PROG[int(t / (4 * B)) % 4]
def bars(t0, t1, fn):
    t = t0
    while t < t1 - 1e-3:
        e = min(t1, (int(t / (4 * B) + 1e-6) + 1) * 4 * B); fn(t, e, ch_at(t + .01)); t = e
# pads everywhere except the yellow "stuck" freeze
for a, b in [(0, S['stuck'][0]), (S['explain'][0], DUR)]:
    bars(a, b, lambda t, e, c: m.pad(chord('Am7' if c == 'Am' else c + 'maj7', 3), t, e, .035))
bars(*S['hook'], lambda t, e, c: m.beat(t, e, ROOT[c], kick=.17, bass=.06, hat=.012, snare=0, pattern='half'))
bars(S['easy'][0], S['stuck'][0], lambda t, e, c: m.beat(t, e, ROOT[c], kick=.2, bass=.09, hat=.02, snare=.04))
bars(*S['explain'], lambda t, e, c: m.beat(t, e, ROOT[c], kick=.12, bass=.06, hat=.012, snare=0, pattern='half'))
bars(S['final'][0], S['cta'][0], lambda t, e, c: m.beat(t, e, ROOT[c], kick=.24, bass=.11, hat=.026, snare=.06, clap=True))
bars(S['final'][0] + 4 * B, S['cta'][0], lambda t, e, c: m.arp(t, e, chord(c, 4, bass=False), amp=.04, voice='lead'))
bars(*S['cta'], lambda t, e, c: m.beat(t, e, ROOT[c], kick=.15, bass=.07, hat=.015, snare=.03, pattern='half'))
# each color word = a note; pitch by ink so the ear also "names" the colour
NOTE = dict(zip(['red', 'blue', 'green', 'yellow'], [scale('A', 'minor', 5)[i] for i in (0, 2, 4, 6)]))
for w in TL['easy'] + TL['game']: m.pluck(w['a'], NOTE[w['ink']], .1, .7, bright=.7); m.tick(w['a'], .04)
for w in TL['final']: m.bell(w['a'], NOTE[w['ink']], .08, .5); m.tick(w['a'], .05)
for name in ['easy', 'game', 'stuck', 'explain', 'cta']: m.boom(S[name][0], .18)
m.whoosh(S['stuck'][0], .6, .08); m.boom(S['stuck'][0], .3)
m.riser(S['final'][0], 2.4, .12); m.boom(TL['final'][0]['a'], .4)
m.riser(TL['final'][0]['a'], 1.0, .06)
m.chord_hit(S['cta'][0], chord('Am9', 3), voice='piano', amp=.06, dur=3)
m.render('music.wav', rms=.15)
# voices + ducking
inp, flt = [], []
for k, (i, at) in enumerate(TL['voice']):
    inp += ['-i', f'v{i}.mp3']; ms = int(at * 1000); flt.append(f'[{k}:a]aresample=48000,pan=stereo|c0=c0|c1=c0,adelay={ms}|{ms}[v{k}]')
n = len(TL['voice']); inp += ['-i', 'music.wav']
flt.append(''.join(f'[v{k}]' for k in range(n)) + f'amix=inputs={n}:normalize=0,volume=1.5,apad[voice]')
flt.append(f'[voice]asplit=2[vo][sc];[{n}:a][sc]sidechaincompress=threshold=0.04:ratio=5:attack=15:release=280[duck];[vo][duck]amix=inputs=2:normalize=0,alimiter=limit=0.95[out]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inp, '-filter_complex', ';'.join(flt), '-map', '[out]', '-t', str(DUR), '-ar', '48000', 'audio.wav'], check=True)
print('audio.wav ok')
