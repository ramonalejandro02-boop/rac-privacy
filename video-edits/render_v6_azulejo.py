"""Tile hole template trick (Facebook safe zone): voice-over + synced captions + footage call-outs + animated explainer inserts.

usage: python3 -I render3.py OUT.mp4 [--preview u1,u2,...]
"""
import os, sys, json, math, subprocess
import numpy as np, cv2, soundfile as sf, scipy.signal as ss
S = "/tmp/claude-0/-home-user-rac-privacy/75c0bf54-1720-5939-92f1-61063ac8fdf1/scratchpad"
P = f"{S}/v6"
sys.path.insert(0, S)
from lib import (W, H, Image, ImageDraw, ImageFilter, font, text_sprite, paste, glass, with_alpha, grade, VIG,
                 clamp, prog, ease_out_cubic, ease_in_out, ease_out_back, ease_out_expo, lerp, window,
                 ORANGE, WHITE, F_BLACK, F_XB, F_SB)

OUT = sys.argv[1]
_Draw0 = ImageDraw.Draw
def _draw_blend(im, mode=None):
    return _Draw0(im, mode or ("RGBA" if im.mode == "RGBA" else None))
ImageDraw.Draw = _draw_blend   # blend partial-alpha fills instead of overwriting pixels
PREVIEW = [float(x) for x in sys.argv[3].split(",")] if len(sys.argv) > 3 and sys.argv[2] == "--preview" else None
SRC = f"{P}/in/raw.mp4"
SFPS = 30.0
OFPS = 30
LEAD, TAIL = 0.25, 0.35
SR = 48000
SPEED = {"F1": 1.0, "F2": 1.0}
TAB = (560.0, 760.0)        # zoom focus (hopper)
GREEN = (46, 196, 140, 255)
RED = (235, 64, 52, 255)

SCRIPT = json.load(open(f"{P}/script.json"))
TIM = json.load(open(f"{P}/vo/timing.json"))

# ---------------------------------------------------------------- timeline
SEGS, u = [], 0.0
for sc in SCRIPT:
    vd = TIM[sc["id"]]["dur"]
    seg = dict(sc)
    if sc["type"] == "foot":
        sd = sc["src"][1] - sc["src"][0]
        od = max(sd / SPEED[sc["id"]], LEAD + vd + TAIL)
        seg["rate"] = sd / od
    else:
        od = LEAD + vd + 0.6 + (1.3 if sc is SCRIPT[-1] else 0)
    seg["start"], seg["dur"], seg["vo_start"] = u, od, u + LEAD
    seg["words"] = [dict(w, s=w["s"] + u + LEAD, e=w["e"] + u + LEAD) for w in TIM[sc["id"]]["words"]]
    SEGS.append(seg); u += od
TOTAL = u
SEG = {s["id"]: s for s in SEGS}
BOUNDS = [s["start"] for s in SEGS[1:]]
print("total", round(TOTAL, 2), [(s["id"], round(s["start"], 2), round(s["dur"], 2), round(s.get("rate", 1), 2)) for s in SEGS], flush=True)

def norm(w): return "".join(c for c in w.lower() if c.isalnum())
def wt(seg_id, word, nth=0):
    hits = [w["s"] for w in SEG[seg_id]["words"] if norm(w["w"]) == word]
    return hits[nth]
def seg_at(uo): return next(s for s in SEGS[::-1] if uo >= s["start"])

# ---------------------------------------------------------------- captions
CAP_SIZE, CAP_MAXW, CAP_CX, CAP_Y = 62, 740, 490, 1420

def pages_for(seg):
    pages, cur = [], []
    for w in seg["words"]:
        cur.append(w)
        txt = " ".join(x["w"].replace("*", "") for x in cur)
        if len(txt) >= 24 or w["w"].rstrip("*")[-1:] in ",.:…?":
            pages.append(cur); cur = []
    if cur: pages.append(cur)
    out = []
    for i, p in enumerate(pages):
        a = p[0]["s"] - 0.06
        b = pages[i + 1][0]["s"] - 0.06 if i + 1 < len(pages) else p[-1]["e"] + 0.45
        out.append((a, b, p))
    return out

def layout(words):
    f = font(F_XB, CAP_SIZE); space = f.getlength(" ") * 1.35 + 4
    items = [(w["w"].replace("*", ""), "*" in w["w"], f.getlength(w["w"].replace("*", "")), w) for w in words]
    lines, cur, cw = [], [], 0
    for it in items:
        if cur and cw + space + it[2] > CAP_MAXW:
            lines.append((cur, cw)); cur, cw = [], 0
        cw = cw + (space if cur else 0) + it[2]; cur.append(it)
    lines.append((cur, cw))
    out = []
    for li, (ws, lw) in enumerate(lines):
        x = CAP_CX - lw / 2
        for txt, kw, ww, w in ws:
            out.append((txt, kw, x + ww / 2, CAP_Y + li * CAP_SIZE * 1.2, ww, w)); x += ww + space
    return out

PAGE_LAYOUT = [(a, b, layout(p)) for s in SEGS for a, b, p in pages_for(s)]

def draw_captions(cv, uo):
    d = ImageDraw.Draw(cv)
    for a, b, items in PAGE_LAYOUT:
        if not (a <= uo < b): continue
        env = min(prog(uo, a, a + 0.08), 1 - prog(uo, b - 0.08, b)) if b - a > 0.2 else 1
        for idx, (txt, kw, cx, cy, ww, w) in enumerate(items):
            if uo < w["s"] - 0.04: continue
            nxt = items[idx + 1][5]["s"] - 0.04 if idx + 1 < len(items) else w["e"] + 0.15
            p = prog(uo, w["s"] - 0.04, w["s"] + 0.14)
            sc = 0.6 + 0.4 * (ease_out_back(p, 2.2) if p < 1 else 1)
            if w["s"] - 0.04 <= uo < nxt:
                pw = ww * sc / 2 + 16
                d.rounded_rectangle((cx - pw, cy - CAP_SIZE * 0.62, cx + pw, cy + CAP_SIZE * 0.55), 16, fill=with_alpha(ORANGE, env))
                paste(cv, text_sprite(txt, F_XB, CAP_SIZE, fill=WHITE, shadow=False), cx, cy, alpha=env, scale=sc * 1.04, anchor="cm")
            else:
                spr = text_sprite(txt, F_XB, CAP_SIZE, fill=ORANGE if kw else WHITE, stroke=6, stroke_fill=(0, 0, 0, 255))
                paste(cv, spr, cx, cy, alpha=env * clamp(p * 2.5), scale=sc, anchor="cm")

# ---------------------------------------------------------------- shared UI pieces
def pill(cv, x, y, txt, alpha, fill=ORANGE, size=30, anchor="lm", tcol=WHITE):
    if alpha <= 0.01: return
    spr = text_sprite(txt, F_XB, size, fill=tcol, tracking=2, shadow=False)
    bw = spr[0].width - 2 * spr[1]; w = bw + 48; h = size + 34
    x0 = x - {"l": 0, "c": w / 2, "r": w}[anchor[0]]
    glass(cv, (x0, y - h / 2, x0 + w, y + h / 2), r=h / 2, alpha=alpha, fill=fill[:3] + (235,), border=(255, 255, 255, 80))
    paste(cv, spr, x0 + 24, y, alpha=alpha, anchor="lm")

def icon(d, kind, cx, cy, s, col):
    if kind == "check":
        d.line([(cx - s * .45, cy), (cx - s * .12, cy + s * .32), (cx + s * .45, cy - s * .35)], fill=col, width=max(3, int(s * .16)), joint="curve")
    elif kind == "x":
        w = max(3, int(s * .16))
        d.line([(cx - s * .38, cy - s * .38), (cx + s * .38, cy + s * .38)], fill=col, width=w)
        d.line([(cx - s * .38, cy + s * .38), (cx + s * .38, cy - s * .38)], fill=col, width=w)
    elif kind == "warn":
        d.polygon([(cx, cy - s * .48), (cx + s * .52, cy + s * .42), (cx - s * .52, cy + s * .42)], fill=col)
        d.rectangle((cx - s * .05, cy - s * .18, cx + s * .05, cy + s * .14), fill=(20, 24, 30, 255))
        d.ellipse((cx - s * .06, cy + s * .22, cx + s * .06, cy + s * .34), fill=(20, 24, 30, 255))
    elif kind == "layers":
        for k in range(3):
            y = cy + s * .3 - k * s * .28
            d.rounded_rectangle((cx - s * .45, y - s * .1, cx + s * .45, y + s * .1), int(s * .08), fill=col)
    elif kind == "rod":
        d.rounded_rectangle((cx - s * .5, cy - s * .08, cx + s * .5, cy + s * .08), int(s * .08), fill=col)
        d.ellipse((cx + s * .3, cy - s * .2, cx + s * .56, cy + s * .2), fill=(255, 190, 90, 255))
    elif kind == "bolt":
        d.regular_polygon((cx, cy, s * .42), 6, fill=col)
        d.ellipse((cx - s * .16, cy - s * .16, cx + s * .16, cy + s * .16), fill=(20, 24, 30, 255))
    elif kind == "beam":
        d.ellipse((cx - s * .5, cy - s * .3, cx - s * .05, cy + s * .3), fill=col)
        for k in (-1, 0, 1):
            d.line([(cx + s * .02, cy + k * s * .2), (cx + s * .5, cy + k * s * .28)], fill=col, width=max(3, int(s * .1)))

def card(cv, uo, a, b, kicker, title, ic=None, y=210, accent=ORANGE):
    if not (a <= uo <= b): return
    env = window(uo, a, b, 0.25, 0.25)
    e = ease_out_back(prog(uo, a, a + 0.45), 1.4)
    x0 = 84 - (1 - e) * 520
    f = font(F_XB, 46)
    tw = f.getlength(title)
    x1 = x0 + 150 + tw + 50
    glass(cv, (x0, y, x1, y + 150), r=30, alpha=env)
    d = ImageDraw.Draw(cv)
    d.ellipse((x0 + 28, y + 30, x0 + 118, y + 120), fill=with_alpha(accent, env))
    if ic: icon(d, ic, x0 + 73, y + 75, 56, with_alpha(WHITE, env))
    paste(cv, text_sprite(kicker, F_XB, 24, fill=accent, tracking=4, shadow=False), x0 + 145, y + 30, alpha=env)
    paste(cv, text_sprite(title, F_XB, 46, shadow=False), x0 + 145, y + 66, alpha=env)

# ---------------------------------------------------------------- source frames
class Reader:
    def __init__(self):
        self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", SRC, "-vf", "fps=30,scale=1080:1920:flags=lanczos", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        self.idx, self.cur = -1, None
    def get(self, i):
        while self.idx < i:
            buf = self.p.stdout.read(W * H * 3)
            if len(buf) < W * H * 3: break
            self.cur = np.frombuffer(buf, np.uint8).reshape(H, W, 3); self.idx += 1
        return self.cur
def seek_frame(i):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{i / SFPS:.3f}", "-i", SRC, "-vf", "scale=1080:1920:flags=lanczos", "-frames:v", "1", "-f", "rawvideo",
                          "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(H, W, 3)
READER = None
def src_frame(t):
    i = int(t * SFPS)
    return READER.get(i) if READER else seek_frame(i)

# ---------------------------------------------------------------- footage
def punch(uo, tw, hold=2.0):
    return ease_out_expo(prog(uo, tw - 0.05, tw + 0.3)) * (1 - ease_in_out(prog(uo, tw + hold, tw + hold + 0.6)))

def camera(seg, uo):
    x = prog(uo, seg["start"], seg["start"] + seg["dur"])
    z = 1.0 + 0.05 * ease_in_out(x)
    pz = 0.0
    sid = seg["id"]
    z += 0.16 * pz
    cx = lerp(W / 2, TAB[0] + 60, 0.5 + 0.5 * pz); cy = lerp(H / 2, TAB[1], 0.4 + 0.6 * pz)
    cw, ch = W / z, H / z
    cx = clamp(cx, cw / 2, W - cw / 2); cy = clamp(cy, ch / 2, H - ch / 2)
    return z, cx - cw / 2, cy - ch / 2

def apply_cam(img, z, x0, y0):
    M = np.float32([[z, 0, -x0 * z], [0, z, -y0 * z]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

def world_overlay(seg, uo):
    return Image.new("RGBA", (W, H), (0, 0, 0, 0))

def screen_overlay(seg, uo):
    so = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(so)
    sid = seg["id"]; s0, s1 = seg["start"], seg["start"] + seg["dur"]
    if sid == "F1":
        out = prog(uo, s1 - 0.35, s1); oy = -ease_in_out(out) * 60; al = 1 - out
        kp = ease_out_cubic(prog(uo, 0.05, 0.45))
        paste(so, text_sprite("TRUCO DE AZULEJERO", F_XB, 30, fill=ORANGE, tracking=5), 96 - (1 - kp) * 40, 300 + oy, alpha=al * kp)
        d.rectangle((96, 350 + oy, 96 + 90 * kp, 356 + oy), fill=with_alpha(ORANGE, al * kp))
        for i, (txt, col, yy_) in enumerate([("HOYOS", WHITE, 380), ("EXACTOS", ORANGE, 530)]):
            p = ease_out_expo(prog(uo, 0.12 + i * 0.16, 0.75 + i * 0.16))
            paste(so, text_sprite(txt, F_BLACK, 160, fill=col), 88, yy_ + oy + (1 - p) * 80, alpha=al * clamp(p * 1.6))
    if sid == "F2":
        card(so, uo, wt("F2", "diamantada") - 0.15, s1 - 0.1, "SÍ", "Corona diamantada", "check", accent=GREEN, y=300)
        card(so, uo, wt("F2", "concreto") - 0.15, s1 - 0.1, "NO", "Broca para concreto", "x", accent=RED, y=470)
    return so

def comp(base, layer):
    arr = np.asarray(layer).astype(np.float32) / 255
    return base * (1 - arr[..., 3:4]) + arr[..., :3] * arr[..., 3:4]

def render_foot(seg, uo):
    t = seg["src"][0] + (uo - seg["start"]) * seg["rate"]
    world = grade(src_frame(t))
    world = comp(world, world_overlay(seg, uo))
    z, x0, y0 = camera(seg, uo)
    scr = apply_cam(world, z, x0, y0) * VIG
    return comp(scr, screen_overlay(seg, uo))

# ---------------------------------------------------------------- MG scenes
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
BG = np.dstack([lerp(11, 17, yy / H), lerp(18, 28, yy / H), lerp(32, 46, yy / H)]) / 255
BG = np.clip(BG + ((xx % 54 < 3) & (yy % 54 < 3)).astype(np.float32)[..., None] * 0.05, 0, 1).astype(np.float32)
NAVY = (13, 20, 34)

def mg_base(ul):
    cx = W * (0.3 + 0.15 * math.sin(ul * 0.6))
    g = np.exp(-(((xx - cx) / 520) ** 2 + ((yy - H * .45) / 700) ** 2))[..., None]
    return Image.fromarray((np.clip(BG + g * np.array([0.10, 0.06, 0.02], np.float32), 0, 1) * 255).astype(np.uint8)).convert("RGBA")

def mg_title(cv, ul, kicker, lines, y0=300):
    kp = ease_out_cubic(prog(ul, 0.0, 0.4))
    paste(cv, text_sprite(kicker, F_XB, 30, fill=ORANGE, tracking=5, shadow=False), 90 - (1 - kp) * 40, y0, alpha=kp)
    ImageDraw.Draw(cv).rectangle((90, y0 + 48, 90 + 90 * kp, y0 + 54), fill=with_alpha(ORANGE, kp))
    y = y0 + 75
    for i, (txt, col, size) in enumerate(lines):
        p = ease_out_expo(prog(ul, 0.1 + i * 0.12, 0.7 + i * 0.12))
        paste(cv, text_sprite(txt, F_BLACK, size, fill=col), 86, y + (1 - p) * 60, alpha=clamp(p * 1.5))
        y += size

def wl(seg, word, nth=0): return wt(seg["id"], word, nth) - seg["start"]

BROWN = (150, 96, 52)
STEEL = (150, 156, 166)

def rotor_draw(d, cx, cy, r, ang, a, hammers=6, tooth_hl=-1, hl=0.0):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(70, 76, 88, a), outline=STEEL + (a,), width=6)
    d.ellipse((cx - r * .25, cy - r * .25, cx + r * .25, cy + r * .25), fill=STEEL + (a,))
    for k in range(hammers):
        th = ang + k * 2 * math.pi / hammers
        px, py = cx + r * .92 * math.cos(th), cy + r * .92 * math.sin(th)
        col = (255, 122, 26) if k != tooth_hl else tuple(int(lerp(c, h, hl)) for c, h in zip((255, 122, 26), (235, 40, 40)))
        w = r * .16
        pts = [(px + w * math.cos(th + q), py + w * math.sin(th + q)) for q in (0.8, 2.3, 3.9, 5.4)]
        d.polygon(pts, fill=col + (a,))
        d.line([(cx + r * .25 * math.cos(th), cy + r * .25 * math.sin(th)), (px, py)], fill=STEEL + (a,), width=int(r * .08))

def branch(d, x, y, s, a, seed=0):
    d.line([(x, y), (x + 120 * s, y - 8 * s)], fill=BROWN + (a,), width=int(9 * s))
    for k in range(3):
        bx = x + (25 + 30 * k) * s
        d.line([(bx, y - 4 * s), (bx + 26 * s, y - (26 + 6 * ((k + seed) % 2)) * s)], fill=BROWN + (a,), width=int(5 * s))

CARD = (196, 160, 112)
TILE = (238, 232, 220)
WALLC = (120, 116, 110)

def pipe(d, cx, cy, a, r=34):
    d.ellipse((cx - r - 12, cy - r - 12, cx + r + 12, cy + r + 12), fill=(90, 90, 96, a))
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(200, 205, 212, a))
    d.ellipse((cx - r * .55, cy - r * .55, cx + r * .55, cy + r * .55), fill=(40, 44, 52, a))

def mg_template(seg, ul):
    cv = mg_base(ul)
    mg_title(cv, ul, "EL TRUCO", [("PLANTILLA", WHITE, 110), ("DE CARTÓN", ORANGE, 110)])
    d = ImageDraw.Draw(cv)
    tp, tm, tpa, tj = wl(seg, "plantilla"), wl(seg, "marcas"), wl(seg, "pasas"), wl(seg, "junta")
    ent = ease_out_cubic(prog(ul, 0.3, 0.8)); a = int(255 * ent)
    ph2 = ease_in_out(prog(ul, tpa - 0.2, tpa + 0.5))          # 0 = wall, 1 = loose tile
    PX, PY = 500, 860
    if ph2 < 1:
        aw = int(a * (1 - ph2))
        d.rectangle((110, 660, 970, 1330), fill=WALLC + (aw,))
        for k in range(4):
            d.rectangle((110 + k * 216, 1110, 110 + k * 216 + 210, 1330), fill=TILE + (aw,))
        pipe(d, PX, PY, aw); pipe(d, PX + 220, PY + 30, aw)
        sp = ease_out_cubic(prog(ul, tp + 0.4, tp + 1.2))
        if sp > 0:
            top = lerp(1110, 790, sp)
            d.rectangle((PX - 45, top, PX + 45, 1110), fill=CARD + (int(255 * sp * (1 - ph2)),))
            press = prog(ul, tm - 1.0, tm - 0.6) * (1 - prog(ul, tm - 0.6, tm - 0.3))
            if press > 0:
                d.rectangle((PX - 45, top, PX + 45, 1110), outline=(255, 122, 26, int(255 * press)), width=6)
            mk = prog(ul, tm - 0.5, tm - 0.2)
            if mk > 0:
                d.ellipse((PX - 30, PY - 30, PX + 30, PY + 30), outline=(60, 40, 20, int(255 * mk * (1 - ph2))), width=5)
            cm = prog(ul, tm - 0.1, tm + 0.2)
            if cm > 0:
                c = (255, 122, 26, int(255 * cm * (1 - ph2)))
                d.line([(PX - 22, PY), (PX + 22, PY)], fill=c, width=5); d.line([(PX, PY - 22), (PX, PY + 22)], fill=c, width=5)
        pill(cv, 600, 1200, "APOYADA EN EL AZULEJO DE ABAJO", window(ul, tp + 0.6, tm - 0.5, 0.2, 0.2), size=26, fill=(30, 36, 48, 255), anchor="cm")
    if ph2 > 0:
        a2 = int(255 * ph2)
        d.rectangle((150, 690, 930, 1240), fill=TILE + (a2,))
        gap = 26
        d.rectangle((PX - 45, 900, PX + 45, 1240 + gap), fill=CARD + (a2,))
        pc = prog(ul, tpa + 0.4, tpa + 0.8)
        if pc > 0:
            d.ellipse((PX - 32, 940 - 32, PX + 32, 940 + 32), outline=(255, 122, 26, int(255 * pc)), width=6)
            d.line([(PX - 22, 940), (PX + 22, 940)], fill=(255, 122, 26, int(255 * pc)), width=4)
            d.line([(PX, 918), (PX, 962)], fill=(255, 122, 26, int(255 * pc)), width=4)
        jp = ease_out_cubic(prog(ul, tj - 0.3, tj + 0.2))
        if jp > 0:
            d.rectangle((PX - 60, 1240, PX + 60, 1240 + gap), fill=(255, 122, 26, int(200 * jp)))
            pill(cv, PX + 90, 1253, "+ ESPACIO DE JUNTA", jp, size=26)
    return cv

def core_bit(d, cx, cy, ang, a, spin):
    L, R = 230, 40
    def rot(x, y):
        return (cx + x * math.cos(ang) - y * math.sin(ang), cy + x * math.sin(ang) + y * math.cos(ang))
    body = [rot(-R, -L), rot(R, -L), rot(R, 0), rot(-R, 0)]
    d.polygon(body, fill=(170, 176, 186, a))
    for k in range(5):
        y0 = -L + ((k * 46 + spin * 300) % 230)
        d.polygon([rot(-R, y0), rot(R, y0 - 14), rot(R, y0 - 4), rot(-R, y0 + 10)], fill=(120, 126, 136, a))
    for k in range(4):
        x0 = -R + k * 22
        d.polygon([rot(x0, 0), rot(x0 + 16, 0), rot(x0 + 16, 16), rot(x0, 16)], fill=(255, 122, 26, a))
    d.polygon([rot(-14, -L - 90), rot(14, -L - 90), rot(14, -L), rot(-14, -L)], fill=(90, 96, 108, a))

def mg_drill(seg, ul):
    cv = mg_base(ul)
    mg_title(cv, ul, "PERFORAR SIN ROMPER", [("CÓMO", WHITE, 110), ("ARRANCAR", ORANGE, 110)])
    d = ImageDraw.Draw(cv)
    ti, te, tp = wl(seg, "inclinado"), wl(seg, "endereza"), wl(seg, "percusión")
    ent = ease_out_cubic(prog(ul, 0.3, 0.8)); a = int(255 * ent)
    d.rectangle((120, 1150, 960, 1200), fill=TILE + (a,))
    d.rectangle((120, 1200, 960, 1226), fill=(200, 190, 170, a))
    tilt = math.radians(32) * (1 - ease_in_out(prog(ul, te - 0.2, te + 0.5)))
    cx = 540 + 35 * math.sin(tilt); cy = 1150 - 18 + 30 * prog(ul, te + 0.5, seg["dur"])
    gp = prog(ul, ti, te)
    if gp > 0:
        d.arc((540 - 46, 1150 - 14, 540 + 46, 1150 + 14), 0, 180 * gp, fill=(120, 110, 95, a), width=6)
    core_bit(d, cx, cy, tilt, a, ul * 4)
    lab = ("1 · INCLINADO: ABRE RANURA", window(ul, ti - 0.1, te - 0.1, 0.2, 0.2))
    pill(cv, 540, 1300, lab[0], lab[1], size=28, anchor="cm")
    pill(cv, 540, 1300, "2 · DERECHO, VELOCIDAD MEDIA", window(ul, te, tp - 0.15, 0.2, 0.2), size=28, anchor="cm", fill=GREEN)
    xp = ease_out_back(prog(ul, tp - 0.15, tp + 0.2))
    if xp > 0.01:
        glass(cv, (180, 1255, 900, 1350), r=40, alpha=clamp(xp), fill=(60, 16, 16, 220), border=(235, 64, 52, 220))
        d = ImageDraw.Draw(cv)
        d.ellipse((205, 1268, 275, 1338), fill=with_alpha(RED, clamp(xp)))
        icon(d, "x", 240, 1303, 44, with_alpha(WHITE, clamp(xp)))
        paste(cv, text_sprite("SIN MODO PERCUSIÓN", F_XB, 38, shadow=False), 300, 1303, alpha=clamp(xp), anchor="lm")
    return cv

def mg_cool(seg, ul):
    cv = mg_base(ul)
    mg_title(cv, ul, "DOS DETALLES", [("AGUA", WHITE, 110), ("Y HOLGURA", ORANGE, 110)])
    d = ImageDraw.Draw(cv)
    tf, tq, tc = wl(seg, "fría"), wl(seg, "quiebra"), wl(seg, "chapetón")
    e1 = ease_out_cubic(prog(ul, 0.3, 0.8)); a1 = int(255 * e1)
    # top: water cooling
    glass(cv, (90, 640, 990, 960), r=30, alpha=e1)
    d = ImageDraw.Draw(cv)
    core_bit(d, 300, 900, 0.0, a1, ul * 4)
    d.rectangle((150, 900, 450, 930), fill=TILE + (a1,))
    wp = prog(ul, tf - 0.2, tf + 0.2)
    if wp > 0:
        for k in range(14):
            q = ((ul * 2.2 + k / 14) % 1)
            x = lerp(420, 330, q) + 8 * math.sin(k); y = lerp(700, 880, q)
            d.ellipse((x - 7, y - 9, x + 7, y + 9), fill=(79, 168, 255, int(230 * wp)))
    pill(cv, 520, 740, "CON AGUA = FRÍA", clamp(wp), fill=(40, 120, 220, 255))
    qp = prog(ul, tq - 0.1, tq + 0.2)
    if qp > 0:
        paste(cv, text_sprite("Sin agua: se quiebra", F_XB, 34, fill=(255, 140, 130, 255), shadow=False), 520, 830, alpha=qp)
        paste(cv, text_sprite("y se quema el diamante", F_XB, 34, fill=(255, 140, 130, 255), shadow=False), 520, 875, alpha=qp)
    # bottom: oversize hole + escutcheon
    e2 = ease_out_cubic(prog(ul, tq + 0.6, tq + 1.1)); a2 = int(255 * e2)
    if e2 > 0:
        glass(cv, (90, 990, 900, 1340), r=30, alpha=e2)
        d = ImageDraw.Draw(cv)
        cx, cy = 300, 1165
        d.rectangle((140, 1010, 460, 1320), fill=TILE + (a2,))
        d.ellipse((cx - 62, cy - 62, cx + 62, cy + 62), fill=(60, 60, 66, a2))
        pipe(d, cx, cy, a2, r=40)
        d.ellipse((cx - 62, cy - 62, cx + 62, cy + 62), outline=(255, 122, 26, a2), width=4)
        ch = ease_out_back(prog(ul, tc - 0.15, tc + 0.3))
        if ch > 0:
            r = 95 * ch
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(205, 210, 218, 255), outline=(150, 156, 166, 255), width=4)
            pipe(d, cx, cy, 255, r=40)
        paste(cv, text_sprite("Hoyo un poco", F_XB, 36, shadow=False), 500, 1100, alpha=e2)
        paste(cv, text_sprite("más grande", F_XB, 36, fill=ORANGE, shadow=False), 500, 1145, alpha=e2)
        if ch > 0:
            paste(cv, text_sprite("El chapetón", F_XB, 36, shadow=False), 500, 1215, alpha=clamp(ch))
            paste(cv, text_sprite("tapa la orilla", F_XB, 36, fill=GREEN, shadow=False), 500, 1260, alpha=clamp(ch))
    return cv

def mg_recap(seg, ul):
    cv = mg_base(ul)
    mg_title(cv, ul, "RESUMEN", [("3 CLAVES", WHITE, 120)])
    d = ImageDraw.Draw(cv)
    items = [("plantilla", "Plantilla de cartón", "En vez de cinta métrica"), ("diamantada", "Broca diamantada", "Inclinado al inicio, sin percusión"),
             ("agua", "Agua", "Ni azulejo roto ni broca quemada")]
    for k, (w, t1, t2) in enumerate(items):
        t0 = wl(seg, w) - 0.15
        p = ease_out_back(prog(ul, t0, t0 + 0.35), 1.4)
        if p <= 0: continue
        y = 640 + k * 190; al = clamp(p)
        glass(cv, (90 - (1 - al) * 60, y, 990 - (1 - al) * 60, y + 160), r=30, alpha=al)
        d = ImageDraw.Draw(cv)
        d.ellipse((120, y + 35, 210, y + 125), fill=with_alpha(GREEN, al))
        icon(d, "check", 165, y + 80, 56, with_alpha(WHITE, al))
        paste(cv, text_sprite(t1, F_XB, 48, shadow=False), 240, y + 58, alpha=al, anchor="lm")
        paste(cv, text_sprite(t2, F_SB, 30, fill=(205, 212, 222, 255), shadow=False), 240, y + 110, alpha=al, anchor="lm")
    tg = wl(seg, "guarda") - 0.1
    gp = ease_out_expo(prog(ul, tg, tg + 0.45))
    if gp > 0:
        paste(cv, text_sprite("GUÁRDALO", F_BLACK, 130, fill=ORANGE), 540, 1260, alpha=clamp(gp * 2), scale=lerp(1.25, 1, gp), anchor="cm", blur=(1 - gp) * 10)
    return cv

MG = {"template": mg_template, "drill": mg_drill, "cool": mg_cool, "recap": mg_recap}

def render_mg(seg, uo):
    return np.asarray(MG[seg["scene"]](seg, uo - seg["start"]).convert("RGB")).astype(np.float32) / 255

# ---------------------------------------------------------------- frames
WT = 0.18
def whip(img, p, direction):
    img = np.roll(img, int(W * 0.55 * p) * (-1 if direction < 0 else 1), axis=1)
    k = int(1 + 140 * p)
    return cv2.blur(img, (k, 1)) if k > 1 else img

def frame(uo):
    seg = seg_at(uo)
    img = render_foot(seg, uo) if seg["type"] == "foot" else render_mg(seg, uo)
    for b in BOUNDS:
        if b - WT <= uo < b: img = whip(img, prog(uo, b - WT, b) ** 2, -1)
        elif b <= uo < b + WT: img = whip(img, (1 - prog(uo, b, b + WT)) ** 2, +1)
    so = Image.new("RGBA", (W, H), (0, 0, 0, 0)); draw_captions(so, uo)
    img = comp(img, so)
    return (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)

# ---------------------------------------------------------------- audio
def build_audio(path):
    orig = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                                        capture_output=True, check=True).stdout, np.float32)
    n = int(round(TOTAL * SR)); bg = np.zeros(n, np.float32)
    def take(start_s, length, gain):
        seg = np.resize(np.roll(orig, -int(start_s * SR)), length) * gain
        f = min(int(0.04 * SR), length // 2); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
        return seg
    for s in SEGS:
        i0 = int(s["start"] * SR); L = min(int(s["dur"] * SR), n - i0)
        bg[i0:i0 + L] += take(s["src"][0], L, 1.0) if s["type"] == "foot" else take(8.0, L, 0.5)
    bg *= 0.07 / (np.sqrt(np.mean(bg ** 2)) + 1e-9)
    vo = np.zeros(n, np.float32)
    for s in SEGS:
        v, _ = sf.read(f"{P}/vo/{s['id']}.wav", dtype="float32")
        i0 = int(s["vo_start"] * SR); L = min(len(v), n - i0); vo[i0:i0 + L] += v[:L]
    k = int(0.25 * SR)
    env = np.convolve((np.abs(vo) > 0.02).astype(np.float32), np.ones(k) / k, mode="same")
    env = np.convolve(np.clip(env * 3, 0, 1), np.ones(k) / k, mode="same")
    sos = ss.butter(2, [400, 5000], btype="band", fs=SR, output="sos")
    wh = np.zeros(n, np.float32); rng = np.random.default_rng(3)
    for b in BOUNDS:
        L = int(0.5 * SR); i0 = int((b - 0.3) * SR)
        seg = ss.sosfilt(sos, rng.standard_normal(L)).astype(np.float32) * np.sin(np.linspace(0, np.pi, L)) ** 3
        seg *= 0.10 / (np.abs(seg).max() + 1e-9); wh[i0:i0 + L] += seg[:max(0, min(L, n - i0))]
    mix = bg * (1.0 - 0.62 * env) + vo * 0.95 + wh
    fo = int(0.6 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
    sf.write(path, np.clip(mix, -1, 1), SR)

if PREVIEW:
    for uo in PREVIEW:
        Image.fromarray(frame(uo)).save(f"{OUT}_{uo:05.2f}.jpg", quality=88)
    sys.exit()

READER = Reader()
wav = OUT + ".mix.wav"; build_audio(wav)
NF = int(round(TOTAL * OFPS))
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(OFPS), "-i", "-",
                        "-i", wav, "-map", "0:v", "-map", "1:a", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9",
                        "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high",
                        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest", OUT], stdin=subprocess.PIPE)
for j in range(NF):
    enc.stdin.write(frame(j / OFPS).tobytes())
    if j % 150 == 0: print("frame", j, "/", NF, flush=True)
enc.stdin.close(); enc.wait()
print("done", OUT)
