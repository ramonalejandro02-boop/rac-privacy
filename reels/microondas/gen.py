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




CYAN = "#3FE0FF"; HOT = "#FF7A1A"


# ---------- piezas SVG ----------
def micro(pid, food=True):
    """Microondas de frente, caja 800x480, origen arriba-izquierda. Ventana 40..560 x 40..440."""
    g = [f'<rect x="0" y="0" width="800" height="480" rx="36" fill="url(#{pid}-body)" stroke="#4A505A" stroke-width="3"/>',
         f'<rect x="28" y="28" width="544" height="424" rx="22" fill="#0A0C10" stroke="#5A606A" stroke-width="4"/>',
         f'<rect x="48" y="48" width="504" height="384" rx="14" fill="url(#{pid}-glass)"/>',
         f'<rect x="48" y="48" width="504" height="384" rx="14" fill="url(#{pid}-mesh)" opacity=".5"/>',
         f'<g id="{pid}-in">',
         f'<ellipse cx="300" cy="372" rx="190" ry="34" fill="#DDE3EA" stroke="#9AA3AE" stroke-width="3"/>',
         f'<ellipse cx="300" cy="366" rx="150" ry="22" fill="#F4F6F8"/>']
    if food:
        g.append(f'<path id="{pid}-food" d="M190 366 Q 205 300 260 296 Q 300 270 345 296 Q 400 300 410 366 Z" fill="url(#{pid}-foodg)"/>')
    g.append('</g>')
    g.append('<path d="M70 70 L 170 70 L 70 170 Z" fill="#fff" opacity=".06"/>')
    g.append('<rect x="600" y="40" width="170" height="400" rx="16" fill="#15181E" stroke="#2C313A" stroke-width="2"/>')
    g.append('<rect x="620" y="64" width="130" height="56" rx="8" fill="#06140F"/><text x="685" y="104" text-anchor="middle" font-family="JetBrains Mono" font-weight="800" font-size="34" fill="#3CFFA0">1:30</text>')
    for r in range(3):
        for c in range(3):
            g.append(f'<rect x="{624 + c * 42}" y="{150 + r * 42}" width="34" height="30" rx="7" fill="#2A2F38"/>')
    g.append('<circle cx="685" cy="340" r="46" fill="#2A2F38" stroke="#4A505A" stroke-width="3"/><rect x="681" y="300" width="8" height="26" rx="4" fill="#9AA0AA"/>')
    g.append('<rect x="560" y="180" width="18" height="120" rx="9" fill="#3A3F47"/>')
    return "".join(g)


def mdefs(pid):
    return f'''<linearGradient id="{pid}-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3F48"/><stop offset="1" stop-color="#1A1D23"/></linearGradient>
    <radialGradient id="{pid}-glass" cx=".5" cy=".55" r=".7"><stop offset="0" stop-color="#2A2618"/><stop offset="1" stop-color="#0D0E10"/></radialGradient>
    <pattern id="{pid}-mesh" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.6" fill="#000"/></pattern>
    <linearGradient id="{pid}-foodg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB054"/><stop offset="1" stop-color="#C2541A"/></linearGradient>'''


def molec(x, y, k):
    """Molécula de agua: O rojo + 2 H blancos, centrada en x,y."""
    return (f'<g transform="translate({x} {y})"><g class="mol" id="mol{k}">'
            f'<circle cx="-44" cy="30" r="24" fill="#F4F5F7"/><circle cx="44" cy="30" r="24" fill="#F4F5F7"/>'
            f'<circle cx="0" cy="0" r="42" fill="#FF4D4D"/><circle cx="-12" cy="-12" r="12" fill="#fff" opacity=".35"/>'
            f'<text x="0" y="12" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="34" fill="#fff">O</text></g></g>')


def wave(y, x0, x1, amp=26, per=110, cls=""):
    pts = []; x = x0
    import math
    while x <= x1:
        pts.append(f"{x:.0f},{y + amp * math.sin((x - x0) / per * 2 * math.pi):.1f}"); x += 10
    return f'<polyline class="{cls}" points="{" ".join(pts)}" fill="none" stroke="{CYAN}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'


ARCS = lambda cx, cy, cls, n=3: "".join(
    f'<path class="{cls}" d="M{cx - 40 - i * 45} {cy - 40 - i * 45} A {57 + i * 64} {57 + i * 64} 0 0 0 {cx - 40 - i * 45} {cy + 40 + i * 45}" fill="none" stroke="{CYAN}" stroke-width="7" stroke-linecap="round" opacity="0"/>'
    for i in range(n))

# ======================= ESCENAS =======================
# ---- gancho: comida caliente, plato frío ----
sid = "hook"
V = dict(com=W(sid, "^comida$"), plato=W(sid, "^plato$"), frio=W(sid, "^frio$"), ver=W(sid, "^ver$"), resp=W(sid, "^respuesta$"), end=dur(sid))
MX, MY = 140, 640
steam = "".join(f'<path class="hk-st" d="M{MX + x} {MY + 280} q -18 -30 0 -60 q 18 -30 0 -60" stroke="{HOT}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0"/>' for x in (250, 300, 350))
hwaves = "".join(wave(MY + 120 + i * 70, MX + 70, MX + 530, 16, 90, "hk-w") for i in range(3))
comp("hook", f"""
{glow('hook', HOT)}
<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs>{mdefs('hk')}<clipPath id="hk-clip"><rect x="{MX + 48}" y="{MY + 48}" width="504" height="384" rx="14"/></clipPath></defs>
  <g id="hk-m"><g transform="translate({MX} {MY})">{micro('hk')}</g>
    <g id="hk-steam">{steam}</g>
    <g id="hk-waves" opacity="0" clip-path="url(#hk-clip)">{hwaves}</g></g>
</svg>
<div id="hk-c1" class="chip red" style="left:150px; top:1170px; opacity:0">comida 🔥</div>
<div id="hk-c2" class="chip" style="left:560px; top:1170px; background:{CYAN}; color:#0C0E13; opacity:0">plato ❄ casi frío</div>
<div id="hk-q" class="chip dark" style="left:300px; top:540px; opacity:0">👁 algo invisible</div>
""", """
up("#hk-m", 0);
tl.fromTo("#hook-glow", { opacity: 0 }, { opacity: 1, duration: .5 }, V.com);
tl.fromTo(".hk-st", { opacity: 0, y: 20 }, { opacity: .9, y: 0, duration: .5, stagger: .12, ease: "power2.out" }, V.com);
tl.fromTo(".hk-st", { y: 0 }, { y: -18, duration: .7, ease: "sine.inOut", yoyo: true, repeat: 5, stagger: .12, immediateRender: false }, V.com + .5);
pop("#hk-c1", V.com + .05); pop("#hk-c2", V.frio - .1);
tl.fromTo("#hk-in", { filter: "brightness(1)" }, { filter: "brightness(1.25)", duration: .4 }, V.com);
tl.to("#hk-m", { scale: 1.05, duration: 2, ease: "power2.inOut", transformOrigin: "50% 50%" }, V.resp);
out("#hk-c1", V.ver - .5); out("#hk-c2", V.ver - .5);
tl.fromTo("#hk-waves", { opacity: 0 }, { opacity: 1, duration: .4 }, V.ver - .3);
tl.fromTo(".hk-w", { x: -40 }, { x: 40, duration: .5, ease: "sine.inOut", yoyo: true, repeat: 3, immediateRender: false }, V.ver - .3);
pop("#hk-q", V.ver - .2);
tl.to("#hk-m", { opacity: 0, scale: .7, filter: "blur(6px)", duration: .3, ease: "power3.in", transformOrigin: "50% 50%" }, V.end - .3); out("#hk-q", V.end - .3);
""", V)
scene_sfx(sid, "pop", V["com"] + .05); scene_sfx(sid, "pop", V["frio"] - .1); scene_sfx(sid, "whoosh.short", V["ver"] - .3)

# ---- 1: las ondas rebotan ----
sid = "r1"
V = dict(ant=W(sid, "^antena$"), ondas=W(sid, "^ondas$"), reb=W(sid, "^rebotan$"), par=W(sid, "^paredes$"), inv=W(sid, "^invisibles$"),
         wifi=W(sid, "^wifi$"), miles=W(sid, "^miles$"), fue=W(sid, "^fuertes$"), end=dur(sid))
CX0, CY0, CX1, CY1 = 150, 600, 930, 1080   # cavidad
bounce = f"M820 680 L 210 900 L 560 1040 L 870 760 L 320 640 L 190 980 L 700 1040"
comp("r1", f"""
<div id="r1-all" class="abs" style="inset:0">
{glow('r1', CYAN)}
<div id="r1-tag" class="tag" style="left:130px; top:500px; opacity:0">01 · LAS ONDAS</div>
<svg width="1080" height="1920" viewBox="0 0 1080 1920">
  <g id="r1-cav" opacity="0">
    <rect x="{CX0}" y="{CY0}" width="{CX1 - CX0}" height="{CY1 - CY0}" rx="18" fill="#0F1217" stroke="#9AA3AE" stroke-width="16"/>
    <rect x="{CX0 + 14}" y="{CY0 + 14}" width="{CX1 - CX0 - 28}" height="{CY1 - CY0 - 28}" rx="8" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="2"/>
    <text x="{CX0 + 30}" y="{CY1 + 50}" font-family="JetBrains Mono" font-weight="800" font-size="30" fill="#8B909A">PAREDES DE METAL</text>
  </g>
  <g id="r1-ant" opacity="0"><rect x="770" y="616" width="150" height="74" rx="10" fill="#FFC53D"/><rect x="826" y="690" width="14" height="30" fill="#FFC53D"/>
    <text x="845" y="665" text-anchor="middle" font-family="JetBrains Mono" font-weight="800" font-size="28" fill="#0C0E13">ANTENA</text></g>
  <g id="r1-arcs">{ARCS(800, 700, "r1-a", 3)}</g>
  <path id="r1-b" d="{bounce}" fill="none" stroke="{CYAN}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100 120" stroke-dashoffset="100" style="filter: drop-shadow(0 0 12px {CYAN})"/>
  <g id="r1-hits">{''.join(f'<circle class="r1-h" cx="{x}" cy="{y}" r="18" fill="none" stroke="{CYAN}" stroke-width="5" opacity="0"/>' for x, y in [(210, 900), (560, 1040), (870, 760), (320, 640)])}</g>
</svg>
<div id="r1-bars" class="abs" style="left:150px; width:780px; top:1150px; opacity:0">
  <div style="display:flex; align-items:center; gap:18px; margin-bottom:16px"><div style="width:230px; font-weight:900; font-size:34px">📶 wifi</div>
    <div style="flex:1; height:30px; border-radius:15px; background:#1E222B"><div id="r1-bw" style="width:1.5%; height:100%; border-radius:15px; background:#9AA0AA"></div></div></div>
  <div style="display:flex; align-items:center; gap:18px"><div style="width:230px; font-weight:900; font-size:34px">microondas</div>
    <div style="flex:1; height:30px; border-radius:15px; background:#1E222B"><div id="r1-bm" style="width:100%; height:100%; border-radius:15px; background:linear-gradient(90deg,{CYAN},#FFC53D); transform-origin:0 50%"></div></div></div>
</div>
<div id="r1-x" class="chip acc" style="left:560px; top:1065px; opacity:0">× miles de veces</div>
</div>
""", """
fromX("#r1-tag", .05, -200); tl.fromTo("#r1-glow", { opacity: 0 }, { opacity: .8, duration: .5 }, .1);
up("#r1-cav", .1); pop("#r1-ant", V.ant - .05);
tl.fromTo(".r1-a", { opacity: 0, scale: .6, transformOrigin: "100% 50%" }, { opacity: 1, scale: 1, duration: .35, stagger: .12, ease: "power2.out", transformOrigin: "100% 50%" }, V.ondas - .1);
tl.to(".r1-a", { opacity: .25, duration: .35, stagger: .12, yoyo: true, repeat: 5, ease: "sine.inOut" }, V.ondas + .4);
tl.to("#r1-b", { strokeDashoffset: 0, duration: 1.4, ease: "power1.inOut" }, V.reb - .1);
tl.fromTo(".r1-h", { opacity: 1, scale: .3, transformOrigin: "50% 50%" }, { opacity: 0, scale: 2.2, duration: .5, stagger: .22, ease: "power2.out", transformOrigin: "50% 50%" }, V.reb + .05);
tl.to("#r1-b", { opacity: .35, duration: .5 }, V.inv - .1);
up("#r1-bars", V.wifi - .1);
tl.fromTo("#r1-bm", { scaleX: .015 }, { scaleX: 1, duration: .9, ease: "power3.out", immediateRender: false }, V.miles - .1);
pop("#r1-x", V.fue - .1);
out("#r1-all", V.end - .3);
""", V)
tl_ = [V["reb"] + .05 + i * .22 for i in range(4)]
scene_sfx(sid, "whoosh.short", .05); scene_sfx(sid, "pop", V["ant"] - .05); scene_sfx(sid, "whoosh.long", V["reb"] - .1, .7)
for t in tl_[:3]: scene_sfx(sid, "tick", t, .6)
scene_sfx(sid, "whoosh.short", V["miles"] - .1); scene_sfx(sid, "pop", V["fue"] - .1)

# ---- 2: el agua gira; el plato no ----
sid = "r2"
V = dict(gir=W(sid, "^girar$"), mol=W(sid, "^moleculas$"), agua=W(sid, "^agua$"), seg=W(sid, "^segundo$"), mov=W(sid, "^movimiento$"),
         calor=W(sid, "^calor$"), plato=W(sid, "^plato$"), atr=W(sid, "^atraviesan$"), end=dur(sid))
LX, LY, LR = 540, 860, 300
mols = "".join(molec(x, y, k) for k, (x, y) in enumerate([(430, 770), (650, 800), (520, 960), (700, 990), (380, 960)]))
passes = "".join(f'<path class="r2-pp" d="M{x} 600 V 1240" stroke="{CYAN}" stroke-width="7" stroke-dasharray="18 16" stroke-linecap="round" fill="none" opacity="0"/>' for x in (300, 420, 660, 780))
comp("r2", f"""
<div id="r2-all" class="abs" style="inset:0">
{glow('r2', CYAN)}
<div id="r2-tag" class="tag" style="left:130px; top:500px; opacity:0">02 · EL AGUA</div>
<div id="r2-zoom" class="abs" style="inset:0; opacity:0">
<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs><clipPath id="r2-cl"><circle cx="{LX}" cy="{LY}" r="{LR}"/></clipPath>
  <radialGradient id="r2-bg"><stop offset="0" stop-color="#16202A"/><stop offset="1" stop-color="#0B0F14"/></radialGradient></defs>
  <circle id="r2-disc" cx="{LX}" cy="{LY}" r="{LR}" fill="url(#r2-bg)"/>
  <g clip-path="url(#r2-cl)"><g id="r2-wv">{wave(860, 160, 1100, 60, 220)}</g>{mols}</g>
  <circle id="r2-ring" cx="{LX}" cy="{LY}" r="{LR}" fill="none" stroke="#E6E9EE" stroke-width="18"/>
  <path d="M{LX + 212} {LY + 212} L {LX + 330} {LY + 330}" stroke="#E6E9EE" stroke-width="34" stroke-linecap="round"/>
</svg>
</div>
<div id="r2-cnt" class="chip acc" style="left:270px; top:1250px; opacity:0">miles de millones de giros / s</div>
<div id="r2-heat" class="chip red" style="left:300px; top:1250px; opacity:0">movimiento = <span class="serif" style="font-size:52px">calor</span></div>
<div id="r2-plate" class="abs" style="inset:0; opacity:0">
<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs>{mdefs('r2')}</defs>
  {passes}
  <path id="r2-food" d="M380 930 Q 400 820 470 815 Q 540 780 610 815 Q 690 820 700 930 Z" fill="url(#r2-foodg)"/>
  <path d="M230 930 H 850 Q 830 990 760 1000 H 320 Q 250 990 230 930 Z" fill="#E9EDF2" stroke="#9AA3AE" stroke-width="4"/>
</svg>
</div>
<div id="r2-pc" class="chip" style="left:250px; top:1100px; background:{CYAN}; color:#0C0E13; opacity:0">plato: casi sin agua → lo atraviesan</div>
</div>
""", """
fromX("#r2-tag", .05, -200); tl.fromTo("#r2-glow", { opacity: 0 }, { opacity: .8, duration: .5 }, .1);
tl.fromTo("#r2-zoom", { opacity: 0, scale: .3, transformOrigin: "50% 45%" }, { opacity: 1, scale: 1, duration: .6, ease: "expo.out", transformOrigin: "50% 45%" }, .15);
tl.fromTo("#r2-wv", { x: 0 }, { x: -220, duration: .5, ease: "none", repeat: Math.ceil((V.plato - .3) / .5), immediateRender: false }, .2);
tl.fromTo(".mol", { rotation: -28, transformOrigin: "50% 50%" }, { rotation: 28, duration: .09, ease: "sine.inOut", yoyo: true, repeat: Math.round((V.plato - V.gir) / .09), transformOrigin: "50% 50%", immediateRender: false }, V.gir);
up("#r2-cnt", V.seg - .4); out("#r2-cnt", V.mov - .2);
tl.to("#r2-ring", { stroke: "#FF7A1A", duration: .4 }, V.calor - .2);
tl.to("#r2-disc", { fill: "#3A1A08", duration: .4 }, V.calor - .2);
tl.to("#r2-glow", { opacity: 0, duration: .3 }, V.calor - .2);
up("#r2-heat", V.calor - .1);
out("#r2-zoom", V.plato - .35); out("#r2-heat", V.plato - .35);
up("#r2-plate", V.plato - .1);
tl.fromTo(".r2-pp", { opacity: 0, strokeDashoffset: 0 }, { opacity: 1, duration: .3, stagger: .08 }, V.atr - .4);
tl.to(".r2-pp", { strokeDashoffset: -170, duration: 1.2, ease: "none" }, V.atr - .4);
tl.fromTo("#r2-food", { filter: "brightness(1)" }, { filter: "brightness(1.35)", duration: .4 }, V.atr - .2);
up("#r2-pc", V.atr - .2);
out("#r2-all", V.end - .3);
""", V)
scene_sfx(sid, "whoosh.short", .1); scene_sfx(sid, "pop", V["seg"] - .4); scene_sfx(sid, "land.light", V["calor"] - .1)
scene_sfx(sid, "whoosh.short", V["plato"] - .15); scene_sfx(sid, "pop", V["atr"] - .2)

# ---- 3: puntos calientes y fríos; el plato gira ----
sid = "r3"
V = dict(igual=W(sid, "^igual$"), cal=W(sid, "^calientes$"), fri=W(sid, "^frios$"), gira=W(sid, "^gira$"), rev=W(sid, "^revolver$"),
         mitad=W(sid, "^mitad$"), end=dur(sid))
TX, TY = 540, 880
spots = [(430, 760, "h"), (680, 820, "c"), (560, 1000, "h"), (370, 960, "c"), (660, 1020, "c"), (540, 870, "c")]
comp("r3", f"""
<div id="r3-all" class="abs" style="inset:0">
<div id="r3-tag" class="tag" style="left:130px; top:500px; opacity:0">03 · PUNTOS FRÍOS</div>
<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs>
  <radialGradient id="r3-h"><stop offset="0" stop-color="#FF3D0A" stop-opacity=".9"/><stop offset="1" stop-color="#FF4D1A" stop-opacity="0"/></radialGradient>
  <radialGradient id="r3-c"><stop offset="0" stop-color="#2F8BFF" stop-opacity=".9"/><stop offset="1" stop-color="#2F8BFF" stop-opacity="0"/></radialGradient>
  <radialGradient id="r3-fd" cx=".45" cy=".4"><stop offset="0" stop-color="#FFB054"/><stop offset="1" stop-color="#B8501A"/></radialGradient></defs>
  <g id="r3-tray" opacity="0"><circle cx="{TX}" cy="{TY}" r="330" fill="#11151B" stroke="#3A404A" stroke-width="6"/></g>
  <g id="r3-plate"><g transform="translate({TX} {TY})"><g id="r3-rot">
    <circle r="250" fill="#E9EDF2" stroke="#9AA3AE" stroke-width="5"/><circle r="200" fill="#F6F8FA"/>
    <path d="M-150 -20 Q -120 -140 0 -130 Q 140 -120 150 0 Q 140 130 0 140 Q -150 120 -150 -20 Z" fill="url(#r3-fd)"/>
    <circle cx="-60" cy="-40" r="18" fill="#7FB241"/><circle cx="40" cy="50" r="22" fill="#7FB241"/><circle cx="70" cy="-60" r="14" fill="#D93A2B"/>
    <path d="M0 -250 V -205" stroke="#FFC53D" stroke-width="10" stroke-linecap="round"/></g></g></g>
  <g id="r3-spots">{''.join(f'<circle class="r3-s r3-{k}" cx="{x}" cy="{y}" r="120" fill="url(#r3-{k})" opacity="0"/>' for x, y, k in spots)}</g>
  <path id="r3-arr" d="M{TX + 300} {TY - 120} A 320 320 0 0 1 {TX + 120} {TY + 300}" fill="none" stroke="#FFC53D" stroke-width="10" stroke-linecap="round" opacity="0"/>
</svg>
<div id="r3-ch" class="chip red" style="left:150px; top:600px; opacity:0">🔥 caliente</div>
<div id="r3-cc" class="chip" style="left:700px; top:1180px; background:#2F8BFF; color:#fff; opacity:0">❄ frío</div>
<div id="r3-rv" class="chip acc" style="left:220px; top:1250px; opacity:0">↻ revuelve a la <span class="serif" style="font-size:52px">mitad</span></div>
</div>
""", """
fromX("#r3-tag", .05, -200);
fade("#r3-tray", .1); up("#r3-plate", .15);
tl.fromTo(".r3-h", { opacity: 0, scale: .4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .5, stagger: .12, ease: "back.out(1.6)", transformOrigin: "50% 50%" }, V.cal - .15);
pop("#r3-ch", V.cal);
tl.fromTo(".r3-c", { opacity: 0, scale: .4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .5, stagger: .1, ease: "back.out(1.6)", transformOrigin: "50% 50%" }, V.fri - .15);
pop("#r3-cc", V.fri);
tl.fromTo("#r3-rot", { rotation: 0 }, { rotation: 300, duration: V.end - V.gira, ease: "power1.inOut", svgOrigin: "0 0", immediateRender: false }, V.gira - .1);
tl.fromTo("#r3-arr", { opacity: 0 }, { opacity: 1, duration: .3 }, V.gira - .1);
tl.to(".r3-s", { opacity: .45, duration: .4 }, V.rev - .3); out("#r3-ch", V.rev - .3); out("#r3-cc", V.rev - .3);
up("#r3-rv", V.rev - .1);
out("#r3-all", V.end - .3);
""", V)
scene_sfx(sid, "whoosh.short", .1); scene_sfx(sid, "pop", V["cal"]); scene_sfx(sid, "pop", V["fri"])
scene_sfx(sid, "whoosh.long", V["gira"] - .1, .6); scene_sfx(sid, "pop", V["rev"] - .1)

# ---- cierre: la comida le pasa su calor al plato ----
sid = "cierre"
V = dict(cal=W(sid, "^caliente$"), com=W(sid, "^comida$"), paso=W(sid, "^paso$"), man=W(sid, "^manana$"), end=dur(sid))
arrows = "".join(f'<path class="ci-ar" d="M{x} 860 V 960 m -18 -22 l 18 22 l 18 -22" stroke="{HOT}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>' for x in (440, 540, 640))
comp("cierre", f"""
{glow('ci', HOT)}
<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs>{mdefs('ci')}
  <linearGradient id="ci-hotp" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFB06A"/><stop offset="1" stop-color="#E9EDF2"/></linearGradient></defs>
  <g id="ci-dish">
    <path id="ci-food" d="M380 930 Q 400 820 470 815 Q 540 780 610 815 Q 690 820 700 930 Z" fill="url(#ci-foodg)"/>
    <path d="M230 930 H 850 Q 830 990 760 1000 H 320 Q 250 990 230 930 Z" fill="#E9EDF2" stroke="#9AA3AE" stroke-width="4"/>
    <path id="ci-pl" d="M230 930 H 850 Q 830 990 760 1000 H 320 Q 250 990 230 930 Z" fill="url(#ci-hotp)" opacity="0"/>
    {arrows}
  </g>
</svg>
<div id="ci-c" class="chip acc" style="left:225px; top:1060px; opacity:0">la <span class="serif" style="font-size:52px">comida</span> calienta el plato</div>
<div id="ci-man" class="abs" style="left:0; width:1080px; top:1010px; text-align:center; opacity:0">
  <div class="serif" style="font-size:130px; color:#FFC53D; line-height:1">mañana,</div>
  <div style="font-weight:900; font-size:44px; margin-top:8px">otra cosa que ves todos los días</div></div>
""", """
up("#ci-dish", 0); tl.fromTo("#ci-glow", { opacity: 0 }, { opacity: .9, duration: .5 }, V.cal - .2);
tl.fromTo(".ci-ar", { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: .45, stagger: .15, ease: "power2.out" }, V.com - .1);
tl.to(".ci-ar", { y: 14, duration: .45, yoyo: true, repeat: 3, ease: "sine.inOut" }, V.com + .5);
tl.fromTo("#ci-pl", { opacity: 0 }, { opacity: 1, duration: 1, ease: "power1.inOut" }, V.paso - .2);
up("#ci-c", V.com); out("#ci-c", V.man - .35);
tl.to("#ci-dish", { y: -200, scale: .8, duration: .6, ease: "power2.inOut", transformOrigin: "50% 50%" }, V.man - .4);
up("#ci-man", V.man);
""", V)
scene_sfx(sid, "whoosh.short", .05); scene_sfx(sid, "hit", V["com"])

# ---- rastreador 01/02/03 ----
t_in = S["r1"]["start"] - .05
slots = [("r1", "Ondas"), ("r2", "Agua"), ("r3", "Fríos")]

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
    <div style="position:absolute; left:40px; top:620px; width:1000px; height:1000px; border-radius:50%; background:radial-gradient(closest-side, #3FE0FF55, #3FE0FF14 60%, transparent)"></div>
    <div style="position:absolute; left:80px; right:80px; top:300px; text-align:center">
      <div style="font-family:Nunito; font-weight:900; font-size:92px; line-height:1; letter-spacing:-3px; white-space:nowrap; color:#F4F5F7">¿POR QUÉ EL PLATO</div>
      <div style="display:inline-block; margin-top:24px; font-family:'InstrumentSerif'; font-style:italic; font-size:170px; line-height:.95; color:#FFC53D; background:rgba(255,197,61,.13); border:4px solid rgba(255,197,61,.6); border-radius:24px; padding:0 34px 16px; white-space:nowrap">sale frío?</div>
    </div>
    <svg style="position:absolute; left:0; top:0" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>{mdefs('cv')}</defs>
      <g transform="translate(140 820)">{micro('cv')}</g>
      {''.join(wave(820 + 150 + i * 80, 210, 670, 16, 90) for i in range(3))}
      <path d="M440 1040 q -18 -30 0 -60 q 18 -30 0 -60" stroke="#FF7A1A" stroke-width="8" fill="none" stroke-linecap="round"/>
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
