"""timeline.json (voces Kokoro verificadas con Whisper) -> src/voice.json para Remotion:
líneas con tiempos por palabra (alineadas al guion) y envolvente de boca a 30 fps."""
import json, re, unicodedata
tl = json.load(open('timeline.json'))
norm = lambda w: re.sub(r'[^a-zñ0-9]', '', unicodedata.normalize('NFD', w.lower()).encode('ascii', 'ignore').decode()) if w else ''
lines = []
for s in tl['segments']:
    sw, aw, ws, j = s['text'].split(), s.get('words', []), [], 0
    for w in sw:
        hit = -1
        for d in range(3):
            if j + d < len(aw):
                a, b = norm(aw[j + d]['w']), norm(w)
                if a and b and (a.startswith(b[:3]) or b.startswith(a[:3])): hit = j + d; break
        if hit >= 0: ws.append({'w': w, 't': aw[hit]['s'], 'end': aw[hit]['e']}); j = hit + 1
        else: ws.append({'w': w, 't': None, 'end': None})
    for k, x in enumerate(ws):
        if x['t'] is None:
            pv = next((y for y in reversed(ws[:k]) if y['t'] is not None), None); nx = next((y for y in ws[k + 1:] if y['t'] is not None), None)
            a = pv['end'] if pv else s['start']; b = nx['t'] if nx else s['end']; x['t'], x['end'] = a, max(a + .05, b)
    lines.append({'t': s['start'], 'end': s['end'], 'text': s['text'], 'who': s.get('who', 'nar'), 'scene': s['scene'], 'words': ws})
json.dump({'duration': tl['duration'], 'lines': lines, 'env': tl['env']}, open('src/voice.json', 'w'), ensure_ascii=False)
print('ok', tl['duration'], len(lines))
