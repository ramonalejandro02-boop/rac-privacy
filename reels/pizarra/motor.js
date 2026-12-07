/* Motor de video estilo pizarra blanca (video scribe).
 * La página que lo usa define window.SCENES = { tipo: s => [items] } antes de __setup.
 * Item: { kind: 'draw'|'text'|'pop'|'anim', at, dur, svg, update?(ig, t, lt, s) }
 *  - draw: los trazos (path/line) se dibujan en orden; los elementos con data-fill se colorean al terminar.
 *  - text: el texto se escribe de izquierda a derecha.
 *  - pop:  aparece con un pequeño rebote.
 *  - anim: se llama update() en cada cuadro (también se puede añadir update a draw/pop).
 */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const eOut = k => 1 - Math.pow(1 - clamp(k), 3);
const eIO = k => { k = clamp(k); return k < .5 ? 4 * k ** 3 : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const eBack = k => { k = clamp(k); const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const P = (t, a, d) => clamp((t - a) / Math.max(1e-3, d));
function rnd(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const NS = 'http://www.w3.org/2000/svg';
const K = { ink: '#1d1d1f', red: '#E03131', orange: '#E8590C', brown: '#8D5524', yellow: '#FFE066', blue: '#4DABF7', navy: '#1C7ED6',
  steel: '#CED4DA', steelD: '#868E96', green: '#2F9E44', lime: '#8CE99A', gold: '#FAB005', skin: '#F2C08F', wood: '#C9935A', stone: '#ADB5BD', stoneD: '#868E96' };
const SW = 7;

/* ---------- primitivas de dibujo ---------- */
const st = (d, fill, w = SW, extra = '') => `<path d="${d}" ${fill ? `data-fill="${fill}"` : ''} ${/\bstroke=/.test(extra) ? '' : `stroke="${K.ink}"`} stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const circ = (cx, cy, r, fill, w = SW, extra = '') => st(`M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`, fill, w, extra);
const rect = (x, y, w, h, fill, sw = SW, extra = '') => st(`M${x} ${y} H ${x + w} V ${y + h} H ${x} Z`, fill, sw, extra);
const tx = (x, y, s, size = 64, col = K.ink, anchor = 'middle', rot = 0) =>
  `<text x="${x}" y="${y}" font-family="Kalam" font-weight="700" font-size="${size}" fill="${col}" text-anchor="${anchor}" transform="rotate(${rot} ${x} ${y})">${s}</text>`;
const col = c => `stroke="${c}"`;
function arrow(x1, y1, x2, y2, c = K.ink, bend = 40, w = 7) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 30, mx = (x1 + x2) / 2 - Math.sin(a) * bend, my = (y1 + y2) / 2 + Math.cos(a) * bend;
  const a2 = Math.atan2(y2 - my, x2 - mx);
  return st(`M${x1} ${y1} Q ${mx} ${my} ${x2} ${y2} M${x2 - h * Math.cos(a2 - .5)} ${y2 - h * Math.sin(a2 - .5)} L${x2} ${y2} L${x2 - h * Math.cos(a2 + .5)} ${y2 - h * Math.sin(a2 + .5)}`, null, w, col(c));
}
const check = (x, y, s = 1) => st(`M${x - 22 * s} ${y} L${x - 4 * s} ${y + 20 * s} L${x + 30 * s} ${y - 26 * s}`, null, 10 * s, col(K.green));
const cross = (x, y, s = 1) => st(`M${x - 26 * s} ${y - 26 * s} L${x + 26 * s} ${y + 26 * s} M${x + 26 * s} ${y - 26 * s} L${x - 26 * s} ${y + 26 * s}`, null, 10 * s, col(K.red));
const badge = (x, y, n, c = K.red) => circ(x, y, 46, c, 7) + tx(x, y + 22, n, 64, c);
function stonePoly(cx, cy, r, seed, angular = true) {
  const q = rnd(seed), n = angular ? 5 + Math.floor(q() * 3) : 14;
  const pts = Array.from({ length: n }, (_, j) => { const a = j / n * Math.PI * 2 + q() * .3, rr = r * (angular ? .7 + q() * .45 : 1);
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * (angular ? 1 : 1)]; });
  return 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L') + ' Z';
}

/* ---------- motor ---------- */
let TL;
function W(s, re, nth = 0, off = 0) {
  const norm = x => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const m = s.words.filter(w => re.test(norm(w.w))); const w = m[Math.min(nth, m.length - 1)];
  return (w ? w.t - s.start : 0) + off;
}
const STROKES = [], FILLS = [], TEXTS = [], POPS = [], ANIMS = [];
const OFF = i => ({ x: i * 1500, y: (i % 2) * 300 });
// Zona segura de Reels de Facebook: arriba ~250px (barra), abajo ~400px (nombre y texto), derecha ~120px (botones).
const CAM = { z0: .90, z1: .96, cy: 690, sx: 495, sy: 800 };

function build(tl) {
  TL = tl;
  const world = document.getElementById('world');
  const r = rnd(99); let sm = '';
  for (let i = 0; i < 70; i++) sm += `<ellipse cx="${-600 + r() * 15000}" cy="${-400 + r() * 2600}" rx="${120 + r() * 260}" ry="${60 + r() * 140}" fill="#C9CED6" opacity="${.08 + r() * .12}" filter="url(#smudge)"/>`;
  document.getElementById('smudges').innerHTML = sm;
  tl.scenes.forEach((s, i) => {
    const o = OFF(i), g = document.createElementNS(NS, 'g');
    g.setAttribute('transform', `translate(${o.x} ${o.y})`); world.appendChild(g);
    (window.SCENES[s.tipo] || (() => []))(s).forEach(it => {
      const at = s.start + it.at;
      const ig = document.createElementNS(NS, 'g'); ig.innerHTML = it.svg || ''; g.appendChild(ig);
      if (it.kind === 'draw') {
        ig.querySelectorAll('[data-fill]').forEach(el => { const f = el.cloneNode(); f.setAttribute('fill', el.dataset.fill); f.setAttribute('stroke', 'none');
          f.removeAttribute('data-fill'); f.classList.add('fl'); el.parentNode.insertBefore(f, el); });
        const els = [...ig.querySelectorAll('path:not(.fl), line')].filter(e => !e.closest('.nodraw'));
        const lens = els.map(e => e.getTotalLength()); const tot = lens.reduce((a, b) => a + b, 0) || 1;
        let acc = 0;
        els.forEach((e, j) => { const a = at + it.dur * acc / tot; acc += lens[j]; const b = at + it.dur * acc / tot;
          e.style.strokeDasharray = lens[j] + 1; e.style.strokeDashoffset = lens[j] + 1; STROKES.push({ e, a, b, L: lens[j] }); });
        ig.querySelectorAll('.fl').forEach(f => { f.style.opacity = 0; FILLS.push({ e: f, a: at + it.dur * .5, b: at + it.dur + .25 }); });
      } else if (it.kind === 'text') {
        const t = ig.querySelector('text'); const bb = t.getBBox();
        const cid = 'c' + TEXTS.length, cp = document.createElementNS(NS, 'clipPath'); cp.id = cid;
        const rc = document.createElementNS(NS, 'rect'); rc.setAttribute('x', bb.x - 10); rc.setAttribute('y', bb.y - 20);
        rc.setAttribute('height', bb.height + 40); rc.setAttribute('width', 0); cp.appendChild(rc); ig.appendChild(cp);
        t.setAttribute('clip-path', `url(#${cid})`);
        TEXTS.push({ rc, bb, a: at, b: at + it.dur, el: t });
      } else if (it.kind === 'pop') {
        ig.style.opacity = 0; POPS.push({ ig, a: at, b: at + (it.dur || .5) });
      }
      if (it.update || it.kind === 'anim') ANIMS.push({ ig, at, dur: it.dur || 0, s, update: it.update });
    });
  });
  document.getElementById('hand').innerHTML = handSVG();
}

/* Mano que sostiene el marcador: la punta está en (0,0). Dedos hechos con cápsulas (línea gruesa con contorno). */
function handSVG(skin = K.skin, sleeve = K.navy) {
  const INK = K.ink, SH = '#DDA470';
  const cap = (x1, y1, x2, y2, w, c) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${w + 11}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  return `<g transform="rotate(38)">
    ${cap(430, 70, 900, 210, 150, sleeve)}
    ${cap(300, 50, 430, 72, 112, skin)}
    <path d="M428 -2 Q 446 70 428 144" stroke="${INK}" stroke-width="6" fill="none"/>
    <g transform="rotate(-16)">
      <path d="M0 0 L 34 -12 L 34 12 Z" fill="${INK}"/>
      <rect x="32" y="-16" width="26" height="32" rx="5" fill="#ADB5BD" stroke="${INK}" stroke-width="5"/>
      <rect x="56" y="-18" width="250" height="36" rx="8" fill="#343A40" stroke="${INK}" stroke-width="5"/>
      <rect x="290" y="-20" width="64" height="40" rx="10" fill="#E03131" stroke="${INK}" stroke-width="5"/>
    </g>
    ${cap(210, 30, 318, 52, 130, skin)}
    ${cap(196, 86, 240, 100, 42, skin)}${cap(232, 112, 270, 118, 36, skin)}
    ${cap(140, 40, 214, 58, 40, skin)}
    ${cap(104, -40, 226, -24, 38, skin)}
    <path d="M110 -54 Q 100 -40 112 -26" stroke="${SH}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M160 -56 Q 168 -44 160 -30 M246 -6 Q 258 6 250 18 M276 4 Q 288 16 280 28" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
  </g>`;
}

function camAt(t) {
  const S = TL.scenes;
  let i = S.findIndex(s => t >= s.start && t < s.end); if (i < 0) i = t < S[0].start ? 0 : S.length - 1;
  const o = OFF(i), lt = t - S[i].start, d = S[i].end - S[i].start;
  let cx = o.x + 540, cy = o.y + CAM.cy, z = lerp(CAM.z0, CAM.z1, lt / d);
  const tr = .6;
  if (i > 0 && lt < tr) { const p = OFF(i - 1), k = eIO(lt / tr);
    cx = lerp(p.x + 540, cx, k); cy = lerp(p.y + CAM.cy, cy, k); z = lerp(CAM.z1, CAM.z0, k) * (1 - .12 * Math.sin(Math.PI * k)); }
  return { cx, cy, z };
}

let CH = null, lastC = -1, EV = null;
function render(t) {
  const c = camAt(t);
  document.getElementById('cam').setAttribute('transform', `translate(${CAM.sx - c.cx * c.z} ${CAM.sy - c.cy * c.z}) scale(${c.z})`);
  let pen = null;
  for (const s of STROKES) { const k = clamp((t - s.a) / Math.max(.001, s.b - s.a)); s.e.style.strokeDashoffset = (s.L + 1) * (1 - k);
    if (k > 0 && k < 1) pen = { e: s.e, l: s.L * k }; }
  for (const f of FILLS) f.e.style.opacity = eOut(P(t, f.a, f.b - f.a)) * .92;
  let txtPen = null;
  for (const x of TEXTS) { const k = eIO(P(t, x.a, x.b - x.a)); x.rc.setAttribute('width', (x.bb.width + 20) * k);
    if (k > 0 && k < 1) txtPen = { el: x.el, x: x.bb.x + x.bb.width * k, y: x.bb.y + x.bb.height * .75 }; }
  for (const p of POPS) { const k = P(t, p.a, p.b - p.a); p.ig.style.opacity = clamp(k * 2);
    p.ig.style.transformBox = 'fill-box'; p.ig.style.transformOrigin = 'center'; p.ig.style.transform = `scale(${lerp(.5, 1, eBack(k))})`; }
  for (const a of ANIMS) if (a.update) a.update(a.ig, t, t - a.at, a.s);

  const hand = document.getElementById('hand');
  let hp = null;
  if (pen) { const pt = pen.e.getPointAtLength(pen.l); const q = new DOMPoint(pt.x, pt.y).matrixTransform(pen.e.getScreenCTM()); hp = [q.x, q.y]; }
  else if (txtPen) { const q = new DOMPoint(txtPen.x, txtPen.y + 6 * Math.sin(t * 40)).matrixTransform(txtPen.el.getScreenCTM()); hp = [q.x, q.y]; }
  if (hp) hand.setAttribute('transform', `translate(${hp[0]} ${hp[1]})`);
  else {
    const last = penEvent(t, -1), next = penEvent(t, 1), away = [1250, 2150];
    let x = away[0], y = away[1];
    if (last) { const k = eOut(P(t, last.t, .6)); x = lerp(last.x, away[0], k); y = lerp(last.y, away[1], k); }
    if (next && next.t - t < .35) { const k = eIO(1 - (next.t - t) / .35); x = lerp(x, next.x, k); y = lerp(y, next.y, k); }
    hand.setAttribute('transform', `translate(${x} ${y})`);
  }
  subs(t);
}
function events() {
  if (EV) return EV; EV = [];
  for (const s of STROKES) { EV.push({ t: s.a, st: 1, e: s.e, l: 0 }); EV.push({ t: s.b, st: 0, e: s.e, l: s.L }); }
  for (const x of TEXTS) { EV.push({ t: x.a, st: 1, x, px: x.bb.x }); EV.push({ t: x.b, st: 0, x, px: x.bb.x + x.bb.width }); }
  EV.sort((a, b) => a.t - b.t); return EV;
}
function evPt(ev) {
  const camInv = document.getElementById('cam').getCTM().inverse(), c = camAt(ev.t);
  let w;
  if (ev.e) { const pt = ev.e.getPointAtLength(ev.l); w = new DOMPoint(pt.x, pt.y).matrixTransform(ev.e.getCTM()).matrixTransform(camInv); }
  else w = new DOMPoint(ev.px, ev.x.bb.y + ev.x.bb.height * .75).matrixTransform(ev.x.el.getCTM()).matrixTransform(camInv);
  return { t: ev.t, x: 540 + (w.x - c.cx) * c.z, y: 860 + (w.y - c.cy) * c.z };
}
function penEvent(t, dir) {
  const E = events();
  if (dir < 0) { for (let i = E.length - 1; i >= 0; i--) if (E[i].t <= t && !E[i].st) return evPt(E[i]); }
  else { for (const e of E) if (e.t > t && e.st) return evPt(e); }
  return null;
}
function chunks() {
  if (CH) return CH; CH = [];
  TL.scenes.forEach(s => { let g = [];
    s.words.forEach((w, i) => { const n = s.words[i + 1]; g.push(w);
      const chars = g.reduce((a, x) => a + x.w.length + 1, 0);
      if (g.length >= 3 || chars > 16 || !n || n.t - (w.t + w.d) > .2) { CH.push({ words: g, end: n ? n.t : s.end - .05 }); g = []; } }); });
  return CH;
}
function subs(t) {
  const C = chunks(), ci = C.findIndex(c => t >= c.words[0].t - .04 && t < c.end), pill = document.getElementById('pill');
  if (ci < 0) { pill.style.opacity = 0; return; }
  const c = C[ci]; if (ci !== lastC) { pill.innerHTML = c.words.map(w => `<span>${w.w}</span>`).join(''); lastC = ci; }
  pill.style.opacity = 1;
  const sp = pill.querySelectorAll('span');
  c.words.forEach((w, i) => { const on = t >= w.t && t < (c.words[i + 1] ? c.words[i + 1].t : c.end); sp[i].className = on ? 'on' : (t < w.t ? 'fut' : ''); });
}
window.__setup = tl => build(tl);
window.__render = t => render(t);
