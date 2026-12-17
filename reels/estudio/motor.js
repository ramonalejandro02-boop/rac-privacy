/* Motor "estudio": motion graphics oscuros tipo app (inspirado en reels de alto rendimiento).
 * - Subtítulo cinético arriba: la frase actual palabra por palabra, palabras clave en serif cursiva resaltada.
 * - Mundo SVG con cámara que siempre se mueve (keyframes + deriva suave).
 * - Tarjetas UI en HTML que entran con resorte, números que cuentan, rastreador de progreso 01/02/03.
 * - Portada como primer cuadro (COVER s) con fundido.
 * La página define window.SCENES = { tipo: s => [items] }, window.CHAPTERS (opcional) y window.COVER_HTML (opcional).
 * Item: { at, dur=.5, out?, layer:'world'|'ui', svg|html, anim:'pop'|'up'|'fade'|'draw'|'left'|'right', x?, y?, count?, update?(el,t,lt), sfx? }
 *       { kind:'cam', at, x, y, z, r=0, d=.8 }       -> mueve la cámara (coordenadas del mundo)
 *       { kind:'glow', at, c }                      -> cambia el color del brillo de fondo
 */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const eOut = k => 1 - Math.pow(1 - clamp(k), 3);
const eIO = k => { k = clamp(k); return k < .5 ? 4 * k ** 3 : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const eBack = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const spring = k => { k = clamp(k); return 1 - Math.exp(-7 * k) * Math.cos(11 * k); };
const P = (t, a, d) => clamp((t - a) / Math.max(1e-3, d));
const NS = 'http://www.w3.org/2000/svg';
const COVER = 0.35;
const A = { bg: '#0C0E13', card: '#15181F', line: 'rgba(255,255,255,.10)', txt: '#F4F5F7', dim: '#8B909A', acc: '#FFC53D', blue: '#3D7BFF', red: '#FF4D4F', green: '#3DDC84' };

let TL, ITEMS = [], CAMS = [], GLOWS = [], EVENTS = [], CH = null;
function W(s, re, nth = 0, off = 0) {
  const norm = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]/g, '');
  const m = s.words.filter(w => re.test(norm(w.w))); const w = m[Math.min(nth, m.length - 1)];
  if (!w) console.warn('W sin coincidencia', re, s.id);
  return (w ? w.t - s.start : 0) + off;
}
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

function build(tl) {
  TL = tl;
  const world = document.getElementById('world'), ui = document.getElementById('ui');
  tl.scenes.forEach(s => {
    (window.SCENES[s.tipo] || (() => []))(s).forEach(it => {
      const at = s.start + (it.at || 0);
      if (it.kind === 'cam') { CAMS.push({ t: at, x: it.x, y: it.y, z: it.z, r: it.r || 0, d: it.d || .8 }); EVENTS.push({ t: at, type: 'whoosh' }); return; }
      if (it.kind === 'glow') { GLOWS.push({ t: at, c: it.c }); return; }
      let node;
      if (it.layer === 'ui') {
        node = el('div', 'it'); node.innerHTML = it.html; node.style.left = (it.x || 0) + 'px'; node.style.top = (it.y || 0) + 'px'; ui.appendChild(node);
      } else {
        node = document.createElementNS(NS, 'g'); node.innerHTML = it.svg; world.appendChild(node);
      }
      const rec = { ...it, node, a: at, b: at + (it.dur ?? .5), o: it.out != null ? s.start + it.out : null, s };
      if (it.anim === 'draw') {
        rec.paths = [...node.querySelectorAll('path,line,circle,rect,ellipse,polyline')].filter(p => !p.closest('.nodraw') && p.getAttribute('stroke') && p.getAttribute('stroke') !== 'none').map(p => {
          const L = p.getTotalLength ? p.getTotalLength() : 100; p.style.strokeDasharray = L + 1; p.style.strokeDashoffset = L + 1; return { p, L }; });
        rec.fills = [...node.querySelectorAll('[data-fill]')];
      }
      if (it.count) rec.num = node.querySelector('.num');
      ITEMS.push(rec);
      if (it.sfx !== false) EVENTS.push({ t: at, type: it.sfx || (it.layer === 'ui' ? 'pop' : it.anim === 'draw' ? 'draw' : 'tick') });
    });
  });
  CAMS.sort((a, b) => a.t - b.t); GLOWS.sort((a, b) => a.t - b.t);
  buildTracker();
  if (window.COVER_HTML) document.getElementById('cover').innerHTML = window.COVER_HTML();
}

/* ---------- cámara ---------- */
function camAt(t) {
  if (!CAMS.length) return { x: 540, y: 960, z: 1, r: 0 };
  let c = { ...CAMS[0] };
  for (let i = 1; i < CAMS.length; i++) {
    const k = CAMS[i]; if (t < k.t) break;
    const p = eIO(P(t, k.t, k.d));
    c = { x: lerp(c.x, k.x, p), y: lerp(c.y, k.y, p), z: lerp(c.z, k.z, p), r: lerp(c.r, k.r, p) };
  }
  // deriva constante: nunca está quieta
  c.x += Math.sin(t * .45) * 10; c.y += Math.cos(t * .37) * 8; c.z *= 1 + .015 * Math.sin(t * .3); c.r += Math.sin(t * .25) * .6;
  return c;
}

/* ---------- animación de items ---------- */
function animate(r, t) {
  const k = P(t, r.a, r.b - r.a); const n = r.node; const ui = r.layer === 'ui';
  let op = 1, tr = '';
  if (t < r.a) op = 0;
  else switch (r.anim) {
    case 'draw':
      r.paths.forEach(({ p, L }, i) => { const kk = clamp(k * r.paths.length - i * .6); p.style.strokeDashoffset = (L + 1) * (1 - eOut(kk)); });
      r.fills.forEach(f => f.style.opacity = eOut(P(t, r.b - .2, .3)));
      break;
    case 'fade': op = eOut(k); break;
    case 'up': op = eOut(k * 1.6); tr = `translateY(${(1 - spring(k)) * 60}px)`; break;
    case 'left': op = eOut(k * 1.6); tr = `translateX(${(1 - spring(k)) * -120}px)`; break;
    case 'right': op = eOut(k * 1.6); tr = `translateX(${(1 - spring(k)) * 120}px)`; break;
    default: op = eOut(k * 2.5); tr = `scale(${lerp(.6, 1, spring(k))})`;
  }
  if (r.o != null && t > r.o) { const q = eIO(P(t, r.o, .3)); op *= 1 - q; tr += ` scale(${1 - .1 * q})`; }
  n.style.opacity = op; n.style.display = op <= .001 ? 'none' : '';
  if (!ui) { n.style.transformBox = 'fill-box'; n.style.transformOrigin = 'center'; }
  n.style.transform = tr;
  if (r.num) { const c = r.count, q = eOut(P(t, r.a, c.d || 1)); r.num.textContent = (c.fmt || (v => Math.round(v)))(lerp(c.from, c.to, q)); }
  if (r.update && t >= r.a) r.update(n, t, t - r.a, r);
}

/* ---------- subtítulo cinético ---------- */
const NORM = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]/g, '');
function chunks() {
  if (CH) return CH; CH = [];
  TL.scenes.forEach(s => { let g = []; const keys = (s.clave || []).map(NORM);
    s.words.forEach((w, i) => { const n = s.words[i + 1]; g.push({ ...w, key: keys.includes(NORM(w.w)) });
      const chars = g.reduce((a, x) => a + x.w.length + 1, 0), punct = /[.,:;?!]$/.test(w.w);
      if (!n || punct || chars > 24 || g.length >= 5 || n.t - (w.t + w.d) > .25) { CH.push({ words: g, end: n ? n.t : s.end }); g = []; } }); });
  return CH;
}
let lastC = -1;
function caption(t) {
  const C = chunks(), box = document.getElementById('cap');
  const ci = C.findIndex(c => t >= c.words[0].t - .08 && t < c.end - .02);
  if (ci < 0) { box.style.opacity = 0; return; }
  const c = C[ci];
  if (ci !== lastC) { box.innerHTML = c.words.map(w => `<span class="${w.key ? 'k' : ''}">${w.w.replace(/[.,:;]$/, '')}</span>`).join(' '); lastC = ci; }
  box.style.opacity = 1;
  box.querySelectorAll('span').forEach((sp, i) => { const w = c.words[i], k = P(t, w.t - .06, .18);
    sp.style.opacity = .12 + .88 * eOut(k); sp.style.transform = `translateY(${(1 - eOut(k)) * 14}px)`; sp.style.filter = `blur(${(1 - eOut(k)) * 6}px)`; });
}

/* ---------- rastreador de progreso ---------- */
function buildTracker() {
  const CHs = window.CHAPTERS || []; if (!CHs.length) return;
  const tr = document.getElementById('track');
  tr.innerHTML = `<div class="slots">${CHs.map((c, i) => `<div class="slot" id="slot${i}"><div class="n">0${i + 1}</div><div class="lb"><span class="lk">🔒</span><span class="nm">${c.label}</span></div></div>`).join('')}</div>
    <div class="bar"><div class="bl">DESBLOQUEADO <b id="ucount">0</b>/${CHs.length}</div><div class="segs">${CHs.map((c, i) => `<i id="seg${i}"></i>`).join('')}</div></div>`;
  CHs.forEach(c => { const s = TL.scenes.find(x => x.id === c.scene); c.t0 = s.start; c.t1 = s.end; EVENTS.push({ t: s.start + .15, type: 'unlock' }); });
}
function tracker(t) {
  const CHs = window.CHAPTERS || []; if (!CHs.length) return;
  const tr = document.getElementById('track'), first = CHs[0].t0 - TL.scenes[0].start;
  tr.style.opacity = eOut(P(t, (window.TRACK_IN ?? 1.2), .4)); tr.style.transform = `translateY(${(1 - spring(P(t, window.TRACK_IN ?? 1.2, .6))) * 40}px)`;
  let un = 0;
  CHs.forEach((c, i) => { const slot = document.getElementById('slot' + i), on = t >= c.t0 + .1, act = on && t < c.t1;
    if (on) un++;
    slot.className = 'slot' + (on ? ' on' : '') + (act ? ' act' : '');
    const k = P(t, c.t0 + .1, .5); slot.style.transform = act ? `scale(${1 + .06 * spring(k)})` : '';
    document.getElementById('seg' + i).style.backgroundSize = `${100 * eOut(P(t, c.t0 + .1, .6))}% 100%, auto`; });
  document.getElementById('ucount').textContent = un;
}

/* ---------- render ---------- */
function render(T) {
  const cv = document.getElementById('cover'); cv.style.opacity = 1 - eIO(P(T, COVER - .05, .25)); cv.style.display = T > COVER + .25 ? 'none' : 'block';
  const t = T - COVER, c = camAt(t);
  document.getElementById('cam').setAttribute('transform', `translate(540 960) scale(${c.z}) rotate(${c.r}) translate(${-c.x} ${-c.y})`);
  // fondo: brillo de color que cambia por escena y se mueve un poco
  let gc = GLOWS.length ? GLOWS[0].c : A.acc; for (const g of GLOWS) if (t >= g.t) gc = g.c;
  const gl = document.getElementById('glow'); gl.style.background = `radial-gradient(closest-side, ${gc}55, ${gc}18 55%, transparent)`;
  gl.style.transform = `translate(${Math.sin(t * .4) * 60}px, ${Math.cos(t * .3) * 50}px)`;
  document.getElementById('dots').style.backgroundPosition = `${-c.x * .15}px ${-c.y * .15}px`;
  for (const r of ITEMS) animate(r, t);
  caption(t); tracker(t);
}
window.__setup = tl => build(tl);
window.__render = t => render(t);
window.__events = () => EVENTS.map(e => ({ t: +(e.t + COVER).toFixed(3), type: e.type }));

/* ---------- piezas reutilizables ---------- */
// tarjeta tipo app: cabecera con 3 puntos + título monoespaciado
const card = (w, title, body, extra = '') => `<div class="card" style="width:${w}px" ${extra}><div class="hd"><i></i><i></i><i></i><span>${title}</span></div><div class="bd">${body}</div></div>`;
const chip = (txt, cls = '') => `<div class="chip ${cls}">${txt}</div>`;

/* Personaje "Rac": inventor con goggles. expr: 'wow' | 'feliz' | 'duda'. */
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
