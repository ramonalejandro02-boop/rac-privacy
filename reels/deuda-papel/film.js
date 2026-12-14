// "¿Una deuda te quita el sueño?" — diorama de papel recortado (capas de papel con sombra, siluetas, luz cálida).
// Todo se dibuja en código; función pura de t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const COVER = 0.32; // portada: primeros cuadros del video
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));
  const TAU = Math.PI * 2;

  // ---------- papel ----------
  let GT = null;
  function grainTex() {
    if (GT) return GT;
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const id = x.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) {
      const v = U.hash(i % 256, Math.floor(i / 256) + 9000), fib = U.hash(Math.floor((i % 256) / 3), Math.floor(i / 256 / 11) + 40);
      const light = v > 0.5; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = light ? 255 : 0;
      id.data[i * 4 + 3] = Math.floor(8 + 26 * Math.abs(v - 0.5) * 2 + 10 * fib);
    }
    x.putImageData(id, 0, 0); GT = c; return c;
  }
  const pool = [];
  function canvasK(k) { if (!pool[k]) { const c = document.createElement('canvas'); c.width = W; c.height = H; pool[k] = c; } return pool[k]; }
  // Una capa de papel: se dibuja en una sola tinta, se le pone textura de fibra y se pega con sombra.
  function layer(ctx, k, col, draw, o = {}) {
    const c = canvasK(k), cx = c.getContext('2d');
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H);
    cx.fillStyle = col; cx.strokeStyle = col; cx.lineCap = 'round'; cx.lineJoin = 'round';
    draw(cx);
    cx.globalCompositeOperation = 'source-atop'; cx.fillStyle = cx.createPattern(grainTex(), 'repeat'); cx.fillRect(0, 0, W, H);
    if (o.rim) { // borde de luz del papel (luz desde arriba)
      cx.globalAlpha = 0.18; cx.drawImage(c, 0, 3); cx.globalAlpha = 1;
    }
    cx.globalCompositeOperation = 'source-over';
    const sh = o.sh == null ? 16 : o.sh;
    ctx.save();
    if (o.px || o.py) ctx.translate(o.px || 0, o.py || 0);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    ctx.shadowColor = o.shCol || 'rgba(0,0,0,0.5)'; ctx.shadowBlur = sh; ctx.shadowOffsetY = sh * 0.45; ctx.shadowOffsetX = sh * 0.15;
    ctx.drawImage(c, 0, 0); ctx.restore();
  }
  function glow(ctx, x, y, r, col, a) { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.35, `rgba(${col},${a * 0.38})`); g.addColorStop(1, `rgba(${col},0)`); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
  function bg(ctx, a, b, c) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, c); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  function stars(ctx, t, n, a, seed = 3) { for (let i = 0; i < n; i++) { const x = U.hash(i, seed) * W, y = U.hash(i, seed + 1) * H * 0.62, tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); star(ctx, x, y, 2 + 3 * U.hash(i, seed + 2), a * (0.35 + 0.65 * tw)); } }
  function star(ctx, x, y, s, a) { if (a < 0.03) return; glow(ctx, x, y, s * 5, '255,236,190', a * 0.5); ctx.save(); ctx.fillStyle = `rgba(255,248,230,${a})`; ctx.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? s * 0.4 : s * 1.8, an = k * Math.PI / 4; ctx[k ? 'lineTo' : 'moveTo'](x + Math.sin(an) * r, y - Math.cos(an) * r); } ctx.fill(); ctx.restore(); }
  const zoomAt = (ctx, cx, cy, z, fn) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
  function grade(ctx, col, a, mode = 'soft-light') { ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }

  // ---------- silueta de papel (perfil) ----------
  const end = (p, l, a) => [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l];
  function person(cx, o) {
    const s = o.s || 1, f = o.facing || 1;
    cx.save(); cx.translate(o.x, o.y); cx.scale(s * f, s);
    const seg = (pts, w) => { cx.lineWidth = w; cx.beginPath(); cx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) cx.lineTo(pts[i][0], pts[i][1]); cx.stroke(); };
    const lean = o.lean || 0, bow = o.bow || 0, ph = o.walk || 0;
    let hip, legs = [];
    if (o.pose === 'sit') {
      hip = [0, -(o.seat || 125)];
      [0.02, -0.06].forEach((d, i) => { const k = end(hip, 92, Math.PI / 2 - 0.1 + d); legs.push([hip, k, end(k, o.seat ? o.seat - 22 : 100, 0.06 + d * 2 + (i ? 0.12 : 0))]); });
    } else if (o.pose === 'kneel') {
      hip = [0, -96];
      [0.18, 0.1].forEach((d) => { const k = end(hip, 96, d); legs.push([hip, k, end(k, 92, -Math.PI / 2 + 0.05)]); });
    } else if (o.pose === 'walk') {
      hip = [0, -192 + Math.abs(Math.sin(ph)) * 6];
      [0, Math.PI].forEach((q) => { const a = Math.sin(ph + q) * 0.42, k = end(hip, 96, a); legs.push([hip, k, end(k, 96, a - 0.35 * Math.max(0, Math.cos(ph + q)))]); });
    } else {
      hip = [0, -192];
      [0.07, -0.05].forEach((a) => { const k = end(hip, 96, a); legs.push([hip, k, end(k, 96, a * 0.5)]); });
    }
    const sh = [hip[0] + Math.sin(lean) * 118, hip[1] - Math.cos(lean) * 118];
    const hd = [sh[0] + Math.sin(lean + bow) * 50, sh[1] - Math.cos(lean + bow) * 50];
    if (o.robe) { // túnica
      cx.beginPath(); cx.moveTo(sh[0] - 34, sh[1] - 6); cx.lineTo(sh[0] + 34, sh[1] - 6);
      if (o.pose === 'sit') { cx.lineTo(hip[0] + 40, hip[1] + 10); cx.lineTo(legs[0][1][0] + 18, legs[0][1][1] + 16); cx.lineTo(legs[0][2][0] + 26, legs[0][2][1] + 4); cx.lineTo(legs[0][2][0] - 40, legs[0][2][1] + 4); cx.lineTo(hip[0] - 40, hip[1] + 20); }
      else { cx.lineTo(hip[0] + 62, -6); cx.lineTo(hip[0] - 62, -6); }
      cx.closePath(); cx.fill();
    } else legs.forEach((L) => { seg(L, 32); seg([L[2], [L[2][0] + 26, L[2][1]]], 18); });
    seg([hip, sh], o.robe ? 70 : 62); seg([[hip[0] - 4, hip[1] - 4], [hip[0] + 2, hip[1] + 6]], 58);
    seg([sh, hd], 22);
    cx.beginPath(); cx.arc(hd[0], hd[1], 31, 0, TAU); cx.fill();
    cx.beginPath(); cx.arc(hd[0] + Math.cos(bow + lean) * 29, hd[1] + Math.sin(bow + lean) * 29 + 4, 7, 0, TAU); cx.fill(); // nariz
    if (o.hair === 'bun') { cx.beginPath(); cx.arc(hd[0] - 24, hd[1] - 20, 16, 0, TAU); cx.fill(); }
    if (o.hair === 'long') seg([[hd[0] - 8, hd[1] - 10], [hd[0] - 30, hd[1] + 20], [hd[0] - 30, hd[1] + 62]], 30);
    if (o.beard) { cx.beginPath(); cx.ellipse(hd[0] + 10, hd[1] + 24, 22, 17, 0.3, 0, TAU); cx.fill(); }
    const arms = o.arms || [[Math.sin(ph) * 0.35 + 0.05, Math.sin(ph) * 0.35 + 0.35], [-Math.sin(ph) * 0.35 + 0.05, -Math.sin(ph) * 0.35 + 0.35]];
    arms.forEach((A) => { const e = end(sh, 74, A[0]), h = end(e, 70, A[1]); seg([sh, e, h], 22); cx.beginPath(); cx.arc(h[0], h[1], 13, 0, TAU); cx.fill(); });
    cx.restore();
    return { hd: [o.x + (hd[0]) * s * f, o.y + hd[1] * s] };
  }

  // ---------- escenarios ----------
  function skyline(cx, base, hgt, seed, w = 120) {
    cx.beginPath(); cx.moveTo(-20, H); let x = -20;
    while (x < W + 40) { const bw = w * (0.6 + U.hash(x, seed)), bh = hgt * (0.45 + 0.55 * U.hash(x, seed + 1)); cx.lineTo(x, base - bh); if (U.hash(x, seed + 2) > 0.7) { cx.lineTo(x + bw * 0.3, base - bh - 40); cx.lineTo(x + bw * 0.6, base - bh); } cx.lineTo(x + bw, base - bh); x += bw; }
    cx.lineTo(W + 40, H); cx.closePath(); cx.fill();
  }
  function windows(ctx, base, hgt, seed, w, a, col = '255,214,140') {
    let x = -20; ctx.save();
    while (x < W + 40) { const bw = w * (0.6 + U.hash(x, seed)), bh = hgt * (0.45 + 0.55 * U.hash(x, seed + 1));
      for (let r = 0; r < 12; r++) for (let c = 0; c < 3; c++) { const wx = x + 14 + c * (bw - 28) / 3, wy = base - bh + 30 + r * 46; if (wy > base - 20) continue; if (U.hash(x + c * 7, r + seed) > 0.62) { ctx.fillStyle = `rgba(${col},${a * (0.6 + 0.4 * U.hash(c, r + x))})`; ctx.fillRect(wx, wy, (bw - 28) / 3 - 10, 24); } }
      x += bw; }
    ctx.restore();
  }
  function cloud(cx, x, y, s) { [[0, 0, 70], [60, -30, 60], [120, 0, 66], [50, 20, 60], [-50, 14, 48], [170, 18, 44]].forEach(([a, b, r]) => { cx.beginPath(); cx.arc(x + a * s, y + b * s, r * s, 0, TAU); cx.fill(); }); }

  function label(ctx, txt, x, y, rot, size = 34, col = '#4A3A3A') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.font = `800 ${size}px Inter, Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 0); ctx.restore(); }
  function bird(c, x, y, s, flap) { const f = Math.sin(flap) * 0.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 30 * s, y - 30 * s * (0.4 + f), x - 62 * s, y - 10 * s * (1 + f * 2)); c.quadraticCurveTo(x - 30 * s, y - 6 * s, x, y + 8 * s); c.quadraticCurveTo(x + 30 * s, y - 6 * s, x + 62 * s, y - 10 * s * (1 + f * 2)); c.quadraticCurveTo(x + 30 * s, y - 30 * s * (0.4 + f), x, y); c.fill(); }
  function hills(ctx, k, col, base, amp, seed, o) { layer(ctx, k, col, (c) => { c.beginPath(); c.moveTo(-20, H); c.lineTo(-20, base); for (let x = -20; x <= W + 40; x += 60) c.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * 0.006 + seed))); c.lineTo(W + 40, H); c.closePath(); c.fill(); }, o); }
  function kitchen(ctx, t, warm) {
    bg(ctx, '#0C1430', '#18244A', '#22305A');
    layer(ctx, 0, '#1E2A50', (c) => { c.fillRect(-20, -20, W + 40, H + 40); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.roundRect(640, 520, 300, 380, 10); c.fill(); }, { sh: 24 });
    stars(ctx, t, 12, 0.6, 33);
    layer(ctx, 1, '#16203F', (c) => { c.fillRect(784, 520, 12, 380); c.fillRect(640, 700, 300, 12); c.fillRect(620, 890, 340, 22); c.fillRect(60, 980, 300, 26); c.fillRect(60, 760, 300, 26); }, { sh: 14 });
    layer(ctx, 2, '#2A2240', (c) => { c.fillRect(536, 0, 8, 860); c.beginPath(); c.moveTo(470, 930); c.lineTo(610, 930); c.lineTo(570, 860); c.lineTo(510, 860); c.closePath(); c.fill(); }, { sh: 16 });
    glow(ctx, 540, 960, 520, '255,200,130', 0.5 * warm + 0.25);
  }
  function hero3(c, o) { person(c, Object.assign({ x: 540, y: 1600, s: 1.08, facing: 1, pose: 'sit', seat: 330, lean: 0.25 }, o)); }
  function table3(ctx, x0 = 120) { layer(ctx, 6, '#120E20', (c) => { c.fillRect(x0, 1270, 960 - x0, 40); c.beginPath(); c.moveTo(x0 + 20, 1305); c.lineTo(940, 1305); c.lineTo(920, 1610); c.lineTo(x0 + 40, 1610); c.closePath(); c.fill(); c.fillRect(-20, 1600, W + 40, H); }, { sh: 22 });
    layer(ctx, 7, '#E8E0D0', (c) => { if (x0 < 300) { c.fillRect(300, 1240, 120, 34); c.fillRect(330, 1220, 100, 24); } c.beginPath(); c.ellipse(760, 1262, 50, 12, 0, 0, TAU); c.fill(); }, { sh: 6 }); }
  function bill(c, x, y, w, h, r) { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 6); c.fill(); c.restore(); }
  const BILLS = [['LUZ', -0.12], ['RENTA', 0.08], ['PRÉSTAMO', -0.05], ['TARJETA', 0.1], ['ESCUELA', -0.08]];
  function billCloud(ctx, k, cx, cy, t, a, spread = 1) {
    const pos = BILLS.map(([n, r], i) => ({ n, x: cx + Math.cos(i * 1.3 + t * 0.4) * 190 * spread, y: cy + Math.sin(i * 1.7 + t * 0.5) * 80 * spread - i * 6, r: r + Math.sin(t + i) * 0.06 }));
    layer(ctx, k, '#F2ECDD', (c) => pos.forEach((p) => bill(c, p.x, p.y, 190, 108, p.r)), { sh: 16, alpha: a });
    ctx.save(); ctx.globalAlpha = a; pos.forEach((p) => { label(ctx, p.n, p.x, p.y - 14, p.r, 30, '#7A3030'); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = 'rgba(120,60,60,0.35)'; ctx.fillRect(-60, 16, 120, 8); ctx.fillRect(-60, 32, 80, 8); ctx.restore(); }); ctx.restore();
  }
  function bedroom(ctx, t) {
    bg(ctx, '#0A1028', '#152040', '#1E2A50'); stars(ctx, t, 18, 0.6, 61);
    layer(ctx, 0, '#1A2448', (c) => { c.fillRect(-20, -20, W + 40, H + 40); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.roundRect(620, 420, 320, 400, [160, 160, 8, 8]); c.fill(); }, { sh: 24 });
    layer(ctx, 1, '#E8DFC8', (c) => { c.beginPath(); c.arc(800, 560, 48, 0, TAU); c.fill(); }, { sh: 20, shCol: 'rgba(255,230,170,0.4)', alpha: 0.9 });
    layer(ctx, 2, '#141C3A', (c) => { c.fillRect(774, 420, 12, 400); c.fillRect(600, 810, 360, 22); c.fillRect(-20, 1600, W + 40, H); c.beginPath(); c.roundRect(90, 1380, 900, 90, 14); c.fill(); c.fillRect(110, 1460, 26, 150); c.fillRect(944, 1460, 26, 150); c.beginPath(); c.roundRect(60, 1180, 60, 300, 14); c.fill(); }, { sh: 20 });
  }
  function lying(c, o) { c.save(); c.translate(o.x, o.y); c.rotate(Math.PI / 2); person(c, Object.assign({ x: 0, y: 0, facing: -1, pose: 'stand', bow: -0.1 }, o, { x: 0, y: 0 })); c.restore(); }

  // Escena 1 — 3:07 de la mañana: acostado, despierto, con las cuentas flotando encima.
  function scene1(ctx, t, lt) {
    zoomAt(ctx, 540, 1300, lerp(1.0, 1.08, sm(lt, 0, 5)), () => {
      bedroom(ctx, t);
      layer(ctx, 7, '#C8C0D8', (c) => { c.beginPath(); c.roundRect(780, 1336, 190, 54, 22); c.fill(); }, { sh: 10 });
      layer(ctx, 3, '#3E4C86', (c) => lying(c, { x: 470, y: 1306, s: 1.05, arms: [[0.2, 0.4], [2.9, 3.9]] }), { sh: 18, rim: true });
      layer(ctx, 4, '#C8C0D8', (c) => { c.beginPath(); c.roundRect(90, 1270, 640, 120, 40); c.fill(); }, { sh: 14 });
      layer(ctx, 5, '#120E24', (c) => { c.fillRect(-20, 1240, 0, 0); }, { sh: 0 });
      // reloj
      ctx.save(); ctx.fillStyle = '#0A0A14'; ctx.beginPath(); ctx.roundRect(870, 1120, 160, 70, 12); ctx.fill(); ctx.fillStyle = '#FF5A4A'; ctx.font = '800 50px Inter, Arial'; ctx.textAlign = 'center'; ctx.fillText('3:07', 950, 1173); ctx.restore();
      glow(ctx, 950, 1155, 140, '255,90,70', 0.35);
      billCloud(ctx, 6, 470, 960, t, sm(lt, 0.4, 1.6), 1);
    });
    grade(ctx, '#203070', 0.2);
  }
  // Escena 2 — haciendo cuentas en la cocina: la calculadora marca rojo y el frasco está vacío.
  function scene2(ctx, t, lt) {
    const tap = Math.floor(lt * 3) % 2;
    zoomAt(ctx, 540, 1200, lerp(1.06, 1.0, sm(lt, 0, 5)), () => {
      kitchen(ctx, t, 0.4);
      layer(ctx, 5, '#3E4C86', (c) => hero3(c, { bow: 0.5, lean: 0.35, arms: [[1.3 + tap * 0.08, 1.75 + tap * 0.1], [1.0, 1.6]] }), { sh: 22, rim: true });
      table3(ctx, 120);
      layer(ctx, 8, '#F2ECDD', (c) => { [[300, 1256, -0.1], [380, 1250, 0.12], [460, 1258, -0.04], [780, 1254, 0.1]].forEach(([x, y, r]) => bill(c, x, y, 130, 30, r)); }, { sh: 6 });
      layer(ctx, 9, '#2A2A3A', (c) => { c.beginPath(); c.roundRect(620, 1200, 110, 64, 8); c.fill(); }, { sh: 8 });
      ctx.save(); ctx.fillStyle = '#B8E0B0'; ctx.fillRect(632, 1208, 86, 22); ctx.fillStyle = '#C03030'; ctx.font = '800 20px Inter, Arial'; ctx.textAlign = 'right'; ctx.fillText(lt > 2 ? '-4,860' : String(Math.floor(lt * 2400)), 714, 1226); ctx.restore();
      // frasco vacío
      ctx.save(); ctx.strokeStyle = 'rgba(220,235,255,0.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(850, 1170, 70, 100, 14); ctx.stroke(); ctx.fillStyle = '#E8C060'; ctx.beginPath(); ctx.ellipse(885, 1262, 12, 5, 0, 0, TAU); ctx.fill(); ctx.restore();
      // papeles que se acumulan
      billCloud(ctx, 7, 540, 900, t, sm(lt, 1.0, 2.0), 0.9);
    });
    grade(ctx, '#203070', 0.18);
  }
  // Escena 3 — sonríe con su amigo, pero esconde las cuentas detrás de la espalda.
  function scene3(ctx, t, lt) {
    const talk = Math.sin(t * 6) * 0.15;
    zoomAt(ctx, 540, 1300, lerp(1.0, 1.1, sm(lt, 0, 5)), () => {
      bg(ctx, '#3A3A6A', '#C07A6A', '#F0B080');
      layer(ctx, 0, '#F4C08A', (c) => { c.beginPath(); c.arc(200, 1050, 120, 0, TAU); c.fill(); }, { sh: 26, shCol: 'rgba(255,190,120,0.5)' });
      layer(ctx, 1, '#7A4A6A', (c) => skyline(c, 1300, 420, 91, 170), { sh: 16 }); windows(ctx, 1300, 420, 91, 170, 0.4);
      hills(ctx, 2, '#5A3458', 1520, 30, 3, { sh: 20 });
      layer(ctx, 3, '#2E1E36', (c) => { c.fillRect(-20, 1600, W + 40, H); c.fillRect(880, 950, 16, 650); c.beginPath(); c.arc(888, 940, 24, 0, TAU); c.fill(); }, { sh: 20 });
      glow(ctx, 888, 950, 240, '255,210,140', 0.35);
      layer(ctx, 4, '#2A1A30', (c) => person(c, { x: 330, y: 1605, s: 1.1, facing: 1, pose: 'stand', bow: -0.05 + talk * 0.3, arms: [[0.9 + talk, 1.8 + talk], [0.2, 0.4]], hair: 'short' }), { sh: 20 });
      // las cuentas, detrás de su espalda (el amigo no las ve)
      layer(ctx, 5, '#F2ECDD', (c) => { bill(c, 832, 1400, 110, 70, 0.3); bill(c, 846, 1416, 110, 70, -0.1); }, { sh: 10 });
      ctx.save(); label(ctx, 'RENTA', 846, 1410, -0.1, 22, '#7A3030'); ctx.restore();
      layer(ctx, 6, '#3E4C86', (c) => person(c, { x: 720, y: 1605, s: 1.12, facing: -1, pose: 'stand', bow: -0.02, lean: -0.02, arms: [[-0.6, -1.4], [-0.4, -1.2]] }), { sh: 22, rim: true });
      if (lt > 2.4) { const a = sm(lt, 2.4, 3.2); ctx.save(); ctx.globalAlpha = a; layer(ctx, 7, '#F4EEE2', (c) => { c.beginPath(); c.roundRect(380, 900, 330, 92, 24); c.fill(); c.beginPath(); c.moveTo(440, 985); c.lineTo(410, 1030); c.lineTo(480, 985); c.fill(); }, { sh: 12, alpha: a }); label(ctx, '¿Todo bien?', 545, 946, 0, 40, '#3A3A4A'); ctx.restore(); }
      if (lt > 3.4) { const a = sm(lt, 3.4, 4.0); layer(ctx, 8, '#F4EEE2', (c) => { c.beginPath(); c.roundRect(600, 1010, 300, 92, 24); c.fill(); c.beginPath(); c.moveTo(800, 1095); c.lineTo(830, 1140); c.lineTo(760, 1095); c.fill(); }, { sh: 12, alpha: a }); ctx.save(); ctx.globalAlpha = a; label(ctx, 'Todo bien.', 750, 1056, 0, 40, '#3A3A4A'); ctx.restore(); }
    });
    grade(ctx, '#C08070', 0.12);
  }
  // Escena 4 — de rodillas junto a la cama; entra una luz y Jesús le pone la mano en el hombro.
  function scene4(ctx, t, lt) {
    const L = sm(lt, 0.3, 2.0), j = sm(lt, 1.4, 2.8);
    zoomAt(ctx, 540, 1300, lerp(1.04, 1.1, sm(lt, 0, 6)), () => {
      bedroom(ctx, t);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { ctx.fillStyle = `rgba(255,214,150,${L * (0.1 + 0.04 * Math.sin(t * 1.5 + i))})`; ctx.beginPath(); ctx.moveTo(640 + i * 70, 430); ctx.lineTo(690 + i * 70, 430); ctx.lineTo(560 + i * 90, 1600); ctx.lineTo(480 + i * 90, 1600); ctx.closePath(); ctx.fill(); } ctx.restore();
      glow(ctx, 780, 600, 700 * (0.4 + 0.6 * L), '255,206,140', 0.55 * L);
      layer(ctx, 3, '#C8C0D8', (c) => { c.beginPath(); c.roundRect(90, 1300, 900, 90, 30); c.fill(); }, { sh: 14 });
      layer(ctx, 4, '#F3E6CC', (c) => person(c, { x: 330, y: 1605, s: 1.12, facing: 1, pose: 'stand', robe: true, hair: 'long', beard: true, bow: 0.25, arms: [[1.35, 1.9], [0.15, 0.3]] }), { sh: 26, alpha: j, shCol: 'rgba(255,210,140,0.6)' });
      layer(ctx, 5, '#3E4C86', (c) => person(c, { x: 560, y: 1605, s: 1.12, facing: 1, pose: 'kneel', bow: lerp(0.45, 0.2, L), lean: 0.1, arms: [[1.15, 2.55], [1.05, 2.45]] }), { sh: 22, rim: true });
      for (let i = 0; i < 14; i++) star(ctx, 500 + U.hash(i, 71) * 460, 450 + ((lt * 60 + U.hash(i, 72) * 900) % 900), 3 + 3 * U.hash(i, 73), L * 0.7 * Math.max(0, Math.sin(t * 2 + i)));
    });
    grade(ctx, '#E09A50', 0.15 * L);
  }
  // Escena 5 — Filipenses 4:19: campo de trigo dorado y aves del cielo.
  function scene5(ctx, t, lt) {
    const D = SEG[4][1] - SEG[4][0], r = sm(lt, 0, D);
    bg(ctx, '#F4C882', '#F0A868', '#D88A5A'); glow(ctx, 540, 760, 720, '255,240,200', 0.6);
    layer(ctx, 0, '#F6D9A8', (c) => { cloud(c, 60, 560, 1.0); cloud(c, 760, 460, 0.8); }, { sh: 14, px: r * 30 });
    hills(ctx, 1, '#E0A060', 1450, 70, 5, { sh: 18 });
    layer(ctx, 2, '#C8863E', (c) => { c.fillRect(-20, 1560, W + 40, H); for (let i = 0; i < 46; i++) { const x = i * 24 - 10, sw = Math.sin(t * 1.6 + i * 0.4) * 8; c.lineWidth = 6; c.beginPath(); c.moveTo(x, 1600); c.quadraticCurveTo(x + sw * 0.5, 1520, x + sw, 1470 - (i % 3) * 18); c.stroke(); c.beginPath(); c.ellipse(x + sw, 1458 - (i % 3) * 18, 9, 22, sw * 0.02, 0, TAU); c.fill(); } }, { sh: 16 });
    layer(ctx, 3, '#5A4A7A', (c) => { for (let i = 0; i < 6; i++) bird(c, 120 + ((i * 190 + lt * 70) % 900), 380 + Math.sin(i * 2.1) * 70 + Math.sin(t + i) * 10, 0.7, t * 8 + i); }, { sh: 8 });
    const ca = sm(lt, 0.2, 1.0);
    layer(ctx, 6, '#FBF4E6', (c) => { c.save(); c.translate(540, 1000); c.rotate(-0.02); c.beginPath(); c.roundRect(-440, -250, 880, 500, 18); c.fill(); c.restore(); }, { sh: 28, alpha: ca, py: (1 - ca) * 60 });
    if (ca > 0) { ctx.save(); ctx.globalAlpha = ca; ctx.translate(540, 1000 + (1 - ca) * 60); ctx.rotate(-0.02); ctx.textAlign = 'center'; ctx.fillStyle = '#5A3A3A'; ctx.font = '800 50px Inter, Arial';
      ['«Mi Dios, pues, suplirá todo', 'lo que os falta conforme a sus', 'riquezas en gloria', 'en Cristo Jesús.»'].forEach((l, i) => ctx.fillText(l, 0, -128 + i * 66));
      ctx.fillStyle = '#B0604A'; ctx.font = '700 44px Inter, Arial'; ctx.fillText('Filipenses 4:19', 0, 186); ctx.restore(); }
  }
  // Escena 6 — amanece: sale a trabajar con su mochila y Jesús camina a su lado.
  function scene6(ctx, t, lt) {
    const sun = sm(lt, 0, 5), ph = lt * 3.2;
    zoomAt(ctx, 540, 1300, lerp(1.08, 1.0, sm(lt, 0, 6)), () => {
      bg(ctx, '#6A8AC8', '#F2B88A', '#FFE0B0');
      layer(ctx, 0, '#FFE6A8', (c) => { c.beginPath(); c.arc(540, 1250 - sun * 140, 130, 0, TAU); c.fill(); }, { sh: 34, shCol: 'rgba(255,200,120,0.6)' });
      glow(ctx, 540, 1200 - sun * 140, 720, '255,220,160', 0.6);
      hills(ctx, 1, '#E8A880', 1330, 80, 4, { sh: 16, px: -lt * 6 });
      hills(ctx, 2, '#C88A70', 1440, 60, 7, { sh: 18, px: -lt * 12 });
      layer(ctx, 3, '#8A6060', (c) => { c.beginPath(); c.moveTo(-20, 1560); c.lineTo(W + 20, 1560); c.lineTo(W + 20, H); c.lineTo(-20, H); c.fill(); }, { sh: 18 });
      layer(ctx, 4, '#B07A70', (c) => { c.beginPath(); c.moveTo(380, 1560); c.lineTo(700, 1560); c.lineTo(1000, H); c.lineTo(80, H); c.fill(); }, { sh: 6 });
      layer(ctx, 5, '#F3E6CC', (c) => person(c, { x: 410, y: 1600, s: 1.12, facing: 1, pose: 'walk', walk: ph + 0.5, robe: true, hair: 'long', beard: true, bow: 0.02, arms: [[1.2, 1.6], [0.1 + Math.sin(ph) * 0.2, 0.3]] }), { sh: 24, shCol: 'rgba(255,200,140,0.5)' });
      layer(ctx, 6, '#3E4C86', (c) => { person(c, { x: 600, y: 1605, s: 1.12, facing: 1, pose: 'walk', walk: ph, bow: -0.08, lean: 0.06 }); c.beginPath(); c.roundRect(520, 1270, 70, 100, 16); c.fill(); }, { sh: 22, rim: true });
      layer(ctx, 7, '#5A3E4A', (c) => { for (let i = 0; i < 4; i++) bird(c, 650 + i * 80 + lt * 40, 560 + Math.sin(i * 2) * 50, 0.55, t * 8 + i); }, { sh: 8 });
    });
    grade(ctx, '#F0B070', 0.14);
  }

  // ---------- portada (primer cuadro del video) ----------
  function cover(ctx, t) {
    scene1(ctx, 2.2, 2.2);
    const g = ctx.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, 'rgba(6,10,26,0.88)'); g.addColorStop(0.6, 'rgba(6,10,26,0.6)'); g.addColorStop(1, 'rgba(6,10,26,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 900);
    ctx.save(); ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24;
    ctx.fillStyle = '#FFFFFF'; ctx.font = '800 108px Inter, Arial'; ctx.fillText('¿Una deuda te', 540, 420);
    ctx.fillStyle = '#FFD27A'; ctx.font = '800 118px Inter, Arial'; ctx.fillText('quita el sueño?', 540, 556);
    ctx.restore();
  }

  function captions(ctx, t) {
    const line = S.subtitles.find((l) => t >= l.t - 0.05 && t < l.end); if (!line) return;
    const size = 50, y = 600;
    ctx.save(); ctx.font = `700 ${size}px Inter, Arial, sans-serif`;
    const sp = 16, ws = line.words.map((w) => ctx.measureText(w.w).width), total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    let x = (W - total) / 2;
    ctx.fillStyle = 'rgba(10,14,22,0.38)'; ctx.beginPath(); ctx.roundRect(x - 26, y - size * 0.98, total + 52, size * 1.42, 22); ctx.fill();
    line.words.forEach((w, i) => { if (t >= w.t - 0.03) { const cur = t < w.end + 0.05; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 14; ctx.fillStyle = cur || w.key ? '#FFFFFF' : 'rgba(230,234,240,0.62)'; ctx.fillText(w.w, x, y); } x += ws[i] + sp; });
    ctx.restore();
  }

  const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6];
  Studio.film({
    draw(ctx, t) {
      if (t < COVER) { cover(ctx, t); return; }
      const i = SEG.findIndex((s, k) => t < s[1] || k === SEG.length - 1);
      SCENES[i](ctx, t, t - SEG[i][0]);
      const into = t - SEG[i][0], out = SEG[i][1] - t;
      const f = Math.max(i > 0 ? 1 - clamp(into / 0.3) : 0, i < SEG.length - 1 ? 1 - clamp(out / 0.3) : 0);
      if (f > 0) { ctx.fillStyle = `rgba(6,8,18,${f * 0.85})`; ctx.fillRect(0, 0, W, H); }
      if (t < COVER + 0.25) { ctx.save(); ctx.globalAlpha = 1 - (t - COVER) / 0.25; cover(ctx, t); ctx.restore(); }
      captions(ctx, t);
    },
    post: { paper: 0.18, vignette: 0.45, grain: 0.04 },
  });
})();
