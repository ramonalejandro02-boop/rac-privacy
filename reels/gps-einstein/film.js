// ¿Cómo sabe tu celular dónde estás?: pure function of time. window.seek(t) paints frame t.
// Timed in SECONDS against the voice-over word timeline (audio/vo/timeline.json); the music grid is
// 120 bpm from 0, so beat = 2 * seconds (HITS are written as T(s)).
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, spring, SPRING, wobble, font, fill, rrect, mulberry32, TAU } = M;

const C = {
  sky0: '#0B1736', sky1: '#22407C', moon: '#F4EFD8',
  wall: '#E8B38E', wallB: '#D99B78', wallC: '#EFC6A0', shade: '#B97C5E', door: '#6E432B',
  winLit: '#FFD98A', winDark: '#1D3466', street: '#262C3B', walk: '#4E5568', curb: '#6A7186',
  cyan: '#3DF2FF', yellow: '#FFC83D', red: '#FF4D5E', green: '#3DFF9A', white: '#F4F6FB',
  card: 'rgba(9,16,34,0.92)', cardEdge: '#2C3E70', ink: '#0A0F1E',
  skin: '#C98B62', hair: '#2A1C16', jacket: '#1FA39A', jeans: '#3A3F63',
  ocean: '#1C5CC0', land: '#3DAF6A', map: '#1A2235', block: '#2C3854', road: '#3C4868',
};
const DISPLAY = 'Display', UI = 'UI';
const T = (s) => s * 2; // seconds -> beats on the 120 bpm grid

// ------------------------------------------------------------------ helpers
const pop = (t, t0, cfg = SPRING.bouncy) => (t < t0 ? 0 : spring(t - t0, cfg));
const ease = (t, a, b, f = E.inOutCubic) => f(prog(t, a, b));
const rnd = (seed) => mulberry32(seed);
const STARS = (() => { const r = rnd(7); return Array.from({ length: 90 }, () => [r() * W, r() * 1150, r() * 2.2 + 0.6, r() * TAU]); })();

function glow(ctx, color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
function noGlow(ctx) { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }

function sky(ctx, t, y0 = 0, h = H) {
  const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
  g.addColorStop(0, C.sky0); g.addColorStop(1, C.sky1);
  ctx.fillStyle = g; ctx.fillRect(0, y0, W, h);
  for (const [x, y, r, ph] of STARS) {
    if (y > h * 0.75) continue;
    ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 1.7 + ph);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y0 + y, r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y, r) {
  glow(ctx, 'rgba(255,250,220,0.8)', 60);
  ctx.fillStyle = C.moon; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); noGlow(ctx);
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  [[-0.3, -0.2, 0.22], [0.25, 0.2, 0.16], [0.1, -0.4, 0.1]].forEach(([a, b, c]) => { ctx.beginPath(); ctx.arc(x + a * r, y + b * r, c * r, 0, TAU); ctx.fill(); });
}

// label: lines of segments [[text, key?], ...]; black box, white text, yellow keywords (reference style)
function label(ctx, lines, cx, cy, p, size = 64, opts = {}) {
  if (p <= 0.001) return;
  const f = font(size, 800, opts.face || DISPLAY);
  ctx.font = f;
  const lh = size * 1.12;
  const widths = lines.map((segs) => segs.reduce((a, [s]) => a + ctx.measureText(s).width, 0));
  const bw = Math.max(...widths) + size * 0.7, bh = lh * lines.length + size * 0.36;
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(p, p); ctx.rotate((1 - Math.min(1, p)) * -0.06);
  rrect(ctx, -bw / 2, -bh / 2, bw, bh, size * 0.18);
  ctx.fillStyle = opts.bg || 'rgba(6,8,14,0.94)'; ctx.fill();
  if (opts.edge) { ctx.strokeStyle = opts.edge; ctx.lineWidth = 4; ctx.stroke(); }
  ctx.textBaseline = 'middle';
  lines.forEach((segs, i) => {
    let x = -widths[i] / 2;
    const y = -bh / 2 + size * 0.18 + lh * (i + 0.5) + size * 0.04;
    for (const [s, key] of segs) {
      ctx.fillStyle = key === true ? C.yellow : key || C.white;
      ctx.fillText(s, x, y); x += ctx.measureText(s).width;
    }
  });
  ctx.restore();
}

function card(ctx, x, y, w, h, p = 1, edge = C.cardEdge) {
  if (p <= 0) return;
  ctx.save();
  ctx.globalAlpha = clamp(p * 1.5);
  const s = lerp(0.85, 1, E.outBack(clamp(p), 1.6));
  ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  rrect(ctx, x, y, w, h, 34); ctx.fillStyle = C.card; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = edge; ctx.stroke();
  ctx.restore();
}

function chip(ctx, txt, x, y, p, color = C.cyan, size = 40) {
  if (p <= 0.001) return;
  ctx.save(); ctx.font = font(size, 700, UI);
  const w = ctx.measureText(txt).width + size * 1.0, h = size * 1.6;
  ctx.translate(x, y); ctx.scale(p, p);
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = 'rgba(6,10,22,0.92)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = color; ctx.stroke();
  ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  ctx.fillText(txt, 0, size * 0.05);
  ctx.restore();
}

function stopwatch(ctx, x, y, r, frac, txt, color = C.white, p = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
  ctx.lineWidth = r * 0.09; ctx.strokeStyle = color;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  rrect(ctx, -r * 0.14, -r * 1.32, r * 0.28, r * 0.2, 4); ctx.fillStyle = color; ctx.fill();
  ctx.fillRect(-r * 0.05, -r * 1.14, r * 0.1, r * 0.14);
  ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.86, -Math.PI / 2, -Math.PI / 2 + TAU * (frac % 1)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.fillRect(Math.cos(a) * r * 0.78 - 2, Math.sin(a) * r * 0.78 - 2, 4, 4); }
  const a = -Math.PI / 2 + TAU * frac;
  ctx.lineWidth = r * 0.06; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); ctx.stroke();
  if (txt) { ctx.font = font(Math.max(30, r * 0.32), 700, UI); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(txt, 0, r * 1.38); }
  ctx.restore();
}

// a glowing signal along a quadratic arc, drawn up to `p`, with a bright travelling pulse
function signal(ctx, x0, y0, cx, cy, x1, y1, p, t, color = C.cyan, width = 8) {
  if (p <= 0) return;
  const pt = (s) => [(1 - s) ** 2 * x0 + 2 * (1 - s) * s * cx + s * s * x1, (1 - s) ** 2 * y0 + 2 * (1 - s) * s * cy + s * s * y1];
  ctx.save(); ctx.lineCap = 'round';
  glow(ctx, color, 30); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.globalAlpha = 0.85;
  ctx.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = pt((i / 40) * p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  ctx.globalAlpha = 1; ctx.strokeStyle = '#E8FEFF'; ctx.lineWidth = width * 0.35;
  ctx.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = pt((i / 40) * p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  const [hx, hy] = pt(p); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx, hy, width * 1.3, 0, TAU); ctx.fill();
  // pulses running along the finished part
  for (let k = 0; k < 3; k++) {
    const s = ((t * 0.9 + k / 3) % 1) * p; const [px, py] = pt(s);
    ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(px, py, width * 0.9, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function rings(ctx, x, y, t, t0, maxR = 260, color = C.cyan, n = 3) {
  if (t < t0) return;
  ctx.save(); ctx.strokeStyle = color; glow(ctx, color, 18);
  for (let k = 0; k < n; k++) {
    const ph = ((t - t0) * 0.8 + k / n) % 1;
    ctx.globalAlpha = (1 - ph) * clamp((t - t0) * 3); ctx.lineWidth = 6 * (1 - ph) + 1;
    ctx.beginPath(); ctx.arc(x, y, 20 + ph * maxR, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}

function magnifier(ctx, x, y, r, p, inner) {
  if (p <= 0.001) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(p, p);
  glow(ctx, 'rgba(0,0,0,0.5)', 40);
  ctx.beginPath(); ctx.arc(0, 0, r + 12, 0, TAU); ctx.fillStyle = '#E9ECF4'; ctx.fill(); noGlow(ctx);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ctx.translate(-r, -r); inner(ctx, 2 * r);
  ctx.restore();
}

function pin(ctx, x, y, s, color = C.red, p = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * p, s * p);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 4, 18, 6, 0, 0, TAU); ctx.fill();
  glow(ctx, color, 20); ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-8, -18, -30, -34, -30, -56); ctx.arc(0, -56, 30, Math.PI, 0); ctx.bezierCurveTo(30, -34, 8, -18, 0, 0); ctx.fill();
  noGlow(ctx); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -56, 12, 0, TAU); ctx.fill();
  ctx.restore();
}

// top-down city map in a box (x,y,w,h), world offset ox,oy, scale z
function cityMap(ctx, x, y, w, h, ox = 0, oy = 0, z = 1) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = C.map; ctx.fillRect(x, y, w, h);
  const cell = 150 * z, gap = 34 * z;
  const i0 = Math.floor((ox - w / 2 / z) / 150) - 1, i1 = Math.ceil((ox + w / 2 / z) / 150) + 1;
  const j0 = Math.floor((oy - h / 2 / z) / 150) - 1, j1 = Math.ceil((oy + h / 2 / z) / 150) + 1;
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const bx = x + w / 2 + (i * 150 - ox) * z, by = y + h / 2 + (j * 150 - oy) * z;
    const hsh = M.hash01(i * 31 + j * 17, 5);
    rrect(ctx, bx + gap / 2, by + gap / 2, cell - gap, cell - gap, 10 * z);
    ctx.fillStyle = hsh < 0.12 ? '#25563F' : hsh < 0.2 ? '#1F3D6B' : C.block; ctx.fill();
  }
  // a main avenue
  ctx.strokeStyle = C.road; ctx.lineWidth = 30 * z;
  ctx.beginPath(); ctx.moveTo(x, y + h / 2 + (-45 - oy) * z + 600 * z); ctx.lineTo(x + w, y + h / 2 + (-45 - oy) * z - 300 * z); ctx.stroke();
  ctx.restore();
}

function satellite(ctx, x, y, s, rot = 0, lit = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // panels
  for (const d of [-1, 1]) {
    ctx.fillStyle = '#1E4FA8'; rrect(ctx, d > 0 ? 34 : -114, -22, 80, 44, 4); ctx.fill();
    ctx.strokeStyle = '#7FB2FF'; ctx.lineWidth = 2;
    for (let k = 1; k < 4; k++) { const px = (d > 0 ? 34 : -114) + k * 20; ctx.beginPath(); ctx.moveTo(px, -22); ctx.lineTo(px, 22); ctx.stroke(); }
    ctx.fillStyle = '#9AA3B8'; ctx.fillRect(d > 0 ? 22 : -34, -3, 12, 6);
  }
  ctx.fillStyle = '#E2B651'; rrect(ctx, -24, -30, 48, 60, 6); ctx.fill();
  ctx.fillStyle = '#C08F2F'; ctx.fillRect(-24, 8, 48, 6);
  ctx.fillStyle = '#D7DCE6'; ctx.beginPath(); ctx.arc(0, 40, 13, 0, Math.PI); ctx.fill();
  if (lit > 0) { glow(ctx, C.cyan, 25); ctx.fillStyle = C.cyan; ctx.globalAlpha = lit; ctx.beginPath(); ctx.arc(0, -8, 8, 0, TAU); ctx.fill(); }
  ctx.restore();
}

function earth(ctx, cx, cy, R, t) {
  ctx.save();
  glow(ctx, 'rgba(80,200,255,0.9)', 90);
  ctx.fillStyle = C.ocean; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill(); noGlow(ctx);
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
  const r = rnd(11);
  for (let k = 0; k < 16; k++) {
    const a = r() * TAU + t * 0.02, d = r() * R * 0.95;
    const bx = cx + Math.cos(a) * d, by = cy + Math.sin(a) * d;
    ctx.fillStyle = C.land; ctx.beginPath(); ctx.ellipse(bx, by, R * (0.08 + r() * 0.12), R * (0.05 + r() * 0.08), r() * 3, 0, TAU); ctx.fill();
  }
  const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.2, cx, cy, R);
  g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(0,0,30,0.35)');
  ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ctx.restore();
}

function person(ctx, x, y, s, t, opts = {}) {
  // standing, facing right, phone raised in front of the face; y = feet
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const breathe = Math.sin(t * 2.2) * 2;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 70, 14, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = C.jeans; rrect(ctx, -30, -250, 26, 250, 12); ctx.fill(); rrect(ctx, 2, -250, 26, 250, 12); ctx.fill();
  ctx.fillStyle = '#E9E3D8'; rrect(ctx, -36, -16, 36, 16, 6); ctx.fill(); rrect(ctx, 0, -16, 40, 16, 6); ctx.fill();
  ctx.fillStyle = C.jacket; rrect(ctx, -44, -470 + breathe, 92, 240, 34); ctx.fill();
  ctx.fillStyle = '#178A82'; rrect(ctx, -44, -300 + breathe, 92, 22, 8); ctx.fill();
  // bag strap + bag
  ctx.strokeStyle = '#5A3524'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(30, -455 + breathe); ctx.lineTo(-40, -290 + breathe); ctx.stroke();
  ctx.fillStyle = '#7A4A2E'; rrect(ctx, -70, -300 + breathe, 56, 60, 10); ctx.fill();
  // head
  ctx.fillStyle = C.skin; rrect(ctx, -12, -500 + breathe, 26, 40, 8); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -545 + breathe, 46, 0, TAU); ctx.fill();
  ctx.fillStyle = C.hair; ctx.beginPath(); ctx.arc(-4, -556 + breathe, 48, Math.PI * 0.95, Math.PI * 2.08); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-52, -530 + breathe, 16, 34, 0.3, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(30, -548 + breathe, 4.5, 0, TAU); ctx.fill();
  // arm to phone
  ctx.strokeStyle = C.jacket; ctx.lineWidth = 30; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(20, -440 + breathe); ctx.lineTo(60, -350 + breathe); ctx.lineTo(96, -430 + breathe); ctx.stroke();
  ctx.fillStyle = C.skin; ctx.beginPath(); ctx.arc(100, -438 + breathe, 15, 0, TAU); ctx.fill();
  // phone with glowing screen
  ctx.save(); ctx.translate(104, -468 + breathe); ctx.rotate(-0.25);
  ctx.fillStyle = '#11151F'; rrect(ctx, -17, -32, 34, 62, 7); ctx.fill();
  glow(ctx, C.cyan, 30); ctx.fillStyle = opts.screen || '#7FE9FF'; rrect(ctx, -13, -27, 26, 52, 4); ctx.fill();
  ctx.restore();
  ctx.restore();
}

// Latin night street in world coords, drawn with a camera (cx, cy = world point at screen centre, z = zoom)
function street(ctx, t, cx = 540, cy = 960, z = 1) {
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy);
  sky(ctx, t, -400, 1700);
  moon(ctx, 860, 210, 46);
  // back row of houses
  const r = rnd(3);
  for (let i = -2; i < 9; i++) {
    const bx = i * 170 - 40, bh = 230 + r() * 160, by = 960 - bh;
    ctx.fillStyle = i % 2 ? '#C99A86' : '#B9897A'; ctx.fillRect(bx, by, 175, bh);
    ctx.fillStyle = r() < 0.5 ? '#FFE3A1' : '#2B4378'; ctx.fillRect(bx + 50, by + 50, 40, 46);
    ctx.fillStyle = '#5B6477'; ctx.fillRect(bx + 110, by - 46, 44, 46); // tinaco
    ctx.beginPath(); ctx.ellipse(bx + 132, by - 46, 22, 7, 0, 0, TAU); ctx.fill();
  }
  // front houses
  const cols = [C.wall, C.wallC, C.wallB, C.wall, C.wallC];
  for (let i = -1; i < 6; i++) {
    const bx = i * 260 - 60, by = 860;
    ctx.fillStyle = cols[(i + 5) % 5]; ctx.fillRect(bx, by, 262, 500);
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(bx, by, 262, 22);
    ctx.fillStyle = C.door; ctx.fillRect(bx + 150, by + 300, 76, 200);
    ctx.fillStyle = '#FFE7A8'; glow(ctx, '#FFD27A', 40); ctx.beginPath(); ctx.arc(bx + 188, by + 280, 9, 0, TAU); ctx.fill(); noGlow(ctx);
    const lit = M.hash01(i + 9, 2) < 0.6;
    ctx.fillStyle = lit ? C.winLit : C.winDark; ctx.fillRect(bx + 30, by + 300, 96, 110);
    ctx.strokeStyle = '#3B2B26'; ctx.lineWidth = 6;
    for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(bx + 30 + k * 19, by + 300); ctx.lineTo(bx + 30 + k * 19, by + 410); ctx.stroke(); }
    ctx.fillStyle = C.winDark; ctx.fillRect(bx + 60, by + 80, 130, 120);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(bx + 60, by + 80, 130, 10);
  }
  // papel picado + cables
  ctx.strokeStyle = '#1A1A22'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-100, 700); ctx.quadraticCurveTo(540, 800, 1200, 690); ctx.stroke();
  const flags = ['#FF4D7A', '#FFC83D', '#3DF2A0', '#5AA0FF', '#FF7A3D'];
  for (let k = 0; k < 14; k++) {
    const s = k / 13, fx = lerp(-100, 1200, s), fy = (1 - s) ** 2 * 700 + 2 * (1 - s) * s * 800 + s * s * 690;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(Math.sin(t * 2 + k) * 0.08);
    ctx.fillStyle = flags[k % 5]; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.lineTo(18, 34); ctx.lineTo(0, 26); ctx.lineTo(-18, 34); ctx.fill(); ctx.restore();
  }
  // sidewalk + street
  ctx.fillStyle = C.walk; ctx.fillRect(-400, 1360, 1900, 70);
  ctx.fillStyle = C.curb; ctx.fillRect(-400, 1420, 1900, 16);
  ctx.fillStyle = C.street; ctx.fillRect(-400, 1436, 1900, 800);
    // street lamp
  ctx.fillStyle = '#2A2F3D'; ctx.fillRect(760, 640, 16, 730);
  ctx.fillRect(700, 640, 76, 12);
  glow(ctx, '#FFE7A0', 80); ctx.fillStyle = '#FFF1C4'; ctx.beginPath(); ctx.ellipse(704, 660, 26, 12, 0, 0, TAU); ctx.fill(); noGlow(ctx);
  const lg = ctx.createRadialGradient(704, 1300, 20, 704, 1300, 380); lg.addColorStop(0, 'rgba(255,230,160,0.28)'); lg.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = lg; ctx.fillRect(300, 900, 800, 700);
  // tree
  ctx.fillStyle = '#5A3A24'; ctx.fillRect(1000, 1100, 26, 270);
  ctx.fillStyle = '#2F8A4E'; [[1013, 1060, 110], [950, 1110, 80], [1080, 1110, 80], [1010, 980, 80]].forEach(([a, b, c]) => { ctx.beginPath(); ctx.arc(a, b, c, 0, TAU); ctx.fill(); });
  ctx.fillStyle = '#3BA35E'; [[990, 1030, 40], [1050, 1090, 34], [960, 1120, 28]].forEach(([a, b, c]) => { ctx.beginPath(); ctx.arc(a, b, c, 0, TAU); ctx.fill(); });
  // cat on the wall (tail swings)
  ctx.save(); ctx.translate(320, 860); ctx.fillStyle = '#16161C';
  ctx.beginPath(); ctx.ellipse(0, -18, 26, 16, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(24, -34, 12, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(16, -44); ctx.lineTo(20, -56); ctx.lineTo(26, -44); ctx.moveTo(26, -44); ctx.lineTo(32, -56); ctx.lineTo(34, -42); ctx.fill();
  ctx.strokeStyle = '#16161C'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-24, -16); ctx.quadraticCurveTo(-50, -20 + Math.sin(t * 2.5) * 14, -48, -50); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// phone screen content: mini map + pin (screen space box)
function phoneMap(ctx, x, y, w, h, t, pinDX = 0, extra = null) {
  cityMap(ctx, x, y, w, h, 40 + t * 2, 30, 0.55);
  const px = x + w / 2 + pinDX, py = y + h / 2 + 30;
  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = C.cyan; ctx.beginPath(); ctx.arc(x + w / 2, py - 10, 60 + 8 * Math.sin(t * 4), 0, TAU); ctx.fill(); ctx.restore();
  pin(ctx, px, py, 1.1, C.red);
  if (extra) extra(ctx);
}

// ------------------------------------------------------------------ scenes
// A. hook 0 - 8.8
function sceneHook(ctx, t) {
  const z = lerp(1.0, 1.12, ease(t, 0, 9, E.inOutSine));
  street(ctx, t, 540, 1000, z);
  // person on the sidewalk (screen space under the same camera)
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-540, -1000);
  person(ctx, 380, 1400, 1.25, t);
  // cyan "where am I" ripple from the phone
  rings(ctx, 380 + 130, 1400 - 585, t, 0.6, 160);
  ctx.restore();
  // magnifier on the phone screen: map + pin
  const mp = pop(t, 0.9, SPRING.gentle);
  const drift = ease(t, 6.2, 8.2, E.inOutCubic) * 300;
  magnifier(ctx, 700, 880, 230, mp, (c, d) => {
    phoneMap(c, 0, 0, d, d, t, drift);
    if (t > 6.2) { // dashed true-vs-wrong line + ghost
      c.save(); c.setLineDash([14, 12]); c.strokeStyle = C.red; c.lineWidth = 6; c.beginPath(); c.moveTo(d / 2, d / 2 + 2); c.lineTo(d / 2 + drift, d / 2 + 2); c.stroke(); c.restore();
      c.globalAlpha = 0.5; pin(c, d / 2, d / 2 + 30, 0.9, C.white); c.globalAlpha = 1;
    }
  });
  // icons: no wifi / no saldo
  const n1 = pop(t, 2.6), n2 = pop(t, 3.3);
  noSignal(ctx, 620, 560, n1, 'wifi');
  noSignal(ctx, 800, 560, n2, 'saldo');
  // title (reference: black box, yellow keyword) 0 - 3.6
  const tp = t < 3.6 ? pop(t, 0.05, SPRING.snappy) : 1 - ease(t, 3.6, 3.9, E.inBack);
  label(ctx, [[['Así te encuentra']], [['el GPS '], ['sin internet', true]]], W / 2, 360, tp, 74);
  label(ctx, [[['¿Y '], ['Einstein', true], ['?']]], W / 2, 400, t < 8.5 ? pop(t, 4.85) * (t > 6.6 ? 1 - ease(t, 6.6, 6.8) : 1) : 0, 80);
  chip(ctx, '+10 km cada día', 700, 1180, pop(t, 6.8) * (1 - ease(t, 8.4, 8.6)), C.red, 44);
}

function noSignal(ctx, x, y, p, kind) {
  if (p <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
  ctx.beginPath(); ctx.arc(0, 0, 66, 0, TAU); ctx.fillStyle = 'rgba(6,8,14,0.92)'; ctx.fill();
  ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.lineCap = 'round';
  if (kind === 'wifi') {
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(0, 22, 14 + k * 16, -Math.PI * 0.78, -Math.PI * 0.22); ctx.stroke(); }
    ctx.fillStyle = C.white; ctx.beginPath(); ctx.arc(0, 24, 6, 0, TAU); ctx.fill();
  } else {
    ctx.font = font(46, 800, DISPLAY); ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$0', 0, 3);
  }
  ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(40, 40); ctx.stroke();
  ctx.restore();
}

// orbit layout shared by B and F
const ORB = { cx: 540, cy: 2150, R: 820 };
function orbitPos(i, t, rx = 1150, ry = 560, speed = 0.05) {
  const a = -Math.PI / 2 + (i / 8 - 0.5) * 1.9 + Math.sin(t * speed + i) * 0.04 + t * speed * 0.3;
  return [ORB.cx + Math.cos(a) * rx, ORB.cy - 1000 + Math.sin(a) * ry * 0.9 + 200 - Math.abs(Math.cos(a)) * 120];
}

// B. satellites 8.8 - 21
function sceneSats(ctx, t) {
  sky(ctx, t);
  ctx.fillStyle = 'rgba(5,8,20,0.55)'; ctx.fillRect(0, 0, W, H);
  earth(ctx, ORB.cx, ORB.cy, ORB.R + 300, t);
  // orbit ellipse
  ctx.save(); ctx.strokeStyle = 'rgba(160,200,255,0.35)'; ctx.lineWidth = 3; ctx.setLineDash([10, 14]);
  ctx.beginPath(); ctx.ellipse(ORB.cx, 860, 760, 300, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(ORB.cx, 980, 900, 420, 0.12, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.restore();
  const sats = satList(t);
  sats.forEach(([x, y, s, i]) => {
    const k = pop(t, 8.75 + i * 0.15, SPRING.bouncy);
    satellite(ctx, x, y, s * k, Math.sin(t * 0.7 + i) * 0.2, t > 14.8 ? 1 : 0);
    if (t > 14.8) rings(ctx, x, y, t + i * 0.37, 14.8 + i * 0.12, 150);
  });
  // 20 000 km dimension
  const dp = ease(t, 9.3, 10.1, E.outCubic);
  if (dp > 0) {
    const x = 170, y0 = 1370, y1 = lerp(y0, 760, dp);
    ctx.save(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 20, y0); ctx.lineTo(x + 20, y0); ctx.moveTo(x - 20, y1); ctx.lineTo(x + 20, y1); ctx.stroke(); ctx.restore();
    chip(ctx, '20 000 km', x + 150, (y0 + y1) / 2, pop(t, 9.6), C.yellow, 40);
  }
  chip(ctx, '+30 satélites GPS', W / 2, 400, pop(t, 11.2) * (1 - ease(t, 13.0, 13.2)), C.cyan, 56);
  label(ctx, [[['No te '], ['rastrean', true]]], W / 2, 400, t > 13.1 ? pop(t, 13.15) * (1 - ease(t, 14.6, 14.85)) : 0, 80);
  label(ctx, [[['Solo '], ['repiten', true]]], W / 2, 400, t > 14.85 ? pop(t, 14.9) * (1 - ease(t, 17.6, 17.85)) : 0, 80);
  // message bubble from the centre satellite
  const bp = pop(t, 17.85, SPRING.snappy);
  if (bp > 0) {
    const [sx, sy] = sats[3];
    ctx.save(); ctx.translate(sx, sy + 120); ctx.scale(bp, bp);
    rrect(ctx, -390, 0, 780, 220, 30); ctx.fillStyle = 'rgba(6,10,22,0.95)'; ctx.fill(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-26, 2); ctx.lineTo(0, -30); ctx.lineTo(26, 2); ctx.fill();
    ctx.textAlign = 'center'; ctx.fillStyle = C.white; ctx.font = font(44, 700, UI); ctx.fillText('"Soy el satélite 07"', 0, 80);
    if (t > 19.2) { ctx.fillStyle = C.cyan; ctx.font = font(48, 700, UI); ctx.fillText(clock(t, 21 * 3600 + 4 * 60 + 7), 0, 166); }
    ctx.restore();
  }
}
function satList(t) {
  const P = [[140, 980, 0.8], [300, 770, 0.9], [470, 640, 1.0], [560, 560, 1.15], [760, 650, 1.0], [930, 780, 0.9], [1010, 1000, 0.75], [230, 1140, 0.6], [880, 1150, 0.6]];
  return P.map(([x, y, s], i) => [x + Math.sin(t * 0.4 + i) * 16 + (t - 15) * 6 * (i % 2 ? 1 : -1) * 0.3, y + Math.cos(t * 0.5 + i) * 10, s, i]);
}
function clock(t, base) {
  const v = base + (t - 19) ; const hh = Math.floor(v / 3600) % 24, mm = Math.floor(v / 60) % 60, ss = Math.floor(v) % 60;
  const us = Math.floor((v % 1) * 1e6);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}.${String(us).padStart(6, '0')}`;
}

// C. listen 21 - 28.5
function sceneListen(ctx, t) {
  sky(ctx, t);
  ctx.fillStyle = 'rgba(5,8,20,0.35)'; ctx.fillRect(0, 0, W, H);
  satellite(ctx, 250, 420, 1.25 * pop(t, 20.9), -0.2, 1);
  rings(ctx, 250, 420, t, 21.0, 140);
  // big phone (bottom right) held in a hand
  const pp = pop(t, 21.0, SPRING.gentle);
  const px = 720, py = lerp(1900, 1250, pp);
  ctx.save(); ctx.translate(px, py); ctx.rotate(-0.08);
  ctx.fillStyle = C.skin; ctx.beginPath(); ctx.ellipse(-150, 250, 90, 200, -0.3, 0, TAU); ctx.fill();
  ctx.fillStyle = C.jacket; ctx.fillRect(-260, 380, 260, 400);
  ctx.fillStyle = '#10141E'; rrect(ctx, -170, -330, 340, 660, 44); ctx.fill();
  ctx.save(); rrect(ctx, -150, -305, 300, 610, 30); ctx.clip();
  phoneMap(ctx, -150, -305, 300, 610, t);
  ctx.restore();
  ctx.fillStyle = C.skin; [[-185, -60], [-190, 20], [-185, 100]].forEach(([a, b]) => { ctx.beginPath(); ctx.ellipse(a, b, 30, 22, 0, 0, TAU); ctx.fill(); });
  ctx.beginPath(); ctx.ellipse(170, 40, 26, 50, 0.2, 0, TAU); ctx.fill();
  ctx.restore();
  label(ctx, [[['Solo '], ['escucha', true]]], W / 2, 330 + 0 * pp, t < 22.8 ? pop(t, 21.75) : 1 - ease(t, 22.8, 23.0), 80);
  // signal travels down: satellite -> phone
  const sp = ease(t, 22.9, 24.7, E.inOutSine);
  signal(ctx, 290, 470, 240, 1000, px - 10, py - 300, sp, t);
  // stopwatch card
  const cp = pop(t, 23.0, SPRING.gentle);
  card(ctx, 520, 290, 470, 300, cp);
  if (cp > 0.3) {
    const secs = 0.067 * sp;
    stopwatch(ctx, 640, 450, 85, sp * 0.95, '', C.cyan, cp);
    ctx.save(); ctx.globalAlpha = clamp(cp); ctx.font = font(56, 700, UI); ctx.fillStyle = C.white; ctx.fillText(`${secs.toFixed(3)} s`, 745, 470); ctx.restore();
  }
  chip(ctx, 'luz: 300 000 km/s', 300, 1000 - 360 * 0, pop(t, 24.6) * (1 - ease(t, 28.2, 28.5)), C.yellow, 40);
  // formula card
  const fp = pop(t, 25.6, SPRING.gentle);
  if (fp > 0) {
    card(ctx, 70, 640, 600, 200, fp, C.cyan);
    ctx.save(); ctx.globalAlpha = clamp(fp * 1.5); ctx.font = font(42, 700, UI); ctx.fillStyle = C.white;
    ctx.fillText('tiempo × luz', 110, 715);
    if (t > 27.5) { ctx.fillStyle = C.cyan; ctx.font = font(54, 700, UI); ctx.fillText('= 20 000 km', 110, 795); }
    ctx.restore();
  }
}

// D. four satellites 28.5 - 33.6  (and the map used by E)
const SAT4 = [[150, 330], [930, 420], [120, 1330], [960, 1270]];
const PINP = [560, 860];
function sceneFour(ctx, t, keep = 1) {
  cityMap(ctx, 0, 0, W, H, 300 + t * 3, 200, 1.25);
  ctx.fillStyle = 'rgba(8,12,28,0.25)'; ctx.fillRect(0, 0, W, H);
  SAT4.forEach(([x, y], i) => {
    const t0 = [28.7, 29.0, 29.4, 29.8][i];
    const k = pop(t, t0 - 0.2);
    const R = Math.hypot(PINP[0] - x, PINP[1] - y);
    const rp = ease(t, t0, t0 + 1.3, E.outCubic) * keep;
    if (rp > 0) {
      ctx.save(); glow(ctx, C.cyan, 20); ctx.strokeStyle = C.cyan; ctx.lineWidth = 6; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.arc(x, y, R * rp, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 0.07; ctx.fillStyle = C.cyan; ctx.fill(); ctx.restore();
    }
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, 70 * k, 0, TAU); ctx.fillStyle = 'rgba(6,10,22,0.9)'; ctx.fill(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
    satellite(ctx, x, y, 0.45 * k, 0.3, 1);
  });
  const ip = ease(t, 31.2, 31.9);
  if (ip > 0) { ctx.save(); glow(ctx, C.yellow, 40); ctx.fillStyle = C.yellow; ctx.globalAlpha = ip; ctx.beginPath(); ctx.arc(PINP[0], PINP[1], 26 + 10 * Math.sin(t * 6), 0, TAU); ctx.fill(); ctx.restore(); }
  const dp = pop(t, 31.95, SPRING.bouncy);
  pin(ctx, PINP[0], PINP[1] - (1 - Math.min(1, dp)) * 300, 1.7, C.red, clamp(dp * 3));
  chip(ctx, '4 satélites', W / 2, 860 - 300, pop(t, 28.6) * (1 - ease(t, 31.8, 32.0)), C.cyan, 52);
  label(ctx, [[['Tu '], ['punto exacto', true]]], W / 2, 1180, pop(t, 32.25) , 76);
}

// E. twist 33.6 - 39.8
function sceneTwist(ctx, t) {
  // top: clock card; bottom: zoomed map with the pin sliding 300 m
  fill(ctx, '#0A1022');
  cityMap(ctx, 0, 760, W, 1160, 380, 260, 1.5);
  ctx.fillStyle = 'rgba(8,12,28,0.2)'; ctx.fillRect(0, 760, W, 1160);
  const slide = ease(t, 37.9, 39.0, E.inOutCubic) * 420;
  const py = 1230, px0 = 330;
  if (slide > 0) {
    ctx.save(); ctx.globalAlpha = 0.5; pin(ctx, px0, py, 1.5, C.white); ctx.restore();
    ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(px0, py + 40); ctx.lineTo(px0 + slide, py + 40); ctx.stroke(); ctx.restore();
  }
  pin(ctx, px0 + slide, py, 1.5, slide > 10 ? C.red : C.red);
  chip(ctx, '300 m', px0 + 210, py + 120, pop(t, 38.8), C.red, 54);
  card(ctx, 90, 300, 900, 400, pop(t, 33.6, SPRING.gentle));
  const err = t > 35.6;
  stopwatch(ctx, 290, 500, 120, t * 0.6 + (err ? wobble(t - 35.7, 3, 3) * 0.05 : 0), '', err ? C.red : C.white, pop(t, 33.7));
  ctx.save(); ctx.globalAlpha = clamp(pop(t, 34.0)); ctx.fillStyle = C.white; ctx.font = font(44, 700, UI);
  ctx.fillText('error de hora', 460, 450);
  ctx.font = font(96, 800, DISPLAY); ctx.fillStyle = err ? C.red : '#5B6B92';
  ctx.fillText(err ? '1 µs' : '0 µs', 460, 570);
  ctx.font = font(34, 700, UI); ctx.fillStyle = '#9AA6C8'; if (t > 36.6) ctx.fillText('1 millonésima de s', 460, 630);
  ctx.restore();
  label(ctx, [[['Todo depende de la '], ['hora', true]]], W / 2, 830, t < 35.4 ? pop(t, 33.75) : 1 - ease(t, 35.4, 35.6), 62);
}

// F. Einstein 39.8 - 49.5
function sceneEinstein(ctx, t) {
  fill(ctx, '#070C1E');
  // warped spacetime grid around the Earth at the bottom
  const ex = 540, ey = 1750;
  const dep = ease(t, 40.6, 42.2, E.outCubic);
  ctx.save(); ctx.strokeStyle = 'rgba(61,242,255,0.28)'; ctx.lineWidth = 2;
  const warp = (x, y) => { const dx = x - ex, dy = y - ey, d = Math.hypot(dx, dy); const k = dep * 260000 / (d * d + 60000); return [x - dx * k * 0.35, y - dy * k * 0.35 + k * 60]; };
  for (let gy = 200; gy <= 1900; gy += 90) { ctx.beginPath(); for (let gx = -40; gx <= 1120; gx += 30) { const [a, b] = warp(gx, gy); gx === -40 ? ctx.moveTo(a, b) : ctx.lineTo(a, b); } ctx.stroke(); }
  for (let gx = -40; gx <= 1120; gx += 90) { ctx.beginPath(); for (let gy = 200; gy <= 1900; gy += 30) { const [a, b] = warp(gx, gy); gy === 200 ? ctx.moveTo(a, b) : ctx.lineTo(a, b); } ctx.stroke(); }
  ctx.restore();
  earth(ctx, ex, ey + 260, 420, t);
  // the satellite high up, moving fast in 45.6 - 47.4
  const fast = ease(t, 45.5, 46.2) * (1 - ease(t, 47.6, 48.2));
  const sx = 740 + Math.sin(t * 0.8) * 30 - fast * Math.sin(t * 9) * 4, sy = 470;
  if (fast > 0) { ctx.save(); ctx.strokeStyle = C.white; ctx.globalAlpha = 0.6 * fast; ctx.lineWidth = 4; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(sx - 140 - k * 18, sy - 40 + k * 20); ctx.lineTo(sx - 260 - k * 40, sy - 40 + k * 20); ctx.stroke(); } ctx.restore(); }
  satellite(ctx, sx, sy, 1.1 * pop(t, 39.85), -0.15, 1);
  // two clocks: Earth (slow) vs satellite (fast after 43.5)
  const faster = ease(t, 43.4, 44.6);
  const satRate = 0.35 + faster * 1.4 - fast * 0.5;
  const satFrac = 0.35 * t + faster * (t - 43.4) * 1.4 - 0;
  stopwatch(ctx, 820, 760, 95, satFrac, 'satélite', C.cyan, pop(t, 40.0));
  stopwatch(ctx, 230, 1290, 95, t * 0.35, 'Tierra', C.white, pop(t, 40.2));
  // gravity arrows: strong near Earth, weak up there
  const ap = ease(t, 41.4, 42.4);
  if (ap > 0) {
    ctx.save(); ctx.fillStyle = C.yellow; ctx.globalAlpha = ap;
    arrow(ctx, 470, 1320, 470, 1450, 14); arrow(ctx, 600, 1300, 600, 1440, 14);
    ctx.globalAlpha = ap * 0.8; arrow(ctx, 600, 600, 600, 640, 6);
    ctx.restore();
    chip(ctx, 'gravedad débil', 330, 640, pop(t, 42.4) * (1 - ease(t, 45.3, 45.5)), C.yellow, 36);
  }
  chip(ctx, '+45 µs/día', 820, 965, pop(t, 44.4), C.green, 40);
  chip(ctx, '−7 µs/día', 820, 1055, pop(t, 46.9), C.red, 40);
  label(ctx, [[['Entra '], ['Einstein', true]]], W / 2, 300, t < 41.2 ? pop(t, 40.25) : 1 - ease(t, 41.2, 41.4), 84);
  label(ctx, [[['El tiempo corre '], ['más rápido', true]]], W / 2, 300, t > 43.6 && t < 45.4 ? pop(t, 43.65) : t >= 45.4 && t < 45.6 ? 1 - ease(t, 45.4, 45.6) : 0, 58);
  label(ctx, [[['Gana la '], ['gravedad', true]]], W / 2, 300, pop(t, 48.25), 76);
  if (t > 48.4) chip(ctx, '= +38 µs/día', 820, 1150, pop(t, 48.7), C.yellow, 44);
}
function arrow(ctx, x0, y0, x1, y1, w) {
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(a);
  ctx.fillRect(0, -w / 2, L - w * 2, w);
  ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(L - w * 3, -w * 2); ctx.lineTo(L - w * 3, w * 2); ctx.fill();
  ctx.restore();
}

// G. error 49.5 - 58.8
function sceneError(ctx, t) {
  fill(ctx, '#0A1022');
  const mapIn = ease(t, 53.6, 54.2, E.outCubic);
  // counter card (top), then map grows below
  card(ctx, 90, 280, 900, 380, pop(t, 49.3, SPRING.gentle));
  const cnt = ease(t, 50.4, 52.6, E.outCubic) * 38;
  ctx.save(); ctx.globalAlpha = clamp(pop(t, 49.35)); ctx.textAlign = 'center';
  ctx.fillStyle = '#9AA6C8'; ctx.font = font(40, 700, UI); ctx.fillText('relojes del satélite', W / 2, 360);
  ctx.fillStyle = C.yellow; ctx.font = font(150, 800, DISPLAY); ctx.fillText(`+${cnt.toFixed(0)} µs`, W / 2, 530);
  ctx.fillStyle = C.white; ctx.font = font(44, 700, UI); if (t > 52.8) ctx.fillText('cada día', W / 2, 610);
  ctx.restore();
  if (mapIn > 0) {
    const y = lerp(H, 720, mapIn);
    ctx.save(); rrect(ctx, 60, y, 960, 1100, 34); ctx.clip();
    const drift = ease(t, 55.0, 58.0, E.inOutSine);
    cityMap(ctx, 60, y, 960, 1100, 200 + drift * 120, 300 - drift * 40, 0.55);
    const p0 = [300, y + 760], p1 = [300 + drift * 560, y + 760 - drift * 380];
    ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.setLineDash([18, 12]); ctx.beginPath(); ctx.moveTo(...p0); ctx.lineTo(...p1); ctx.stroke(); ctx.restore();
    ctx.globalAlpha = 0.55; pin(ctx, p0[0], p0[1], 1.2, C.white); ctx.globalAlpha = 1;
    pin(ctx, p1[0], p1[1], 1.4, C.red);
    ctx.restore();
    ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = C.cardEdge; rrect(ctx, 60, y, 960, 1100, 34); ctx.stroke(); ctx.restore();
    const km = drift * 10;
    chip(ctx, `desvío: ${km.toFixed(1)} km`, W / 2, y + 120, pop(t, 54.6), C.red, 46);
  }
  label(ctx, [[['10 km', true], [' por día']]], W / 2, 1640, pop(t, 57.05), 84);
}

// H. fix 58.8 - 67.5
function sceneFix(ctx, t) {
  sky(ctx, t);
  // launch pad + rocket; lifts off at 64.6
  const lift = ease(t, 64.5, 65.6, E.inCubic);
  const ry = 1260 - lift * 1700;
  ctx.fillStyle = '#1E2433'; ctx.fillRect(0, 1500, W, 420);
  ctx.fillStyle = '#3A4256'; ctx.fillRect(720, 600, 40, 900); for (let k = 0; k < 9; k++) { ctx.fillRect(700, 640 + k * 100, 120, 10); }
  if (lift > 0) { ctx.save(); glow(ctx, '#FFB23D', 80); ctx.fillStyle = '#FFD27A'; ctx.beginPath(); ctx.moveTo(470, ry + 250); ctx.lineTo(610, ry + 250); ctx.lineTo(540, ry + 250 + 260 + Math.sin(t * 40) * 30); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(540, ry);
  ctx.fillStyle = '#E9ECF4'; rrect(ctx, -75, -380, 150, 630, 30); ctx.fill();
  ctx.fillStyle = '#C9CED9'; ctx.fillRect(10, -380, 65, 630);
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(-75, -360); ctx.quadraticCurveTo(0, -560, 75, -360); ctx.fill();
  ctx.fillStyle = '#2A3A6A'; ctx.beginPath(); ctx.arc(0, -220, 34, 0, TAU); ctx.fill();
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(-75, 150); ctx.lineTo(-140, 260); ctx.lineTo(-75, 250); ctx.fill(); ctx.beginPath(); ctx.moveTo(75, 150); ctx.lineTo(140, 260); ctx.lineTo(75, 250); ctx.fill();
  ctx.restore();
  // magnifier on the atomic clock inside the nose
  const mp = pop(t, 59.5, SPRING.gentle) * (1 - ease(t, 64.3, 64.6));
  magnifier(ctx, 540, 620, 300, mp, (c, d) => {
    c.fillStyle = '#121A30'; c.fillRect(0, 0, d, d);
    c.fillStyle = '#E2B651'; rrect(c, 40, 150, d - 80, 300, 24); c.fill();
    c.fillStyle = '#0A0F1E'; rrect(c, 66, 190, d - 132, 220, 16); c.fill();
    c.textAlign = 'center'; c.fillStyle = '#9AA6C8'; c.font = font(32, 700, UI); c.fillText('reloj atómico', d / 2, 250);
    const slow = ease(t, 61.7, 63.4);
    const digits = slow < 0.5 ? '10.23000000000' : '10.22999999543';
    c.fillStyle = slow > 0.5 ? C.yellow : C.green; c.font = font(40, 700, UI); c.fillText(digits, d / 2, 330); c.font = font(30, 700, UI); c.fillText('MHz', d / 2, 380);
    // knob turning
    c.save(); c.translate(d / 2, 520); c.rotate(-slow * 2.4); c.fillStyle = '#C9CED9'; c.beginPath(); c.arc(0, 0, 48, 0, TAU); c.fill(); c.fillStyle = C.red; c.fillRect(-5, -46, 10, 30); c.restore();
  });
  chip(ctx, 'antes del lanzamiento', W / 2, 300, pop(t, 59.4) * (1 - ease(t, 62.8, 63.0)), C.cyan, 42);
  label(ctx, [[['Más '], ['lento', true], [' a propósito']]], W / 2, 300, t < 64.6 ? pop(t, 63.35) : 1 - ease(t, 64.6, 64.8), 66);
  // in orbit: synced clocks
  if (t > 65.6) {
    const op = pop(t, 65.6, SPRING.gentle);
    card(ctx, 90, 500, 900, 520, op, C.green);
    stopwatch(ctx, 280, 720, 105, t * 0.4, 'satélite', C.cyan, op);
    stopwatch(ctx, 800, 720, 105, t * 0.4, 'Tierra', C.white, op);
    const ck = pop(t, 66.55);
    if (ck > 0) { ctx.save(); ctx.translate(540, 720); ctx.scale(ck, ck); glow(ctx, C.green, 30); ctx.strokeStyle = C.green; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-10, 32); ctx.lineTo(46, -36); ctx.stroke(); ctx.restore(); }
    label(ctx, [[['Hora '], ['exacta', C.green]]], W / 2, 1120, pop(t, 66.4), 70);
  }
}

// I. close 67.5 - 74
function sceneClose(ctx, t) {
  const z = lerp(1.05, 1.18, ease(t, 67.4, 74, E.inOutSine));
  street(ctx, t, 540, 1000, z);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-540, -1000);
  person(ctx, 380, 1400, 1.25, t);
  // sky: a satellite crossing with a soft signal to the phone
  satellite(ctx, 200 + (t - 67) * 30, 330, 0.55, 0.2, 1);
  signal(ctx, 200 + (t - 67) * 30, 360, 300, 600, 380 + 130, 1400 - 590, ease(t, 67.6, 68.8), t, C.cyan, 6);
  ctx.restore();
  magnifier(ctx, 720, 880, 230, pop(t, 68.3, SPRING.gentle), (c, d) => phoneMap(c, 0, 0, d, d, t));
  label(ctx, [[['La '], ['relatividad', true]], [['en tu mano']]], W / 2, 400, pop(t, 70.1), 80);
}

// ------------------------------------------------------------------ edit
// transitions: A->B tilt up (both shots on screen), C->D push into the phone map, H->I tilt down.
function draw(ctx, u, t) {
  if (t < 8.55) return sceneHook(ctx, t);
  if (t < 9.1) { // tilt up: street slides down, space comes in from the top
    const k = E.inOutCubic(prog(t, 8.55, 9.1));
    ctx.save(); ctx.translate(0, k * H); sceneHook(ctx, t); ctx.restore();
    ctx.save(); ctx.translate(0, (k - 1) * H); sceneSats(ctx, t); ctx.restore();
    return;
  }
  if (t < 20.95) return sceneSats(ctx, t);
  if (t < 28.35) return sceneListen(ctx, t);
  if (t < 28.7) { // push into the phone screen: zoom in log space
    const k = E.inOutCubic(prog(t, 28.35, 28.7));
    const s = 1 * (4 / 1) ** k;
    ctx.save(); ctx.translate(720, 1250); ctx.scale(s, s); ctx.translate(-720, -1250); sceneListen(ctx, t); ctx.restore();
    ctx.save(); ctx.globalAlpha = k; sceneFour(ctx, t); ctx.restore();
    return;
  }
  if (t < 33.6) return sceneFour(ctx, t);
  if (t < 39.75) return sceneTwist(ctx, t);
  if (t < 49.45) return sceneEinstein(ctx, t);
  if (t < 58.7) return sceneError(ctx, t);
  if (t < 67.2) return sceneFix(ctx, t);
  if (t < 67.6) {
    const k = E.inOutCubic(prog(t, 67.2, 67.6));
    ctx.save(); ctx.translate(0, k * H); sceneFix(ctx, t); ctx.restore();
    ctx.save(); ctx.translate(0, (k - 1) * H); sceneClose(ctx, t); ctx.restore();
    return;
  }
  sceneClose(ctx, t);
}

const HITS = [
  [T(0.05), 'title', 'impact'],
  [T(0.9), 'magnifier', 'pop', { pitch: 'A5' }],
  [T(2.6), 'no wifi', 'pop', { pitch: 'D6' }],
  [T(3.3), 'no saldo', 'pop', { pitch: 'E6' }],
  [T(4.85), 'Einstein?', 'click'],
  [T(6.2), 'pin drifts', 'whoosh', { len: 0.6, from: 600, to: 1800 }],
  [T(6.8), '+10 km', 'thud'],
  [T(8.8), 'tilt up', 'whoosh', { len: 0.5, from: 1800, to: 500 }],
  [T(9.6), '20 000 km', 'tick'],
  [T(11.2), '+30 sats', 'blip', { pitch: 'A5' }],
  [T(13.15), 'no rastrean', 'click'],
  [T(14.8), 'broadcast', 'swell'],
  [T(17.85), 'message', 'pop', { pitch: 'C6' }],
  [T(21.0), 'phone', 'thud'],
  [T(21.75), 'solo escucha', 'click'],
  [T(22.9), 'signal', 'riser', { len: 1.8 }],
  [T(24.6), 'speed of light', 'blip', { pitch: 'E6' }],
  [T(25.6), 'formula', 'tick'],
  [T(27.5), 'distance', 'bell', { pitch: 'A5' }],
  [T(28.5), 'into the map', 'whoosh', { len: 0.4 }],
  [T(28.7), 'sat 1', 'blip', { pitch: 'C6' }],
  [T(29.0), 'sat 2', 'blip', { pitch: 'D6' }],
  [T(29.4), 'sat 3', 'blip', { pitch: 'E6' }],
  [T(29.8), 'sat 4', 'blip', { pitch: 'G6' }],
  [T(31.95), 'pin lands', 'thud'],
  [T(32.25), 'punto exacto', 'bell', { pitch: 'D6' }],
  [T(33.6), 'clock card', 'impact'],
  [T(35.7), 'error', 'click'],
  [T(37.9), 'slide', 'whoosh', { len: 0.8, from: 500, to: 1500 }],
  [T(38.8), '300 m', 'thud'],
  [T(39.8), 'Einstein', 'impact'],
  [T(44.4), '+45', 'blip', { pitch: 'A6' }],
  [T(46.9), '-7', 'blip', { pitch: 'A5' }],
  [T(48.25), 'gana', 'bell', { pitch: 'E6' }],
  [T(49.5), 'counter', 'impact'],
  [T(50.4), 'count', 'type', { len: 2.0 }],
  [T(53.7), 'map in', 'whoosh', { len: 0.5 }],
  [T(57.05), '10 km', 'thud'],
  [T(58.8), 'launch pad', 'impact'],
  [T(61.7), 'knob', 'type', { len: 1.5 }],
  [T(63.35), 'mas lento', 'click'],
  [T(64.5), 'liftoff', 'riser', { len: 1.2 }],
  [T(65.6), 'orbit', 'sub', { len: 0.8 }],
  [T(66.55), 'check', 'bell', { pitch: 'A6' }],
  [T(67.4), 'tilt down', 'whoosh', { len: 0.5 }],
  [T(70.1), 'end label', 'impact'],
];

M.film({
  fonts: [font(100, 800, DISPLAY), font(40, 700, UI)],
  hits: HITS,
  samples: 4,
  draw,
});
