// "Moisés y el Mar Rojo" — estilo TRÁILER ÉPICO: cine oscuro con luz de fuego, cortes rápidos con zoom de golpe,
// temblor de cámara en los impactos, chispas, neblina y rayos; letras gigantes (Anton) que entran de golpe,
// contadores y medidas animadas; subtítulos virales de pocas palabras con la palabra activa en amarillo.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const COVER = 0.32, FLOOR = 1500, TAU = Math.PI * 2;
  const INK = '#06070B';
  let RIM = [255, 140, 50], SHAKE = 0, FLASH = 0, INKX = INK;
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));
  const N = (x) => Math.sin(x) * 0.6 + Math.sin(x * 2.31 + 1.3) * 0.3 + Math.sin(x * 4.7 + 0.4) * 0.1;
  const rgb = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
  const zoomAt = (ctx, cx, cy, z, fn) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
  const outExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));

  function sil(ctx, rim, fn) { if (rim) { ctx.save(); ctx.translate(rim * 4, -3); ctx.fillStyle = rgb(RIM, 0.9); ctx.strokeStyle = rgb(RIM, 0.9); fn(); ctx.restore(); } ctx.save(); ctx.fillStyle = INKX; ctx.strokeStyle = INKX; fn(); ctx.restore(); }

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

  // ---------- fondo de cine ----------
  const EMB = []; for (let i = 0; i < 70; i++) EMB.push([U.hash(i, 1), U.hash(i, 2), U.hash(i, 3), U.hash(i, 4)]);
  function bg(ctx, t, o = {}) {
    const fire = o.fire == null ? 1 : o.fire, cool = o.cool || 0;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05080F'); g.addColorStop(0.45, cool ? '#0E2A3A' : '#10202C'); g.addColorStop(0.66, rgb([lerp(40, 190, fire), lerp(40, 80, fire), lerp(50, 30, fire)])); g.addColorStop(0.78, rgb([lerp(60, 255, fire), lerp(60, 150, fire), lerp(70, 60, fire)])); g.addColorStop(0.8, '#120A08'); g.addColorStop(1, '#030304');
    ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const sx = o.sunX == null ? 540 : o.sunX, sy = o.sunY == null ? 1460 : o.sunY;
    const gl = ctx.createRadialGradient(sx, sy, 0, sx, sy, 900); gl.addColorStop(0, `rgba(255,170,80,${0.55 * fire})`); gl.addColorStop(0.3, `rgba(255,110,40,${0.22 * fire})`); gl.addColorStop(1, 'rgba(255,110,40,0)'); ctx.fillStyle = gl; ctx.fillRect(-300, -300, W + 600, H + 600);
    if (o.rays) { ctx.translate(o.rx || 200, o.ry || -200); ctx.rotate(0.5 + 0.03 * Math.sin(t * 0.4)); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.09, w = 40 + 30 * U.hash(i, 9); ctx.save(); ctx.rotate(a); const rg = ctx.createLinearGradient(0, 0, 0, 2400); rg.addColorStop(0, `rgba(255,236,200,${0.13 * o.rays * (0.6 + 0.4 * Math.sin(t * 1.3 + i))})`); rg.addColorStop(1, 'rgba(255,236,200,0)'); ctx.fillStyle = rg; ctx.fillRect(-w, 0, w * 2, 2400); ctx.restore(); } }
    ctx.restore();
    // neblina
    for (let i = 0; i < 4; i++) { const x = ((U.hash(i, 5) * 1400 + t * (20 + i * 8)) % 1700) - 300, y = 1150 + i * 90; const fg = ctx.createRadialGradient(x, y, 0, x, y, 520); fg.addColorStop(0, 'rgba(120,140,160,0.14)'); fg.addColorStop(1, 'rgba(120,140,160,0)'); ctx.fillStyle = fg; ctx.fillRect(x - 520, y - 520, 1040, 1040); }
    // colinas del valle
    [[0.55, 1270 + (o.low || 0), 120], [0.85, 1390 + (o.low || 0), 70]].forEach(([k, y, a], j) => { ctx.fillStyle = rgb([lerp(40, 6, k), lerp(28, 7, k), lerp(30, 11, k)]); ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 20) { const v = Math.abs(x - 540) / 540; ctx.lineTo(x, y - a * v * v + 30 * N(x * 0.006 + j * 3)); } ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill(); });
    ctx.fillStyle = INK; ctx.fillRect(-300, FLOOR, W + 600, H);
  }
  function embers(ctx, t, n = 50, k = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const [a, b, c, d] = EMB[i % EMB.length], p = (t * (0.06 + c * 0.08) + b) % 1, x = a * W + 60 * Math.sin(t * (0.8 + d) + i), y = 1700 - p * 1700, r = 1.5 + d * 3.5, f = 0.5 + 0.5 * Math.sin(t * 9 + i);
      ctx.fillStyle = `rgba(255,${Math.round(140 + 80 * f)},60,${k * Math.sin(p * Math.PI) * (0.5 + 0.5 * f)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function dust(ctx, x, y, k, t, big = 1) { if (k <= 0 || k >= 1) return; for (let i = 0; i < 18; i++) { const a = U.hash(i, 31) * Math.PI, r = (80 + U.hash(i, 32) * 260) * big * ease.outCubic(k), px = x + Math.cos(a) * r * (U.hash(i, 33) > 0.5 ? 1 : -1), py = y - Math.sin(a) * r * 0.35; const g = ctx.createRadialGradient(px, py, 0, px, py, 90 * big); g.addColorStop(0, `rgba(150,110,80,${0.35 * (1 - k)})`); g.addColorStop(1, 'rgba(150,110,80,0)'); ctx.fillStyle = g; ctx.fillRect(px - 90 * big, py - 90 * big, 180 * big, 180 * big); } }
  function armies(ctx, t, k = 1, fear = 0) {
    [[-1, 60, 380], [1, 700, 1020]].forEach(([side, x0, x1], j) => { for (let x = x0; x < x1; x += 34) { const v = Math.abs(x - 540) / 540, y = 1270 - 120 * v * v + 30 * N(x * 0.006) + 4, sh = fear * 2 * Math.sin(t * 30 + x);
      person(ctx, { x: x + sh, y, s: 0.2, t, dir: -side, rim: 0, ph: x, hood: (x / 34 | 0) % 3 === 0, arms: [0.2, 1.0 - 0.6 * fear], bend: [0.2, -1.0] }); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + sh - side * 14, y - 30); ctx.lineTo(x + sh - side * 18, y - 110); ctx.stroke(); }
      const bx = side < 0 ? 240 : 860, by = 1185; ctx.fillStyle = INK; ctx.fillRect(bx, by - 120, 4, 120); ctx.beginPath(); ctx.moveTo(bx + 4, by - 120); for (let i = 0; i <= 8; i++) ctx.lineTo(bx + 4 + i * 9, by - 118 + 8 * Math.sin(t * 5 + i * 0.8) + i * 0.6); ctx.lineTo(bx + 4 + 72, by - 80 + 8 * Math.sin(t * 5 + 7)); for (let i = 8; i >= 0; i--) ctx.lineTo(bx + 4 + i * 9, by - 82 + 8 * Math.sin(t * 5 + i * 0.8)); ctx.closePath(); ctx.fill(); });
  }
  function stone(ctx, x, y, vx, vy, s = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const L = Math.hypot(vx, vy) || 1;
    const tg = ctx.createLinearGradient(x, y, x - vx / L * 260 * s, y - vy / L * 260 * s); tg.addColorStop(0, 'rgba(255,220,150,0.9)'); tg.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.strokeStyle = tg; ctx.lineWidth = 14 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / L * 260 * s, y - vy / L * 260 * s); ctx.stroke();
    const g = ctx.createRadialGradient(x, y, 0, x, y, 50 * s); g.addColorStop(0, 'rgba(255,230,180,0.9)'); g.addColorStop(1, 'rgba(255,160,80,0)'); ctx.fillStyle = g; ctx.fillRect(x - 50 * s, y - 50 * s, 100 * s, 100 * s); ctx.restore();
    ctx.fillStyle = '#2A2420'; ctx.beginPath(); ctx.ellipse(x, y, 13 * s, 10 * s, 0.4, 0, TAU); ctx.fill();
  }
  function shock(ctx, x, y, k) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const kk = clamp(k * 1.4 - i * 0.15); if (kk <= 0) continue; ctx.strokeStyle = `rgba(255,230,190,${0.8 * (1 - kk)})`; ctx.lineWidth = 16 * (1 - kk) + 2; ctx.beginPath(); ctx.arc(x, y, 40 + kk * 520, 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r0 = 50 + k * 200, r1 = r0 + 160 * (1 - k); ctx.strokeStyle = `rgba(255,220,160,${0.9 * (1 - k)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke(); } ctx.restore(); }
  function speedLines(ctx, t, k) { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const y = 300 + U.hash(i, 61) * 1300, x = ((U.hash(i, 62) * 1600 - t * 2600) % 1600 + 1600) % 1600 - 200, L = 120 + U.hash(i, 63) * 260; ctx.strokeStyle = `rgba(255,220,180,${0.18 * k})`; ctx.lineWidth = 2 + U.hash(i, 64) * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L, y); ctx.stroke(); } ctx.restore(); }

  // ---------- noche, foso, leones, ángel ----------
  const STARS = []; for (let i = 0; i < 120; i++) STARS.push([U.hash(i, 71) * W, U.hash(i, 72) * 1100, 0.6 + U.hash(i, 73) * 1.8, U.hash(i, 74) * 9]);
  function nightBg(ctx, t, o = {}) {
    const dawn = o.dawn || 0, g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, rgb([lerp(4, 40, dawn), lerp(8, 50, dawn), lerp(22, 90, dawn)])); g.addColorStop(0.55, rgb([lerp(14, 200, dawn), lerp(26, 110, dawn), lerp(56, 90, dawn)])); g.addColorStop(0.76, rgb([lerp(30, 255, dawn), lerp(40, 170, dawn), lerp(80, 90, dawn)])); g.addColorStop(0.78, '#070608'); g.addColorStop(1, '#030304');
    ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
    STARS.forEach(([x, y, r, p]) => { ctx.fillStyle = `rgba(255,250,235,${(1 - dawn) * (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.4 + p)))})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); });
    if (o.moon) { const { x, y } = o.moon; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const mg = ctx.createRadialGradient(x, y, 0, x, y, 300); mg.addColorStop(0, `rgba(190,210,255,${0.4 * (1 - dawn)})`); mg.addColorStop(1, 'rgba(190,210,255,0)'); ctx.fillStyle = mg; ctx.fillRect(x - 300, y - 300, 600, 600); ctx.restore(); ctx.fillStyle = `rgba(236,240,250,${1 - dawn * 0.7})`; ctx.beginPath(); ctx.arc(x, y, 58, 0, TAU); ctx.fill(); }
    if (dawn > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sg = ctx.createRadialGradient(540, 1470, 0, 540, 1470, 900); sg.addColorStop(0, `rgba(255,170,80,${0.6 * dawn})`); sg.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = sg; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
    if (o.city !== false) { ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-300, H); [[-300, 1340], [80, 1340], [80, 1260], [150, 1260], [150, 1340], [260, 1340], [260, 1220], [300, 1180], [340, 1220], [340, 1340], [700, 1340], [700, 1250], [760, 1250], [760, 1340], [900, 1340], [900, 1200], [940, 1160], [980, 1200], [980, 1340], [W + 300, 1340]].forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(W + 300, H); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(520, 1300, 110, Math.PI, 0); ctx.fill(); ctx.fillRect(400, 1300, 240, 50);
      [[115, 1300], [300, 1260], [730, 1290], [940, 1240]].forEach(([x, y], i) => { ctx.fillStyle = `rgba(255,190,100,${0.6 + 0.3 * Math.sin(t * 3 + i)})`; ctx.fillRect(x - 8, y - 12, 16, 24); }); ctx.fillStyle = INK; }
    ctx.fillStyle = INK; ctx.fillRect(-300, 1480, W + 600, H);
  }
  const ROCKS = []; for (let i = 0; i < 60; i++) ROCKS.push([U.hash(i, 81) * W, 300 + U.hash(i, 82) * 1200, 40 + U.hash(i, 83) * 90, 24 + U.hash(i, 84) * 50]);
  function pitBg(ctx, t, o = {}) {
    const dawn = o.dawn || 0, beam = o.beam == null ? 0.5 : o.beam;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0B1220'); g.addColorStop(1, '#040507'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.strokeStyle = 'rgba(120,140,170,0.10)'; ctx.lineWidth = 3; ROCKS.forEach(([x, y, w, h]) => { ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 14); ctx.stroke(); });
    ctx.fillStyle = rgb([lerp(30, 255, dawn), lerp(50, 200, dawn), lerp(100, 140, dawn)]); ctx.beginPath(); ctx.ellipse(540, 230, 240, 70, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const bg2 = ctx.createLinearGradient(0, 230, 0, 1500); const bc = o.holy ? '255,244,214' : dawn > 0.3 ? '255,210,150' : '170,200,255'; bg2.addColorStop(0, `rgba(${bc},${0.45 * beam})`); bg2.addColorStop(1, `rgba(${bc},${0.05 * beam})`); ctx.fillStyle = bg2;
    ctx.beginPath(); ctx.moveTo(320, 240); ctx.lineTo(760, 240); ctx.lineTo(980 + 30 * Math.sin(t * 0.6), 1500); ctx.lineTo(100 + 30 * Math.sin(t * 0.6), 1500); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 40; i++) { const p = (t * 0.03 + U.hash(i, 85)) % 1, x = 220 + U.hash(i, 86) * 640 + 20 * Math.sin(t + i), y = 260 + p * 1200; ctx.fillStyle = `rgba(${bc},${0.5 * beam * Math.sin(p * Math.PI)})`; ctx.beginPath(); ctx.arc(x, y, 1.5 + U.hash(i, 87) * 2.5, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#050608'; ctx.fillRect(-300, FLOOR, W + 600, H);
  }
  function lion(ctx, o) {
    const s = o.s || 1, d = o.dir || 1, t = o.t, ph = o.ph || 0, lie = o.lie || 0, roar = o.roar || 0, wk = o.walk ? Math.sin(t * 5 + ph) : 0;
    const br = Math.sin(t * 1.6 + ph) * 3, tail = 18 * Math.sin(t * 1.8 + ph);
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s * d, s); ctx.translate(0, 40 * lie);
    const mouthA = roar * 0.5;
    sil(ctx, o.rim == null ? 1 : o.rim, () => {
      ctx.beginPath(); ctx.ellipse(0, -92 + br * 0.3, 122, 50 + br * 0.3, 0, 0, TAU); ctx.fill();
      if (lie < 0.9) [[-80, 1], [-50, -1], [70, -1], [100, 1]].forEach(([lx, k]) => { const sw = k * wk * 16, h = 92 * (1 - lie * 0.8); ctx.fillRect(lx + sw - 13, -92, 26, h); ctx.beginPath(); ctx.ellipse(lx + sw + 6, -92 + h, 20, 9, 0, 0, TAU); ctx.fill(); });
      else { ctx.beginPath(); ctx.ellipse(140, -40, 70, 14, 0, 0, TAU); ctx.fill(); }
      ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-112, -105); ctx.quadraticCurveTo(-190, -130, -200, -70 + tail); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-202, -66 + tail, 14, 18, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.translate(122, -128 + 30 * lie); ctx.rotate(-roar * 0.25 + lie * 0.25);
      ctx.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, r = (i % 2 ? 50 : 66) + 4 * Math.sin(t * 2 + i + ph); i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(24, 4, 36, 32, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(56, 12, 26, 16, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.translate(40, 26); ctx.rotate(mouthA); ctx.beginPath(); ctx.ellipse(16, 4, 26, 9, 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.restore();
    });
    // ojos que brillan y boca abierta
    ctx.save(); ctx.translate(122, -128 + 30 * lie); ctx.rotate(-roar * 0.25 + lie * 0.25);
    if (roar > 0.05) { ctx.fillStyle = 'rgba(120,10,10,0.95)'; ctx.beginPath(); ctx.moveTo(40, 22); ctx.lineTo(84, 18); ctx.lineTo(80, 22 + 30 * roar); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#F4EEE0'; [[54, 22, 1], [72, 20, 1], [58, 22 + 22 * roar, -1]].forEach(([fx, fy, k]) => { ctx.beginPath(); ctx.moveTo(fx - 4, fy); ctx.lineTo(fx + 4, fy); ctx.lineTo(fx, fy + 12 * k); ctx.closePath(); ctx.fill(); }); }
    const e = o.eyes == null ? 1 : o.eyes; if (e > 0 && !o.sleep) { ctx.globalCompositeOperation = 'lighter'; [[30, -6], [46, -4]].forEach(([ex, ey]) => { const gg = ctx.createRadialGradient(ex, ey, 0, ex, ey, 18); gg.addColorStop(0, `rgba(255,230,120,${e})`); gg.addColorStop(1, 'rgba(255,200,60,0)'); ctx.fillStyle = gg; ctx.fillRect(ex - 18, ey - 18, 36, 36); ctx.fillStyle = `rgba(255,250,200,${e})`; ctx.beginPath(); ctx.ellipse(ex, ey, 4, 2.5, 0, 0, TAU); ctx.fill(); }); }
    ctx.restore(); ctx.restore();
  }
  function eyesInDark(ctx, t, n, area, k = 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const x = area[0] + U.hash(i, 91) * area[2], y = area[1] + U.hash(i, 92) * area[3], bl = ((t * 0.4 + U.hash(i, 93)) % 1) < 0.06 ? 0.1 : 1, a = k * bl * (0.6 + 0.4 * Math.sin(t * 1.5 + i));
    [[0, 0], [22, 2]].forEach(([dx, dy]) => { const gg = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, 16); gg.addColorStop(0, `rgba(255,220,100,${a})`); gg.addColorStop(1, 'rgba(255,200,60,0)'); ctx.fillStyle = gg; ctx.fillRect(x + dx - 16, y + dy - 16, 32, 32); ctx.fillStyle = `rgba(255,250,200,${a})`; ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 4, 2.5, 0, 0, TAU); ctx.fill(); }); } ctx.restore(); }
  function angel(ctx, x, y, s, t, k) { if (k <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - 260 * s, 0, x, y - 260 * s, 520 * s); g.addColorStop(0, `rgba(255,248,225,${0.8 * k})`); g.addColorStop(0.4, `rgba(255,230,170,${0.3 * k})`); g.addColorStop(1, 'rgba(255,230,170,0)'); ctx.fillStyle = g; ctx.fillRect(x - 600 * s, y - 800 * s, 1200 * s, 1100 * s);
    const fl = 0.12 * Math.sin(t * 1.6); [-1, 1].forEach((sd) => { ctx.save(); ctx.translate(x + sd * 20 * s, y - 250 * s); ctx.rotate(sd * (0.25 + fl)); ctx.fillStyle = `rgba(255,246,220,${0.35 * k})`; for (let f = 0; f < 6; f++) { ctx.beginPath(); ctx.ellipse(sd * (60 + f * 34) * s, (-40 + f * 22) * s, (90 - f * 8) * s, 22 * s, sd * (-0.5 + f * 0.18), 0, TAU); ctx.fill(); } ctx.restore(); });
    ctx.restore();
    ctx.save(); ctx.globalAlpha = k; INKX = 'rgba(255,250,236,0.96)'; person(ctx, { x, y, s, t, dir: 1, hair: 1, rim: 0, arms: [1.3 + 0.05 * Math.sin(t * 2), 1.3], bend: [0.2, 0.2], ph: 5 }); INKX = INK; ctx.restore(); }
  function crown(ctx, x, y, s) { sil(ctx, 1, () => { ctx.beginPath(); ctx.moveTo(x - 30 * s, y); ctx.lineTo(x - 30 * s, y - 30 * s); ctx.lineTo(x - 15 * s, y - 14 * s); ctx.lineTo(x, y - 36 * s); ctx.lineTo(x + 15 * s, y - 14 * s); ctx.lineTo(x + 30 * s, y - 30 * s); ctx.lineTo(x + 30 * s, y); ctx.closePath(); ctx.fill(); }); }
  function king(ctx, o) { person(ctx, Object.assign({ beard: 1, rim: 1 }, o)); const ln = (o.lean || 0) * (o.dir || 1), d0 = o.dir || 1; crown(ctx, o.x + (6 * d0 + Math.sin(o.lean || 0) * 180 * d0) * o.s, o.y - (330 - (1 - Math.cos(ln)) * 180) * o.s + (o.walk ? -3 : 0), o.s); }
  function soundArcs(ctx, x, y, t, k, dir = 1) { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const p = (t * 1.6 + i / 4) % 1; ctx.strokeStyle = `rgba(255,220,160,${0.8 * k * (1 - p)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 40 + p * 220, dir > 0 ? -0.7 : Math.PI - 0.7, dir > 0 ? 0.7 : Math.PI + 0.7); ctx.stroke(); } ctx.restore(); }

  // ---------- letras que golpean ----------
  function slam(ctx, txt, x, y, size, k, o = {}) { if (k <= 0) return; const e = outExpo(clamp(k / 0.28)), sc = (1 + 1.6 * (1 - e)) * (1 + 0.035 * Math.min(k, 3)), sh = k < 0.35 ? (1 - k / 0.35) * 14 : 0;
    ctx.save(); ctx.globalAlpha = clamp(k / 0.07) * (o.a == null ? 1 : o.a); ctx.translate(x + sh * Math.sin(k * 90), y + sh * Math.cos(k * 77)); ctx.scale(sc, sc); ctx.rotate(o.rot || 0);
    ctx.font = `400 ${size}px Anton, Impact, sans-serif`; ctx.letterSpacing = `${Math.round(size * (o.sp == null ? 0.02 : o.sp))}px`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.shadowColor = o.glow || 'rgba(255,120,40,0.85)'; ctx.shadowBlur = 40; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = size * 0.09; ctx.strokeText(txt, 0, 0); ctx.shadowBlur = 0;
    if (o.grad !== false) { const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2); const c = o.col || ['#FFFFFF', '#FFE2A8']; g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); ctx.fillStyle = g; } else ctx.fillStyle = o.col;
    ctx.fillText(txt, 0, 0); ctx.restore(); }
  function tag(ctx, txt, x, y, k, col = '#FF7A1A') { if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k / 0.15); ctx.font = '900 34px Mont, Inter, sans-serif'; ctx.letterSpacing = '6px'; const w = ctx.measureText(txt).width + 48, e = outExpo(clamp(k / 0.3));
    ctx.translate(x, y); ctx.fillStyle = col; ctx.fillRect(-w / 2 * e, -28, w * e, 56); ctx.fillStyle = '#0A0A0A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (e > 0.6) ctx.fillText(txt, 0, 2); ctx.restore(); }
  function shots(ctx, t, lt, D, list) {
    let k = 0; for (let i = 0; i < list.length; i++) if (lt >= list[i][0] * D) k = i;
    const s0 = list[k][0] * D, s1 = k + 1 < list.length ? list[k + 1][0] * D : D, st = lt - s0;
    zoomAt(ctx, 540, 1000, 1 + 0.12 * (1 - outExpo(clamp(st / 0.35))) * (k > 0 ? 1 : 0), () => list[k][1](ctx, t, st, s1 - s0));
    if (k > 0 && st < 0.1) FLASH = Math.max(FLASH, 0.55 * (1 - st / 0.1));
  }

  // ---------- mar, carros, columna de fuego ----------
  const FISH = []; for (let i = 0; i < 22; i++) FISH.push([U.hash(i, 101), U.hash(i, 102), U.hash(i, 103), U.hash(i, 104)]);
  function waterFill(ctx, x0, y0, x1, y1, t, lit = 1) { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#04141E'); g.addColorStop(0.6, '#0D4A5C'); g.addColorStop(1, rgb([60 + 80 * lit, 170 + 50 * lit, 190 + 40 * lit])); return g; }
  function corridor(ctx, t, o = {}) {
    const vy = o.vpY || 1050, light = o.light == null ? 1 : o.light, dawn = o.dawn || 0;
    const sg = ctx.createLinearGradient(0, 0, 0, vy); sg.addColorStop(0, rgb([lerp(6, 40, dawn), lerp(10, 50, dawn), lerp(22, 90, dawn)])); sg.addColorStop(1, rgb([lerp(40, 255, dawn), lerp(60, 190, dawn), lerp(90, 120, dawn)])); ctx.fillStyle = sg; ctx.fillRect(-300, -300, W + 600, vy + 300);
    ctx.fillStyle = '#1A120C'; ctx.fillRect(-300, vy, W + 600, H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createRadialGradient(540, vy, 0, 540, vy, 900); lg.addColorStop(0, `rgba(255,220,160,${0.7 * light})`); lg.addColorStop(0.3, `rgba(255,170,90,${0.25 * light})`); lg.addColorStop(1, 'rgba(255,150,80,0)'); ctx.fillStyle = lg; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.strokeStyle = `rgba(255,200,140,${0.12 * light})`; ctx.lineWidth = 3; for (let i = 1; i < 14; i++) { const z = Math.pow(((i / 14) + t * 0.04) % 1, 1.8), y = lerp(vy, 1960, z), hw = lerp(40, 520, z); ctx.beginPath(); ctx.moveTo(540 - hw, y); ctx.quadraticCurveTo(540, y + 12 * z, 540 + hw, y); ctx.stroke(); } ctx.restore();
    [-1, 1].forEach((sd) => { const X = (x) => sd < 0 ? x : W - x;
      const path = () => { ctx.beginPath(); ctx.moveTo(X(-400), H + 300); ctx.lineTo(X(210), H + 20); ctx.lineTo(X(506), vy); ctx.lineTo(X(506), vy - 240); for (let i = 0; i <= 20; i++) { const k = i / 20, x = lerp(506, -400, k), y = lerp(vy - 240, -260, k) + 16 * Math.sin(t * 3 + k * 14 + sd) * (0.3 + k); ctx.lineTo(X(x), y); } ctx.closePath(); };
      ctx.save(); path(); ctx.fillStyle = waterFill(ctx, X(-300), 0, X(506), 0, t, light); ctx.fill(); ctx.clip();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 16; i++) { const x = X(lerp(-250, 500, U.hash(i, 111))), L = 200 + U.hash(i, 112) * 400, y = ((U.hash(i, 113) * 2400 + t * (300 + U.hash(i, 114) * 300)) % 2600) - 400; const g = ctx.createLinearGradient(0, y, 0, y + L); g.addColorStop(0, 'rgba(160,240,255,0)'); g.addColorStop(0.5, 'rgba(160,240,255,0.18)'); g.addColorStop(1, 'rgba(160,240,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 3, y, 6, L); }
      for (let i = 0; i < 6; i++) { ctx.strokeStyle = 'rgba(180,240,255,0.08)'; ctx.lineWidth = 10; ctx.beginPath(); for (let y = -200; y < 2000; y += 30) ctx.lineTo(X(lerp(-200, 480, i / 6) + 30 * Math.sin(y * 0.01 + t * 1.5 + i)), y); ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over';
      FISH.forEach(([a, b, c, d], i) => { if ((i % 2 ? 1 : -1) !== sd) return; const k = (t * (0.03 + c * 0.04) + a) % 1, x = X(lerp(-250, 470, k)), y = 200 + b * 1200 + 20 * Math.sin(t * 2 + i), s = 0.6 + d * 0.9; ctx.save(); ctx.translate(x, y); ctx.scale(sd * s, s); ctx.fillStyle = 'rgba(2,20,30,0.55)'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 11, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-44, -12 + 4 * Math.sin(t * 10 + i)); ctx.lineTo(-44, 12 + 4 * Math.sin(t * 10 + i)); ctx.closePath(); ctx.fill(); ctx.restore(); });
      ctx.restore();
      ctx.save(); ctx.strokeStyle = 'rgba(230,250,255,0.85)'; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const k = i / 20, x = lerp(506, -400, k), y = lerp(vy - 240, -260, k) + 16 * Math.sin(t * 3 + k * 14 + sd) * (0.3 + k); i ? ctx.lineTo(X(x), y) : ctx.moveTo(X(x), y); } ctx.stroke();
      ctx.strokeStyle = `rgba(200,250,255,${0.5 * light})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(506), vy - 240); ctx.lineTo(X(506), vy); ctx.lineTo(X(210), H + 20); ctx.stroke(); ctx.restore();
      for (let i = 0; i < 14; i++) { const p = (t * 0.7 + U.hash(i, 121)) % 1, k = U.hash(i, 122), x = X(lerp(506, 240, k) + 30 * p), y = lerp(vy, 1900, k) - 180 * p + 160 * p * p; ctx.fillStyle = `rgba(220,250,255,${0.6 * (1 - p)})`; ctx.beginPath(); ctx.arc(x, y, 3 + 3 * U.hash(i, 123), 0, TAU); ctx.fill(); }
    });
    ctx.fillStyle = '#1A120C'; ctx.beginPath(); ctx.moveTo(210, H + 20); ctx.lineTo(506, vy); ctx.lineTo(574, vy); ctx.lineTo(870, H + 20); ctx.closePath(); ctx.globalAlpha = 0; ctx.fill(); ctx.globalAlpha = 1;
  }
  function walkers(ctx, t, n, vy = 1050, spd = 0.04, rim = 0) {
    const list = []; for (let i = 0; i < n; i++) { const z = (U.hash(i, 131) + t * spd) % 1; list.push([z, i]); } list.sort((a, b) => b[0] - a[0]);
    list.forEach(([z, i]) => { const zz = Math.pow(z, 0.55), y = lerp(1900, vy, zz), hw = lerp(300, 30, zz), x = 540 + (U.hash(i, 132) - 0.5) * 2 * hw, s = lerp(0.85, 0.06, zz); if (s < 0.05) return;
      person(ctx, { x, y, s, t, dir: U.hash(i, 133) > 0.5 ? 1 : -1, walk: 1, spd: 0.8, hood: i % 3 === 0, veil: i % 5 === 1, beard: i % 2, rim, ph: i, arms: i % 7 === 0 ? [0.3, 1.2] : undefined }); });
  }
  function seaSide(ctx, t, o = {}) {
    const sp = o.split || 0, HY = 1180, g = sp * 230;
    const top = (x) => { const dx = Math.abs(x - 540) - g; return HY + 14 * Math.sin(x * 0.02 + t * 2.5) - sp * 760 * Math.exp(-Math.pow(Math.max(0, dx) / 200, 2)); };
    if (sp > 0) { ctx.fillStyle = '#231710'; ctx.beginPath(); ctx.moveTo(540 - g - 40, H); ctx.lineTo(540 - g * 0.3, HY); ctx.lineTo(540 + g * 0.3, HY); ctx.lineTo(540 + g + 40, H); ctx.closePath(); ctx.fill(); }
    [-1, 1].forEach((sd) => { ctx.beginPath(); const xs = sd < 0 ? [-300, 540 - g] : [540 + g, W + 300]; ctx.moveTo(xs[0], H + 300); for (let x = xs[0]; x <= xs[1]; x += 12) ctx.lineTo(x, top(x)); ctx.lineTo(xs[1], H + 300); ctx.closePath();
      ctx.save(); ctx.fillStyle = waterFill(ctx, 0, HY - 700, 0, H, t, 0.6); ctx.fill(); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { ctx.strokeStyle = 'rgba(170,240,255,0.1)'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = xs[0]; x <= xs[1]; x += 20) ctx.lineTo(x, HY + 60 + i * 90 + 14 * Math.sin(x * 0.015 + t * 2 + i)); ctx.stroke(); } ctx.restore();
      ctx.strokeStyle = 'rgba(235,250,255,0.9)'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = xs[0]; x <= xs[1]; x += 12) x === xs[0] ? ctx.moveTo(x, top(x)) : ctx.lineTo(x, top(x)); ctx.stroke(); });
    if (sp > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 50; i++) { const sd = i % 2 ? 1 : -1, p = (t * 0.9 + U.hash(i, 141)) % 1, x = 540 + sd * (g + 10) + sd * 80 * p * U.hash(i, 142), y = top(540 + sd * (g + 1)) + 40 - 260 * p + 300 * p * p; ctx.fillStyle = `rgba(220,250,255,${0.7 * sp * (1 - p)})`; ctx.beginPath(); ctx.arc(x, y, 2 + 4 * U.hash(i, 143), 0, TAU); ctx.fill(); } ctx.restore(); }
  }
  function chariot(ctx, x, y, s, t, ph = 0) {
    const gl = t * 13 + ph;
    sil(ctx, 1, () => { ctx.save(); ctx.translate(x, y); ctx.scale(-s, s); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(0, -150 + 6 * Math.sin(gl * 2), 110, 42, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(70, -175); ctx.quadraticCurveTo(110, -250, 140, -260); ctx.lineTo(176, -232); ctx.quadraticCurveTo(150, -220, 112, -140); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(160, -246, 34, 18, 0.5, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(138, -268); ctx.lineTo(144, -292); ctx.lineTo(152, -266); ctx.fill();
      for (let i = 0; i < 6; i++) { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(100 - i * 8, -250 + i * 12); ctx.lineTo(70 - i * 8 - 20 * Math.sin(gl + i), -262 + i * 12); ctx.stroke(); }
      [[70, 0], [50, 1.6], [-70, 3.1], [-90, 4.7]].forEach(([lx, o2]) => { const a = 0.6 * Math.sin(gl + o2), b = 0.6 * Math.sin(gl + o2 - 1.2) - 0.4; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(lx, -130); const kx = lx + 50 * Math.sin(a), ky = -130 + 50 * Math.cos(a); ctx.lineTo(kx, ky); ctx.lineTo(kx + 56 * Math.sin(a + b), ky + 56 * Math.cos(a + b)); ctx.stroke(); });
      ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-104, -160); ctx.quadraticCurveTo(-160, -150 + 14 * Math.sin(gl), -190, -110 + 14 * Math.sin(gl)); ctx.stroke();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-100, -140); ctx.lineTo(-170, -110); ctx.stroke();
      ctx.fillRect(-300, -160, 130, 70);
      ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(-235, -62, 60, 0, TAU); ctx.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI + gl * 0.6; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-235 + Math.cos(a) * 58, -62 + Math.sin(a) * 58); ctx.lineTo(-235 - Math.cos(a) * 58, -62 - Math.sin(a) * 58); ctx.stroke(); }
      ctx.restore(); });
    person(ctx, { x: x + 230 * s, y: y - 100 * s, s: s * 0.5, t, dir: -1, beard: 1, rim: 1, lean: 0.3, arms: [0.3, 1.9], bend: [0.3, -0.2], ph });
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(x + 180 * s, y - 250 * s); ctx.lineTo(x + 360 * s, y - 330 * s); ctx.stroke(); ctx.restore();
  }
  function firePillar(ctx, x, t, k = 1, y0 = 1480) { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y0 - 500, 0, x, y0 - 500, 700); g.addColorStop(0, `rgba(255,170,70,${0.4 * k})`); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(x - 700, y0 - 1300, 1400, 1400);
    for (let i = 0; i < 60; i++) { const p = (t * 0.5 + U.hash(i, 151)) % 1, y = y0 - p * (y0 + 200), w = 70 + 40 * Math.sin(p * 9 + t * 3 + i), xx = x + 40 * N(p * 6 + t * 2 + i * 0.3); const fg = ctx.createRadialGradient(xx, y, 0, xx, y, w); fg.addColorStop(0, `rgba(255,${Math.round(200 + 50 * U.hash(i, 152))},140,${0.35 * k})`); fg.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = fg; ctx.fillRect(xx - w, y - w, w * 2, w * 2); }
    ctx.restore(); }
  function moses(ctx, o) { const s = o.s || 1, d = o.dir || 1, a = o.raise || 0;
    person(ctx, { x: o.x, y: o.y, s, t: o.t, dir: d, beard: 1, hood: 1, rim: o.rim == null ? -1 : o.rim, up: o.up || 0, arms: [0.2, lerp(0.5, 2.5, a)], bend: [0.2, lerp(0.3, -0.1, a)], walk: o.walk, ph: 4 });
    const ang = lerp(0.5, 2.5, a), sx = o.x + 2 * s * d, sy = o.y - 246 * s, hx = sx + d * 118 * Math.sin(ang) * s, hy = sy + 118 * Math.cos(ang) * s, len = 380 * s, tx = hx + d * Math.sin(ang * 0.5 + 0.9) * 0 , top = [hx + d * lerp(10, 120, a) * s, hy - lerp(230, 200, a) * s], bot = [hx - d * lerp(0, 60, a) * s, hy + lerp(150, 90, a) * s];
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bot[0], bot[1]); ctx.lineTo(top[0], top[1]); ctx.stroke();
    if (o.glow) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(top[0], top[1], 0, top[0], top[1], 140 * s); g.addColorStop(0, `rgba(255,240,200,${o.glow})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(top[0] - 140 * s, top[1] - 140 * s, 280 * s, 280 * s); }
    ctx.restore(); return top; }

  // ---------- escenas ----------
  // 1 — Todo un pueblo cruzó el mar caminando en seco.
  function scene1(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => zoomAt(ctx, 200, 700, lerp(1.9, 1.7, st / d), () => { corridor(ctx, t, { light: 0.6 }); })],
      [0.4, (ctx, t, st, d) => { zoomAt(ctx, 540, 1050, lerp(1.0, 1.15, st / d), () => { corridor(ctx, t, { light: 1 }); walkers(ctx, t, 40); embers(ctx, t, 20, 0.6); });
        slam(ctx, 'EN SECO', 540, 700, 230, st - 0.1); }],
    ]);
    if (lt < D * 0.4) slam(ctx, 'EL MAR', 540, 680, 250, lt - 0.1, { col: ['#E8FBFF', '#8FE3F0'], glow: 'rgba(80,200,255,0.8)' });
  }
  // 2 — Atrapados: el mar delante y el ejército detrás.
  function scene2(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1250, lerp(1.0, 1.08, lt / D), () => { bg(ctx, t, { fire: 0.8, sunX: 900 });
      ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, 560, H + 600); ctx.clip(); seaSide(ctx, t, {}); ctx.restore();
      for (let i = 0; i < 18; i++) person(ctx, { x: 330 + (i % 9) * 48 + (i > 8 ? 24 : 0), y: 1480 + (i > 8 ? 30 : 0), s: 0.5, t, dir: i % 2 ? 1 : -1, hood: i % 3 === 0, veil: i % 4 === 1, beard: i % 2, rim: 1, up: 0.2, ph: i, arms: [0.4, 1.0], bend: [0.8, 1.0] });
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = 900 + i * 50 + 20 * Math.sin(t + i), y = 1380 - (i % 3) * 30; const g = ctx.createRadialGradient(x, y, 0, x, y, 160); g.addColorStop(0, 'rgba(200,140,90,0.3)'); g.addColorStop(1, 'rgba(200,140,90,0)'); ctx.fillStyle = g; ctx.fillRect(x - 160, y - 160, 320, 320); } ctx.restore();
      for (let i = 0; i < 4; i++) chariot(ctx, 960 + i * 70 - (lt * 20), 1440 - i * 20, 0.35, t, i * 1.3); });
    tag(ctx, '← EL MAR', 240, 560, lt - 0.2, '#8FE3F0'); tag(ctx, 'FARAÓN →', 840, 560, lt - 0.5, '#FF7A1A');
    slam(ctx, 'ATRAPADOS', 540, 760, 190, lt - 0.9, { col: ['#FFE0E0', '#FF3A2A'], glow: 'rgba(255,40,30,0.9)' });
  }
  // 3 — 600 carros de guerra a toda velocidad; el pueblo tuvo miedo.
  function scene3(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { SHAKE = Math.max(SHAKE, 7);
        zoomAt(ctx, 540, 1250, 1.25, () => { bg(ctx, t, { fire: 1, sunX: 300 }); speedLines(ctx, t, 1); embers(ctx, t, 50);
          [[900, 1500, 0.9, 0], [520, 1470, 0.7, 1.7], [180, 1450, 0.55, 3.1]].forEach(([x, y, s, ph]) => { chariot(ctx, x - st * 60, y, s, t, ph); dust(ctx, x + 300 * s - st * 60, y, (t * 1.5 + ph) % 1, t, s * 0.8); }); });
        const n = Math.round(lerp(1, 600, ease.outCubic(clamp(st / 1.5)))); slam(ctx, String(n), 540, 620, 230, st, { col: ['#FFFFFF', '#FFB020'], sp: 0 }); tag(ctx, 'CARROS DE GUERRA', 540, 800, st - 0.3); }],
      [0.55, (ctx, t, st, d) => { zoomAt(ctx, 540, 1350, 1.45, () => { bg(ctx, t, { fire: 0.7, cool: 1, low: 160 }); [[220, 1, 0], [350, 1, 1], [480, -1, 2], [610, 1, 3], [740, -1, 4], [870, -1, 5]].forEach(([x, dd, i]) => person(ctx, { x: x + 3 * Math.sin(t * 30 + i), y: FLOOR - 40, s: 0.6, t, dir: dd, hood: i % 2, veil: i === 2, beard: i % 3 === 0, rim: dd, lean: -0.12, arms: [0.6, 1.4], bend: [1.0, 1.2], up: -0.3, ph: i })); });
        slam(ctx, 'MIEDO', 540, 700, 220, st - 0.1, { col: ['#FFFFFF', '#C8D6E0'], glow: 'rgba(80,140,200,0.8)' }); }],
    ]);
  }
  // 4 — «No temáis; estad firmes, y ved la salvación que Jehová hará hoy».
  function scene4(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1250, lerp(1.0, 1.2, ease.inOutQuad(clamp(lt / D))), () => { bg(ctx, t, { fire: 0.9, sunX: 760 });
      firePillar(ctx, 860, t, sm(lt, 0.3, 1.5));
      sil(ctx, 1, () => { ctx.beginPath(); ctx.moveTo(300, 1500); ctx.quadraticCurveTo(360, 1330, 470, 1320); ctx.quadraticCurveTo(580, 1330, 640, 1500); ctx.closePath(); ctx.fill(); });
      moses(ctx, { x: 470, y: 1325, s: 0.95, t, dir: 1, raise: 0.55 + 0.05 * Math.sin(t * 2), up: 0.2 });
      for (let i = 0; i < 10; i++) person(ctx, { x: 80 + i * 100 + (i > 4 ? 250 : 0) - (i > 4 ? 0 : 0), y: 1560, s: 0.55, t, dir: i < 3 ? 1 : -1, hood: i % 3 === 0, veil: i % 4 === 1, beard: i % 2, rim: 1, up: 0.5, ph: i }); });
    slam(ctx, 'NO TEMÁIS', 540, 640, 180, lt - 0.3);
    slam(ctx, 'ESTAD FIRMES', 540, 800, 130, lt - D * 0.4, { col: ['#FFF3B0', '#FFB020'] });
  }
  // 5 — Moisés extendió su vara y Dios abrió el mar en dos.
  function scene5(ctx, t, lt, D) {
    const sp = sm(lt, D * 0.3, D * 0.85); if (lt > D * 0.3 && lt < D * 0.85) SHAKE = Math.max(SHAKE, 9 * Math.sin(Math.PI * (lt - D * 0.3) / (D * 0.55)));
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { zoomAt(ctx, 400, 1000, lerp(1.7, 1.6, st / d), () => { bg(ctx, t, { fire: 0.6, cool: 1, rays: 0.8, rx: 300, ry: -200 }); moses(ctx, { x: 400, y: 1480, s: 1.0, t, dir: 1, raise: sm(st, 0.1, d * 0.8), up: 0.6, glow: sm(st, d * 0.4, d) }); }); }],
      [0.3, (ctx, t, st, d) => { zoomAt(ctx, 540, 1100, lerp(1.0, 0.92, st / d), () => { bg(ctx, t, { fire: 0.7, cool: 1, rays: 1, rx: 540, ry: -400, low: 200 }); seaSide(ctx, t, { split: sp }); embers(ctx, t, 30, 0.5); }); slam(ctx, 'SE ABRIÓ', 540, 600, 200, st - 0.6, { col: ['#E8FBFF', '#8FE3F0'], glow: 'rgba(80,200,255,0.9)' }); tag(ctx, 'EL MAR EN DOS', 540, 760, st - 0.9, '#8FE3F0'); }],
    ]);
  }
  // 6 — Caminaron en seco con muros de agua a cada lado.
  function scene6(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1050, lerp(1.25, 1.0, ease.inOutQuad(clamp(lt / D))), () => { corridor(ctx, t, { light: 1 }); walkers(ctx, t, 50, 1050, 0.05); embers(ctx, t, 25, 0.6); });
    slam(ctx, 'MUROS DE AGUA', 540, 660, 140, lt - 0.3, { col: ['#E8FBFF', '#8FE3F0'], glow: 'rgba(80,200,255,0.9)' });
    tag(ctx, 'A CADA LADO', 540, 800, lt - 0.6, '#8FE3F0');
  }
  // 7 — Éxodo 14:14.
  function scene7(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1200, lerp(1.0, 1.1, lt / D), () => { bg(ctx, t, { fire: 1, sunX: 540, rays: 1, rx: 540, ry: -400 }); firePillar(ctx, 540, t, 1);
      for (let i = 0; i < 12; i++) person(ctx, { x: 60 + i * 88, y: 1520 + (i % 2) * 20, s: 0.5, t, dir: i < 6 ? 1 : -1, hood: i % 3 === 0, veil: i % 4 === 1, beard: i % 2, rim: i < 6 ? 1 : -1, up: 0.8, ph: i, arms: i % 3 === 1 ? [2.6, 2.8] : undefined, bend: i % 3 === 1 ? [-0.2, -0.2] : undefined }); });
    tag(ctx, 'ÉXODO 14:14', 540, 520, lt - 0.2, '#FFD400');
    slam(ctx, 'JEHOVÁ PELEARÁ', 540, 680, 140, lt - D * 0.3);
    slam(ctx, 'POR VOSOTROS', 540, 820, 130, lt - D * 0.45, { col: ['#FFF3B0', '#FFB020'] });
  }
  // 8 — Cuando no ves salida, Dios puede abrir un camino donde no lo hay.
  function scene8(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1050, lerp(1.0, 1.35, ease.inOutQuad(clamp(lt / D))), () => { corridor(ctx, t, { light: 1.3, dawn: 0.8 }); walkers(ctx, t, 30, 1050, 0.06); embers(ctx, t, 30, 0.7); });
    slam(ctx, 'NO VES SALIDA', 540, 640, 130, lt - 0.2, { a: 1 - sm(lt, D * 0.4, D * 0.5) * 0.6 });
    slam(ctx, 'DIOS ABRE', 540, 790, 180, lt - D * 0.45, { col: ['#FFFFFF', '#FFD38A'] });
    slam(ctx, 'UN CAMINO', 540, 930, 120, lt - D * 0.6, { col: ['#FFF3B0', '#FFB020'] });
  }
  // ---------- portada ----------
  function cover(ctx) {
    const t = 1.2; corridor(ctx, t, { light: 1.1 }); walkers(ctx, t, 36);
    slam(ctx, 'EL MAR SE ABRIÓ', 540, 470, 130, 3, { col: ['#FFFFFF', '#CFF6FF'], glow: 'rgba(80,200,255,0.9)' });
    slam(ctx, 'Y CRUZARON EN SECO', 540, 610, 92, 3, { col: ['#FFF3B0', '#FF8A1F'] });
  }


  // ---------- subtítulos virales (pocas palabras, palabra activa en amarillo) ----------
  const CH = []; S.subtitles.forEach((line) => { let g = []; const push = () => { if (g.length) CH.push({ words: g, end: line.end }); g = []; };
    line.words.forEach((w) => { if (g.length >= 3 || (g.map((x) => x.w).join(' ').length + w.w.length > 17)) push(); g.push(w); }); push(); });
  CH.forEach((c, i) => { c.t = c.words[0].t; if (i + 1 < CH.length && CH[i + 1].t < c.end) c.end = CH[i + 1].t; });
  function captions(ctx, t) {
    const c = CH.find((x) => t >= x.t - 0.04 && t < x.end); if (!c) return;
    const y = 400, sp = 34, size = 62;
    ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.font = `900 ${size}px Mont, Inter, sans-serif`;
    const txt = c.words.map((w) => w.w.toUpperCase()); const ws = txt.map((s) => ctx.measureText(s).width); const total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    const pin = ease.outBack(clamp((t - c.t + 0.04) / 0.18)); let x = (W - total) / 2;
    ctx.translate(540, y); ctx.scale(0.85 + 0.15 * pin, 0.85 + 0.15 * pin); ctx.translate(-540, -y);
    c.words.forEach((w, i) => { const next = c.words[i + 1] ? c.words[i + 1].t : c.end, act = t >= w.t && t < next, said = t >= w.t;
      ctx.save(); if (act) { const k = clamp((t - w.t) / 0.12); ctx.translate(x + ws[i] / 2, y - size * 0.35); ctx.scale(1 + 0.12 * ease.outBack(k), 1 + 0.12 * ease.outBack(k)); ctx.translate(-(x + ws[i] / 2), -(y - size * 0.35)); ctx.fillStyle = '#FFD400'; ctx.beginPath(); ctx.roundRect(x - 10, y - size * 0.95, ws[i] + 20, size * 1.2, 12); ctx.fill(); }
      ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = act ? 0 : 18; if (!act) { ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 12; ctx.strokeText(txt[i], x, y); }
      ctx.fillStyle = act ? '#0A0A0A' : (w.key ? '#FF9A2A' : (said ? '#FFFFFF' : 'rgba(255,255,255,0.75)')); ctx.fillText(txt[i], x, y); ctx.restore(); x += ws[i] + sp; });
    ctx.restore();
  }

  const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
  Studio.film({
    draw(ctx, t) {
      ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.setLineDash([]);
      frame(ctx, t); ctx.restore();
    },
    post: { paper: 0, vignette: 0.55, grain: 0.05 },
  });
  function frame(ctx, t) {
    if (t < COVER) { cover(ctx); return; }
    SHAKE = 0; FLASH = 0;
    const i = SEG.findIndex((s, k) => t < s[1] || k === SEG.length - 1);
    const into = t - SEG[i][0];
    // dibuja la escena en un lienzo temporal para poder sacudir la cámara con lo que la escena pida
    ctx.save();
    const z = 1.03 + 0.14 * (1 - outExpo(clamp(into / 0.4))) * (i > 0 ? 1 : 0);
    ctx.translate(540 + 6 * N(t * 0.5), 960 + 5 * N(t * 0.4 + 2)); ctx.scale(z, z); ctx.translate(-540, -960);
    const rec = ctx.getTransform();
    ctx.save(); SCENES[i](ctx, t, into, SEG[i][1] - SEG[i][0]); ctx.restore();
    ctx.restore();
    if (SHAKE > 0) { const c = ctx.canvas, sx = SHAKE * Math.sin(t * 97), sy = SHAKE * Math.cos(t * 83); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'copy'; ctx.drawImage(c, sx * (c.width / W), sy * (c.height / H)); ctx.restore(); }
    if (i > 0 && into < 0.08) FLASH = Math.max(FLASH, 0.7 * (1 - into / 0.08));
    if (FLASH > 0) { ctx.fillStyle = `rgba(255,244,225,${clamp(FLASH)})`; ctx.fillRect(0, 0, W, H); }
    // franjas de cine
    ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.fillRect(0, 0, W, 70); ctx.fillRect(0, H - 70, W, 70);
    if (t < COVER + 0.18) { ctx.save(); ctx.globalAlpha = 1 - (t - COVER) / 0.18; cover(ctx); ctx.restore(); }
    captions(ctx, t);
  }
})();
