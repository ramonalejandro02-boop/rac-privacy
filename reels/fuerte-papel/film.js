// "¿Estás cansado de ser fuerte para todos?" — diorama de papel recortado (capas de papel con sombra, siluetas, luz cálida).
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
  const BOXES = [['trabajo', 170, 0.04], ['cuentas', 150, -0.05], ['familia', 175, 0.03], ['casa', 140, -0.03], ['problemas', 190, 0.05]];
  function stackGeom(bx, by, t, wob) { // cajas apiladas: devuelve centro, ancho, alto y giro de cada una
    let y = by; return BOXES.map(([n, w, r], i) => { const h = 104, sw = Math.sin(t * 2.2 + i * 0.7) * wob * (i + 1); const o = { n, x: bx + sw * 14 + (i % 2 ? 10 : -8), y: y - h / 2, w, h, r: r + sw * 0.02 }; y -= h - 4; return o; });
  }
  function drawBoxes(ctx, k, geo, col, alpha = 1) {
    layer(ctx, k, col, (c) => geo.forEach((b) => { c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.beginPath(); c.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 8); c.fill(); c.restore(); }), { sh: 18, rim: true, alpha });
    ctx.save(); ctx.globalAlpha = alpha; geo.forEach((b) => label(ctx, b.n, b.x, b.y, b.r, 30)); ctx.restore();
  }
  function bird(c, x, y, s, flap) { const f = Math.sin(flap) * 0.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 30 * s, y - 30 * s * (0.4 + f), x - 62 * s, y - 10 * s * (1 + f * 2)); c.quadraticCurveTo(x - 30 * s, y - 6 * s, x, y + 8 * s); c.quadraticCurveTo(x + 30 * s, y - 6 * s, x + 62 * s, y - 10 * s * (1 + f * 2)); c.quadraticCurveTo(x + 30 * s, y - 30 * s * (0.4 + f), x, y); c.fill(); }
  function hills(ctx, k, col, base, amp, seed, o) { layer(ctx, k, col, (c) => { c.beginPath(); c.moveTo(-20, H); c.lineTo(-20, base); for (let x = -20; x <= W + 40; x += 60) c.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * 0.006 + seed))); c.lineTo(W + 40, H); c.closePath(); c.fill(); }, o); }

  // Escena 1 — camina encorvado cargando una torre de cajas: trabajo, cuentas, familia, casa, problemas.
  function scene1(ctx, t, lt) {
    zoomAt(ctx, 540, 1200, lerp(1.0, 1.08, sm(lt, 0, 5)), () => {
      bg(ctx, '#2A2450', '#8A4A6A', '#E08A5A');
      glow(ctx, 540, 1250, 700, '255,170,110', 0.35);
      layer(ctx, 0, '#F2B27A', (c) => { c.beginPath(); c.arc(820, 1180, 110, 0, TAU); c.fill(); }, { sh: 30, shCol: 'rgba(255,190,120,0.5)' });
      layer(ctx, 1, '#6A3A62', (c) => skyline(c, 1330, 420, 81, 160), { sh: 16, px: -lt * 5 }); windows(ctx, 1330, 420, 81, 160, 0.45);
      hills(ctx, 2, '#4A2A50', 1500, 60, 1, { sh: 20 });
      layer(ctx, 3, '#2A1A36', (c) => c.fillRect(-20, 1600, W + 40, H), { sh: 20 });
      const geo = stackGeom(535, 1335, t, 1);
      layer(ctx, 5, '#3E4C86', (c) => person(c, { x: 560, y: 1610, s: 1.15, facing: 1, pose: 'walk', walk: lt * 2.6, lean: 0.42, bow: 0.25, arms: [[0.5 + Math.sin(lt * 2.6) * 0.15, 0.9], [0.3 - Math.sin(lt * 2.6) * 0.15, 0.7]] }), { sh: 24, rim: true });
      drawBoxes(ctx, 4, geo, '#D9B48A');
    });
    grade(ctx, '#A05A7A', 0.14);
  }
  // Escena 2 — sostiene el techo de la casa sobre su familia, con los brazos temblando.
  function scene2(ctx, t, lt) {
    const shake = Math.sin(t * 37) * 3 * sm(lt, 2, 4);
    zoomAt(ctx, 540, 1150, lerp(1.06, 1.0, sm(lt, 0, 6)), () => {
      bg(ctx, '#3A2E48', '#6A4A5E', '#8A5A5A');
      layer(ctx, 0, '#7A5A66', (c) => { c.fillRect(150, 1090, 780, 520); }, { sh: 12 });
      layer(ctx, 1, '#9A7276', (c) => { c.fillRect(220, 1180, 170, 180); c.fillRect(690, 1180, 170, 180); }, { sh: 10 });
      glow(ctx, 540, 1300, 420, '255,200,140', 0.3);
      layer(ctx, 2, '#2A1E30', (c) => {
        person(c, { x: 270, y: 1600, s: 0.98, facing: 1, pose: 'stand', hair: 'bun', bow: 0.1, arms: [[0.6, 1.4], [0.3, 0.6]] });
        person(c, { x: 400, y: 1600, s: 0.6, facing: -1, pose: 'walk', walk: t * 5, hair: null });
        person(c, { x: 820, y: 1600, s: 0.92, facing: -1, pose: 'stand', lean: 0.25, bow: 0.2, arms: [[0.7, 0.5], [0.1, 0.2]] });
        c.lineWidth = 12; c.beginPath(); c.moveTo(752, 1460); c.lineTo(740, 1600); c.stroke();
      }, { sh: 16 });
      layer(ctx, 3, '#3E4C86', (c) => person(c, { x: 560 + shake * 0.3, y: 1610, s: 1.1, facing: 1, pose: 'stand', bow: 0.15, lean: -0.03, arms: [[2.6, 3.0], [3.65, 3.3]] }), { sh: 24, rim: true });
      layer(ctx, 4, '#8A3E3E', (c) => { c.save(); c.translate(0, shake); c.beginPath(); c.moveTo(80, 1100); c.lineTo(540, 760); c.lineTo(1000, 1100); c.closePath(); c.fill(); c.fillRect(110, 1088, 860, 24); c.restore(); }, { sh: 26 });
      layer(ctx, 5, '#24182C', (c) => c.fillRect(-20, 1600, W + 40, H), { sh: 18 });
    });
    grade(ctx, '#B07060', 0.12);
  }
  // Escena 3 — de noche en la cocina: todos le piden algo, nadie pregunta cómo está.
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
  function scene3(ctx, t, lt) {
    const down = sm(lt, 3.2, 4.2);
    zoomAt(ctx, 540, 1150, lerp(1.0, 1.08, sm(lt, 0, 6)), () => {
      kitchen(ctx, t, 0);
      layer(ctx, 5, '#3E4C86', (c) => hero3(c, { bow: lerp(0.35, 1.0, down), lean: lerp(0.25, 0.55, down), arms: [[lerp(1.2, 1.9, down), lerp(2.0, 3.0, down)], [lerp(1.0, 1.8, down), lerp(1.9, 2.9, down)]] }), { sh: 22, rim: true });
      table3(ctx);
      ctx.save(); ctx.fillStyle = '#CFE4FF'; ctx.fillRect(600, 1246, 60, 22); ctx.restore(); glow(ctx, 630, 1250, 120, '170,205,255', 0.5);
      const msgs = [['¿Me ayudas?', 250, 860, -0.06], ['¿Ya pagaste?', 800, 1010, 0.05], ['Te necesito', 230, 1080, 0.04], ['¿Puedes ir?', 820, 820, -0.04]];
      msgs.forEach(([m, x, y, r], i) => { const a = sm(lt, 0.3 + i * 0.55, 0.6 + i * 0.55) * (1 - sm(lt, 3.6, 4.2)); if (a <= 0) return;
        layer(ctx, 8 + (i % 2), '#F4EEE2', (c) => { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.roundRect(-150, -46, 300, 92, 24); c.fill(); c.beginPath(); c.moveTo(x > 540 ? -60 : 60, 40); c.lineTo(x > 540 ? -100 : 100, 80); c.lineTo(x > 540 ? -20 : 20, 40); c.fill(); c.restore(); }, { sh: 14, alpha: a, py: (1 - a) * 20 });
        ctx.save(); ctx.globalAlpha = a; label(ctx, m, x, y + (1 - a) * 20, r, 38, '#3A3A4A'); ctx.restore(); });
      if (lt > 4.3) { const k = ((lt - 4.3) * 0.9) % 1; ctx.save(); ctx.fillStyle = `rgba(190,215,255,${0.9 * (1 - k)})`; ctx.beginPath(); const x = 615, y = 1140 + k * 110; ctx.moveTo(x, y - 14); ctx.quadraticCurveTo(x + 9, y, x, y + 7); ctx.quadraticCurveTo(x - 9, y, x, y - 14); ctx.fill(); ctx.restore(); }
    });
    grade(ctx, '#203070', 0.22);
  }
  // Escena 4 — Jesús entra con una luz cálida y le extiende la mano.
  function scene4(ctx, t, lt) {
    const L = sm(lt, 0.1, 1.6), up = sm(lt, 1.6, 3.2), jx = lerp(-80, 290, sm(lt, 0.3, 2.4));
    zoomAt(ctx, 480, 1150, lerp(1.08, 1.12, sm(lt, 0, 6)), () => {
      kitchen(ctx, t, L);
      // puerta de luz
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,214,150,${0.16 * L})`; ctx.beginPath(); ctx.moveTo(0, 820); ctx.lineTo(120, 820); ctx.lineTo(520, 1610); ctx.lineTo(0, 1610); ctx.fill(); ctx.restore();
      glow(ctx, 60, 1100, 600, '255,206,140', 0.6 * L);
      layer(ctx, 4, '#F3E6CC', (c) => person(c, { x: jx, y: 1605, s: 1.12, facing: 1, pose: lt < 2.4 ? 'walk' : 'stand', walk: lt * 3.2, robe: true, hair: 'long', beard: true, bow: 0.12, arms: [[lerp(0.2, 1.45, sm(lt, 2.0, 3.0)), lerp(0.4, 1.6, sm(lt, 2.0, 3.0))], [0.1, 0.3]] }), { sh: 26, alpha: L, shCol: 'rgba(255,210,140,0.6)' });
      layer(ctx, 5, '#3E4C86', (c) => hero3(c, { facing: -1, x: 560, bow: lerp(1.0, -0.15, up), lean: lerp(0.55, 0.05, up), arms: [[lerp(1.9, 1.3, up), lerp(3.0, 1.5, up)], [lerp(1.8, 0.4, up), lerp(2.9, 1.0, up)]] }), { sh: 22, rim: true });
      table3(ctx, 420);
      for (let i = 0; i < 14; i++) star(ctx, 60 + U.hash(i, 51) * 500, 800 + U.hash(i, 52) * 700 - (lt * 30 % 120), 3 + 3 * U.hash(i, 53), L * 0.7 * Math.max(0, Math.sin(t * 2 + i)));
    });
    grade(ctx, '#E09A50', 0.14 * L);
  }
  // Escena 5 — Mateo 11:28: las cajas se elevan y se vuelven pájaros de papel.
  function scene5(ctx, t, lt) {
    const D = SEG[4][1] - SEG[4][0], r = sm(lt, 0.5, D);
    bg(ctx, '#F4C882', '#EAA066', '#C07060'); glow(ctx, 540, 760, 720, '255,240,200', 0.6);
    layer(ctx, 0, '#F6D9A8', (c) => { cloud(c, 40, 1380, 1.5); cloud(c, 720, 1320, 1.3); }, { sh: 18, py: -r * 40 });
    hills(ctx, 1, '#D88A62', 1560, 70, 2, { sh: 22 });
    layer(ctx, 2, '#9A5A52', (c) => c.fillRect(-20, 1680, W + 40, H), { sh: 22 });
    layer(ctx, 3, '#5A4A7A', (c) => person(c, { x: 540, y: 1690, s: 0.95, facing: 1, pose: 'stand', bow: -0.35, arms: [[2.3, 2.6], [2.1, 2.4]] }), { sh: 18 });
    // cajas que suben y se transforman
    BOXES.forEach(([n, w], i) => { const st = 0.3 + i * 0.5, k = clamp((lt - st) / 2.4); if (k <= 0) return;
      const x = 540 + (i - 2) * 150 + Math.sin(t + i) * 20, y = lerp(1400, 300, ease.inOutQuad(k)), boxA = 1 - clamp((k - 0.35) / 0.2), birdA = clamp((k - 0.35) / 0.2);
      if (boxA > 0) { layer(ctx, 4, '#D9B48A', (c) => { c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2 + i) * 0.2); c.beginPath(); c.roundRect(-w * 0.35, -36, w * 0.7, 72, 8); c.fill(); c.restore(); }, { sh: 14, alpha: boxA }); }
      if (birdA > 0) layer(ctx, 5, '#FBF4E6', (c) => bird(c, x, y, 1.1, t * 9 + i), { sh: 12, alpha: birdA });
    });
    const ca = sm(lt, 0.2, 1.0);
    layer(ctx, 6, '#FBF4E6', (c) => { c.save(); c.translate(540, 1010); c.rotate(-0.02); c.beginPath(); c.roundRect(-430, -230, 860, 460, 18); c.fill(); c.restore(); }, { sh: 28, alpha: ca, py: (1 - ca) * 60 });
    if (ca > 0) { ctx.save(); ctx.globalAlpha = ca; ctx.translate(540, 1010 + (1 - ca) * 60); ctx.rotate(-0.02); ctx.textAlign = 'center'; ctx.fillStyle = '#5A3A3A'; ctx.font = '800 54px Inter, Arial';
      ['«Venid a mí todos los que', 'estáis trabajados y cargados,', 'y yo os haré descansar.»'].forEach((l, i) => ctx.fillText(l, 0, -100 + i * 72));
      ctx.fillStyle = '#B0604A'; ctx.font = '700 44px Inter, Arial'; ctx.fillText('Mateo 11:28', 0, 170); ctx.restore(); }
  }
  // Escena 6 — amanecer: descansa bajo un árbol; Jesús a su lado.
  function scene6(ctx, t, lt) {
    const sun = sm(lt, 0, 5);
    zoomAt(ctx, 540, 1300, lerp(1.08, 1.0, sm(lt, 0, 6)), () => {
      bg(ctx, '#6A8AC8', '#F2B88A', '#FFE0B0');
      layer(ctx, 0, '#FFE6A8', (c) => { c.beginPath(); c.arc(760, 1260 - sun * 120, 120, 0, TAU); c.fill(); }, { sh: 34, shCol: 'rgba(255,200,120,0.6)' });
      glow(ctx, 760, 1200 - sun * 120, 700, '255,220,160', 0.55);
      hills(ctx, 1, '#E8A880', 1330, 80, 4, { sh: 16 });
      hills(ctx, 2, '#C88A70', 1440, 60, 7, { sh: 18 });
      layer(ctx, 3, '#7A5A5A', (c) => { c.beginPath(); c.moveTo(-20, 1560); c.quadraticCurveTo(400, 1470, 800, 1540); c.quadraticCurveTo(950, 1570, W + 20, 1560); c.lineTo(W + 20, H); c.lineTo(-20, H); c.fill(); c.fillRect(170, 980, 50, 560); cloud(c, 90, 920, 1.1); cloud(c, 30, 1010, 0.9); c.beginPath(); c.roundRect(210, 1440, 440, 70, 30); c.fill(); c.fillRect(260, 1500, 30, 70); c.fillRect(580, 1500, 30, 70); }, { sh: 22 });
      layer(ctx, 4, '#F3E6CC', (c) => person(c, { x: 330, y: 1590, s: 1.15, facing: 1, pose: 'sit', seat: 125, robe: true, hair: 'long', beard: true, bow: 0.05, arms: [[1.4, 1.85], [0.5, 1.3]] }), { sh: 24, shCol: 'rgba(255,200,140,0.5)' });
      layer(ctx, 5, '#3E4C86', (c) => person(c, { x: 490, y: 1594, s: 1.15, facing: 1, pose: 'sit', seat: 125, bow: -0.2, lean: -0.22, arms: [[0.5, 1.2], [0.6, 1.3]] }), { sh: 22, rim: true });
      layer(ctx, 6, '#5A3E4A', (c) => { for (let i = 0; i < 5; i++) bird(c, 600 + i * 70 + lt * 40, 500 + Math.sin(i * 2) * 60, 0.6, t * 8 + i); }, { sh: 8 });
    });
    grade(ctx, '#F0B070', 0.14);
  }

  // ---------- portada (primer cuadro del video) ----------
  function cover(ctx, t) {
    scene1(ctx, 1.2, 2.4);
    const g = ctx.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, 'rgba(20,10,30,0.85)'); g.addColorStop(0.6, 'rgba(20,10,30,0.55)'); g.addColorStop(1, 'rgba(20,10,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 900);
    ctx.save(); ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24;
    ctx.fillStyle = '#FFFFFF'; ctx.font = '800 112px Inter, Arial'; ctx.fillText('¿Cansado de', 540, 420);
    ctx.fillStyle = '#FFD27A'; ctx.font = '800 124px Inter, Arial'; ctx.fillText('ser fuerte?', 540, 560);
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
