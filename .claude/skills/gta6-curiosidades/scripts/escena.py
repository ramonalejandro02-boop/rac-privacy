"""escena.py · escribe escena.html de un vídeo a partir de su ficha (video.json), con el kit GTA. Para hacer VOLUMEN sin tocar HTML.

  python escena.py <proyecto>            (lee <proyecto>/video.json y escribe <proyecto>/escena.html)

video.json (cada «en» es una frase EXACTA de voz.txt: ahí entra la pieza):
{
  "titular": "EL COCHE DE <em>BRIAN O'CONNER</em>", "sub": "ESTÁ ESCONDIDO EN GTA 6", "estrellas": 3,
  "intro":  {"en": "Supra", "etiqueta": "NO ES EL SUPRA", "titulo": "ES EL ECLIPSE VERDE", "sub": "Mitsubishi Eclipse de 1995"},   (opcional)
  "mision": {"en": "cómo conseguirlo", "etiqueta": "NUEVA MISIÓN", "titulo": "CONSÍGUELO GRATIS", "sub": "En 4 pasos"},
  "mapa":   {"en": "Vespucci Island", "etiqueta": "VESPUCCI ISLAND", "pin": [0.38, 0.5]},                                       (opcional)
  "pasos":  [{"en": "Vice Beach", "txt": "Casa frente a la <b>obra</b>"}, …],
  "ficha":  {"en": "Ojo al detalle", "titulo": "ECLIPSE · GTA 6 VS PELÍCULA", "datos": [["PEGATINAS", "Terada (no Toyo)"], …]},
  "final":  {"en": "corre bastante más", "sello": "¡ES TUYO!"},
  "claves": ["Eclipse", "Supra"],
  "cta":    {"en": "@micuenta", "palabra": "GTA"}   (opcional; por defecto sí si hay marca puesta con marca.py: cierre con tu logo,
             tu nombre y «Comenta X». false = sin cierre. «en» = la frase de la voz donde entra, por ejemplo «Sígueme en @micuenta».)
}
"""
import json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
SKILL = os.path.dirname(AQUI)
J = lambda x: json.dumps(x, ensure_ascii=False)


def ancla(frase, que):
    return f"X.debe(X.en({J(frase)}), {J(que)})"


def escribir(p):
    v = json.load(open(os.path.join(p, 'video.json'), encoding='utf-8'))
    A = [f"    mision: {ancla(v['mision']['en'], 'misión')},", f"    final: {ancla(v['final']['en'], 'final')},"]
    # cierre con la marca de la persona (kit/marca/marca.json, la pone marca.py). Sin marca ni frase, no hay cierre.
    marca = {}
    for mj in (os.path.join(p, 'kit', 'marca', 'marca.json'), os.path.join(SKILL, 'kit', 'marca', 'marca.json')):
        if os.path.isfile(mj):
            marca = json.load(open(mj, encoding='utf-8')); break
    c = v.get('cta') if isinstance(v.get('cta'), dict) else {}
    frase_cta = c.get('en') or marca.get('en') or marca.get('nombre') or ''
    hay_cta = v.get('cta', True) is not False and bool(frase_cta) and bool(marca.get('logo') or marca.get('nombre'))
    opciones_cta = {'nombre': c.get('nombre', marca.get('nombre', '')), 'logo': marca.get('logo', ''),
                    'palabra': c.get('palabra', marca.get('palabra', '')), 'texto': c.get('texto', marca.get('texto_curiosidades') or 'y te paso la guía completa')}
    if hay_cta:
        A.append(f"    cta: {ancla(frase_cta, 'cierre con tu cuenta')},")
    if v.get('intro'):
        A.append(f"    intro: {ancla(v['intro']['en'], 'intro')},")
    hay_planos = bool(v.get('planos'))   # imágenes realistas a pantalla completa (G.planos): sin minimapa ni mapa dibujado
    if v.get('mapa') and not hay_planos:
        A.append(f"    mapa: {ancla(v['mapa']['en'], 'mapa')},")
    for i, pl in enumerate(v.get('planos', [])):
        if pl.get('en'):
            A.append(f"    pl{i}: {ancla(pl['en'], 'plano ' + str(i + 1))},")
    lista_pl = ',\n'.join('    { ' + ', '.join([f"src: {J(pl['img'])}", f"t: {('A.pl' + str(i)) if pl.get('en') else '0'}"]
                          + [f"{k}: {J(pl[k])}" for k in ('zoom', 'foco', 'pan', 'pin', 'desde', 'vel', 'tilt', 'credito') if pl.get(k) is not None]) + ' }' for i, pl in enumerate(v.get('planos', [])))
    for i, s in enumerate(v.get('pasos', [])):
        A.append(f"    p{i}: {ancla(s['en'], 'paso ' + str(i + 1))},")
    if v.get('ficha'):
        A.append(f"    ficha: {ancla(v['ficha']['en'], 'ficha')},")
    pasos = ',\n'.join(f"    {{ txt: {J(s['txt'])}, t: A.p{i} }}" for i, s in enumerate(v.get('pasos', [])))
    hay_mapa, hay_intro, hay_ficha = bool(v.get('mapa')) and not hay_planos, bool(v.get('intro')), bool(v.get('ficha'))
    # cuándo se va cada cosa (lo siguiente que entra)
    fin_titular = 'A.intro' if hay_intro else 'A.mision'
    tras_mision = 'A.mapa' if hay_mapa else 'A.p0'
    con_pin = [i for i, pl in enumerate(v.get('planos', [])) if pl.get('pin') and pl.get('en')]
    if hay_planos and con_pin:
        tras_mision = f'A.pl{con_pin[0]}'   # la misión se va cuando entra el plano aéreo con el pin (no lo tapa)
    fin_pasos = 'A.ficha' if hay_ficha else 'A.final'
    m = v['mision']
    js = f"""X.listo(async () => {{
  const $ = (id) => document.getElementById(id);
  {"X.dur += 1.6;   // el cierre con tu cuenta se queda un poco más" if hay_cta else ''}
  const fondo = G.cielo($('fondo-svg'));
  const ui = $('ui');
  const A = {{
{chr(10).join(A)}
  }};
  {f"const planos = G.planos($('planos'), [{chr(10)}{lista_pl}{chr(10)}  ], {{ fin: {'A.cta' if hay_cta else 'X.dur'} }});{chr(10)}  await planos.listo;" if hay_planos else ''}
  const estrellas = G.estrellas(ui, {{ n: {int(v.get('estrellas', 3))}, y: 120 }});
  const mm = G.minimapa($('contenido'), {{ cx: 540, cy: 1050, r: 300, ruta: [[0.18, 0.82], [0.3, 0.6], [0.46, 0.55], [0.55, 0.36], [0.64, 0.3]], semilla: {int(v.get('semilla', 3))} }});
  const mision = G.mision(ui, {{ etiqueta: {J(m.get('etiqueta', 'NUEVA MISIÓN'))}, titulo: {J(m['titulo'])}, sub: {J(m.get('sub', ''))}, y: 230 }});
  {f"const intro = G.mision(ui, {{ etiqueta: {J(v['intro'].get('etiqueta', ''))}, titulo: {J(v['intro']['titulo'])}, sub: {J(v['intro'].get('sub', ''))}, y: 230 }});" if hay_intro else ''}
  {f"const mapa = G.mapa($('contenido'), {{ x: 60, y: 520, w: 960, h: 860, pin: {J(v['mapa'].get('pin', [0.4, 0.5]))}, etiqueta: {J(v['mapa'].get('etiqueta', 'AQUÍ'))}, semilla: {int(v.get('semilla', 3)) + 2} }});" if hay_mapa else ''}
  const pasos = G.pasos(ui, [
{pasos}
  ], {{ y: 520 }});
  {f"const ficha = G.ficha(ui, {{ titulo: {J(v['ficha']['titulo'])}, datos: {J(v['ficha'].get('datos', []))}, y: 560 }});" if hay_ficha else ''}
  const sello = G.sello(ui, {J(v['final'].get('sello', '¡CONSEGUIDO!'))});
  {f"const cta = G.cta($('lienzo'), {J(opciones_cta)});" if hay_cta else ''}
  const subs = X.subtitulos($('subs'), {{ max: 3, y: 1470, claves: {J(v.get('claves', []))} }});
  const camaras = [{{ t: 0, x: 540, y: 1000, z: 1.0 }}, {{ t: {tras_mision}, x: 540, y: 950, z: 1.0 }}];
  [{', '.join(x for x in ['A.intro' if hay_intro else '', 'A.mision', 'A.mapa' if hay_mapa else '', *[f'A.p{i}' for i in range(len(v.get('pasos', [])))], 'A.ficha' if hay_ficha else ''] if x)}].forEach((t) => X.sonido(t - 0.15, 'whoosh', 0.6));
  X.sonido(A.final, 'dinero', 0.9);
  {"X.sonido(A.cta - 0.25, 'swoosh', 0.8);" if hay_cta else ''}
  X.grano($('lienzo'), 0.06);
  return (t) => {{
    fondo.dibuja(t);
    {'planos.dibuja(t);' if hay_planos else ''}
    X.camara($('cam'), t, camaras);
    $('barra').style.width = (100 * t / X.dur).toFixed(2) + '%';
    X.anima($('titular'), t, {{ entra: 0, dur: 0.5, sale: {fin_titular} - 0.25, desde: {{ y: -40, blur: 18, s: 0.94 }} }});
    X.anima($('subt'), t, {{ entra: 0, dur: 0.5, sale: {fin_titular} - 0.25, desde: {{ y: 30, blur: 12 }} }});
    {f"X.anima(intro, t, {{ entra: A.intro, dur: 0.6, sale: A.mision - 0.25, desde: {{ x: 120, y: 0, blur: 16 }} }});" if hay_intro else ''}
    estrellas.dibuja(t, 0.1, 0.18);
    const finMini = {('A.mapa' if hay_mapa else 'A.p0')};
    mm.g.style.opacity = {'0 * ' if hay_planos else ''}(t < finMini ? 1 : Math.max(0, 1 - (t - finMini) / 0.3));
    mm.dibuja(t, 0.2, Math.max(1, finMini - 0.3));
    X.anima(mision, t, {{ entra: A.mision, dur: 0.6, sale: {tras_mision} - 0.2, desde: {{ x: -120, y: 0, blur: 16 }} }});
    {"mapa.g.style.opacity = t < A.mapa ? 0 : Math.min(1, (t - A.mapa) / 0.3) * (t > A.p0 - 0.2 ? Math.max(0, 1 - (t - A.p0 + 0.2) / 0.3) : 1); mapa.dibuja(t, A.mapa + 0.1, A.mapa + 0.9);" if hay_mapa else ''}
    pasos.dibuja(t, {fin_pasos} - 0.25);
    {f"X.anima(ficha, t, {{ entra: A.ficha, dur: 0.6, sale: A.final - 0.2, desde: {{ y: 80, blur: 16, s: 0.94 }} }});" if hay_ficha else ''}
    sello.dibuja(t, A.final{', A.cta - 0.45' if hay_cta else ''});
    subs.dibuja(t);
    {"$('subs').style.opacity = (1 - X.C.suave(X.seg(t, A.cta - 0.35, A.cta - 0.1))).toFixed(3); cta.dibuja(t, A.cta);" if hay_cta else ''}
  }};
}});"""
    plantilla = open(os.path.join(SKILL, 'plantillas', 'escena-gta.html'), encoding='utf-8').read()
    cab = plantilla[:plantilla.index('<script>\n// PLANTILLA')]
    cab = cab.replace('CÓMO CONSEGUIR <em>EL COCHE</em>', v['titular'].replace('GTA 6', 'GTA&nbsp;6')).replace('GTA 6 · GUÍA RÁPIDA', v.get('sub', ''))   # «6» nunca solo en otra línea
    cab = cab.replace('<title>GTA 6 · TEMA</title>', f"<title>GTA 6 · {v.get('tema', '')}</title>")
    if hay_planos and 'id="planos"' not in cab:
        cab = cab.replace('<svg id="mundo-svg"', '<div id="planos"></div>\n  <svg id="mundo-svg"', 1)
    with open(os.path.join(p, 'escena.html'), 'w', encoding='utf-8') as f:
        f.write(cab + '<script>\n// Hecha con gta6-curiosidades/scripts/escena.py desde video.json\n' + js + '\n</script></body></html>\n')
    print(f'✓ {os.path.join(p, "escena.html")}')


if __name__ == '__main__':
    for p in sys.argv[1:]:
        escribir(p)
