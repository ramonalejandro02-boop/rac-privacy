// "David y Goliat" — estilo TRÁILER ÉPICO: cine oscuro con luz de fuego, cortes rápidos con zoom de golpe,
// temblor de cámara en los impactos, chispas, neblina y rayos; letras gigantes (Anton) que entran de golpe,
// contadores y medidas animadas; subtítulos virales de pocas palabras con la palabra activa en amarillo.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const COVER = 0.32, FLOOR = 1500, TAU = Math.PI * 2;
  const INK = '#06070B';
  let RIM = [255, 140, 50], SHAKE = 0, FLASH = 0;
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));
  const N = (x) => Math.sin(x) * 0.6 + Math.sin(x * 2.31 + 1.3) * 0.3 + Math.sin(x * 4.7 + 0.4) * 0.1;
  const rgb = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
  const zoomAt = (ctx, cx, cy, z, fn) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
  const outExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));

  function sil(ctx, rim, fn) { if (rim) { ctx.save(); ctx.translate(rim * 4, -3); ctx.fillStyle = rgb(RIM, 0.9); ctx.strokeStyle = rgb(RIM, 0.9); fn(); ctx.restore(); } ctx.save(); ctx.fillStyle = INK; ctx.strokeStyle = INK; fn(); ctx.restore(); }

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
  // ---------- Goliat y David ----------
  function goliath(ctx, o) {
    const s = o.s || 2.2, d = o.dir || -1, t = o.t, fall = o.fall || 0;
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(-d * fall * Math.PI * 0.44);
    // lanza
    const sp = o.spear == null ? 1 : o.spear;
    sil(ctx, o.rim == null ? 1 : o.rim, () => { ctx.save(); ctx.translate(-d * 82 * s, -40 * s); ctx.rotate(-d * (0.08 + 0.5 * (1 - sp))); ctx.fillRect(-4 * s, -560 * s, 8 * s, 600 * s); ctx.beginPath(); ctx.moveTo(-14 * s, -560 * s); ctx.lineTo(0, -640 * s); ctx.lineTo(14 * s, -560 * s); ctx.closePath(); ctx.fill(); ctx.restore(); });
    person(ctx, { x: 0, y: 0, s, t, dir: d, beard: 1, rim: o.rim == null ? 1 : o.rim, lean: o.lean || 0, up: o.up || 0, walk: o.walk, spd: 0.5, arms: o.arms || [0.15, 0.35 + 0.05 * Math.sin(t * 1.5)], bend: o.bend || [0.25, 0.5], ph: 1 });
    // casco con cresta y placas de armadura con brillo metálico
    const hx = 6 * s * d, hy = -300 * s + (o.up || 0) * 4 * s;
    sil(ctx, o.rim == null ? 1 : o.rim, () => { ctx.save(); ctx.translate(hx, hy); ctx.rotate(-(o.up || 0) * 0.45 * d); ctx.beginPath(); ctx.arc(0, -4 * s, 34 * s, Math.PI, 0); ctx.lineTo(36 * s, 6 * s); ctx.lineTo(-36 * s, 6 * s); ctx.closePath(); ctx.fill(); ctx.fillRect(d * 24 * s, -6 * s, 8 * s, 34 * s);
      ctx.beginPath(); ctx.moveTo(-6 * s, -38 * s); ctx.quadraticCurveTo(-30 * s * d, -80 * s, -70 * s * d, -50 * s + 6 * s * Math.sin(t * 4)); ctx.quadraticCurveTo(-30 * s * d, -60 * s, 6 * s, -36 * s); ctx.fill(); ctx.restore(); });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgb(RIM, 0.35); ctx.lineWidth = 2 * s;
    for (let i = 0; i < 5; i++) { const yy = -250 * s + i * 22 * s; ctx.beginPath(); ctx.moveTo(-30 * s, yy); ctx.quadraticCurveTo(0, yy + 10 * s, 30 * s, yy); ctx.stroke(); }
    const gx = hx + 18 * s * d, gy = hy - 26 * s, gf = 0.5 + 0.5 * Math.sin(t * 2.5); const gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, 40 * s); gg.addColorStop(0, `rgba(255,220,170,${0.7 * gf})`); gg.addColorStop(1, 'rgba(255,220,170,0)'); ctx.fillStyle = gg; ctx.fillRect(gx - 40 * s, gy - 40 * s, 80 * s, 80 * s);
    ctx.restore();
    ctx.restore();
    return [o.x + hx, o.y + hy];
  }
  function david(ctx, o) {
    const s = o.s || 0.75, d = o.dir || 1, t = o.t, sl = o.sling || 0;
    const arms = sl > 0 ? [0.3, 2.9] : o.arms;
    person(ctx, { x: o.x, y: o.y, s, t, dir: d, hair: 1, rim: o.rim == null ? -1 : o.rim, walk: o.walk, spd: o.spd || 1, lean: o.lean || 0, up: o.up || 0, arms, bend: sl > 0 ? [0.2, -0.1] : o.bend, kneel: o.kneel, ph: 3 });
    if (o.staff) sil(ctx, o.rim == null ? -1 : o.rim, () => { ctx.save(); ctx.translate(o.x + d * 70 * s, o.y); ctx.rotate(d * 0.05); ctx.fillRect(-4 * s, -330 * s, 8 * s, 330 * s); ctx.beginPath(); ctx.arc(-d * 18 * s, -330 * s, 20 * s, 0, Math.PI, true); ctx.lineWidth = 8 * s; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); });
    if (sl > 0) { const hx = o.x + d * 10 * s, hy = o.y - 380 * s, r = 80 * s, a = t * 22;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { ctx.strokeStyle = `rgba(255,200,120,${0.07 * sl * (10 - i) / 10})`; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.arc(hx, hy, r, a - i * 0.22, a - i * 0.22 + 0.25); ctx.stroke(); } ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, hy + 20 * s); ctx.lineTo(hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.5); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.5, 9 * s, 0, TAU); ctx.fill(); }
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

  // ---------- escenas ----------
  // 1 — Un joven con solo una piedra derribó a un gigante de casi 3 metros.
  function scene1(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => zoomAt(ctx, 330, 1350, lerp(1.6, 1.4, st / d), () => { bg(ctx, t, { sunX: 300, rays: 0.8 }); embers(ctx, t, 40);
        goliath(ctx, { x: 860, y: FLOOR, s: 2.3, t, dir: -1 });
        david(ctx, { x: 300, y: FLOOR, s: 0.75, t, dir: 1, up: 0.9, arms: [0.2, 1.2], bend: [0.2, -0.4] });
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(345, FLOOR - 230, 0, 345, FLOOR - 230, 50); g.addColorStop(0, 'rgba(255,220,150,0.9)'); g.addColorStop(1, 'rgba(255,160,80,0)'); ctx.fillStyle = g; ctx.fillRect(295, FLOOR - 280, 100, 100); ctx.restore(); })],
      [0.5, (ctx, t, st, d) => { const g = sm(st, 0, d * 0.8);
        zoomAt(ctx, 600, 1100, lerp(1.0, 1.08, st / d), () => { bg(ctx, t, { sunX: 640, rays: 0.6 }); armies(ctx, t, 1, 0); embers(ctx, t, 50);
          goliath(ctx, { x: 640, y: FLOOR, s: 2.25, t, dir: -1, up: 0.2 });
          david(ctx, { x: 260, y: FLOOR, s: 0.75, t, dir: 1, up: 0.8 });
          const top = lerp(FLOOR, FLOOR - 640 * 2.25 / 2.3 * 1.0, g); ctx.strokeStyle = '#FFD400'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(900, FLOOR); ctx.lineTo(900, top); ctx.stroke(); for (let y = FLOOR; y > top; y -= 40) { ctx.beginPath(); ctx.moveTo(900, y); ctx.lineTo(y % 120 < 40 ? 940 : 924, y); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(880, top); ctx.lineTo(960, top); ctx.stroke(); });
        slam(ctx, 'UN GIGANTE', 540, 620, 140, st - 0.05);
        slam(ctx, `${(2.9 * sm(st, 0, d * 0.8)).toFixed(1).replace('.', ',')} M`, 790, 820, 120, st - 0.25, { col: ['#FFF3B0', '#FFB020'] }); }],
    ]);
    if (lt < D * 0.5) slam(ctx, 'UNA PIEDRA', 540, 640, 150, lt - 0.15);
  }
  // 2 — 40 días Goliat desafió a Israel; nadie se atrevía.
  function scene2(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { const roar = 0.5 + 0.5 * Math.sin(st * 4); SHAKE = Math.max(SHAKE, 3 * roar);
        zoomAt(ctx, 540, 1200, lerp(1.0, 1.12, st / d), () => { bg(ctx, t, { fire: 0.9 }); armies(ctx, t, 1, 0.6); embers(ctx, t, 60, 1.2);
          goliath(ctx, { x: 560, y: FLOOR + 30, s: 2.0, t, dir: -1, up: 0.5 * roar, arms: [0.3, 2.6 + 0.2 * roar], bend: [0.3, -0.2], spear: 0.9 }); });
        const n = Math.round(lerp(1, 40, ease.outCubic(clamp(st / 1.6)))); slam(ctx, String(n), 540, 700, 260, st, { col: ['#FFFFFF', '#FFB020'], sp: 0 }); tag(ctx, 'DÍAS DE DESAFÍO', 540, 880, st - 0.3); }],
      [0.55, (ctx, t, st, d) => { zoomAt(ctx, 540, 1350, 1.4, () => { bg(ctx, t, { fire: 0.75, cool: 1, low: 160 }); [[200, 1, 0], [330, 1, 1], [470, 1, 2], [620, -1, 3], [760, -1, 4], [890, -1, 5]].forEach(([x, dd, i]) => person(ctx, { x: x + 3 * Math.sin(t * 28 + i), y: FLOOR - 40, s: 0.62, t, dir: dd, hood: i % 2, beard: i % 3 === 0, rim: dd, lean: -0.12, arms: [0.6, 1.4], bend: [1.0, 1.2], up: -0.3, ph: i })); });
        slam(ctx, 'NADIE', 540, 700, 200, st - 0.1, { col: ['#FFFFFF', '#C8D6E0'], glow: 'rgba(80,140,200,0.8)' }); slam(ctx, 'SE ATREVÍA', 540, 860, 120, st - 0.35, { col: ['#FFFFFF', '#C8D6E0'], glow: 'rgba(80,140,200,0.8)' }); }],
    ]);
  }
  // 3 — Llegó David, un joven pastor: «Yo iré».
  function scene3(ctx, t, lt, D) {
    const stop = sm(lt, D * 0.45, D * 0.6);
    zoomAt(ctx, 540, 1250, lerp(1.0, 1.35, ease.inOutQuad(clamp(lt / D))), () => { bg(ctx, t, { sunX: 540, sunY: 1300, rays: 1.2, rx: 540, ry: -300 }); embers(ctx, t, 40);
      david(ctx, { x: lerp(260, 540, sm(lt, 0, D * 0.55)), y: FLOOR, s: 1.0, t, dir: 1, walk: 1 - stop, staff: 1, up: 0.2 * stop, arms: stop > 0.5 ? [0.2, 0.4] : undefined }); });
    tag(ctx, 'UN JOVEN PASTOR', 540, 560, lt - 0.3, '#FFD400');
    slam(ctx, 'YO IRÉ', 540, 760, 230, lt - D * 0.62, { col: ['#FFFFFF', '#FFD38A'] });
  }
  // 4 — Sin armadura: una honda y cinco piedras lisas.
  function scene4(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { zoomAt(ctx, 540, 1350, 1.35, () => { bg(ctx, t, { fire: 0.5, cool: 1, rays: 0.6 });
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(140,190,220,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { const y = FLOOR + 20 + i * 18; ctx.beginPath(); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + 4 * Math.sin(x * 0.03 + t * 3 + i)); ctx.stroke(); } ctx.restore();
          david(ctx, { x: 520, y: FLOOR, s: 0.95, t, dir: 1, kneel: 1, lean: 0.5, arms: [0.6, 0.9 + 0.3 * Math.sin(st * 6)], bend: [0.3, 0.3] }); });
        slam(ctx, 'SIN ARMADURA', 540, 700, 130, st - 0.1); }],
      [0.42, (ctx, t, st, d) => { zoomAt(ctx, 540, 1100, 1.0, () => { bg(ctx, t, { fire: 0.7 }); embers(ctx, t, 40); });
        for (let i = 0; i < 5; i++) { const k = clamp((st - 0.2 - i * 0.22) / 0.25); if (k <= 0) continue; const e = ease.outBack(k), x = 220 + i * 160, y = 1150 + 10 * Math.sin(t * 2 + i); ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
          ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 90); g.addColorStop(0, 'rgba(255,190,110,0.5)'); g.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = g; ctx.fillRect(-90, -90, 180, 180); ctx.globalCompositeOperation = 'source-over';
          const sg = ctx.createRadialGradient(-12, -14, 4, 0, 0, 52); sg.addColorStop(0, '#B8AEA2'); sg.addColorStop(1, '#4A4038'); ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(0, 0, 52 - i * 2, 40 - i, 0.3 * i, 0, TAU); ctx.fill(); ctx.restore(); }
        slam(ctx, String(clamp(Math.floor((st - 0.2) / 0.22) + 1, 0, 5) | 0), 540, 720, 260, st - 0.2, { col: ['#FFFFFF', '#FFB020'], sp: 0 }); tag(ctx, 'PIEDRAS LISAS', 540, 900, st - 0.4, '#FFD400'); }],
    ]);
  }
  // 5 — Goliat se burló; David corrió hacia el gigante.
  function scene5(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { const laugh = Math.abs(Math.sin(st * 9)); SHAKE = Math.max(SHAKE, 4 * laugh);
        zoomAt(ctx, 600, 860, lerp(1.7, 1.9, st / d), () => { bg(ctx, t, { fire: 1 }); embers(ctx, t, 50); goliath(ctx, { x: 620, y: FLOOR + 40, s: 2.3, t, dir: -1, up: 0.7 + 0.2 * laugh, lean: -0.05, arms: [0.4, 1.6], bend: [0.4, 0.9] }); });
        slam(ctx, 'SE BURLÓ', 540, 640, 180, st - 0.1, { col: ['#FFE0E0', '#FF3A2A'], glow: 'rgba(255,40,30,0.9)' }); }],
      [0.48, (ctx, t, st, d) => { const run = clamp(st / d);
        zoomAt(ctx, 540, 1300, 1.25, () => { bg(ctx, t, { fire: 1, sunX: 900 }); speedLines(ctx, t, 1); embers(ctx, t, 60, 1.3);
          goliath(ctx, { x: lerp(1060, 940, run), y: FLOOR + 10, s: 2.0, t, dir: -1 });
          david(ctx, { x: lerp(200, 520, run), y: FLOOR, s: 0.9, t, dir: 1, walk: 1, spd: 2.2, lean: 0.25, sling: 1 });
          dust(ctx, lerp(150, 470, run), FLOOR, (st * 2) % 1, t, 0.5); });
        slam(ctx, 'CORRIÓ', 540, 700, 210, st - 0.15); }],
    ]);
  }
  // 6 — Lanzó una sola piedra y el gigante cayó.
  function scene6(ctx, t, lt, D) {
    const tHit = D * 0.36, tFall = D * 0.5;
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { const k = clamp(st / d);
        zoomAt(ctx, 540, 1000, 1.15, () => { bg(ctx, t, { fire: 1, sunX: 540 }); embers(ctx, t, 50);
          goliath(ctx, { x: 900, y: FLOOR + 10, s: 2.1, t, dir: -1, up: 0.4 });
          david(ctx, { x: 220, y: FLOOR, s: 0.85, t, dir: 1, lean: 0.15, arms: [0.3, lerp(2.9, 1.6, clamp(k * 4))], bend: [0.2, -0.1] });
          if (k > 0.2) { const p = (k - 0.2) / 0.8, x = lerp(260, 880, p), y = lerp(FLOOR - 330, FLOOR - 640, p) - 60 * Math.sin(p * Math.PI); stone(ctx, x, y, 620, -310, 1.2); } }); }],
      [0.34, (ctx, t, st, d) => { const hitK = clamp(st / 0.6), fall = sm(st, d * 0.12, d * 0.5), land = clamp((st - d * 0.5) / 0.8);
        if (st < 0.25) FLASH = Math.max(FLASH, 1 - st / 0.25); if (st < 0.5) SHAKE = Math.max(SHAKE, 18 * (1 - st / 0.5)); if (land > 0 && land < 0.5) SHAKE = Math.max(SHAKE, 26 * (1 - land / 0.5));
        zoomAt(ctx, lerp(440, 640, fall), lerp(860, 1350, fall), lerp(1.6, 1.15, fall), () => { bg(ctx, t, { fire: 1, sunX: 760, low: 200 * fall }); embers(ctx, t, 70, 1.4);
          const [hx, hy] = goliath(ctx, { x: 440, y: FLOOR + 10, s: 2.1, t, dir: -1, fall, up: 0.2, arms: [lerp(0.15, 2.0, fall), lerp(0.35, 2.4, fall)], spear: 1 - fall });
          shock(ctx, 440 - 12, FLOOR + 10 - 630, hitK);
          dust(ctx, 760, FLOOR, land, t, 1.4); });
        slam(ctx, 'CAYÓ', 540, 700, 280, st - d * 0.45, { col: ['#FFFFFF', '#FFB020'] }); }],
    ]);
    if (lt < D * 0.34) slam(ctx, 'UNA SOLA', 540, 680, 170, lt - 0.05);
  }
  // 7 — 1 Samuel 17:47: De Jehová es la batalla.
  function scene7(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1200, lerp(1.0, 1.12, lt / D), () => { bg(ctx, t, { fire: 1, rays: 1.4, rx: 540, ry: -400 }); embers(ctx, t, 80, 1.4);
      david(ctx, { x: 540, y: FLOOR, s: 0.9, t, dir: 1, rim: 0, up: 0.9, arms: [2.8, 2.9], bend: [-0.1, -0.1] }); });
    tag(ctx, '1 SAMUEL 17:47', 540, 520, lt - 0.2, '#FFD400');
    slam(ctx, 'DE JEHOVÁ', 540, 700, 170, lt - D * 0.4);
    slam(ctx, 'ES LA BATALLA', 540, 860, 130, lt - D * 0.55, { col: ['#FFF3B0', '#FFB020'] });
  }
  // 8 — Tu gigante puede ser grande, pero tu Dios es más grande.
  function scene8(ctx, t, lt, D) {
    const shrink = sm(lt, D * 0.35, D * 0.7);
    zoomAt(ctx, 540, 1300, lerp(1.0, 1.15, ease.inOutQuad(clamp(lt / D))), () => { bg(ctx, t, { fire: 1, sunX: 540, sunY: 1380, rays: 1.2, rx: 540, ry: -300 }); embers(ctx, t, 70, 1.2);
      ctx.save(); ctx.globalAlpha = 1 - shrink; goliath(ctx, { x: 840, y: FLOOR, s: lerp(2.2, 1.2, shrink), t, dir: -1, rim: 0 }); ctx.restore();
      david(ctx, { x: 420, y: FLOOR, s: lerp(0.8, 1.1, shrink), t, dir: 1, rim: 0, up: 0.3, arms: [0.3, lerp(0.4, 2.9, shrink)], bend: [0.2, -0.1] }); });
    slam(ctx, 'TU GIGANTE', 540, 640, 150, lt - 0.2, { a: 1 - shrink * 0.6 });
    slam(ctx, 'TU DIOS', 540, 790, 190, lt - D * 0.45, { col: ['#FFFFFF', '#FFD38A'] });
    slam(ctx, 'ES MÁS GRANDE', 540, 930, 110, lt - D * 0.6, { col: ['#FFF3B0', '#FFB020'] });
  }

  // ---------- portada ----------
  function cover(ctx) {
    const t = 0.7; bg(ctx, t, { sunX: 420, rays: 1 }); armies(ctx, t, 1, 0); embers(ctx, t, 50);
    goliath(ctx, { x: 780, y: FLOOR + 20, s: 2.35, t, dir: -1, up: 0.3 });
    david(ctx, { x: 290, y: FLOOR, s: 0.78, t, dir: 1, up: 0.9, sling: 1 });
    slam(ctx, 'UNA PIEDRA', 540, 470, 170, 3, { a: 1 });
    slam(ctx, 'VS. UN GIGANTE', 540, 640, 118, 3, { col: ['#FFF3B0', '#FF8A1F'] });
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
