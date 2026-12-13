// "¿Te has sentido solo?" — estilo NUEVO: diorama de papel recortado (capas de papel con sombra, siluetas, luz cálida).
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

  // Escena 1 — la multitud pasa; él, quieto en medio.
  function scene1(ctx, t, lt) {
    const z = lerp(1.0, 1.09, sm(lt, 0, 6));
    zoomAt(ctx, 540, 1250, z, () => {
      bg(ctx, '#0E1630', '#24305A', '#3C3E66'); stars(ctx, t, 40, 0.6);
      layer(ctx, 0, '#E8DFC8', (c) => { c.beginPath(); c.arc(800, 360, 70, 0, TAU); c.fill(); }, { sh: 30, shCol: 'rgba(255,230,170,0.5)' });
      layer(ctx, 1, '#2A3866', (c) => skyline(c, 1250, 520, 11, 150), { sh: 18, px: -lt * 6 }); windows(ctx, 1250, 520, 11, 150, 0.55);
      layer(ctx, 2, '#1D2850', (c) => skyline(c, 1420, 380, 31, 190), { sh: 22, px: -lt * 12 }); windows(ctx, 1420, 380, 31, 190, 0.7);
      layer(ctx, 3, '#141D3C', (c) => { c.fillRect(-20, 1560, W + 40, H); c.fillRect(150, 900, 16, 660); c.beginPath(); c.arc(158, 890, 26, 0, TAU); c.fill(); }, { sh: 22 });
      glow(ctx, 158, 900, 260, '255,210,140', 0.35);
      glow(ctx, 540, 1350, 360, '200,215,255', 0.22);
      // multitud
      layer(ctx, 4, '#0B1230', (c) => {
        for (let i = 0; i < 7; i++) { const dir = i % 2 ? -1 : 1, sp = 120 + 40 * U.hash(i, 5); let x = (U.hash(i, 6) * 1600 + dir * lt * sp) % 1600; if (x < 0) x += 1600; x -= 260;
          person(c, { x, y: 1600 + (i % 3) * 12, s: 1.02 + 0.08 * U.hash(i, 7), facing: dir, pose: 'walk', walk: lt * 4.5 + i, hair: i % 3 === 1 ? 'bun' : i % 3 === 2 ? 'long' : null }); }
      }, { sh: 18 });
      layer(ctx, 5, '#4A5C94', (c) => person(c, { x: 540, y: 1590, s: 1.18, facing: -1, pose: 'stand', bow: 0.35 + 0.04 * Math.sin(t), arms: [[0.05, 0.1], [-0.02, 0.05]] }), { sh: 26, rim: true });
    });
    grade(ctx, '#3A4A8A', 0.18);
  }
  // Escena 2 — en la mesa todos ríen; él sonríe por fuera y carga una nube por dentro.
  function scene2(ctx, t, lt) {
    const z = lerp(1.04, 1.0, sm(lt, 0, 6));
    zoomAt(ctx, 540, 1100, z, () => {
      bg(ctx, '#3A2E40', '#4E3A48', '#2A2232');
      layer(ctx, 0, '#5E4656', (c) => { c.fillRect(-20, 520, W + 40, 900); }, { sh: 10 });
      layer(ctx, 1, '#7A5A5E', (c) => { for (let i = 0; i < 3; i++) { c.fillRect(150 + i * 300, 640, 180, 240); } }, { sh: 14 });
      layer(ctx, 2, '#2C2030', (c) => { c.fillRect(536, 0, 8, 520); c.beginPath(); c.moveTo(450, 600); c.lineTo(630, 600); c.lineTo(580, 520); c.lineTo(500, 520); c.closePath(); c.fill(); }, { sh: 18 });
      glow(ctx, 540, 640, 560, '255,200,130', 0.42);
      const laugh = (i) => 0.08 * Math.sin(t * 7 + i * 2) - 0.12;
      layer(ctx, 3, '#2A1E2E', (c) => {
        person(c, { x: 170, y: 1500, s: 1.0, facing: 1, pose: 'sit', seat: 230, bow: laugh(0), lean: -0.1, arms: [[1.2, 1.9], [0.6, 1.4]], hair: 'bun' });
        person(c, { x: 340, y: 1500, s: 1.02, facing: 1, pose: 'sit', seat: 230, bow: laugh(1), lean: -0.08, arms: [[0.9, 2.3], [0.4, 1.2]] });
        person(c, { x: 760, y: 1500, s: 1.0, facing: -1, pose: 'sit', seat: 230, bow: laugh(2), lean: -0.12, arms: [[1.1, 2.2], [0.5, 1.4]], hair: 'long' });
        person(c, { x: 930, y: 1500, s: 1.04, facing: -1, pose: 'sit', seat: 230, bow: laugh(3), lean: -0.06, arms: [[0.8, 1.6], [0.5, 1.2]] });
      }, { sh: 18 });
      layer(ctx, 4, '#4A5C94', (c) => person(c, { x: 550, y: 1500, s: 1.06, facing: 1, pose: 'sit', seat: 230, bow: 0.45, lean: 0.12, arms: [[0.9, 2.5], [0.7, 2.3]] }), { sh: 22, rim: true });
      // teléfono
      ctx.save(); ctx.fillStyle = '#CFE4FF'; ctx.translate(642, 1080); ctx.rotate(-0.4); ctx.fillRect(-14, -26, 28, 50); ctx.restore(); glow(ctx, 640, 1080, 110, '170,205,255', 0.55);
      // mesa
      layer(ctx, 5, '#1A1220', (c) => { c.fillRect(40, 1250, 1000, 46); c.beginPath(); c.moveTo(60, 1290); c.lineTo(1020, 1290); c.lineTo(1000, 1600); c.lineTo(80, 1600); c.closePath(); c.fill(); c.fillRect(-20, 1600, W + 40, H); }, { sh: 24 });
      layer(ctx, 6, '#E8E0D0', (c) => { [[210, 1228], [390, 1228], [700, 1228], [880, 1228]].forEach(([x, y]) => { c.fillRect(x - 20, y - 40, 36, 44); }); c.beginPath(); c.ellipse(540, 1240, 70, 14, 0, 0, TAU); c.fill(); }, { sh: 8 });
      // la nube que solo él carga
      const ca = sm(lt, 1.4, 2.6);
      layer(ctx, 7, '#3A4466', (c) => cloud(c, 470, 860 + Math.sin(t * 1.3) * 10, 0.75), { sh: 20, alpha: ca, py: (1 - ca) * -40 });
      if (ca > 0) { ctx.save(); ctx.strokeStyle = `rgba(160,180,230,${0.5 * ca})`; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const x = 450 + U.hash(i, 21) * 190, y = 900 + ((t * 260 + U.hash(i, 22) * 140) % 140); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 24); ctx.stroke(); } ctx.restore(); }
    });
    grade(ctx, '#C08060', 0.12);
  }
  // Escena 3 — llega a casa, apaga la luz; el silencio pesa.
  function room(ctx, t, dark, lightA) {
    bg(ctx, '#0C1430', '#1A2A55', '#2A3A6A'); stars(ctx, t, 26, 0.7, 13);
    layer(ctx, 0, '#E8DFC8', (c) => { c.beginPath(); c.arc(700, 560, 64, 0, TAU); c.fill(); }, { sh: 26, shCol: 'rgba(255,230,170,0.45)' });
    layer(ctx, 1, '#22305C', (c) => skyline(c, 1000, 260, 51, 130), { sh: 14 }); windows(ctx, 1000, 260, 51, 130, 0.5);
    // pared con ventana recortada
    layer(ctx, 2, lightA > 0 ? '#5A4A5E' : '#283860', (c) => { c.fillRect(-20, -20, W + 40, H + 40); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.roundRect(480, 380, 440, 560, [220, 220, 8, 8]); c.fill(); c.globalCompositeOperation = 'source-over'; }, { sh: 28 });
    layer(ctx, 3, lightA > 0 ? '#3E3044' : '#1C2848', (c) => { c.fillRect(694, 380, 12, 560); c.fillRect(480, 650, 440, 12); c.fillRect(450, 930, 500, 26); c.fillRect(70, 760, 230, 860); }, { sh: 16 });
    layer(ctx, 4, lightA > 0 ? '#2A2030' : '#141E3A', (c) => { c.fillRect(-20, 1560, W + 40, H); c.beginPath(); c.roundRect(470, 1290, 560, 80, 12); c.fill(); c.fillRect(490, 1360, 24, 200); c.fillRect(990, 1360, 24, 200); c.beginPath(); c.roundRect(940, 1130, 70, 180, 10); c.fill(); }, { sh: 22 });
    layer(ctx, 5, lightA > 0 ? '#D8CCB8' : '#5A6A98', (c) => { c.beginPath(); c.roundRect(480, 1250, 520, 56, 22); c.fill(); c.beginPath(); c.roundRect(860, 1210, 120, 50, 20); c.fill(); }, { sh: 12 });
    if (lightA > 0) glow(ctx, 260, 400, 700, '255,200,130', 0.4 * lightA);
    glow(ctx, 700, 700, 420, '190,210,255', 0.16 + 0.12 * dark);
  }
  function scene3(ctx, t, lt) {
    const off = lt > 2.3, lightA = off ? 0 : 1;
    const x = lerp(190, 640, sm(lt, 0.2, 2.2));
    zoomAt(ctx, 640, 1250, lerp(1.0, 1.07, sm(lt, 2.3, 6)), () => {
      room(ctx, t, off ? 1 : 0, lightA);
      layer(ctx, 6, '#4A5C94', (c) => {
        if (!off) person(c, { x, y: 1580, s: 1.12, facing: 1, pose: lt < 2.2 ? 'walk' : 'stand', walk: lt * 4.4, bow: 0.3, arms: lt > 1.9 ? [[-0.4, -2.3], [0.1, 0.2]] : null });
        else person(c, { x: 640, y: 1580, s: 1.12, facing: 1, pose: 'sit', seat: 300, bow: lerp(0.4, 0.75, sm(lt, 2.4, 4)), lean: 0.3, arms: [[0.9, 1.6], [0.7, 1.8]] });
      }, { sh: 22, rim: true });
    });
    if (lt > 2.15 && lt < 2.6) { const f = 1 - Math.abs(lt - 2.32) / 0.2; ctx.fillStyle = `rgba(4,6,16,${clamp(f) * 0.8})`; ctx.fillRect(0, 0, W, H); }
    grade(ctx, off ? '#203070' : '#B07A50', off ? 0.25 : 0.12);
  }
  // Escena 4 — Alguien que sí te ve: entra una luz cálida y él levanta la mirada.
  function scene4(ctx, t, lt) {
    const L = sm(lt, 0.2, 2.4), up = sm(lt, 1.0, 3.0);
    zoomAt(ctx, 640, 1100, lerp(1.07, 1.12, sm(lt, 0, 6)), () => {
      room(ctx, t, 1, 0);
      // rayos de papel translúcido
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) { const a = L * (0.12 + 0.05 * Math.sin(t * 1.5 + i)); ctx.fillStyle = `rgba(255,214,150,${a})`; ctx.beginPath(); ctx.moveTo(560 + i * 70, 400); ctx.lineTo(600 + i * 80, 400); ctx.lineTo(420 + i * 120 + 160, 1600); ctx.lineTo(380 + i * 120, 1600); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      glow(ctx, 700, 620, 700 * (0.4 + 0.6 * L), '255,206,140', 0.6 * L);
      layer(ctx, 6, '#4A5C94', (c) => person(c, { x: 640, y: 1580, s: 1.12, facing: 1, pose: 'sit', seat: 300, bow: lerp(0.75, -0.45, up), lean: lerp(0.3, 0.02, up), arms: [[lerp(0.9, 0.3, up), lerp(1.6, 0.9, up)], [0.6, lerp(1.8, 0.8, up)]] }), { sh: 22, rim: true });
      glow(ctx, 640, 1280, 300, '255,210,150', 0.3 * L);
      // estrellitas de papel que caen suaves
      for (let i = 0; i < 18; i++) { const x = 480 + U.hash(i, 31) * 460, y = 380 + ((lt * 70 + U.hash(i, 32) * 900) % 900); star(ctx, x, y, 4 + 3 * U.hash(i, 33), L * (0.4 + 0.5 * Math.sin(t * 2 + i))); }
    });
    grade(ctx, '#E09A50', 0.16 * L);
  }
  // Escena 5 — Hebreos 13:5, tarjeta de papel entre nubes doradas.
  function scene5(ctx, t, lt) {
    const D = SEG[4][1] - SEG[4][0], rise = sm(lt, 0, D);
    bg(ctx, '#F2C27A', '#E89A62', '#B86A5A');
    glow(ctx, 540, 820, 700, '255,240,200', 0.6);
    layer(ctx, 0, '#F6D9A8', (c) => { cloud(c, 60, 1300, 1.6); cloud(c, 700, 1240, 1.4); }, { sh: 18, py: -rise * 40 });
    layer(ctx, 1, '#F0C08A', (c) => { cloud(c, -60, 1500, 2.0); cloud(c, 620, 1460, 1.8); c.fillRect(-20, 1560, W + 40, H); }, { sh: 22, py: -rise * 80 });
    layer(ctx, 2, '#E3A070', (c) => { cloud(c, 200, 1720, 2.2); cloud(c, 820, 1700, 1.6); c.fillRect(-20, 1760, W + 40, H); }, { sh: 26, py: -rise * 120 });
    layer(ctx, 3, '#7A4A5A', (c) => person(c, { x: 540, y: 1660 - rise * 120, s: 0.8, facing: 1, pose: 'stand', bow: -0.5, arms: [[-0.2, 0.1], [0.2, 0.3]] }), { sh: 16 });
    // tarjeta
    const ca = sm(lt, 0.2, 1.0);
    layer(ctx, 4, '#FBF4E6', (c) => { c.save(); c.translate(540, 1000); c.rotate(-0.025); c.beginPath(); c.roundRect(-400, -200, 800, 400, 18); c.fill(); c.restore(); }, { sh: 28, alpha: ca, py: (1 - ca) * 60 });
    if (ca > 0) {
      ctx.save(); ctx.globalAlpha = ca; ctx.translate(540, 1000 + (1 - ca) * 60); ctx.rotate(-0.025); ctx.textAlign = 'center';
      ctx.fillStyle = '#5A3A3A'; ctx.font = '800 66px Inter, Arial'; ctx.fillText('«No te desampararé,', 0, -50); ctx.fillText('ni te dejaré.»', 0, 34);
      ctx.fillStyle = '#B0604A'; ctx.font = '700 44px Inter, Arial'; ctx.fillText('Hebreos 13:5', 0, 130);
      ctx.restore();
    }
    for (let i = 0; i < 16; i++) star(ctx, U.hash(i, 41) * W, 300 + U.hash(i, 42) * 500, 4 + 3 * U.hash(i, 43), 0.6 * Math.max(0, Math.sin(t * 1.8 + i)));
  }
  // Escena 6 — en la colina, de noche; Jesús a su lado con la mano en su hombro.
  function scene6(ctx, t, lt) {
    const j = sm(lt, 0.6, 2.2);
    zoomAt(ctx, 540, 1300, lerp(1.1, 1.0, sm(lt, 0, 6.5)), () => {
      bg(ctx, '#0E1638', '#2A3A72', '#C88A6A'); stars(ctx, t, 60, 0.85, 23);
      const ss = clamp((lt - 2.4) / 0.9); if (ss > 0 && ss < 1) { ctx.save(); ctx.strokeStyle = `rgba(255,240,210,${1 - ss})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(900 - ss * 500, 260 + ss * 200); ctx.lineTo(960 - ss * 500, 230 + ss * 200); ctx.stroke(); ctx.restore(); }
      layer(ctx, 0, '#3A3E70', (c) => skyline(c, 1250, 200, 61, 110), { sh: 12 }); windows(ctx, 1250, 200, 61, 110, 0.85);
      layer(ctx, 1, '#262A58', (c) => { c.beginPath(); c.moveTo(-20, 1350); c.quadraticCurveTo(300, 1250, 600, 1330); c.quadraticCurveTo(850, 1390, W + 20, 1300); c.lineTo(W + 20, H); c.lineTo(-20, H); c.fill(); }, { sh: 16 }); windows(ctx, 1440, 160, 71, 70, 0.7);
      layer(ctx, 2, '#141838', (c) => { c.beginPath(); c.moveTo(-20, 1560); c.quadraticCurveTo(380, 1420, 760, 1520); c.quadraticCurveTo(940, 1570, W + 20, 1600); c.lineTo(W + 20, H); c.lineTo(-20, H); c.fill(); c.fillRect(820, 1300, 14, 260); cloud(c, 760, 1260, 0.7); }, { sh: 20 });
      layer(ctx, 5, '#0E1230', (c) => { c.beginPath(); c.ellipse(420, 1480, 250, 90, 0, Math.PI, 0); c.lineTo(670, 1620); c.lineTo(170, 1620); c.fill(); }, { sh: 18 });
      glow(ctx, 380, 1180, 420 * (0.3 + 0.7 * j), '255,214,150', 0.5 * j);
      layer(ctx, 3, '#F3E6CC', (c) => person(c, { x: 320, y: 1600, s: 1.25, facing: 1, pose: 'sit', seat: 150, robe: true, hair: 'long', beard: true, bow: 0.1, arms: [[1.35, 1.8], [0.5, 1.3]] }), { sh: 26, alpha: j, shCol: 'rgba(255,210,140,0.6)' });
      layer(ctx, 4, '#4A5C94', (c) => person(c, { x: 480, y: 1600, s: 1.25, facing: 1, pose: 'sit', seat: 150, bow: lerp(0.3, -0.3, sm(lt, 1.6, 3.4)), lean: lerp(0.15, -0.05, sm(lt, 1.6, 3.4)), arms: [[0.4, 1.2], [0.55, 1.35]] }), { sh: 22, rim: true });
    });
    grade(ctx, '#C08A70', 0.14);
  }

  // ---------- portada (primer cuadro del video) ----------
  function cover(ctx, t) {
    scene1(ctx, 1.5, 3.2);
    const g = ctx.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, 'rgba(6,10,26,0.85)'); g.addColorStop(0.6, 'rgba(6,10,26,0.6)'); g.addColorStop(1, 'rgba(6,10,26,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 900);
    ctx.save(); ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24;
    ctx.fillStyle = '#FFFFFF'; ctx.font = '800 112px Inter, Arial'; ctx.fillText('¿Solo entre', 540, 440);
    ctx.fillStyle = '#FFD27A'; ctx.font = '800 124px Inter, Arial'; ctx.fillText('tanta gente?', 540, 580);
    ctx.restore();
    glow(ctx, 520, 1200, 380, '255,214,150', 0.45);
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
