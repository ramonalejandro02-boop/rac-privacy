// "Los amigos que rompieron el techo" (Marcos 2) — estilo SILUETAS AL ATARDECER:
// cielos en degradado (atardecer, noche, amanecer), sol con rayos, colinas en capas con bruma,
// personas en silueta negra con filo de luz, palmeras y pasto que se mecen, pájaros y polvo dorado.
// Letras: Cinzel (letreros), Cormorant Garamond itálica (palabras clave y versículo), Montserrat (subtítulos).
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const COVER = 0.32, FLOOR = 1480, TAU = Math.PI * 2;
  const INK = '#0E0810', INKC = [14, 8, 16];
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));
  const pop = (t, a, d = 0.5) => ease.outCubic(clamp((t - a) / d));
  const N = (x) => Math.sin(x) * 0.6 + Math.sin(x * 2.31 + 1.3) * 0.3 + Math.sin(x * 4.7 + 0.4) * 0.1;
  const rgb = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
  const mixc = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  const zoomAt = (ctx, cx, cy, z, fn) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore(); };

  // ---------- cielo ----------
  const MOODS = {
    tarde: { top: [44, 26, 74], mid: [184, 70, 100], low: [250, 140, 72], hor: [255, 210, 130], sun: [255, 238, 190], rim: [255, 176, 100] },
    noche: { top: [8, 12, 36], mid: [26, 36, 84], low: [70, 64, 124], hor: [150, 110, 140], sun: [236, 232, 214], rim: [170, 170, 230], stars: 1, moon: 1 },
    alba: { top: [70, 96, 166], mid: [226, 150, 146], low: [255, 196, 128], hor: [255, 236, 186], sun: [255, 248, 220], rim: [255, 214, 150] },
    rojo: { top: [36, 10, 30], mid: [130, 30, 44], low: [226, 92, 52], hor: [255, 168, 92], sun: [255, 224, 170], rim: [255, 150, 90] },
  };
  let RIM = MOODS.tarde.rim;
  const STARS = []; for (let i = 0; i < 140; i++) STARS.push([U.hash(i, 11) * W, U.hash(i, 12) * 1000, 0.6 + U.hash(i, 13) * 1.8, U.hash(i, 14) * 9]);
  const CLOUDS = []; for (let i = 0; i < 7; i++) CLOUDS.push([U.hash(i, 21) * 1400, 300 + U.hash(i, 22) * 700, 160 + U.hash(i, 23) * 220, 14 + U.hash(i, 24) * 22, 6 + U.hash(i, 25) * 10]);
  function sky(ctx, t, mood, o = {}) {
    const M = MOODS[mood]; RIM = M.rim;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgb(M.top)); g.addColorStop(0.42, rgb(M.mid)); g.addColorStop(0.64, rgb(M.low)); g.addColorStop(0.76, rgb(M.hor)); g.addColorStop(1, rgb(M.hor));
    ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
    if (M.stars) STARS.forEach(([x, y, r, p]) => { ctx.fillStyle = `rgba(255,250,235,${0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.2 + p))})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); });
    const sun = o.sun || { x: 540, y: 1250, r: 120 };
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, sun.r * 6); gl.addColorStop(0, rgb(M.sun, M.moon ? 0.35 : 0.65)); gl.addColorStop(0.25, rgb(M.low, 0.25)); gl.addColorStop(1, rgb(M.low, 0)); ctx.fillStyle = gl; ctx.fillRect(-200, -200, W + 400, H + 400);
    if (o.rays) { ctx.translate(sun.x, sun.y); ctx.rotate(t * 0.04); for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.fillStyle = rgb(M.sun, 0.05 * o.rays * (0.6 + 0.4 * Math.sin(t * 1.3 + i * 2))); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1800, -90); ctx.lineTo(1800, 90); ctx.closePath(); ctx.fill(); } }
    ctx.restore();
    ctx.fillStyle = rgb(M.sun); ctx.beginPath(); ctx.arc(sun.x, sun.y, sun.r, 0, TAU); ctx.fill();
    if (M.moon) { ctx.fillStyle = rgb(M.top, 0.9); ctx.beginPath(); ctx.arc(sun.x + sun.r * 0.45, sun.y - sun.r * 0.2, sun.r * 0.9, 0, TAU); ctx.fill(); }
    CLOUDS.forEach(([x0, y, w, h, sp], i) => { const x = ((x0 + t * sp) % 1500) - 200; ctx.fillStyle = rgb(mixc(M.mid, M.hor, 0.4 + 0.1 * (i % 3)), 0.28); ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, TAU); ctx.ellipse(x + w * 0.4, y - h * 0.6, w * 0.5, h * 0.8, 0, 0, TAU); ctx.fill(); });
  }
  function hills(ctx, t, mood, o = {}) {
    const M = MOODS[mood], pan = o.pan || 0;
    [[1170, 80, 0.0035, 0.42, 1, 0.2], [1290, 55, 0.006, 0.66, 4, 0.5], [1400, 34, 0.011, 0.86, 7, 1]].forEach(([y, a, f, k, sd, par]) => {
      ctx.fillStyle = rgb(mixc(M.low, INKC, k)); ctx.beginPath(); ctx.moveTo(-200, H + 200);
      for (let x = -200; x <= W + 200; x += 20) ctx.lineTo(x, y + (o.lift || 0) + a * N(x * f + sd + pan * par));
      ctx.lineTo(W + 200, H + 200); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const hz = ctx.createLinearGradient(0, y - 60, 0, y + 80); hz.addColorStop(0, rgb(M.hor, 0)); hz.addColorStop(0.5, rgb(M.hor, 0.1)); hz.addColorStop(1, rgb(M.hor, 0)); ctx.fillStyle = hz; ctx.fillRect(-200, y - 60, W + 400, 140); ctx.restore();
    });
    const gg = ctx.createLinearGradient(0, FLOOR, 0, H); gg.addColorStop(0, rgb(mixc(M.low, INKC, 0.88))); gg.addColorStop(0.25, INK); gg.addColorStop(1, INK); ctx.fillStyle = gg; ctx.fillRect(-200, FLOOR, W + 400, H);
  }
  function grass(ctx, t, y = FLOOR, x0 = -60, x1 = W + 60) {
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let x = x0; x < x1; x += 9) { const h = 18 + U.hash(Math.round(x), 31) * 46, b = 10 * N(t * 1.4 + x * 0.012) + 4; ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.quadraticCurveTo(x + b * 0.4, y - h * 0.6, x + b, y - h); ctx.stroke(); }
  }
  function birds(ctx, t, n = 5, y0 = 520, sd = 0) {
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) { const h = U.hash(i, 41 + sd), sp = 50 + h * 50, x = ((h * 1300 + t * sp) % 1500) - 200, y = y0 + U.hash(i, 42 + sd) * 360 + 14 * Math.sin(t * 1.1 + i), s = 0.7 + U.hash(i, 43 + sd) * 0.6, w = Math.sin(t * 9 + i * 1.7) * 0.6;
      ctx.beginPath(); ctx.moveTo(x - 22 * s, y - 12 * s * w - 4 * s); ctx.quadraticCurveTo(x - 8 * s, y - 10 * s * w, x, y); ctx.quadraticCurveTo(x + 8 * s, y - 10 * s * w, x + 22 * s, y - 12 * s * w - 4 * s); ctx.stroke(); }
  }
  function motes(ctx, t, n = 40, k = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const h = U.hash(i, 51), p = (t * (0.03 + h * 0.04) + U.hash(i, 52)) % 1, x = U.hash(i, 53) * W + 30 * Math.sin(t * 0.7 + i), y = 1500 - p * 1300;
      ctx.fillStyle = rgb(RIM, 0.5 * k * Math.sin(p * Math.PI)); ctx.beginPath(); ctx.arc(x, y, 1.5 + h * 3, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  // dibuja algo en silueta con filo de luz (rim) del lado del sol
  function sil(ctx, rim, fn) { if (rim) { ctx.save(); ctx.translate(rim * 4, -3); ctx.fillStyle = rgb(RIM, 0.9); ctx.strokeStyle = rgb(RIM, 0.9); fn(); ctx.restore(); } ctx.save(); ctx.fillStyle = INK; ctx.strokeStyle = INK; fn(); ctx.restore(); }
  function palm(ctx, x, y, s, t, ph = 0, rim = -1) {
    const sw = 0.06 * N(t * 0.8 + ph);
    sil(ctx, rim, () => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
      let px = 0, py = 0, a = -Math.PI / 2 + 0.12; for (let i = 0; i < 9; i++) { a += sw * 0.3 + 0.012; const nx = px + Math.cos(a) * 62, ny = py + Math.sin(a) * 62; ctx.lineWidth = 30 - i * 1.8; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke(); px = nx; py = ny; }
      for (let i = 0; i < 8; i++) { const fa = -Math.PI / 2 + (i - 3.5) * 0.42 + sw * 2 + 0.06 * Math.sin(t * 2 + i), L = 230;
        ctx.save(); ctx.translate(px, py); ctx.rotate(fa); ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(L * 0.5, -40 - 10 * Math.abs(Math.cos(fa)), L, 30 + 50 * Math.abs(Math.cos(fa))); ctx.quadraticCurveTo(L * 0.5, -10, 0, 8); ctx.closePath(); ctx.fill();
        for (let j = 1; j < 8; j++) { const fx = L * j / 8, fy = -30 + j * 6; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 16, fy + 34); ctx.lineWidth = 6; ctx.stroke(); } ctx.restore(); }
      ctx.restore(); });
  }

  // ---------- personas en silueta ----------
  function person(ctx, o) {
    const s = o.s || 1, dir = o.dir || 1, t = o.t || 0, ph = o.ph || 0, spd = o.spd || 1;
    const wk = o.walk ? Math.sin(t * 7 * spd + ph) * o.walk : 0, br = Math.sin(t * 1.9 + ph) * 3;
    const sit = o.sit || 0, rec = o.recline || 0, kn = o.kneel || 0;
    if (o.glow) { const hx = o.x + 6 * s * dir, hy = o.y - 300 * s + 120 * sit * s; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 260 * s); g.addColorStop(0, `rgba(255,236,180,${0.75 * o.glow})`); g.addColorStop(0.35, `rgba(255,200,120,${0.3 * o.glow})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(hx - 300 * s, hy - 300 * s, 600 * s, 600 * s); ctx.restore(); }
    const arms = o.arms || [0.1 - 0.35 * wk, 0.1 + 0.35 * wk], bend = o.bend || [0.25, 0.25];
    sil(ctx, o.rim == null ? -1 : o.rim, () => {
      ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s * dir, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const bob = o.walk ? -Math.abs(Math.sin(t * 7 * spd + ph)) * 6 : 0;
      ctx.translate(0, 120 * sit + 66 * kn + bob);
      // parte de abajo (túnica y pies)
      ctx.save(); ctx.translate(0, -150); ctx.rotate(-Math.PI / 2 * sit); ctx.scale(1 + 0.3 * kn, 1 - 0.48 * kn);
      const sw = 10 * wk + 3 * N(t * 1.3 + ph);
      ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(36, 0); ctx.quadraticCurveTo(52, 70, 58 + sw, 128); ctx.quadraticCurveTo(30 + sw, 138, sw, 131); ctx.quadraticCurveTo(-30 + sw, 138, -56 + sw, 128); ctx.quadraticCurveTo(-50, 70, -36, 0); ctx.fill();
      [-1, 1].forEach((k) => { const fx = k * wk * 28, lift = Math.max(0, k * wk) * 10; ctx.fillRect(fx - 6, 118 - lift, 16, 28); ctx.beginPath(); ctx.ellipse(fx + 10, 146 - lift, 22, 8, 0, 0, TAU); ctx.fill(); });
      ctx.restore();
      // parte de arriba
      ctx.save(); ctx.translate(0, -150); ctx.rotate((o.lean || 0) - Math.PI / 2 * rec); ctx.translate(0, br * 0.3);
      ctx.beginPath(); ctx.moveTo(-38, 6); ctx.lineTo(38, 6); ctx.lineTo(36, -92); ctx.quadraticCurveTo(30, -110, 10, -112); ctx.lineTo(-14, -112); ctx.quadraticCurveTo(-36, -108, -38, -88); ctx.closePath(); ctx.fill();
      ctx.fillRect(-8, -132, 22, 28);
      ctx.save(); ctx.translate(4, -128); ctx.rotate(-(o.up || 0) * 0.45); ctx.translate(-4, 128);
      ctx.beginPath(); ctx.arc(6, -152, 30, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(30, -164); ctx.lineTo(45, -150); ctx.lineTo(33, -143); ctx.fill();
      if (o.beard) { ctx.beginPath(); ctx.moveTo(-12, -144); ctx.quadraticCurveTo(2, -88, 42, -130); ctx.lineTo(34, -148); ctx.closePath(); ctx.fill(); }
      if (o.hair) { ctx.beginPath(); ctx.moveTo(-22, -176); ctx.quadraticCurveTo(-48, -150, -40, -104); ctx.lineTo(-14, -108); ctx.quadraticCurveTo(-22, -140, -6, -180); ctx.closePath(); ctx.fill(); }
      if (o.hood) { ctx.beginPath(); ctx.moveTo(-36, -150); ctx.quadraticCurveTo(-38, -194, 4, -192); ctx.quadraticCurveTo(38, -190, 36, -160); ctx.lineTo(24, -164); ctx.quadraticCurveTo(8, -178, -10, -170); ctx.quadraticCurveTo(-28, -150, -20, -108); ctx.lineTo(-48, -94); ctx.closePath(); ctx.fill(); }
      if (o.veil) { ctx.beginPath(); ctx.moveTo(-36, -150); ctx.quadraticCurveTo(-38, -196, 6, -194); ctx.quadraticCurveTo(40, -192, 38, -158); ctx.lineTo(26, -160); ctx.quadraticCurveTo(10, -176, -10, -168); ctx.quadraticCurveTo(-30, -130, -30, -40); ctx.lineTo(-56, -30); ctx.quadraticCurveTo(-56, -110, -36, -150); ctx.fill(); }
      ctx.restore();
      const arm = (a, b) => { const sx = 2, sy = -96, ex = sx + 62 * Math.sin(a), ey = sy + 62 * Math.cos(a), hx = ex + 58 * Math.sin(a + b), hy = ey + 58 * Math.cos(a + b);
        ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke(); ctx.beginPath(); ctx.arc(hx, hy, 11, 0, TAU); ctx.fill(); };
      arm(arms[0], bend[0]); arm(arms[1], bend[1]);
      if (o.roll) { ctx.beginPath(); ctx.ellipse(10, -100, 70, 20, -0.35, 0, TAU); ctx.fill(); }
      ctx.restore();
      ctx.restore();
    });
  }
  const MAN = { beard: 1 };
  const FRIENDS = [{ hood: 1, beard: 1 }, { beard: 1 }, { hood: 1 }, { hair: 1, beard: 1 }];
  const JESUS = { hair: 1, beard: 1, glow: 1 };
  const PEOPLE = []; for (let i = 0; i < 24; i++) PEOPLE.push({ hood: U.hash(i, 61) < 0.4, veil: U.hash(i, 61) > 0.78, beard: U.hash(i, 62) < 0.5, hair: U.hash(i, 63) < 0.25, ph: i * 1.7 });
  function crowd(ctx, t, list, o = {}) { list.forEach(([x, s, d], i) => { const P = PEOPLE[(i + (o.seed || 0)) % PEOPLE.length]; const cheer = o.cheer ? clamp(o.cheer - i * 0.05) : 0;
    person(ctx, Object.assign({}, P, { x: x + 6 * N(t * 0.9 + P.ph), y: (o.y || FLOOR) + (o.dy || 0) * (i % 2), s, t, dir: d, ph: P.ph, rim: o.rim, lean: (o.lean || 0) + 0.04 * N(t + P.ph), arms: cheer > 0 ? [lerp(0.1, 2.7, cheer) + 0.15 * Math.sin(t * 6 + i), lerp(0.1, 2.9, cheer) + 0.15 * Math.sin(t * 6 + i + 1)] : o.arms, bend: cheer > 0 ? [-0.2, -0.2] : undefined, up: o.up })); }); }
  // camilla con el paralítico acostado, entre dos puntos
  function matMan(ctx, t, x1, y1, x2, y2, s, rim = -1) {
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    sil(ctx, rim, () => { ctx.lineCap = 'round'; ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.lineTo(L / 2, 0); ctx.stroke(); ctx.fillRect(-L / 2 + 30 * s, -10 * s, L - 60 * s, 18 * s); });
    person(ctx, Object.assign({}, MAN, { x: 60 * s, y: -6 * s + 30 * s - 20 * s, s: s * 0.9, t, sit: 1, recline: 1, rim, arms: [0.3, 0.6], bend: [0.6, 0.5] }));
    ctx.restore();
  }
  // casa de techo plano con escalera por fuera
  function house(ctx, x, s, t, o = {}) {
    const roofY = FLOOR - 385 * s;
    if (o.beam) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const bx = x + (o.holeX || 20) * s, bw = (40 + 60 * o.beam) * s, g = ctx.createLinearGradient(0, roofY, 0, roofY - 900 * s); g.addColorStop(0, `rgba(255,214,140,${0.75 * o.beam})`); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - bw / 2, roofY); ctx.lineTo(bx + bw / 2, roofY); ctx.lineTo(bx + bw * 1.6 + 60 * Math.sin(t * 0.5), roofY - 900 * s); ctx.lineTo(bx - bw * 1.6 + 60 * Math.sin(t * 0.5), roofY - 900 * s); ctx.closePath(); ctx.fill(); ctx.restore(); }
    sil(ctx, o.rim == null ? -1 : o.rim, () => { ctx.save(); ctx.translate(x, FLOOR); ctx.scale(s, s);
      ctx.fillRect(-260, -360, 520, 362); ctx.fillRect(-276, -385, 552, 28);
      for (let i = 0; i < 9; i++) ctx.fillRect(-250 + i * 62, -398, 30, 16);
      if (o.stairs !== false) { const sw2 = o.stepW || 26; ctx.beginPath(); ctx.moveTo(260, -360); for (let i = 0; i < 9; i++) { ctx.lineTo(260 + (i + 1) * sw2, -360 + i * 40); ctx.lineTo(260 + (i + 1) * sw2, -360 + (i + 1) * 40); } ctx.lineTo(260, 0); ctx.closePath(); ctx.fill(); }
      ctx.restore(); });
    const lit = 0.85 + 0.15 * N(t * 5), d = o.door == null ? 1 : o.door;
    ctx.save(); ctx.translate(x, FLOOR); ctx.scale(s, s); ctx.fillStyle = `rgba(255,${Math.round(180 * lit)},${Math.round(90 * lit)},${0.95 * d})`;
    ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-70, -140); ctx.arc(-20, -140, 50, Math.PI, 0); ctx.lineTo(30, 0); ctx.closePath(); ctx.fill();
    ctx.fillRect(110, -270, 46, 50); ctx.fillRect(-200, -270, 46, 50); ctx.restore();
    return roofY;
  }
  // interior iluminado con lámparas de aceite (y corte del techo con el hueco)
  function interior(ctx, t, o = {}) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3A1C14'); g.addColorStop(0.6, '#8A4A26'); g.addColorStop(1, '#4A2416'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 3; for (let r = 0; r < 24; r++) { const y = 560 + r * 44; ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); ctx.stroke(); for (let c = 0; c < 10; c++) { const x = c * 130 + (r % 2) * 65 - 60; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 44); ctx.stroke(); } }
    [[150, 960], [930, 930]].forEach(([x, y], i) => { const k = 0.85 + 0.15 * N(t * 6 + i * 3);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(x, y, 0, x, y, 480); gl.addColorStop(0, `rgba(255,180,90,${0.5 * k})`); gl.addColorStop(1, 'rgba(255,180,90,0)'); ctx.fillStyle = gl; ctx.fillRect(x - 500, y - 500, 1000, 1000); ctx.restore();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x, y + 18, 34, 12, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(255,230,150,${k})`; ctx.beginPath(); ctx.moveTo(x - 7, y + 8); ctx.quadraticCurveTo(x - 8, y - 8, x + 3 * N(t * 8), y - 26 * k); ctx.quadraticCurveTo(x + 8, y - 8, x + 7, y + 8); ctx.closePath(); ctx.fill(); });
    if (o.roof) { const h0 = o.hx0 == null ? 380 : o.hx0, h1 = o.hx1 == null ? 700 : o.hx1, oh = o.hole == null ? 1 : o.hole, c = (h0 + h1) / 2, a0 = lerp(c, h0, oh), a1 = lerp(c, h1, oh);
      ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, W + 400, 620); ctx.clip(); const M = MOODS.noche, sg = ctx.createLinearGradient(0, 0, 0, 420); sg.addColorStop(0, rgb(M.top)); sg.addColorStop(1, rgb(M.low)); ctx.fillStyle = sg; ctx.fillRect(-200, -200, W + 400, 620);
      STARS.forEach(([x, y, r, p]) => { if (y < 400) { ctx.fillStyle = `rgba(255,250,235,${0.4 + 0.4 * Math.sin(t * 2 + p)})`; ctx.beginPath(); ctx.arc(x, y * 0.42, r, 0, TAU); ctx.fill(); } }); ctx.restore();
      ctx.fillStyle = INK; ctx.fillRect(-200, 420, a0 + 200, 140); ctx.fillRect(a1, 420, W + 200 - a1, 140);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createLinearGradient(0, 560, 0, 300); lg.addColorStop(0, 'rgba(255,190,110,0.5)'); lg.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = lg; ctx.fillRect(a0, 300, a1 - a0, 260); ctx.restore(); }
    ctx.fillStyle = 'rgba(14,8,16,0.85)'; ctx.fillRect(-200, FLOOR, W + 400, H);
  }

  // ---------- letras ----------
  function banner(ctx, txt, x, y, k, o = {}) { if (k <= 0) return; const size = o.size || 46, e = ease.outCubic(clamp(k));
    ctx.save(); ctx.globalAlpha = clamp(k * 1.6); ctx.translate(x, y + (1 - e) * 22); ctx.font = `700 ${size}px Cinzel, serif`; ctx.letterSpacing = `${Math.round(size * 0.14)}px`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(txt).width, bw = w + 260;
    const bg = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0); bg.addColorStop(0, 'rgba(10,6,14,0)'); bg.addColorStop(0.2, 'rgba(10,6,14,0.5)'); bg.addColorStop(0.8, 'rgba(10,6,14,0.5)'); bg.addColorStop(1, 'rgba(10,6,14,0)'); ctx.fillStyle = bg; ctx.fillRect(-bw / 2, -size * 0.95, bw, size * 1.9);
    const col = o.col || '#FFE2A6', L = 70 * e; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.5;
    [-1, 1].forEach((sd) => { const a = sd * (w / 2 + 26), b = a + sd * L; ctx.beginPath(); ctx.moveTo(a, 0); ctx.lineTo(b, 0); ctx.stroke(); ctx.save(); ctx.translate(b + sd * 9, 0); ctx.rotate(Math.PI / 4); ctx.fillRect(-5, -5, 10, 10); ctx.restore(); });
    ctx.shadowColor = o.glow ? 'rgba(255,214,140,0.9)' : 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 22; ctx.fillText(txt, 0, 2); ctx.restore(); }
  function bigText(ctx, txt, x, y, size, a, col = '#FFF4E0', font = 'CormI', weight = 600) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = `${weight} ${size}px ${font}, serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const yy = y + (1 - clamp(a)) * 18; ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 26; ctx.strokeStyle = 'rgba(12,6,14,0.75)'; ctx.lineWidth = 8; ctx.strokeText(txt, x, yy); ctx.shadowBlur = 0; ctx.fillStyle = col; ctx.fillText(txt, x, yy); ctx.restore(); }
  function plaque(ctx, x, y, w, h, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, 'rgba(16,8,18,0.62)'); g.addColorStop(1, 'rgba(16,8,18,0.8)'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 26); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,140,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - w / 2 + 12, y - h / 2 + 12, w - 24, h - 24, 18); ctx.stroke(); ctx.restore(); }
  function shots(ctx, t, lt, D, list) {
    let k = 0; for (let i = 0; i < list.length; i++) if (lt >= list[i][0] * D) k = i;
    const s0 = list[k][0] * D, s1 = k + 1 < list.length ? list[k + 1][0] * D : D, st = lt - s0;
    zoomAt(ctx, 540, 1100, 1 + 0.05 * (1 - ease.outCubic(clamp(st / 0.6))) * (k > 0 ? 1 : 0), () => list[k][1](ctx, t, st, s1 - s0));
    const f = Math.max(k > 0 ? 1 - clamp(st / 0.12) : 0, k + 1 < list.length ? 1 - clamp((s1 - lt) / 0.12) : 0);
    if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
  }

  // amigos en el techo, bajando cuerdas por el hueco (vista de fuera)
  function roofFriends(ctx, t, hx, roofY, s, pull = 1) {
    [[-150, 1], [-75, 1], [95, -1], [170, -1]].forEach(([dx, d], i) => { const x = hx + dx * s, sw = Math.sin(t * 2.2 + i) * 0.25 * pull;
      person(ctx, Object.assign({}, FRIENDS[i], { x, y: roofY, s: s * 0.62, t, dir: d, kneel: 1, lean: 0.45, arms: [1.0 + sw, 1.2 - sw], bend: [0.3, 0.3], ph: i }));
      ctx.strokeStyle = 'rgba(30,18,20,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + d * 70 * s * 0.62, roofY - 110 * s * 0.62); ctx.lineTo(hx + d * 10, roofY); ctx.stroke(); });
  }
  function scene1(ctx, t, lt, D) {
    const z = lerp(1.0, 1.22, ease.inOutQuad(clamp(lt / D)));
    zoomAt(ctx, 600, 1000, z, () => {
      sky(ctx, t, 'tarde', { sun: { x: 300, y: 1180, r: 110 }, rays: 0.8 }); birds(ctx, t, 5, 480); hills(ctx, t, 'tarde', { pan: t * 0.1 });
      palm(ctx, 120, FLOOR, 1.0, t, 0); palm(ctx, 980, FLOOR, 0.8, t, 2);
      const roofY = house(ctx, 600, 1.0, t, { beam: 0.7 + 0.3 * Math.sin(t * 3) });
      roofFriends(ctx, t, 620, roofY, 1.0);
      crowd(ctx, t, [[420, 0.62, 1], [480, 0.6, 1], [700, 0.6, -1], [760, 0.62, -1]], { y: FLOOR + 6, lean: 0.06 });
      grass(ctx, t); motes(ctx, t, 30);
    });
    banner(ctx, '4 AMIGOS', 540, 760, pop(lt, D * 0.45));
  }
  // 2 — En una camilla, sin poder caminar; amigos que no se rindieron.
  function scene2(ctx, t, lt, D) {
    const cx = 600, sMan = 0.82, walkK = sm(lt, 0, D * 0.48), lift = sm(lt, D * 0.55, D * 0.85);
    zoomAt(ctx, 560, 1300, lerp(1.12, 1.0, ease.inOutQuad(clamp(lt / D))), () => {
      sky(ctx, t, 'tarde', { sun: { x: 820, y: 1220, r: 130 }, rays: 0.6 }); birds(ctx, t, 4, 520, 3); hills(ctx, t, 'tarde', { pan: 2 });
      palm(ctx, 900, FLOOR, 1.05, t, 1, 1);
      const pos = [[cx - 230, 0.8, 1, -320], [cx - 180, 0.74, 1, -420], [cx + 230, 0.8, 1, 1400], [cx + 180, 0.74, 1, 1300]];
      const yHand = FLOOR - lerp(30, 250, lift) * 0.8;
      pos.forEach(([tx, s, d, x0], i) => { if (i % 2 === 1) { const x = lerp(x0, tx, walkK); person(ctx, Object.assign({}, FRIENDS[i], { x, y: FLOOR - 14, s, t, dir: x0 > tx && walkK < 1 ? -1 : 1, walk: walkK < 1 ? 1 : 0, rim: 1, lean: lerp(0.5, 0, lift) * (walkK >= 1 ? 1 : 0), arms: walkK >= 1 ? [lerp(0.6, 2.7, lift), lerp(0.7, 2.8, lift)] : undefined, bend: walkK >= 1 ? [lerp(0.2, -0.3, lift), lerp(0.2, -0.3, lift)] : undefined, ph: i })); } });
      matMan(ctx, t, cx - 210, yHand, cx + 210, yHand, sMan, 1);
      pos.forEach(([tx, s, d, x0], i) => { if (i % 2 === 0) { const x = lerp(x0, tx, walkK); person(ctx, Object.assign({}, FRIENDS[i], { x, y: FLOOR, s, t, dir: x0 > tx && walkK < 1 ? -1 : 1, walk: walkK < 1 ? 1 : 0, rim: 1, lean: lerp(0.5, 0, lift) * (walkK >= 1 ? 1 : 0), arms: walkK >= 1 ? [lerp(0.6, 2.7, lift), lerp(0.7, 2.8, lift)] : undefined, bend: walkK >= 1 ? [lerp(0.2, -0.3, lift), lerp(0.2, -0.3, lift)] : undefined, ph: i })); } });
      grass(ctx, t); motes(ctx, t, 34);
    });
    banner(ctx, 'NO SE RINDIERON', 540, 760, pop(lt, D * 0.6));
  }
  // grupo cargando la camilla (para escenas 3 y 4)
  function carry(ctx, t, cx, y, s, o = {}) {
    const dir = o.dir || 1, yf = o.yf || ((x) => y), xs = [cx - 210 * s, cx + 210 * s];
    const hand = (x) => yf(x) - 250 * s;
    [[cx - 170 * s, 1], [cx + 250 * s, 3]].forEach(([x, i]) => person(ctx, Object.assign({}, FRIENDS[i], { x, y: yf(x) - 12 * s, s: s * 0.92, t, dir, walk: o.walk, rim: o.rim, arms: [2.7, 2.8], bend: [-0.3, -0.3], ph: i })));
    matMan(ctx, t, xs[0], hand(xs[0]), xs[1], hand(xs[1]), s, o.rim);
    [[cx - 250 * s, 0], [cx + 170 * s, 2]].forEach(([x, i]) => person(ctx, Object.assign({}, FRIENDS[i], { x, y: yf(x), s, t, dir, walk: o.walk, rim: o.rim, arms: [2.7, 2.8], bend: [-0.3, -0.3], ph: i })));
  }
  // 3 — La casa estaba llena; no podían entrar ni por la puerta.
  function scene3(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1300, lerp(1.0, 1.08, lt / D), () => {
      sky(ctx, t, 'rojo', { sun: { x: 900, y: 1150, r: 100 }, rays: 0.4 }); hills(ctx, t, 'rojo', { pan: 4 });
      house(ctx, 640, 1.0, t, { stairs: true });
      crowd(ctx, t, [[470, 0.66, 1], [530, 0.7, 1], [590, 0.66, 1], [650, 0.72, -1], [700, 0.66, 1], [760, 0.7, -1], [820, 0.66, 1], [560, 0.6, 1], [680, 0.6, -1]], { y: FLOOR + 4, dy: 8, lean: 0.08, up: 0.3, seed: 3 });
      carry(ctx, t, 190 + 10 * Math.sin(t * 2), FLOOR, 0.6, { dir: 1, walk: 0.3 });
      grass(ctx, t);
    });
    banner(ctx, 'NO HABÍA LUGAR', 540, 760, pop(lt, 0.4), { col: '#FFD0A0' });
  }
  // 4 — Subieron al techo, abrieron un hueco y lo bajaron con cuerdas.
  function scene4(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => zoomAt(ctx, 600, 1200, 1.04, () => { const hx = 250, s = 1.0;
        sky(ctx, t, 'tarde', { sun: { x: 180, y: 1150, r: 100 }, rays: 0.6 }); hills(ctx, t, 'tarde', { pan: 6 });
        const roofY = house(ctx, hx, s, t, { stepW: 60 }); const x0 = hx + 260 * s, sx1 = x0 + 9 * 60 * s;
        const yf = (x) => x >= sx1 ? FLOOR : x <= x0 ? roofY : roofY + (x - x0) / (sx1 - x0) * (FLOOR - roofY);
        carry(ctx, t, lerp(sx1 + 160, x0 + 60, sm(st, 0.1, d * 0.95)), FLOOR, 0.55, { dir: -1, walk: 1, yf, rim: -1 });
        grass(ctx, t); })],
      [0.34, (ctx, t, st, d) => { const RY = 1160, hx = 560, open = sm(st, 0.1, d * 0.8);
        sky(ctx, t, 'noche', { sun: { x: 860, y: 420, r: 60 } });
        ctx.fillStyle = INK; ctx.fillRect(-200, RY, W + 400, H); for (let i = 0; i < 12; i++) ctx.fillRect(-60 + i * 110, RY - 22, 60, 24);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const bw = 30 + 120 * open, g = ctx.createLinearGradient(0, RY, 0, RY - 700); g.addColorStop(0, `rgba(255,206,130,${0.85 * open})`); g.addColorStop(1, 'rgba(255,206,130,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(hx - bw / 2, RY); ctx.lineTo(hx + bw / 2, RY); ctx.lineTo(hx + bw * 1.5, RY - 700); ctx.lineTo(hx - bw * 1.5, RY - 700); ctx.closePath(); ctx.fill(); ctx.restore();
        for (let i = 0; i < 26; i++) { const p = ((st * 1.3 + U.hash(i, 81)) % 1), vx = (U.hash(i, 82) - 0.5) * 420, x = hx + vx * p, y = RY - 8 - (520 * p - 600 * p * p) * (0.6 + U.hash(i, 83)); ctx.fillStyle = INK; ctx.save(); ctx.translate(x, y); ctx.rotate(p * 9 + i); ctx.fillRect(-7, -5, 14, 10); ctx.restore(); }
        [[-150, 1], [150, -1]].forEach(([dx, dd], i) => { const dig = Math.sin(st * 9 + i * Math.PI); person(ctx, Object.assign({}, FRIENDS[i], { x: hx + dx, y: RY, s: 0.95, t, dir: dd, kneel: 1, lean: 0.55 + 0.1 * dig, arms: [1.4 + 0.9 * dig, 1.6 + 0.9 * dig], bend: [0.4, 0.4], rim: 0, ph: i })); });
        person(ctx, Object.assign({}, FRIENDS[2], { x: 150, y: RY, s: 0.8, t, dir: 1, rim: 0, arms: [0.3, 1.2], up: 0.2 }));
        person(ctx, Object.assign({}, FRIENDS[3], { x: 950, y: RY, s: 0.8, t, dir: -1, rim: 0, arms: [0.3, 1.2], up: 0.2 }));
        banner(ctx, 'ABRIERON EL TECHO', 540, 760, pop(st, 0.3), { size: 40 }); }],
      [0.64, (ctx, t, st, d) => { const down = sm(st, 0, d * 0.95), my = lerp(470, FLOOR - 70, down), hx0 = 380, hx1 = 700;
        interior(ctx, t, { roof: true, hx0, hx1 });
        crowd(ctx, t, [[90, 0.95, 1], [200, 0.9, 1], [960, 0.95, -1]], { y: FLOOR + 10, up: 0.8, rim: 0, seed: 5 });
        person(ctx, Object.assign({}, JESUS, { x: 840, y: FLOOR + 10, s: 1.0, t, dir: -1, up: 0.6 * (1 - down), rim: 0 }));
        [[hx0 - 40, 1], [hx0 + 20, 1], [hx1 - 20, -1], [hx1 + 40, -1]].forEach(([x, dd], i) => { person(ctx, Object.assign({}, FRIENDS[i], { x, y: 420, s: 0.62, t, dir: dd, kneel: 1, lean: 0.5, rim: 0, arms: [1.0, 1.1], ph: i }));
          ctx.strokeStyle = 'rgba(40,24,18,0.95)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + dd * 46, 420 - 70); ctx.lineTo(i < 2 ? 540 - 200 * 0.85 : 540 + 200 * 0.85, my); ctx.stroke(); });
        matMan(ctx, t, 540 - 200 * 0.85, my, 540 + 200 * 0.85, my, 0.85, 0);
        banner(ctx, 'LO BAJARON', 540, 760, pop(st, 0.4)); }],
    ]);
  }
  // 5 — Jesús, al ver la fe de ellos: «Levántate, toma tu lecho y vete a tu casa».
  function scene5(ctx, t, lt, D) {
    zoomAt(ctx, 640, 1250, lerp(1.25, 1.4, lt / D), () => {
      interior(ctx, t, {});
      matMan(ctx, t, 150, FLOOR - 60, 480, FLOOR - 60, 0.82, 0);
      person(ctx, Object.assign({}, JESUS, { x: 760, y: FLOOR + 10, s: 1.05, t, dir: -1, rim: 0, glow: 1.2, lean: -0.05, arms: [0.2, lerp(0.2, 1.45, sm(lt, 0.4, 1.4))], bend: [0.2, 0.05] }));
    });
    plaque(ctx, 540, 720, 880, 230, sm(lt, D * 0.25, D * 0.4));
    bigText(ctx, '«Levántate, toma tu lecho', 540, 705, 64, sm(lt, D * 0.32, D * 0.5));
    bigText(ctx, 'y vete a tu casa»', 540, 785, 64, sm(lt, D * 0.5, D * 0.68), '#FFD27A');
  }
  // 6 — Se levantó delante de todos y salió caminando.
  function scene6(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { const r = sm(st, 0.1, d * 0.45), u = sm(st, d * 0.4, d * 0.8);
        zoomAt(ctx, 540, 1300, 1.12, () => { interior(ctx, t, {});
          crowd(ctx, t, [[110, 0.95, 1], [230, 0.9, 1], [980, 0.92, -1]], { y: FLOOR + 10, rim: 0, seed: 7, cheer: u * 1.2, up: 0.3 });
          person(ctx, Object.assign({}, JESUS, { x: 830, y: FLOOR + 10, s: 1.0, t, dir: -1, rim: 0, arms: [0.2, 1.3] }));
          sil(ctx, 0, () => { ctx.fillRect(330, FLOOR - 66, 360, 16); });
          person(ctx, Object.assign({}, MAN, { x: 480, y: FLOOR - 50 + 50 * u, s: 0.95, t, dir: 1, rim: 0, sit: 1 - u, recline: 1 - r, arms: [lerp(0.6, 2.6, u), lerp(0.5, 2.8, u)], bend: [-0.2, -0.2], up: 0.4 * u })); }); }],
      [0.55, (ctx, t, st, d) => { const k = clamp(st / d);
        sky(ctx, t, 'alba', { sun: { x: 540, y: 1280 - 60 * k, r: 150 }, rays: 1 }); birds(ctx, t, 6, 460, 7); hills(ctx, t, 'alba', { pan: 8 + st * 0.3 });
        house(ctx, 160, 0.9, t, { stairs: false });
        [[320, 0], [930, 1], [990, 2], [870, 3]].forEach(([x, i]) => person(ctx, Object.assign({}, FRIENDS[i], { x, y: FLOOR - (i === 0 ? 0 : Math.abs(Math.sin(t * 5 + i)) * 30), s: 0.78, t, dir: i === 0 ? 1 : -1, rim: 1, arms: [2.6 + 0.2 * Math.sin(t * 6 + i), 2.8 + 0.2 * Math.sin(t * 6 + i + 1)], bend: [-0.2, -0.2], ph: i })));
        person(ctx, Object.assign({}, MAN, { x: lerp(400, 640, k), y: FLOOR, s: 0.9, t, dir: 1, walk: 1, roll: 1, rim: 1, arms: [2.4, 0.3 + 0.3 * Math.sin(t * 7)], bend: [0.9, 0.2], up: 0.25 }));
        grass(ctx, t); motes(ctx, t, 50, 1.2);
        banner(ctx, 'SE LEVANTÓ', 540, 760, pop(st, 0.2), { glow: 1 }); }],
    ]);
  }
  // 7 — Gálatas 6:2: Sobrellevad los unos las cargas de los otros.
  function scene7(ctx, t, lt, D) {
    const k = sm(lt, 0, D);
    sky(ctx, t, 'alba', { sun: { x: 540, y: 1170, r: 170 }, rays: 1 }); birds(ctx, t, 4, 380, 9);
    const ridge = (x) => 1520 - Math.max(0, 260 - Math.abs(x - 640) * 0.55);
    ctx.fillStyle = rgb(mixc(MOODS.alba.low, INKC, 0.55)); ctx.beginPath(); ctx.moveTo(-100, H); for (let x = -100; x <= W + 100; x += 20) ctx.lineTo(x, 1300 + 40 * N(x * 0.006 + 3)); ctx.lineTo(W + 100, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-100, H); for (let x = -100; x <= W + 100; x += 10) ctx.lineTo(x, ridge(x)); ctx.lineTo(W + 100, H); ctx.closePath(); ctx.fill();
    const bx = lerp(430, 470, k);
    person(ctx, Object.assign({}, FRIENDS[0], { x: 640, y: ridge(640), s: 0.9, t, dir: -1, rim: 0, lean: -0.15, arms: [0.3, 1.25], bend: [0.2, 0.1] }));
    person(ctx, Object.assign({}, MAN, { x: bx, y: ridge(bx), s: 0.86, t, dir: 1, rim: 0, lean: 0.35, arms: [0.2, 1.5], bend: [0.2, -0.05], walk: 0.4, spd: 0.5 }));
    grass(ctx, t, 1530); motes(ctx, t, 40);
    banner(ctx, 'GÁLATAS 6:2', 540, 600, pop(lt, 0.2), { size: 40 });
    bigText(ctx, 'Sobrellevad los unos', 540, 760, 76, sm(lt, D * 0.3, D * 0.48));
    bigText(ctx, 'las cargas de los otros', 540, 850, 76, sm(lt, D * 0.5, D * 0.68), '#FFD27A');
  }
  // 8 — A veces tu fe levanta a alguien; a veces la fe de otros te levanta a ti.
  function scene8(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1300, lerp(1.0, 1.12, ease.inOutQuad(clamp(lt / D))), () => {
      sky(ctx, t, 'tarde', { sun: { x: 540, y: 1330, r: 250 }, rays: 1 }); birds(ctx, t, 6, 520, 11); hills(ctx, t, 'tarde', { pan: 10 + t * 0.15 });
      [[300, 0], [400, 1], [520, 4], [640, 2], [750, 3]].forEach(([x, i], j) => person(ctx, Object.assign({}, i === 4 ? MAN : FRIENDS[i], { x: x + lt * 14, y: FLOOR, s: 0.72, t, dir: 1, walk: 1, spd: 0.7, ph: j * 1.3, rim: 0, arms: j === 2 ? [0.5, 0.5] : undefined })));
      grass(ctx, t); motes(ctx, t, 50, 1.2);
    });
    banner(ctx, 'LA FE DE OTROS', 540, 720, pop(lt, D * 0.3), { glow: 1 });
    bigText(ctx, 'te levanta', 540, 860, 110, sm(lt, D * 0.45, D * 0.65), '#FFD27A');
  }

  // ---------- portada ----------
  function cover(ctx) {
    const t = 0.8;
    sky(ctx, t, 'tarde', { sun: { x: 300, y: 1180, r: 120 }, rays: 0.9 }); birds(ctx, t, 5, 420); hills(ctx, t, 'tarde', {});
    palm(ctx, 110, FLOOR, 1.0, t, 0); palm(ctx, 990, FLOOR, 0.8, t, 2);
    const roofY = house(ctx, 600, 1.0, t, { beam: 1 }); roofFriends(ctx, t, 620, roofY, 1.0);
    crowd(ctx, t, [[420, 0.62, 1], [480, 0.6, 1], [700, 0.6, -1], [760, 0.62, -1]], { y: FLOOR + 6 });
    grass(ctx, t);
    banner(ctx, 'MARCOS 2', 540, 340, 1, { size: 40 });
    bigText(ctx, 'Rompieron un techo', 540, 520, 92, 1, '#FFFFFF', 'Mont', 800);
    bigText(ctx, 'por su amigo', 540, 660, 132, 1, '#FFD27A');
  }

  // ---------- subtítulo arriba ----------
  function captions(ctx, t) {
    const line = S.subtitles.find((l) => t >= l.t - 0.05 && t < l.end); if (!line) return;
    const y = 390, sp = 15;
    ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    const fontOf = (w) => w.key ? '600 72px CormI, serif' : '700 50px Mont, Inter, Arial';
    const ws = line.words.map((w) => { ctx.font = fontOf(w); return ctx.measureText(w.w).width; });
    const total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    let x = (W - total) / 2;
    line.words.forEach((w, i) => { const k = clamp((t - w.t + 0.05) / 0.28); if (k > 0) { const e = ease.outBack(k); ctx.globalAlpha = clamp(k * 2); ctx.font = fontOf(w); const yy = y + (1 - e) * 26;
      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16; ctx.strokeStyle = 'rgba(12,6,14,0.9)'; ctx.lineWidth = 10; ctx.strokeText(w.w, x, yy); ctx.shadowBlur = 0; ctx.fillStyle = w.key ? '#FFD27A' : '#FFFFFF'; ctx.fillText(w.w, x, yy); } x += ws[i] + sp; });
    ctx.restore();
  }

  const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
  Studio.film({
    draw(ctx, t) {
      ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.setLineDash([]);
      frame(ctx, t); ctx.restore();
    },
    post: { paper: 0, vignette: 0.38, grain: 0.035 },
  });
  function frame(ctx, t) {
    if (t < COVER) { cover(ctx); return; }
    const i = SEG.findIndex((s, k) => t < s[1] || k === SEG.length - 1);
    const into = t - SEG[i][0], out = SEG[i][1] - t;
    const z = 1.02 + 0.04 * (1 - ease.outCubic(clamp(into / 0.5))) * (i > 0 ? 1 : 0) + 0.05 * (1 - clamp(out / 0.3)) * (i < SEG.length - 1 ? 1 : 0);
    ctx.save(); ctx.translate(540 + 8 * N(t * 0.4), 960 + 6 * N(t * 0.33 + 2)); ctx.rotate(0.004 * N(t * 0.3 + 5)); ctx.scale(z, z); ctx.translate(-540, -960);
    ctx.save(); SCENES[i](ctx, t, into, SEG[i][1] - SEG[i][0]); ctx.restore();
    ctx.restore();
    const f = Math.max(i > 0 ? 1 - clamp(into / 0.14) : 0, i < SEG.length - 1 ? 1 - clamp(out / 0.14) : 0);
    if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
    if (t < COVER + 0.22) { ctx.save(); ctx.globalAlpha = 1 - (t - COVER) / 0.22; cover(ctx); ctx.restore(); }
    captions(ctx, t);
  }
})();
