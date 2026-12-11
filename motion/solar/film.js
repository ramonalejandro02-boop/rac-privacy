// Solar flotante: pure function of time. window.seek(t) paints frame t.
// Plan: docs/shotlist.md. Voice timing: words.js (absolute seconds). Style: "plano técnico".
import * as M from './lib/motion.js';
import { WORDS } from './words.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, cover, rrect, fitSize, hash01 } = M;

const C = { deep: '#041a36', lake: '#0a3d73', water: '#0b5fa8', ink: '#05162b', paper: '#ffffff', acc: '#FFC400',
            panel: '#14306e', cell: '#2a56b8', heat: '#ff6a2b', leaf: '#2fd27a', soil: '#6b4a2b' };
const DISPLAY = 'Display', UI = 'UI';
// Facebook Reels safe zone (measured): x 80-1000, y 260-1670, nothing past x 900 between y 1240-1670.
const SAFE = { x0: 96, x1: 984, y0: 280, y1: 1660 };

// ---------------------------------------------------------------- timeline (seconds)
const SEG = [['F1', 0], ['MG1', 6], ['F2', 14], ['MG2', 20], ['MG3', 26], ['MG4', 32], ['END', 38]];
const segAt = (t) => { for (let i = SEG.length - 2; i >= 0; i--) if (t >= SEG[i][1]) return i; return 0; };
const wt = (seg, w, n = 0) => {
  const hits = WORDS.filter((x) => x.seg === seg && x.w.replace(/[*.,:¿?¡!]/g, '').toLowerCase() === w);
  return hits.length ? hits[Math.min(n, hits.length - 1)].s : SEG.find((s) => s[0] === seg)[1];
};
const sec = (t, a, b) => clamp((t - a) / (b - a));
const sp = (t, t0, cfg = SPRING.bouncy) => M.spring(t - t0, cfg);   // spring in seconds

// Accents (beats at 120 bpm: beat = 2 * seconds). Only three sounds in the whole film.
const HITS = [
  [12, 'into the animated island', 'whoosh', { len: 0.5 }],
  [40, 'animated block starts', 'whoosh', { len: 0.5, from: 2400, to: 700 }],
  [Math.round(wt('MG4', 'luz') * 4) / 2, 'luz', 'bell', { pitch: 'D6' }],
];

// ---------------------------------------------------------------- helpers
function bgPlan(ctx, t, top = C.lake, bot = C.deep) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 2;
  const s = 90, o = (t * 18) % s;
  for (let x = -s + o; x < W + s; x += s) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = -s + o * 0.6; y < H + s; y += s) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // slow caustic light bands
  for (let k = 0; k < 3; k++) {
    const y = ((t * 40 + k * 640) % (H + 400)) - 200;
    const gg = ctx.createLinearGradient(0, y - 160, 0, y + 160);
    gg.addColorStop(0, 'rgba(120,200,255,0)'); gg.addColorStop(0.5, 'rgba(120,200,255,0.07)'); gg.addColorStop(1, 'rgba(120,200,255,0)');
    ctx.fillStyle = gg; ctx.fillRect(0, y - 160, W, 320);
  }
  ctx.restore();
}
function vignette(ctx, a = 0.45) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function topShade(ctx, h = 760, a = 0.6) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(3,12,28,${a})`); g.addColorStop(1, 'rgba(3,12,28,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, h);
}
// headline: per-glyph spring from below, clipped to the line
function headline(ctx, str, x, base, size, color, t0, t, { exit = 1e9, align = 'left', track = -0.01 } = {}) {
  const f = font(size, 400, DISPLAY), L = layout(ctx, str, f, track * size);
  const x0 = align === 'center' ? x - L.width / 2 : x;
  const ex = E.inBack(sec(t, exit, exit + 0.35), 1.3);
  ctx.save(); ctx.beginPath(); ctx.rect(0, base - size * 1.05, W, size * 1.3); ctx.clip();
  L.glyphs.forEach((g, j) => {
    const k = sp(t, t0 + j * 0.025, SPRING.bouncy);
    if (k <= 0) return;
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - k) * size * 1.1 - ex * size * 1.3, f, color);
  });
  ctx.restore();
}
function pill(ctx, x, y, str, k, { bg = C.acc, fg = C.ink, size = 44, anchor = 'center' } = {}) {
  size = Math.max(size, 40);
  if (k <= 0.001) return;
  const f = font(size, 800, UI); ctx.font = f; ctx.letterSpacing = '1px';
  const w = ctx.measureText(str).width + size * 1.3, h = size * 1.9;
  const x0 = anchor === 'center' ? x - w / 2 : anchor === 'right' ? x - w : x;
  ctx.save(); ctx.translate(x0 + w / 2, y); ctx.scale(k, k); ctx.globalAlpha *= clamp(k * 2);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.shadowColor = 'transparent';
  text(ctx, str, 0, size * 0.36, f, fg, 'center', 1);
  ctx.restore(); ctx.letterSpacing = '0px';
}
// line drawn on from a to b (progress p), with a dot at a
function lead(ctx, ax, ay, bx, by, p, color = C.acc) {
  if (p <= 0) return;
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, bx, p), lerp(ay, by, p)); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(ax, ay, 11, 0, M.TAU); ctx.fill();
  ctx.restore();
}
// a solar module seen from the side: tilted panel on a white float
function module(ctx, x, y, s, t, { drop = 1, i = 0 } = {}) {
  const fw = 170 * s, fh = 46 * s;
  ctx.save(); ctx.translate(x, y);
  rrect(ctx, -fw / 2, -fh / 2, fw, fh, 18 * s); ctx.fillStyle = '#eef3f8'; ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-fw / 2, fh * 0.1, fw, fh * 0.35);
  if (drop > 0) {
    const yy = -fh / 2 - 6 * s - (1 - drop) * 520;
    ctx.save(); ctx.translate(0, yy); ctx.rotate(-0.2);
    const pw = 160 * s, ph = 22 * s;
    ctx.fillStyle = '#c9d3e0'; ctx.fillRect(-pw / 2, -ph * 0.2, pw, ph * 0.4);
    ctx.fillStyle = C.panel; ctx.fillRect(-pw / 2, -ph - 2 * s, pw, ph);
    ctx.fillStyle = C.cell; for (let c = 0; c < 6; c++) ctx.fillRect(-pw / 2 + 4 * s + c * (pw - 8 * s) / 6, -ph, (pw - 8 * s) / 6 - 3 * s, ph - 6 * s);
    const gl = ((t * 0.6 + i * 0.13) % 1.6) - 0.3;   // glint sweeping across the cells
    if (gl > 0 && gl < 1) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-pw / 2 + gl * pw - 10 * s, -ph, 14 * s, ph - 6 * s); }
    ctx.restore();
  }
  ctx.restore();
}
function waterLine(x, t, base) { return base + 9 * Math.sin(x / 85 + t * 2.1) + 5 * Math.sin(x / 37 - t * 3.3); }
function water(ctx, t, base, x0 = -400, x1 = W + 400, bot = H + 600) {
  ctx.beginPath(); ctx.moveTo(x0, bot);
  for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, waterLine(x, t, base));
  ctx.lineTo(x1, bot); ctx.closePath();
  const g = ctx.createLinearGradient(0, base, 0, base + 700); g.addColorStop(0, '#1688d8'); g.addColorStop(1, '#063463');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4;
  ctx.beginPath(); for (let x = x0; x <= x1; x += 12) { const y = waterLine(x, t, base); x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
}
function footage(ctx, IMG, key, n, tl, rate = 1, zoom = [1, 1.1], dur = 6, fy = 0.5) {
  const i = clamp(Math.floor(tl * rate * 24), 0, n - 1) + 1;
  const img = IMG[`${key}${String(i).padStart(3, '0')}`];
  const z = zoom[0] * (zoom[1] / zoom[0]) ** sec(tl, 0, dur);     // log-space push
  if (img) cover(ctx, img, 0, 0, W, H, { zoom: z, fy });
}

// ---------------------------------------------------------------- scenes (tl = seconds into the scene)
function sCover(ctx, IMG) {
  footage(ctx, IMG, 'a', 144, 0.0, 1, [1.18, 1.18]);
  ctx.fillStyle = 'rgba(2,10,24,0.55)'; ctx.fillRect(0, 0, W, H); vignette(ctx, 0.6);
  const lines = [['¿PANELES', C.paper], ['QUE', C.paper], ['FLOTAN?', C.acc]];
  const base = [760, 1040, 1350];
  lines.forEach(([s, col], i) => {
    const size = Math.min(fitSize(ctx, s, 400, DISPLAY, 860), i === 2 ? 300 : 250);
    if (i === 2) { rrect(ctx, SAFE.x0 - 6, base[i] - size * 0.82, 900, size * 0.98, 18); ctx.fillStyle = C.acc; ctx.fill(); }
    text(ctx, s, W / 2, base[i], font(size, 400, DISPLAY), i === 2 ? C.ink : col, 'center');
  });
  // one strong element: a sun disc behind the words
  ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.restore();
}

function sF1(ctx, tl, IMG) {
  footage(ctx, IMG, 'a', 144, tl, 1, [1.0, 1.12], 6, 0.5);
  topShade(ctx, 900, 0.75); vignette(ctx, 0.35);
  const t = tl;
  headline(ctx, '¿PANELES SOLARES', SAFE.x0, 430, 118, C.paper, wt('F1', 'paneles') - 0.15, t, { exit: 5.5 });
  headline(ctx, 'FLOTANDO?', SAFE.x0, 610, 190, C.acc, wt('F1', 'flotando') - 0.1, t, { exit: 5.55 });
  const k = sp(t, wt('F1', 'existen') - 0.1, SPRING.snappy) * (1 - sec(t, 5.4, 5.7));
  pill(ctx, SAFE.x0, 720, 'YA EXISTEN', k, { anchor: 'left', size: 38 });
}

function sMG1(ctx, tl, t) {
  bgPlan(ctx, t, '#0d4a8a', '#05214a');
  const T0 = 6, tf = wt('MG1', 'flotadores') - T0, ti = wt('MG1', 'isla') - T0, ta = wt('MG1', 'anclada') - T0,
    tv = wt('MG1', 'viento') - T0, tn = wt('MG1', 'nivel') - T0;
  // camera: close on one module, then a log-space pull out to the whole island
  const z = 1.45 * (0.78 / 1.45) ** E.inOutCubic(sec(tl, ti - 0.4, ti + 1.4));
  const lvl = -70 * Math.sin(Math.PI * sec(tl, tn - 0.2, tn + 1.6));          // water level breathes
  const sway = 14 * Math.sin(tl * 3) * sec(tl, tv - 0.2, tv + 0.4) * (1 - sec(tl, tn - 0.3, tn));
  const base = 920 + lvl;
  ctx.save(); M.zoomAbout(ctx, z, W / 2, 900);
  // anchors (behind the water surface)
  const ap = E.outCubic(sec(tl, ta - 0.1, ta + 0.7));
  const xs = [-660, -360, -60, 240, 540, 840, 1140, 1440, 1740];
  water(ctx, t, base);
  if (ap > 0) {
    ctx.fillStyle = '#062246'; ctx.fillRect(-1200, 1345, W + 2400, 400);
    [[-900], [1980], [60], [1020]].forEach(([gx]) => { ctx.fillStyle = `rgba(255,196,0,${ap})`; rrect(ctx, gx - 60, 1310, 120, 50, 10); ctx.fill(); });
    ctx.save(); ctx.strokeStyle = C.acc; ctx.lineWidth = 7; ctx.setLineDash([22, 14]);
    [[-660, -900], [1740, 1980], [240, 60], [840, 1020]].forEach(([mx, gx]) => {
      const my = waterLine(mx, t, base) + 24, gy = 1320;
      ctx.beginPath(); ctx.moveTo(mx + sway, my); ctx.lineTo(lerp(mx, gx, ap), lerp(my, gy, ap)); ctx.stroke();
    });
    ctx.restore();
  }
  xs.forEach((x, i) => {
    const d = sp(tl, tf - 0.2 + Math.abs(i - 4) * 0.09, SPRING.bouncy);
    module(ctx, x + sway, waterLine(x, t, base) - 8 + 4 * Math.sin(t * 2 + i), 1.65, t, { drop: d, i });
  });
  // wind streaks
  const wk = sec(tl, tv - 0.2, tv + 0.2) * (1 - sec(tl, tn, tn + 0.4));
  if (wk > 0) {
    ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.7 * wk})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let k = 0; k < 7; k++) {
      const y = 620 + k * 40, x = ((tl * 900 + k * 260) % 1800) - 400;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 80, y - 20, x + 160, y + 20, x + 260, y); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
  // screen-space type
  topShade(ctx, 640, 0.55);
  headline(ctx, 'UNA ISLA', SAFE.x0, 450, 150, C.paper, 0.05, tl, { exit: 7.6 });
  headline(ctx, 'DE PANELES', SAFE.x0, 600, 150, C.acc, 0.2, tl, { exit: 7.65 });
  pill(ctx, 540, 700, 'FLOTADORES', sp(tl, tf - 0.1) * (1 - sec(tl, ta - 0.3, ta - 0.1)), { size: 36 });
  pill(ctx, 540, 700, 'ANCLADA AL FONDO', sp(tl, ta - 0.1) * (1 - sec(tl, tn - 0.3, tn - 0.1)), { size: 36 });
  const nk = sp(tl, tn - 0.1) * (1 - sec(tl, 7.6, 7.9));
  if (nk > 0) {
    pill(ctx, 540, 700, 'SUBE Y BAJA CON EL AGUA', nk, { size: 36 });
    ctx.save(); ctx.globalAlpha = clamp(nk); ctx.fillStyle = C.acc;
    const ay = 900 + lvl * z;
    ctx.beginPath(); ctx.moveTo(900, ay - 120); ctx.lineTo(930, ay - 70); ctx.lineTo(870, ay - 70); ctx.fill();
    ctx.beginPath(); ctx.moveTo(900, ay + 120); ctx.lineTo(930, ay + 70); ctx.lineTo(870, ay + 70); ctx.fill();
    ctx.fillRect(894, ay - 72, 12, 144); ctx.restore();
  }
}

function sF2(ctx, tl, IMG) {
  footage(ctx, IMG, 'b', 144, tl, 1, [1.1, 1.0], 6, 0.6);
  vignette(ctx, 0.4); topShade(ctx, 560, 0.5);
  const tp = wt('F2', 'pasillos') - 14, tc = wt('F2', 'cables') - 14;
  const k1 = sp(tl, tp - 0.15);
  lead(ctx, 560, 1040, 700, 760, E.outCubic(sec(tl, tp - 0.1, tp + 0.3)));
  pill(ctx, 700, 740, 'PASILLO FLOTANTE', k1, { size: 36 });
  const k2 = sp(tl, tc - 0.15);
  lead(ctx, 600, 1260, 360, 1100, E.outCubic(sec(tl, tc - 0.1, tc + 0.3)));
  pill(ctx, 340, 1080, 'CABLES', k2, { size: 36 });
}

function thermo(ctx, x, y, h, lvl, col) {
  rrect(ctx, x - 22, y, 44, h, 22); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
  const fh = (h - 20) * clamp(lvl);
  rrect(ctx, x - 13, y + h - 10 - fh, 26, fh, 13); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y + h + 14, 34, 0, M.TAU); ctx.fillStyle = col; ctx.fill();
}
function sMG2(ctx, tl, t) {
  bgPlan(ctx, t, '#0e5196', '#041d40');
  const T0 = 20, te = wt('MG2', 'enfría') - T0, tm = wt('MG2', 'energía') - T0;
  headline(ctx, 'EL AGUA', SAFE.x0, 450, 160, C.paper, 0.0, tl);
  headline(ctx, 'LOS ENFRÍA', SAFE.x0, 610, 160, C.acc, 0.15, tl);
  const cols = [[300, 'EN TIERRA', false], [780, 'EN EL AGUA', true]];
  cols.forEach(([cx, lab, wet], i) => {
    const k = sp(tl, 0.3 + i * 0.15, SPRING.gentle);
    ctx.save(); ctx.globalAlpha = clamp(k); ctx.translate(0, (1 - k) * 80);
    text(ctx, lab, cx, 790, font(42, 800, UI), C.paper, 'center', 2);
    if (wet) { ctx.save(); ctx.beginPath(); ctx.rect(cx - 225, 960, 450, 120); ctx.clip(); water(ctx, t, 990, cx - 240, cx + 240, 1100); ctx.restore(); }
    else { ctx.fillStyle = C.soil; ctx.fillRect(cx - 225, 985, 450, 95); }
    module(ctx, cx, 960, 2.5, t, { i });
    // heat shimmer: strong on land, fades on water once the water cools it
    const heat = wet ? 1 - E.outCubic(sec(tl, te - 0.2, te + 0.8)) : 1;
    ctx.strokeStyle = `rgba(255,106,43,${0.75 * heat})`; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let q = 0; q < 3; q++) {
      const ph = (tl * 0.9 + q / 3) % 1, y0 = 880 - ph * 60;
      ctx.globalAlpha = clamp(k) * (1 - ph) * heat;
      ctx.beginPath(); for (let s = 0; s <= 20; s++) { const x = cx - 80 + q * 80 + 14 * Math.sin(s * 0.8 + tl * 6), y = y0 - s * 5; s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    }
    ctx.globalAlpha = clamp(k);
    // thermometer + energy bar
    const lvl = wet ? lerp(0.8, 0.35, E.inOutCubic(sec(tl, te - 0.1, te + 0.9))) : 0.8;
    thermo(ctx, cx - 120, 1110, 200, lvl, wet ? '#36b6ff' : C.heat);
    const ek = E.outCubic(sec(tl, tm - 0.6, tm + 0.3));
    const eh = (wet ? 230 : 170) * ek;
    rrect(ctx, cx + 20, 1345 - eh, 110, eh, 16); ctx.fillStyle = C.acc; ctx.fill();
    ctx.restore();
  });
  pill(ctx, 540, 690, 'MÁS FRESCO = MÁS ENERGÍA', sp(tl, tm - 0.1));
}

function sMG3(ctx, tl, t) {
  bgPlan(ctx, t, '#0b4a7e', '#04203f');
  const T0 = 26, tev = wt('MG3', 'evaporación') - T0, tcu = wt('MG3', 'cultivar') - T0;
  headline(ctx, 'MENOS', SAFE.x0, 440, 150, C.paper, 0.0, tl);
  headline(ctx, 'EVAPORACIÓN', SAFE.x0, 590, 150, C.acc, 0.12, tl);
  // card 1: lake; vapour rises until the panels slide over it
  const c1 = sp(tl, 0.2, SPRING.gentle);
  ctx.save(); ctx.globalAlpha = clamp(c1); ctx.translate(0, (1 - c1) * 90);
  rrect(ctx, 96, 660, 888, 300, 34); ctx.save(); ctx.clip();
  ctx.fillStyle = '#0d3f73'; ctx.fillRect(96, 660, 888, 300);
  water(ctx, t, 860, 96, 984, 1000);
  const cover_ = E.inOutCubic(sec(tl, tev - 0.4, tev + 0.8));
  for (let q = 0; q < 9; q++) {
    const x = 140 + q * 95, ph = (tl * 0.7 + q * 0.37) % 1;
    const shaded = x < 140 + cover_ * 800;
    ctx.globalAlpha = clamp(c1) * (1 - ph) * (shaded ? 0.12 : 0.8);
    ctx.strokeStyle = '#d6f0ff'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); for (let s = 0; s <= 14; s++) { const xx = x + 16 * Math.sin(s * 0.7 + tl * 4 + q), yy = 840 - ph * 130 - s * 6; s ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
  }
  ctx.globalAlpha = clamp(c1);
  for (let q = 0; q < 6; q++) { const x = lerp(-200, 170 + q * 140, cover_); module(ctx, x, waterLine(x, t, 860) - 4, 0.8, t, { i: q }); }
  ctx.restore(); ctx.restore();
  pill(ctx, 540, 1000, 'SU SOMBRA GUARDA AGUA', sp(tl, tev + 0.2) * (1 - sec(tl, tcu - 1.1, tcu - 0.9)), { size: 32 });
  // card 2: farmland stays free; crop rows sprout on "cultivar"
  const c2 = sp(tl, tcu - 0.9, SPRING.gentle);
  ctx.save(); ctx.globalAlpha = clamp(c2); ctx.translate(0, (1 - c2) * 90);
  rrect(ctx, 96, 1060, 804, 280, 34); ctx.save(); ctx.clip();
  ctx.fillStyle = '#7a5532'; ctx.fillRect(96, 1060, 804, 280);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let r = 0; r < 4; r++) ctx.fillRect(96, 1140 + r * 55, 804, 14);
  const g = E.outBack(sec(tl, tcu - 0.2, tcu + 0.6), 1.6);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) {
    const x = 140 + c * 72 + (r % 2) * 30, y = 1150 + r * 55, hh = 42 * g * (0.8 + 0.4 * hash01(r * 11 + c, 5));
    if (hh <= 1) continue;
    ctx.strokeStyle = C.leaf; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - hh); ctx.stroke();
    ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.ellipse(x - 10, y - hh * 0.7, 12 * g, 6 * g, -0.5, 0, M.TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 10, y - hh * 0.85, 12 * g, 6 * g, 0.5, 0, M.TAU); ctx.fill();
  }
  ctx.restore(); ctx.restore();
  pill(ctx, 498, 1060, 'LA TIERRA QUEDA PARA CULTIVAR', sp(tl, tcu - 0.05), { size: 30 });
}

function sMG4(ctx, tl, t) {
  bgPlan(ctx, t, '#0d4f93', '#03152e');
  const T0 = 32, ta = wt('MG4', 'agua') - T0, tz = wt('MG4', 'luz') - T0;
  // sun that rises on "luz" behind the words
  const sk = E.outCubic(sec(tl, tz - 0.3, tz + 0.9));
  if (sk > 0) {
    const cy = lerp(1500, 1170, sk), r = 210;
    ctx.save(); ctx.translate(540, cy); ctx.rotate(tl * 0.35);
    ctx.fillStyle = 'rgba(255,196,0,0.35)';
    for (let k = 0; k < 14; k++) { ctx.rotate(M.TAU / 14); ctx.beginPath(); ctx.moveTo(-26, r + 20); ctx.lineTo(26, r + 20); ctx.lineTo(0, r + 140 * sk); ctx.fill(); }
    ctx.restore();
    ctx.beginPath(); ctx.arc(540, cy, r, 0, M.TAU); ctx.fillStyle = C.acc; ctx.fill();
  }
  water(ctx, t, 1250);
  for (let q = 0; q < 7; q++) { const x = 60 + q * 160; module(ctx, x, waterLine(x, t, 1250) - 4, 0.85, t, { i: q }); }
  headline(ctx, 'EL MISMO LAGO', 540, 440, 120, C.paper, 0.05, tl, { align: 'center' });
  headline(ctx, 'DA AGUA', 540, 630, 180, C.paper, ta - 0.1, tl, { align: 'center' });
  headline(ctx, 'Y AHORA, LUZ', 540, 820, 180, C.acc, tz - 0.12, tl, { align: 'center' });
}

// ---------------------------------------------------------------- captions (voice-synced)
const PAGES = (() => {
  const pages = []; let cur = [];
  WORDS.filter((w) => w.seg !== 'MG4').forEach((w, i, a) => {
    cur.push(w);
    const txt = cur.map((x) => x.w.replace(/\*/g, '')).join(' ');
    const next = a[i + 1];
    if (txt.length >= 20 || /[,.:?]$/.test(w.w.replace(/\*/g, '')) || !next || next.seg !== w.seg) { pages.push(cur); cur = []; }
  });
  return pages.map((p, i, arr) => ({ a: p[0].s - 0.06, b: Math.min(arr[i + 1] ? arr[i + 1][0].s - 0.06 : 1e9, p[p.length - 1].e + 0.5), words: p }));
})();
function captions(ctx, t) {
  const P = PAGES.find((p) => t >= p.a && t < p.b); if (!P) return;
  const size = 58, f = font(size, 800, UI), maxW = 760, cx = 490, y0 = 1420;
  ctx.font = f; const space = ctx.measureText(' ').width * 1.2;
  const items = P.words.map((w) => { const s = w.w.replace(/\*/g, ''); return { s, kw: w.w.includes('*'), w, wd: ctx.measureText(s).width }; });
  const lines = []; let line = [], lw = 0;
  items.forEach((it) => { if (line.length && lw + space + it.wd > maxW) { lines.push([line, lw]); line = []; lw = 0; } lw += (line.length ? space : 0) + it.wd; line.push(it); });
  lines.push([line, lw]);
  lines.forEach(([ws, w], li) => {
    let x = cx - w / 2; const y = y0 + li * size * 1.22;
    ws.forEach((it, j) => {
      const k = sp(t, it.w.s - 0.05, SPRING.snappy);
      if (k <= 0) { x += it.wd + space; return; }
      const nextS = j + 1 < ws.length ? ws[j + 1].w.s : (lines[li + 1] ? lines[li + 1][0][0].w.s : it.w.e + 0.15);
      const active = t >= it.w.s - 0.05 && t < nextS - 0.05;
      const sc = 0.7 + 0.3 * k;
      ctx.save(); ctx.translate(x + it.wd / 2, y); ctx.scale(sc, sc);
      if (active) { rrect(ctx, -it.wd / 2 - 14, -size * 0.82, it.wd + 28, size * 1.08, 14); ctx.fillStyle = C.acc; ctx.fill(); }
      else { ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(3,12,28,0.9)'; ctx.font = f; ctx.textAlign = 'center'; ctx.strokeText(it.s, 0, 0); }
      text(ctx, it.s, 0, 0, f, active ? C.ink : (it.kw ? C.acc : C.paper), 'center');
      ctx.restore();
      x += it.wd + space;
    });
  });
}

// ---------------------------------------------------------------- assemble
function scene(ctx, i, t, IMG) {
  const [id, t0] = SEG[i], tl = t - t0;
  if (id === 'F1') sF1(ctx, tl, IMG);
  else if (id === 'MG1') sMG1(ctx, tl, t);
  else if (id === 'F2') sF2(ctx, tl, IMG);
  else if (id === 'MG2') sMG2(ctx, tl, t);
  else if (id === 'MG3') sMG3(ctx, tl, t);
  else sMG4(ctx, tl, t);
}
// push transition: A slides out left while B slides in, a yellow bar rides the seam
const TR = 0.42;
function draw(ctx, u, t, IMG) {
  const i = segAt(t), b = SEG[i][1];
  const inTr = i > 0 && t < b + TR * 0.5, outTr = SEG[i + 1] && SEG[i + 1][0] !== 'END' && t > SEG[i + 1][1] - TR * 0.5;
  if (inTr || outTr) {
    const bb = inTr ? b : SEG[i + 1][1], A = inTr ? i - 1 : i, B = inTr ? i : i + 1;
    const p = E.inOutCubic(sec(t, bb - TR * 0.5, bb + TR * 0.5)), off = p * (W + 140);
    ctx.save(); ctx.translate(-off, 0); scene(ctx, A, t, IMG); ctx.restore();
    ctx.save(); ctx.translate(W + 140 - off, 0); scene(ctx, B, t, IMG); ctx.restore();
    ctx.save(); ctx.translate(W + 140 - off, 0); ctx.fillStyle = C.acc; ctx.beginPath(); ctx.moveTo(-140, 0); ctx.lineTo(0, 0); ctx.lineTo(-60, H); ctx.lineTo(-200, H); ctx.fill(); ctx.restore();
  } else scene(ctx, i, t, IMG);
  captions(ctx, t);
  // the cover: first ~0.3 s, quick fade into the hook (client rule)
  const ca = 1 - sec(t, 0.3, 0.55);
  if (ca > 0) { ctx.save(); ctx.globalAlpha = ca; sCover(ctx, IMG); ctx.restore(); }
}

const IMAGES = {};
for (let k = 1; k <= 144; k++) { const n = String(k).padStart(3, '0'); IMAGES[`a${n}`] = `assets/clips/a/${n}.jpg`; IMAGES[`b${n}`] = `assets/clips/b/${n}.jpg`; }

M.film({
  fonts: [font(100, 400, DISPLAY), font(40, 800, UI)],
  images: IMAGES,
  hits: HITS,
  samples: (t) => (t < 0.6 ? 1 : 6),
  draw,
});
