"""Genera el proyecto HyperFrames (hf/) del reel a partir de build/timeline.json (voz palabra por palabra)
y de los sonidos del kit de earshot (hf/assets/sfx/kit.lock.json).

Uso: python3 gen.py   -> escribe hf/index.html y hf/compositions/*.html
"""
import json, os, re, shutil, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
HF = os.path.join(HERE, "hf")
TL = json.load(open(os.path.join(HERE, "build", "timeline.json"), encoding="utf-8"))
KIT = json.load(open(os.path.join(HF, "assets", "sfx", "kit.lock.json")))["roles"]
COVER = 0.35                       # portada como primer cuadro
TOTAL = round(TL["total"] + COVER, 3)
S = {s["id"]: s for s in TL["scenes"]}
os.makedirs(os.path.join(HF, "compositions"), exist_ok=True)
shutil.copy(os.path.join(HERE, "build", "voz.wav"), os.path.join(HF, "assets", "voz.wav"))


def norm(x):
    x = unicodedata.normalize("NFD", x.lower())
    return re.sub(r"[^a-z0-9ñ]", "", "".join(c for c in x if unicodedata.category(c) != "Mn"))


def W(sid, rx, nth=0, off=0.0):
    """Tiempo local (dentro de la escena) de la palabra que coincide con rx."""
    s = S[sid]; m = [w for w in s["words"] if re.search(rx, norm(w["w"]))]
    if not m: raise SystemExit(f"sin coincidencia {rx} en {sid}")
    return round(m[min(nth, len(m) - 1)]["t"] - s["start"] + off, 3)


def dur(sid): return round(S[sid]["end"] - S[sid]["start"], 3)


# ---------- sonidos (earshot): lista global de efectos con su tiempo absoluto ----------
SFX = []
_take = {}


def sfx(role, t_abs, vol=1.0):
    r = KIT[role]; k = _take.get(role, 0); _take[role] = k + 1
    tk = r["takes"][k % len(r["takes"])]
    # el primer transitorio cae un cuadro después de la imagen (guía de sonido de HyperFrames)
    start = t_abs + 1 / 30 - (tk["peak_s"] if r.get("align") == "peak" else tk["onset_s"])
    SFX.append((round(max(0, start), 3), tk["file"], vol, tk["dur_s"]))


def scene_sfx(sid, role, t_local, vol=1.0): sfx(role, COVER + S[sid]["start"] + t_local, vol)


# ---------- piezas SVG ----------
def semaforo(pid, lit=(), cols=("#FF3B30", "#FFC22E", "#2FD16A"), offcols=("#3A1412", "#3A2E0E", "#0E3320")):
    """Semáforo de 3 luces, caja 240x640 con origen arriba-izquierda. lit = índices encendidos al inicio."""
    g = []
    g.append(f'<rect x="100" y="600" width="40" height="420" fill="url(#{pid}-pole)"/>')
    g.append(f'<rect x="0" y="0" width="240" height="640" rx="44" fill="url(#{pid}-box)" stroke="#4A505A" stroke-width="3"/>')
    g.append(f'<rect x="10" y="10" width="220" height="620" rx="36" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="2"/>')
    for i in range(3):
        cy = 115 + i * 205
        g.append(f'<circle cx="120" cy="{cy}" r="78" fill="#0B0D11"/>')
        g.append(f'<circle cx="120" cy="{cy}" r="68" fill="{offcols[i]}"/>')
        op = 1 if i in lit else 0
        g.append(f'<g id="{pid}-on{i}" opacity="{op}"><circle cx="120" cy="{cy}" r="150" fill="url(#glow{i})"/>'
                 f'<circle cx="120" cy="{cy}" r="68" fill="url(#lens{i})"/></g>')
        g.append(f'<path d="M40 {cy - 62} Q 120 {cy - 118} 200 {cy - 62} L 214 {cy - 40} Q 120 {cy - 96} 26 {cy - 40} Z" fill="#20242B" stroke="#4A505A" stroke-width="2"/>')
        g.append(f'<ellipse cx="96" cy="{cy - 30}" rx="22" ry="12" fill="#fff" opacity=".18"/>')
    return "".join(g)


def defs(pid):
    return f'''<linearGradient id="{pid}-box" x1="0" x2="1"><stop offset="0" stop-color="#2E333B"/><stop offset=".5" stop-color="#1D2026"/><stop offset="1" stop-color="#121418"/></linearGradient>
    <linearGradient id="{pid}-pole" x1="0" x2="1"><stop offset="0" stop-color="#3A3F47"/><stop offset=".5" stop-color="#22252B"/><stop offset="1" stop-color="#121418"/></linearGradient>'''


LENS = ''.join(f'''<radialGradient id="lens{i}" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="{c}"/><stop offset="1" stop-color="{d}"/></radialGradient>
  <radialGradient id="glow{i}"><stop offset="0" stop-color="{c}" stop-opacity=".75"/><stop offset=".45" stop-color="{c}" stop-opacity=".22"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>'''
               for i, (c, d) in enumerate([("#FF5147", "#B3140C"), ("#FFD44F", "#B88300"), ("#45E37E", "#0D8A3A")]))

CSS = """
#root { position: absolute; inset: 0; font-family: Nunito; color: #F4F5F7; }
.abs { position: absolute; }
.chip { position: absolute; display: flex; align-items: center; gap: 12px; padding: 12px 26px; border-radius: 999px; font-weight: 900; font-size: 36px; white-space: nowrap; box-shadow: 0 14px 36px rgba(0,0,0,.5); }
.chip.light { background: #F4F5F7; color: #0C0E13; } .chip.acc { background: #FFC53D; color: #0C0E13; } .chip.red { background: #FF3B30; color: #fff; }
.chip.green { background: #2FD16A; color: #0C0E13; } .chip.dark { background: #1A1E27; color: #F4F5F7; border: 2px solid rgba(255,255,255,.16); }
.tag { position: absolute; font-family: 'JetBrains Mono'; font-weight: 800; font-size: 30px; padding: 8px 18px; border-radius: 12px; background: #FFC53D; color: #0C0E13; }
.serif { font-family: 'InstrumentSerif'; font-style: italic; font-weight: 400; }
.glowbg { position: absolute; left: 40px; top: 380px; width: 1000px; height: 1000px; border-radius: 50%; }
svg { position: absolute; left: 0; top: 0; overflow: visible; }
"""
FONTFACE = "@font-face { font-family: 'InstrumentSerif'; src: url('assets/fonts/InstrumentSerif-Italic.ttf'); font-style: italic; }"

JS_HELP = """
const tl = gsap.timeline({ paused: true });
const C = { transformOrigin: "50% 50%" };
const pop = (s, t, d = .5) => tl.fromTo(s, { opacity: 0, scale: .55, ...C }, { opacity: 1, scale: 1, duration: d, ease: "back.out(1.8)", ...C }, t);
const up = (s, t) => tl.fromTo(s, { opacity: 0, y: 60, filter: "blur(10px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: .6, ease: "expo.out" }, t);
const fromX = (s, t, dx = -300, d = .7) => tl.fromTo(s, { opacity: 0, x: dx, filter: "blur(10px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: d, ease: "power4.out" }, t);
const fade = (s, t, d = .4) => tl.fromTo(s, { opacity: 0 }, { opacity: 1, duration: d, ease: "power2.out" }, t);
const out = (s, t) => tl.to(s, { opacity: 0, scale: .94, filter: "blur(8px)", duration: .25, ease: "power3.in", ...C }, t);
const draw = (s, t, d = .6) => tl.fromTo(s, { strokeDashoffset: 110 }, { strokeDashoffset: 0, duration: d, ease: "power2.inOut", autoRound: false }, t);
const on = (s, t) => tl.fromTo(s, { opacity: 0 }, { opacity: 1, duration: .12, ease: "power1.out" }, t);
const off = (s, t) => tl.to(s, { opacity: 0, duration: .15, ease: "power1.in" }, t);
"""


def comp(cid, markup, js, V, extra_css=""):
    html = f"""<template>
  <style>{FONTFACE}{CSS}{extra_css}</style>
  <div id="root" data-composition-id="{cid}" data-width="1080" data-height="1920">
{markup}
  </div>
  <script>
const V = {json.dumps(V)};
{JS_HELP}
{js}
window.__timelines["{cid}"] = tl;
  </script>
</template>
"""
    open(os.path.join(HF, "compositions", f"{cid}.html"), "w", encoding="utf-8").write(html)


def glow(cid, color):
    return f'<div id="{cid}-glow" class="glowbg" style="background: radial-gradient(closest-side, {color}55, {color}14 60%, transparent)"></div>'


# ======================= ESCENAS =======================
# ---- gancho ----
sid = "hook"
V = dict(rojo=W(sid, "^rojo$"), arriba=W(sid, "^arriba$"), tres=W(sid, "^tres$"), end=dur(sid))
comp("hook", f"""
{glow('hook', '#FF3B30')}
<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs>{defs('hk')}{LENS}</defs>
  <path d="M0 1340 H 1080" stroke="rgba(255,255,255,.08)" stroke-width="3"/>
  <g transform="translate(420 540)"><g id="hk-light">{semaforo('hk')}</g></g>
  <g id="hk-brk" opacity="0"><path d="M690 560 h 40 v 230 h -40" stroke="#FFC53D" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
</svg>
<div id="hk-chip" class="chip acc" style="left:560px; top:470px; opacity:0">siempre arriba ↑</div>
""", """
up("#hk-light", 0);
on("#hk-on0", V.rojo);
pop("#hk-brk", V.arriba - .05); pop("#hk-chip", V.arriba + .1);
tl.fromTo("#hook-glow", { opacity: 0 }, { opacity: 1, duration: .5 }, V.rojo);
tl.to("#hk-light", { scale: 1.06, duration: 1.4, ease: "power2.inOut", transformOrigin: "50% 30%" }, V.arriba);
out("#hk-chip", V.end - .3); out("#hk-brk", V.end - .3); tl.to("#hk-light", { opacity: 0, x: 220, scale: .6, filter: "blur(6px)", duration: .3, ease: "power3.in" }, V.end - .3);
""", V)
scene_sfx(sid, "snap", V["rojo"]); scene_sfx(sid, "pop", V["arriba"] + .1)

# ---- razón 1: camión ----
sid = "r1"
V = dict(imp=W(sid, "^importante$"), arriba=W(sid, "^arriba$"), cond=W(sid, "^conductor$"), cam=W(sid, "^camion$"), end=dur(sid))
EYE = (250, 1105)
LT = (700, 520)  # semáforo pequeño (escala .45) a la derecha
sc = .45
lens = [(LT[0] + 120 * sc, LT[1] + (115 + i * 205) * sc) for i in range(3)]
comp("r1", f"""
{glow('r1', '#FF3B30')}
<div id="r1-tag" class="tag" style="left:130px; top:500px; opacity:0">01 · LA MÁS IMPORTANTE</div>
<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs>{defs('r1')}{LENS}</defs>
  <path id="r1-road" d="M110 1250 H 960" stroke="rgba(255,255,255,.35)" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="100 120"/>
  <g transform="translate({LT[0]} {LT[1]}) scale({sc})"><g id="r1-light" opacity="0">{semaforo('r1', lit=(0,))}</g></g>
  <g id="r1-car" opacity="0">
    <path d="M150 1240 V 1150 Q 150 1120 180 1115 L 220 1075 Q 235 1060 260 1060 H 320 Q 345 1060 358 1078 L 390 1115 Q 420 1120 420 1150 V 1240 Z" fill="#3D7BFF" stroke="#0d1b4d" stroke-width="4"/>
    <path d="M232 1112 L 262 1078 H 312 L 340 1112 Z" fill="#9EC5FF" opacity=".85"/>
    <circle cx="205" cy="1245" r="26" fill="#111" stroke="#666" stroke-width="5"/><circle cx="365" cy="1245" r="26" fill="#111" stroke="#666" stroke-width="5"/>
    <circle cx="{EYE[0]}" cy="{EYE[1] - 10}" r="9" fill="#F6C69A"/>
  </g>
  <g id="r1-truck" opacity="0">
    <rect x="440" y="900" width="250" height="300" rx="10" fill="#E9ECEF" stroke="#868E96" stroke-width="4"/>
    <path d="M690 1000 H 760 Q 790 1000 800 1030 L 820 1100 V 1200 H 690 Z" fill="#FF922B" stroke="#7a3d00" stroke-width="4"/>
    <path d="M705 1015 H 760 L 778 1070 H 705 Z" fill="#9EC5FF" opacity=".85"/>
    <circle cx="500" cy="1225" r="30" fill="#111" stroke="#666" stroke-width="5"/><circle cx="640" cy="1225" r="30" fill="#111" stroke="#666" stroke-width="5"/><circle cx="760" cy="1225" r="30" fill="#111" stroke="#666" stroke-width="5"/>
  </g>
  <path id="r1-lo" d="M{EYE[0]} {EYE[1]} L {lens[2][0]} {lens[2][1]}" stroke="#FF3B30" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round" fill="none" opacity="0"/>
  <path id="r1-hi" d="M{EYE[0]} {EYE[1]} L {lens[0][0]} {lens[0][1]}" stroke="#2FD16A" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round" fill="none" opacity="0"/>
  <g id="r1-x" opacity="0"><circle cx="560" cy="{EYE[1] + (lens[2][1] - EYE[1]) * (560 - EYE[0]) / (lens[2][0] - EYE[0])}" r="34" fill="#FF3B30"/>
    <path d="M545 0 l 30 30 M575 0 l -30 30" transform="translate(0 {EYE[1] + (lens[2][1] - EYE[1]) * (560 - EYE[0]) / (lens[2][0] - EYE[0]) - 15})" stroke="#fff" stroke-width="8" stroke-linecap="round"/></g>
  <g id="r1-ok" opacity="0"><circle cx="{lens[0][0] - 110}" cy="{lens[0][1] - 40}" r="34" fill="#2FD16A"/>
    <path d="M{lens[0][0] - 126} {lens[0][1] - 40} l 11 12 l 22 -24" stroke="#0C0E13" stroke-width="8" fill="none" stroke-linecap="round"/></g>
</svg>
<div id="r1-chip" class="chip green" style="left:300px; top:640px; opacity:0">arriba se ve ✓</div>
""", """
fromX("#r1-tag", .05, -200); draw("#r1-road", .1, .7);
fromX("#r1-light", .15, 260); tl.fromTo("#r1-glow", { opacity: 0 }, { opacity: 1, duration: .5 }, .2);
fromX("#r1-car", V.cond - .1, -320);
tl.fromTo("#r1-truck", { opacity: 0, y: -260 }, { opacity: 1, y: 0, duration: .55, ease: "back.out(1.3)" }, V.cam - .05);
fade("#r1-lo", V.cam + .3, .2); pop("#r1-x", V.cam + .45);
fade("#r1-hi", V.cam + .65, .2); pop("#r1-ok", V.cam + .8); up("#r1-chip", V.cam + .85);
out("#r1-root-all", V.end - .3);
""", V)
# todo lo visible de r1 dentro de un contenedor para la salida
p = os.path.join(HF, "compositions", "r1.html"); h = open(p, encoding="utf-8").read()
h = h.replace('data-height="1920">\n', 'data-height="1920">\n<div id="r1-root-all" class="abs" style="inset:0">\n', 1).replace("\n  </div>\n  <script>", "\n</div>\n  </div>\n  <script>", 1)
open(p, "w", encoding="utf-8").write(h)
scene_sfx(sid, "whoosh.short", .1); scene_sfx(sid, "whoosh.short", V["cond"] - .05)
scene_sfx(sid, "land", V["cam"] + .35); scene_sfx(sid, "tock", V["cam"] + .45); scene_sfx(sid, "pop", V["cam"] + .8)

# ---- razón 2: daltonismo ----
sid = "r2"
V = dict(doce=W(sid, "^doce$"), dal=W(sid, "^daltonico$"), conf=W(sid, "^confunden$"), verde=W(sid, "^verde$"),
         orden=W(sid, "^orden$"), pos=W(sid, "^posicion$"), end=dur(sid))
person = lambda x, y, c: (f'<g transform="translate({x} {y})"><circle cx="0" cy="-58" r="26" fill="{c}"/>'
                         f'<path d="M-36 40 V -10 Q -36 -26 -18 -26 H 18 Q 36 -26 36 -10 V 40 Z" fill="{c}"/></g>')
grid = "".join(f'<g class="r2-p" id="r2-p{i}">{person(285 + (i % 4) * 170, 690 + (i // 4) * 190, "#4A505A")}</g>' for i in range(12))
DEUT = ("#9C8A3A", "#E8D96A", "#C8BE8E")  # rojo, amarillo, verde como los ve una persona con deuteranopía (aprox.)
comp("r2", f"""
{glow('r2', '#2FD16A')}
<div id="r2-tag" class="tag" style="left:130px; top:500px; opacity:0">02 · EL ORDEN</div>
<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs>{defs('a2')}{defs('b2')}{LENS}
  <radialGradient id="dl0" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="{DEUT[0]}"/><stop offset="1" stop-color="#5a4e1c"/></radialGradient>
  <radialGradient id="dl2" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="{DEUT[2]}"/><stop offset="1" stop-color="#7d7552"/></radialGradient></defs>
  <g id="r2-grid">{grid}</g>
  <g id="r2-hl" opacity="0">{person(285 + 3 * 170, 690 + 2 * 190, "#FFC53D")}</g>
  <g transform="translate(190 620) scale(.62)"><g id="r2-A" opacity="0">{semaforo('a2', lit=(0, 1, 2))}</g></g>
  <g transform="translate(640 620) scale(.62)"><g id="r2-B" opacity="0">{semaforo('b2', lit=(0, 1, 2))}
    <circle cx="120" cy="115" r="68" fill="url(#dl0)"/><circle cx="120" cy="525" r="68" fill="url(#dl2)"/></g></g>
  <g id="r2-pos" opacity="0">
    <path d="M520 691 H 610" stroke="#FFC53D" stroke-width="6" stroke-linecap="round"/><path d="M520 945 H 610" stroke="#FFC53D" stroke-width="6" stroke-linecap="round"/>
  </g>
</svg>
<div id="r2-count" class="chip acc" style="left:300px; top:1150px; opacity:0">1 de cada 12 hombres</div>
<div id="r2-la" class="chip dark" style="left:150px; top:1080px; opacity:0">como tú lo ves</div>
<div id="r2-lb" class="chip dark" style="left:590px; top:1080px; opacity:0">con daltonismo</div>
<div id="r2-up" class="chip red" style="left:345px; top:640px; font-size:29px; padding:10px 18px; opacity:0">↑ ARRIBA = ALTO</div>
<div id="r2-dn" class="chip green" style="left:345px; top:965px; font-size:29px; padding:10px 18px; opacity:0">↓ ABAJO = SIGUE</div>
""", """
fromX("#r2-tag", .05, -200); tl.fromTo("#r2-glow", { opacity: 0 }, { opacity: .8, duration: .5 }, .1);
tl.fromTo(".r2-p", { opacity: 0, scale: .4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .4, ease: "back.out(2)", stagger: .05, transformOrigin: "50% 50%" }, V.doce - .35);
pop("#r2-hl", V.dal); up("#r2-count", V.dal + .15);
out("#r2-grid", V.conf - .3); out("#r2-hl", V.conf - .3); out("#r2-count", V.conf - .3);
up("#r2-A", V.conf - .05); up("#r2-B", V.conf + .1); fade("#r2-la", V.conf + .2); fade("#r2-lb", V.conf + .3);
tl.to("#r2-A", { x: -40, duration: .5, ease: "power2.inOut" }, V.orden - .2);
pop("#r2-up", V.orden + .1); pop("#r2-dn", V.orden + .35);
tl.fromTo("#r2-B", { scale: 1 }, { scale: 1.08, duration: .4, ease: "back.out(2)", transformOrigin: "50% 50%", immediateRender: false }, V.pos - .1);
out("#r2-all", V.end - .3);
""", V)
p = os.path.join(HF, "compositions", "r2.html"); h = open(p, encoding="utf-8").read()
h = h.replace('data-height="1920">\n', 'data-height="1920">\n<div id="r2-all" class="abs" style="inset:0">\n', 1).replace("\n  </div>\n  <script>", "\n</div>\n  </div>\n  <script>", 1)
open(p, "w", encoding="utf-8").write(h)
scene_sfx(sid, "whoosh.short", .05); scene_sfx(sid, "tick", V["doce"] - .3); scene_sfx(sid, "pop", V["dal"])
scene_sfx(sid, "whoosh.short", V["conf"] - .05); scene_sfx(sid, "pop", V["orden"] + .1); scene_sfx(sid, "pop", V["orden"] + .35)

# ---- razón 3: dispersión y trenes ----
sid = "r3"
V = dict(disp=W(sid, "^dispersa$"), aire=W(sid, "^aire$"), lejos=W(sid, "^lejos$"), trenes=W(sid, "^trenes$"), alto=W(sid, "^alto$"), end=dur(sid))
import random
rnd = random.Random(4)
parts = "".join(f'<circle cx="{rnd.uniform(280, 940):.0f}" cy="{rnd.uniform(620, 1080):.0f}" r="{rnd.uniform(3, 6):.1f}" fill="rgba(255,255,255,.35)"/>' for _ in range(70))
scat = "".join(f'<path class="r3-sc" d="M{x} 760 l {dx} {dy}" stroke="#4DABF7" stroke-width="6" stroke-linecap="round" opacity="0"/>'
               for x, dx, dy in [(330, 30, -70), (400, -20, -80), (460, 40, 70), (520, 10, -90), (580, -30, 80), (640, 35, -60), (700, -10, 90)])
comp("r3", f"""
{glow('r3', '#4DABF7')}
<div id="r3-tag" class="tag" style="left:130px; top:500px; opacity:0">03 · EL COLOR</div>
<div id="r3-beams" class="abs" style="inset:0">
<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs><radialGradient id="r3-lamp"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <g id="r3-parts" opacity="0">{parts}</g>
  <circle cx="200" cy="860" r="90" fill="url(#r3-lamp)"/><circle cx="200" cy="860" r="34" fill="#fff"/>
  <path id="r3-blue" d="M230 760 H 720" stroke="#4DABF7" stroke-width="16" stroke-linecap="round" pathLength="100" stroke-dasharray="100 120"/>
  {scat}
  <path id="r3-red" d="M230 960 H 930" stroke="#FF3B30" stroke-width="16" stroke-linecap="round" pathLength="100" stroke-dasharray="100 120"/>
</svg>
<div id="r3-lb" class="chip dark" style="left:300px; top:640px; opacity:0">azul: se dispersa</div>
<div id="r3-lr" class="chip red" style="left:540px; top:1010px; opacity:0">rojo: llega más lejos →</div>
</div>
<div id="r3-train" class="abs" style="inset:0; opacity:0">
<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs>{LENS}</defs>
  <rect x="610" y="650" width="26" height="560" fill="#3A3F47"/>
  <rect x="540" y="600" width="166" height="166" rx="83" fill="#1D2026" stroke="#4A505A" stroke-width="4"/>
  <circle cx="623" cy="683" r="140" fill="url(#glow0)"/><circle cx="623" cy="683" r="56" fill="url(#lens0)"/>
  <g transform="translate(150 930)">
    <rect x="0" y="40" width="300" height="200" rx="16" fill="#343A40" stroke="#868E96" stroke-width="4"/>
    <rect x="40" y="-20" width="70" height="70" fill="#343A40" stroke="#868E96" stroke-width="4"/>
    <circle cx="150" cy="140" r="50" fill="#FFE066" opacity=".9"/><rect x="-20" y="240" width="340" height="18" fill="#868E96"/>
    <circle cx="60" cy="280" r="36" fill="#111" stroke="#868E96" stroke-width="5"/><circle cx="240" cy="280" r="36" fill="#111" stroke="#868E96" stroke-width="5"/>
  </g>
  <path d="M110 1260 H 970 M110 1290 H 970" stroke="#868E96" stroke-width="6"/>
</svg>
</div>
<div id="r3-alto" class="abs serif" style="left:0; width:1080px; top:780px; text-align:center; font-size:230px; line-height:1; color:#FF3B30; opacity:0; text-shadow:0 0 60px rgba(255,59,48,.6)">alto</div>
""", """
fromX("#r3-tag", .05, -200); tl.fromTo("#r3-glow", { opacity: 0 }, { opacity: .8, duration: .5 }, .1);
fade("#r3-parts", .2, .5);
draw("#r3-blue", V.disp - .3, .8); draw("#r3-red", V.disp - .1, 1.6);
tl.fromTo(".r3-sc", { opacity: 0 }, { opacity: 1, duration: .25, stagger: .08 }, V.disp + .3);
tl.to("#r3-blue", { opacity: .25, duration: .6 }, V.aire);
up("#r3-lb", V.aire); up("#r3-lr", V.lejos - .1);
out("#r3-beams", V.trenes - .45); out("#r3-glow", V.trenes - .45);
up("#r3-train", V.trenes - .2);
tl.to("#r3-train", { opacity: .25, filter: "blur(6px)", duration: .3 }, V.alto - .25);
tl.fromTo("#r3-alto", { opacity: 0, scale: 1.6, filter: "blur(14px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: .35, ease: "power4.out", transformOrigin: "50% 50%" }, V.alto - .1);
out("#r3-alto", V.end - .3); out("#r3-train", V.end - .3);
""", V)
scene_sfx(sid, "whoosh.short", .05); scene_sfx(sid, "whoosh.long", V["disp"] - .1); scene_sfx(sid, "whoosh.short", V["trenes"] - .2)
scene_sfx(sid, "land", V["alto"] - .1)

# ---- cierre ----
sid = "cierre"
V = dict(color=W(sid, "^color$"), dis=W(sid, "^diseno$"), conf=W(sid, "^confunda$"), man=W(sid, "^manana$"), end=dur(sid))
comp("cierre", f"""
{glow('ci', '#FFC53D')}
<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs>{defs('ci')}{LENS}</defs>
  <g transform="translate(420 560)"><g id="ci-light">{semaforo('ci')}</g></g>
</svg>
<div id="ci-dis" class="chip acc" style="left:290px; top:1235px; opacity:0">un <span class="serif" style="font-size:52px">diseño</span>, no un color</div>
<div id="ci-man" class="abs" style="left:0; width:1080px; top:1010px; text-align:center; opacity:0">
  <div class="serif" style="font-size:130px; color:#FFC53D; line-height:1">mañana,</div>
  <div style="font-weight:900; font-size:44px; margin-top:8px">otra cosa que ves todos los días</div></div>
""", """
up("#ci-light", 0); tl.fromTo("#ci-glow", { opacity: 0 }, { opacity: .9, duration: .5 }, .1);
on("#ci-on0", .35); off("#ci-on0", .9); on("#ci-on1", .9); off("#ci-on1", 1.45); on("#ci-on2", 1.45);
on("#ci-on0", V.dis - .05); on("#ci-on1", V.dis - .05);
up("#ci-dis", V.dis); out("#ci-dis", V.man - .35);
tl.to("#ci-light", { y: -160, scale: .78, duration: .6, ease: "power2.inOut", transformOrigin: "50% 0%" }, V.man - .4);
up("#ci-man", V.man);
""", V)
scene_sfx(sid, "whoosh.short", .05); scene_sfx(sid, "snap", .35); scene_sfx(sid, "snap", .9); scene_sfx(sid, "snap", 1.45)
scene_sfx(sid, "hit", V["dis"])   # el único golpe "final" del video

# ---- rastreador 01/02/03 ----
t_in = S["hook"]["start"] + W("hook", "^tres$") - .05
slots = [("r1", "Importante"), ("r2", "El orden"), ("r3", "El color")]
V = dict(tin=t_in, slots=[S[s]["start"] - t_in for s, _ in slots])
comp("tracker", f"""
<div id="tr-box" class="abs" style="left:110px; width:840px; top:1390px; opacity:0">
  <div style="display:flex; gap:14px">
  {''.join(f'<div id="tr-s{i}" style="flex:1; position:relative; display:flex; align-items:center; gap:12px; padding:14px 16px; border-radius:20px; background:#14171E; border:2px solid rgba(255,255,255,.08)"><div id="tr-n{i}" style="font-family:JetBrains Mono; font-weight:800; font-size:28px; color:#0C0E13; background:#9AA0AA; border-radius:10px; padding:2px 9px">0{i + 1}</div><div style="font-weight:900; font-size:28px; color:#8B909A; position:relative"><span id="tr-l{i}">🔒 ···</span><span id="tr-t{i}" style="position:absolute; left:0; top:0; color:#F4F5F7; opacity:0; white-space:nowrap">{lbl}</span></div><div id="tr-g{i}" style="position:absolute; inset:-2px; border-radius:20px; border:3px solid #FFC53D; box-shadow:0 0 30px rgba(255,197,61,.45); opacity:0"></div></div>' for i, (_, lbl) in enumerate(slots))}
  </div>
  <div style="display:flex; gap:8px; margin-top:16px">{''.join(f'<div style="flex:1; height:12px; border-radius:6px; background:#2A2E37; overflow:hidden"><div id="tr-b{i}" style="height:100%; width:100%; background:#FFC53D; transform-origin:0 50%"></div></div>' for i in range(3))}</div>
</div>
""", """
up("#tr-box", 0);
tl.set(["#tr-b0", "#tr-b1", "#tr-b2"], { scaleX: 0 }, 0);
V.slots.forEach((t, i) => {
  off(`#tr-l${i}`, t + .1); on(`#tr-t${i}`, t + .1);
  tl.fromTo(`#tr-g${i}`, { opacity: 0 }, { opacity: 1, duration: .2 }, t + .1);
  tl.to(`#tr-n${i}`, { backgroundColor: "#FFC53D", duration: .2 }, t + .1);
  tl.fromTo(`#tr-b${i}`, { scaleX: 0 }, { scaleX: 1, duration: .6, ease: "power3.out", immediateRender: false }, t + .1);
  if (i < 2) { off(`#tr-g${i}`, V.slots[i + 1] + .1); tl.to(`#tr-n${i}`, { backgroundColor: "#F4F5F7", duration: .2 }, V.slots[i + 1] + .1); }
});
""", V)
for s, _ in slots: sfx("tock", COVER + S[s]["start"] + .1, .8)


# ---- subtítulo cinético (frase actual, palabras clave en serif) ----
def chunks():
    out = []
    for s in TL["scenes"]:
        keys = [norm(k) for k in s.get("clave", [])]; g = []
        for i, w in enumerate(s["words"]):
            n = s["words"][i + 1] if i + 1 < len(s["words"]) else None
            g.append(dict(w, key=norm(w["w"]) in keys))
            chars = sum(len(x["w"]) + 1 for x in g)
            if not n or re.search(r"[.,:;?!]$", w["w"]) or chars > 24 or len(g) >= 5 or n["t"] - (w["t"] + w["d"]) > .25:
                out.append((g, n["t"] if n else s["end"])); g = []
    return out


mk, js = [], []
for ci, (g, end) in enumerate(chunks()):
    a = round(g[0]["t"] - .08 + COVER, 3); d = round(end - .02 + COVER - a, 3)
    spans = " ".join(f'<span id="cp{ci}w{j}" class="{"k" if w["key"] else ""}">{re.sub(r"[.,:;]$", "", w["w"])}</span>' for j, w in enumerate(g))
    mk.append(f'<div id="cp{ci}" class="clip cap" data-start="{a}" data-duration="{d}" data-track-index="1">{spans}</div>')
    for j, w in enumerate(g):
        js.append(f'tl.fromTo("#cp{ci}w{j}", {{ opacity: .1, filter: "blur(6px)" }}, {{ opacity: 1, filter: "blur(0px)", duration: .14, ease: "power2.out" }}, {round(w["t"] + COVER - .05, 3)});')
CAPCSS = """
.cap { position: absolute; left: 90px; right: 130px; top: 290px; display: flex; flex-wrap: wrap; justify-content: center; align-content: flex-start; gap: 4px 18px;
  font-family: Nunito; font-weight: 800; font-size: 64px; line-height: 1.18; text-align: center; color: #F4F5F7; text-shadow: 0 4px 24px rgba(0,0,0,.6); }
.cap span { display: inline-block; }
.cap span.k { font-family: 'InstrumentSerif'; font-style: italic; font-weight: 400; font-size: 80px; color: #FFC53D; background: rgba(255,197,61,.13); border: 2px solid rgba(255,197,61,.55); border-radius: 12px; padding: 0 14px 4px; line-height: 1.02; }
"""

# ======================= index.html =======================
hosts = []
for i, s in enumerate(TL["scenes"]):
    st = round(COVER + s["start"], 3); du = round((TOTAL - st) if i == len(TL["scenes"]) - 1 else (s["end"] - s["start"]), 3)
    hosts.append(f'<div id="{s["id"]}" data-composition-id="{s["id"]}" data-composition-src="compositions/{s["id"]}.html" data-start="{st}" data-duration="{du}" data-track-index="0" data-track-kind="graphics" data-width="1080" data-height="1920"></div>')
tr_start = round(COVER + t_in, 3)
hosts.append(f'<div id="tracker" data-composition-id="tracker" data-composition-src="compositions/tracker.html" data-start="{tr_start}" data-duration="{round(TOTAL - tr_start, 3)}" data-track-index="2" data-track-kind="graphics" data-width="1080" data-height="1920"></div>')
audio = [f'<audio id="voz" class="clip" src="assets/voz.wav" data-start="{COVER}" data-track-index="10" data-volume="1"></audio>']
lanes = []  # carril más bajo libre para cada efecto (guía de carriles de HyperFrames)
for i, (st, f, vol, du) in enumerate(sorted(SFX)):
    ln = next((k for k, e in enumerate(lanes) if e <= st), None)
    if ln is None: lanes.append(0); ln = len(lanes) - 1
    lanes[ln] = st + du
    audio.append(f'<audio id="fx{i}" class="clip" src="assets/sfx/{f}" data-start="{st}" data-duration="{du}" data-track-index="{11 + ln}" data-volume="{0.5 * vol:.2f}"></audio>')

COVER_HTML = f"""<div id="cover" class="clip" data-start="0" data-duration="0.62" data-track-index="5" data-layout-allow-occlusion data-layout-ignore style="position:absolute; inset:0; z-index:50">
  <div id="cover-in" style="position:absolute; inset:0; background:#0C0E13">
    <div style="position:absolute; left:40px; top:560px; width:1000px; height:1000px; border-radius:50%; background:radial-gradient(closest-side, #FF3B3070, #FF3B3018 60%, transparent)"></div>
    <div style="position:absolute; left:80px; right:80px; top:300px; text-align:center">
      <div style="font-family:Nunito; font-weight:900; font-size:100px; line-height:1; letter-spacing:-3px; white-space:nowrap; color:#F4F5F7">¿POR QUÉ EL ROJO</div>
      <div style="display:inline-block; margin-top:24px; font-family:'InstrumentSerif'; font-style:italic; font-size:170px; line-height:.95; color:#FFC53D; background:rgba(255,197,61,.13); border:4px solid rgba(255,197,61,.6); border-radius:24px; padding:0 34px 16px; white-space:nowrap">va arriba?</div>
    </div>
    <svg style="position:absolute; left:0; top:0" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>{defs('cv')}{LENS}</defs>
      <g transform="translate(400 760) scale(1.1)">{semaforo('cv', lit=(0,))}</g>
      <path d="M740 820 h 50 v 210 h -50" stroke="#FFC53D" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  </div>
</div>"""

index = f"""<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/gsap.min.js"></script>
    <style>
      {FONTFACE}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #0C0E13; }}
      #main {{ position: relative; width: 100%; height: 100%; overflow: hidden; }}
      #ground {{ position: absolute; inset: 0; background: #0C0E13; }}
      #dots {{ position: absolute; inset: 0; background-image: radial-gradient(rgba(255,255,255,.09) 1.6px, transparent 1.8px); background-size: 36px 36px;
        -webkit-mask-image: radial-gradient(ellipse at 50% 48%, #000 30%, transparent 75%); }}
      #vig {{ position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 46%, transparent 45%, rgba(0,0,0,.65)); }}
      {CAPCSS}
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
      <div id="ground"></div><div id="dots"></div><div id="vig"></div>
      {chr(10).join('      ' + h for h in hosts)}
      {chr(10).join('      ' + m for m in mk)}
      {COVER_HTML}
      {chr(10).join('      ' + a for a in audio)}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      tl.fromTo("#cover-in", {{ opacity: 1 }}, {{ opacity: 0, duration: .25, ease: "power2.inOut" }}, {COVER - .03});
      {chr(10).join('      ' + j for j in js)}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
"""
open(os.path.join(HF, "index.html"), "w", encoding="utf-8").write(index)
print(f"ok: {len(TL['scenes'])} escenas, {len(mk)} frases de subtítulo, {len(SFX)} efectos, {TOTAL}s")
