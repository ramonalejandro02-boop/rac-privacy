import json, os
D = os.path.dirname(os.path.abspath(__file__))
B = 60 / 84
def words(i): return json.load(open(os.path.join(D, f'v{i}.mp3.json')))
# shots in beats
plan = [('hook', 8), ('easy', 6), ('game', 10), ('stuck', 4), ('explain', 13), ('final', 9), ('cta', 8)]
shots = []; t = 0
for name, nb in plan:
    shots.append({'name': name, 'a': round(t, 4), 'b': round(t + nb * B, 4)}); t += nb * B
TOT = round(t, 4)
S = {s['name']: s['a'] for s in shots}
voice = [(1, S['hook'] + .3), (2, S['easy'] + .1), (3, S['game'] + .1), (4, S['stuck'] + .1), (5, S['explain'] + .1), (6, S['final'] + .1), (7, S['cta'] + .2)]
subs = []
for i, at in voice:
    for a, d, w in words(i): subs.append([round(at + a, 3), round(at + a + d, 3), w])
C = {'R': 'red', 'A': 'blue', 'V': 'green', 'Y': 'yellow'}
NAMES = {'red': 'ROJO', 'blue': 'AZUL', 'green': 'VERDE', 'yellow': 'AMARILLO'}
def seq(spec, t0, step):
    out = []
    for k, (w, ink) in enumerate(spec):
        out.append({'w': NAMES[C[w]], 'ink': C[ink], 'a': round(t0 + k * step, 4), 'b': round(t0 + (k + 1) * step, 4)})
    return out
easy = seq([('R', 'R'), ('A', 'A'), ('V', 'V')], S['easy'] + 2 * B, B)
game = seq([('A', 'R'), ('V', 'Y'), ('R', 'V'), ('Y', 'A'), ('V', 'R'), ('R', 'A')], S['game'] + 3 * B, B)
final = seq([('R', 'A'), ('Y', 'V'), ('A', 'Y'), ('V', 'R'), ('A', 'V'), ('R', 'Y'), ('Y', 'R'), ('V', 'A')], S['final'] + 4 * B, B / 2)
hits = [[s['a'], 1.0, 0] for s in shots[1:]]
hits += [[w['a'], .5, 0] for w in easy[1:] + game]
hits += [[w['a'], .6, 0] for w in final[1:]]
hits.append([final[0]['a'], 1.35, 18])
hits.sort()
tl = {'B': B, 'total': TOT, 'shots': shots, 'voice': voice, 'subs': subs, 'easy': easy, 'game': game, 'final': final, 'hits': hits}
open(os.path.join(D, 'timeline.js'), 'w').write('window.TL=' + json.dumps(tl, ensure_ascii=False) + ';')
json.dump(tl, open(os.path.join(D, 'timeline.json'), 'w'), ensure_ascii=False)
print(TOT, [(s['name'], round(s['a'], 2)) for s in shots])
