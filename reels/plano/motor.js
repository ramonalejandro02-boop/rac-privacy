/* Motor de video estilo PLANO DE INVENTOR (fondo azul, líneas brillantes, lápiz de luz).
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
const K = { ink: '#F1F8FF', line: '#9FD3FF', bg: '#0B2545', red: '#E03131', orange: '#E8590C', brown: '#8D5524', yellow: '#FFE066', blue: '#4DABF7', navy: '#1C7ED6',
  steel: '#CED4DA', steelD: '#868E96', green: '#2F9E44', lime: '#8CE99A', gold: '#FAB005', skin: '#F2C08F', wood: '#C9935A', stone: '#ADB5BD', stoneD: '#868E96' };
const SW = 7;
const COVER = 0.35; // portada al inicio del video (s) antes de que arranque la línea de tiempo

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
const CAM = { z0: .90, z1: .96, cy: 690, sx: 540, sy: 800 };

function build(tl) {
  TL = tl;
  const world = document.getElementById('world');
  const X0 = -1200, X1 = tl.scenes.length * 1500 + 1200, Y0 = -1200, Y1 = 2600; let sm = '';
  for (let x = X0; x <= X1; x += 45) sm += `M${x} ${Y0} V ${Y1} `;
  for (let y = Y0; y <= Y1; y += 45) sm += `M${X0} ${y} H ${X1} `;
  let mj = ''; for (let x = X0; x <= X1; x += 225) mj += `M${x} ${Y0} V ${Y1} `; for (let y = Y0; y <= Y1; y += 225) mj += `M${X0} ${y} H ${X1} `;
  document.getElementById('smudges').innerHTML = `<path d="${sm}" stroke="#5FA8E8" stroke-opacity=".10" stroke-width="2"/><path d="${mj}" stroke="#5FA8E8" stroke-opacity=".22" stroke-width="3"/>`;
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
      if (it.shake) SHAKES.push({ t: at + (it.kind === 'pop' ? .1 : 0), amp: it.shake });
      if (it.update || it.kind === 'anim') ANIMS.push({ ig, at, dur: it.dur || 0, s, update: it.update });
    });
  });
  document.getElementById('hand').innerHTML = penSVG();
  if (window.COVER_SVG) document.getElementById('cover').innerHTML = window.COVER_SVG();
}

/* Lápiz de luz: punto brillante con destello en la punta (0,0). */
function penSVG() {
  return `<circle r="46" fill="url(#glow)"/><circle r="11" fill="#FFF"/>
    <g class="rays" stroke="#FFE066" stroke-width="5" stroke-linecap="round">${[0, 60, 120, 180, 240, 300].map(a => `<line x1="0" y1="-20" x2="0" y2="-34" transform="rotate(${a})"/>`).join('')}</g>`;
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
const SHAKES = []; // {t, amp}
function render(T) {
  const cv = document.getElementById('cover'); cv.style.opacity = 1 - eIO(P(T, COVER - .05, .25)); cv.style.display = T > COVER + .25 ? 'none' : 'block';
  const t = T - COVER;
  const c = camAt(t);
  let shx = 0, shy = 0; for (const sh of SHAKES) { const k = t - sh.t; if (k > 0 && k < .35) { const d = sh.amp * (1 - k / .35); shx += Math.sin(k * 90) * d; shy += Math.cos(k * 70) * d; } }
  document.getElementById('cam').setAttribute('transform', `translate(${CAM.sx - c.cx * c.z + shx} ${CAM.sy - c.cy * c.z + shy}) scale(${c.z})`);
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
  hand.querySelector('.rays').setAttribute('transform', `rotate(${t * 240}) scale(${hp ? 1 + .15 * Math.sin(t * 30) : .6})`);
  hand.style.opacity = hp ? 1 : 0;
  if (hp) hand.setAttribute('transform', `translate(${hp[0]} ${hp[1]})`);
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

/* Personaje "Rac": inventor con goggles. expr: 'wow' | 'feliz' | 'duda'. Centro de la cabeza en (x,y), radio 100*s. */
function rac(x, y, expr = 'wow', s = 1) {
  const O = '#0B1A2E', skin = '#F6C69A';
  const brow = expr === 'wow' ? 'M-58 -38 Q -36 -62 -14 -44 M14 -44 Q 36 -62 58 -38' : expr === 'duda' ? 'M-58 -40 Q -36 -50 -14 -40 M14 -50 Q 36 -64 58 -48' : 'M-56 -40 Q -36 -52 -16 -42 M16 -42 Q 36 -52 56 -40';
  const eye = expr === 'wow' ? 15 : 11;
  const mouth = expr === 'wow' ? `<ellipse cx="0" cy="48" rx="24" ry="30" fill="#7A1F1F" stroke="${O}" stroke-width="7"/><ellipse cx="0" cy="62" rx="13" ry="9" fill="#FF8787"/>`
    : expr === 'duda' ? `<path d="M-26 52 Q 0 40 28 56" stroke="${O}" stroke-width="8" fill="none" stroke-linecap="round"/>`
    : `<path d="M-36 36 Q 0 82 36 36 Z" fill="#7A1F1F" stroke="${O}" stroke-width="7" stroke-linejoin="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-92 110 Q -100 160 -120 220 H 120 Q 100 160 92 110 Z" fill="#F08C00" stroke="${O}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M-30 112 L 0 150 L 30 112" fill="none" stroke="${O}" stroke-width="7" stroke-linejoin="round"/>
    <circle cx="-100" cy="10" r="20" fill="${skin}" stroke="${O}" stroke-width="7"/><circle cx="100" cy="10" r="20" fill="${skin}" stroke="${O}" stroke-width="7"/>
    <ellipse cx="0" cy="10" rx="100" ry="112" fill="${skin}" stroke="${O}" stroke-width="8"/>
    <path d="M-96 -30 Q -100 -120 0 -118 Q 100 -120 96 -30 Q 70 -80 30 -84 Q 0 -60 -40 -86 Q -80 -76 -96 -30 Z" fill="#5C3A21" stroke="${O}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M-98 -70 H 98" stroke="${O}" stroke-width="12"/><path d="M-98 -70 H 98" stroke="#E03131" stroke-width="6"/>
    <circle cx="-38" cy="-76" r="30" fill="#74C0FC" stroke="${O}" stroke-width="8"/><circle cx="38" cy="-76" r="30" fill="#74C0FC" stroke="${O}" stroke-width="8"/>
    <path d="M-50 -88 L -40 -96 M26 -88 L 36 -96" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <path d="${brow}" stroke="${O}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="-36" cy="-6" r="${eye + 8}" fill="#fff" stroke="${O}" stroke-width="5"/><circle cx="36" cy="-6" r="${eye + 8}" fill="#fff" stroke="${O}" stroke-width="5"/>
    <circle cx="-34" cy="-4" r="${eye - 4}" fill="${O}"/><circle cx="38" cy="-4" r="${eye - 4}" fill="${O}"/>
    <path d="M-4 6 Q 10 22 -4 28" stroke="#C97B4A" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="-62" cy="30" r="14" fill="#FF8787" opacity=".5"/><circle cx="62" cy="30" r="14" fill="#FF8787" opacity=".5"/>
    ${mouth}
  </g>`;
}
