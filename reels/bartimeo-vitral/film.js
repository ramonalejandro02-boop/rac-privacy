// "Bartimeo" — estilo VITRAL: todo es vidrio de colores unido con plomo oscuro, como una ventana de iglesia.
// La luz recorre el vidrio; las personas son piezas de vidrio que respiran, caminan, gritan y se levantan.
// Letras: Montserrat + Playfair Display. Todo se dibuja en código; función pura de t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const COVER = 0.32, FLOOR = 1450, TAU = Math.PI * 2;
  const LEAD = '#141118';
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));
  const pop = (t, a, d = 0.4) => ease.outBack(clamp((t - a) / d));
  const N = (x) => Math.sin(x) * 0.6 + Math.sin(x * 2.31 + 1.3) * 0.3 + Math.sin(x * 4.7 + 0.4) * 0.1;
  const rgb = (c, k = 1, a = 1) => `rgba(${Math.min(255, Math.round(c[0] * k))},${Math.min(255, Math.round(c[1] * k))},${Math.min(255, Math.round(c[2] * k))},${a})`;
  const mixc = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

  // ---------- mosaico de vidrio (fondo) ----------
  const COLS = 9, ROWS = 16, CW = W / COLS, CH = H / ROWS;
  const V = []; for (let r = 0; r <= ROWS; r++) { V.push([]); for (let c = 0; c <= COLS; c++) V[r].push([c * CW + (c > 0 && c < COLS ? (U.hash(r * 31 + c, 1) - 0.5) * 80 : 0), r * CH + (r > 0 && r < ROWS ? (U.hash(r * 31 + c, 2) - 0.5) * 80 : 0)]); }
  const CELLS = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const q = [V[r][c], V[r][c + 1], V[r + 1][c + 1], V[r + 1][c]], h = U.hash(r * 31 + c, 3);
    if (h > 0.55) { CELLS.push([q[0], q[1], q[2]]); CELLS.push([q[0], q[2], q[3]]); } else if (h < 0.15) { const m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; CELLS.push([q[0], q[1], m]); CELLS.push([q[1], q[2], m]); CELLS.push([q[2], q[3], m]); CELLS.push([q[3], q[0], m]); } else CELLS.push(q); }
  CELLS.forEach((p, i) => { p.cx = p.reduce((s, v) => s + v[0], 0) / p.length; p.cy = p.reduce((s, v) => s + v[1], 0) / p.length; p.h = U.hash(i, 7); p.h2 = U.hash(i, 8); });
  const MOODS = {
    noche: { top: [28, 52, 128], low: [52, 70, 150], ground: [128, 82, 40], acc: [[96, 40, 120], [30, 104, 140], [150, 52, 46]], base: 0.5 },
    dia: { top: [60, 118, 200], low: [120, 170, 220], ground: [200, 140, 60], acc: [[220, 170, 60], [70, 150, 120], [190, 90, 60]], base: 0.62 },
    oro: { top: [196, 132, 60], low: [240, 186, 96], ground: [200, 130, 50], acc: [[240, 200, 90], [210, 120, 60], [120, 60, 110]], base: 0.6 },
    rojo: { top: [90, 30, 50], low: [140, 50, 60], ground: [110, 60, 40], acc: [[60, 30, 90], [170, 70, 40], [40, 60, 110]], base: 0.48 },
  };
  function mosaic(ctx, t, mood, o = {}) {
    const m = MOODS[mood], hz = o.horizon == null ? FLOOR : o.horizon, L = o.light || { x: 540, y: 500, r: 520, k: 0.6 };
    CELLS.forEach((p) => {
      let c = p.cy < hz ? mixc(m.top, m.low, clamp(p.cy / hz)) : m.ground;
      if (p.h < 0.24) c = m.acc[Math.floor(p.h2 * m.acc.length)];
      const d2 = (p.cx - L.x) ** 2 + (p.cy - L.y) ** 2, lit = L.k * Math.exp(-d2 / (2 * L.r * L.r));
      const b = (o.base == null ? m.base : o.base) + lit + 0.07 * Math.sin(t * 1.6 + p.h * 20) + (o.flash || 0);
      const g = ctx.createLinearGradient(p.cx - 60, p.cy - 60, p.cx + 60, p.cy + 60); g.addColorStop(0, rgb(c, b * 1.25)); g.addColorStop(1, rgb(c, b * 0.8));
      ctx.fillStyle = g; ctx.beginPath(); p.forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](v[0], v[1])); ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle = LEAD; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.beginPath(); CELLS.forEach((p) => { p.forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](v[0], v[1])); ctx.closePath(); }); ctx.stroke();
    // brillo que barre el vidrio
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sx = ((t * 160) % 2600) - 700; const sg = ctx.createLinearGradient(sx, 0, sx + 500, 500); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,250,230,0.07)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    // rayos de luz
    if (o.rays) for (let i = 0; i < 6; i++) { const an = -0.55 + i * 0.22 + 0.05 * Math.sin(t * 0.7 + i); ctx.save(); ctx.translate(L.x, L.y - 200); ctx.rotate(an); const rg = ctx.createLinearGradient(0, 0, 0, 1800); rg.addColorStop(0, `rgba(255,240,200,${0.09 * o.rays * (0.6 + 0.4 * Math.sin(t * 1.3 + i * 2))})`); rg.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.lineTo(110, 1800); ctx.lineTo(-110, 1800); ctx.fill(); ctx.restore(); }
    ctx.restore();
    // oscurece un poco para que las figuras resalten
    const dg = ctx.createRadialGradient(540, 1150, 100, 540, 1150, 900); dg.addColorStop(0, 'rgba(10,8,14,0.0)'); dg.addColorStop(1, 'rgba(10,8,14,0.35)'); ctx.fillStyle = dg; ctx.fillRect(0, 0, W, H);
  }

  // ---------- piezas de vidrio ----------
  function piece(ctx, path, col, k = 1, lw = 8) { // rellena una pieza con brillo de vidrio y la contornea con plomo
    ctx.beginPath(); path(); const b = ctx.getTransform(); void b;
    ctx.fillStyle = rgb(col, k); ctx.fill();
    ctx.save(); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.ellipse(-30, -60, 400, 90, -0.6, 0, TAU); ctx.fill(); ctx.restore();
    ctx.beginPath(); path(); ctx.strokeStyle = LEAD; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
  }
  function limb(ctx, pts, w, col, k) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = LEAD; ctx.lineWidth = w + 12; ctx.beginPath(); pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.stroke(); ctx.strokeStyle = rgb(col, k); ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = w * 0.35; ctx.stroke(); }

  // ---------- persona de vitral ----------
  // o: x,y,s,t,ph, robe, mantle, skin, hair, beard, halo, sit(0..1), walk, dir, arms[izq,der] (0 = abajo, π = arriba), look, eyes:'open'|'closed', shout(0..1), k (brillo), alpha
  function person(ctx, o) {
    const s = o.s || 1, t = o.t || 0, ph = o.ph || 0, walk = o.walk || 0, dir = o.dir || 1, sit = o.sit || 0, k = o.k == null ? 1 : o.k;
    if ((o.alpha == null ? 1 : o.alpha) <= 0) return;
    const step = t * 7 + ph, breathe = 1 + 0.015 * Math.sin(t * 2.1 + ph);
    const bob = -Math.abs(Math.sin(step)) * 10 * walk, rot = 0.018 * N(t * 0.9 + ph) + walk * (0.05 * dir + 0.03 * Math.sin(step)) + (o.lean || 0);
    ctx.save(); ctx.globalAlpha = o.alpha == null ? 1 : o.alpha; ctx.translate(o.x, o.y);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 4, 110 * s, 18 * s, 0, 0, TAU); ctx.fill();
    ctx.translate(0, bob * s); ctx.rotate(rot); ctx.scale(s, s * breathe);
    const shY = lerp(-300, -235, sit), hipY = lerp(0, -80, sit), hemW = lerp(86, 70, sit);
    const hx = (o.look || 0) * 10, hy = shY - 62;
    if (o.halo) { const hr = 78 + 3 * Math.sin(t * 2); ctx.save(); ctx.shadowColor = 'rgba(255,210,110,0.9)'; ctx.shadowBlur = 50; for (let i = 0; i < 12; i++) { const a0 = i * TAU / 12 + t * 0.2, a1 = a0 + TAU / 12; piece(ctx, () => { ctx.moveTo(hx + Math.cos(a0) * 50, hy + Math.sin(a0) * 50); ctx.arc(hx, hy, hr, a0, a1); ctx.lineTo(hx + Math.cos(a1) * 50, hy + Math.sin(a1) * 50); ctx.arc(hx, hy, 50, a1, a0, true); }, i % 2 ? [250, 205, 90] : [255, 230, 140], 1.05, 5); } ctx.restore(); }
    // piernas (sentado)
    if (sit > 0.02) { ctx.save(); ctx.globalAlpha *= clamp(sit * 1.5); piece(ctx, () => { ctx.moveTo(-40, hipY - 10); ctx.lineTo(dir * 120, hipY - 34); ctx.lineTo(dir * 135, 0); ctx.lineTo(dir * 85, 0); ctx.lineTo(dir * 80, hipY + 20); ctx.lineTo(-50, hipY + 40); ctx.closePath(); }, o.robe, k * 0.85); ctx.restore(); }
    // pies (caminando)
    if (walk > 0) [0, 1].forEach((i) => { const f = Math.sin(step + i * Math.PI) * 26 * walk; piece(ctx, () => { ctx.ellipse(-22 + i * 44 + f, -4, 22, 10, 0, 0, TAU); }, [90, 60, 40], k, 5); });
    // brazos de atrás (izquierdo)
    const arm = (i) => { const side = i ? 1 : -1, a = (o.arms ? o.arms[i] : 0.15) + 0.06 * Math.sin(t * 2 + i + ph), sx = side * 54, sy = shY + 26;
      const ex = sx + side * Math.sin(a) * 88, ey = sy + Math.cos(a) * 88, a2 = a + (o.arms && o.arms[i] > 1.5 ? -0.25 : 0.25) * side * side, hx2 = ex + side * Math.sin(a2) * 80, hy2 = ey + Math.cos(a2) * 80;
      limb(ctx, [[sx, sy], [ex, ey], [hx2, hy2]], 30, o.mantle || o.robe, k * 0.95); piece(ctx, () => ctx.arc(hx2, hy2, 17, 0, TAU), o.skin, k, 6); };
    arm(0);
    // túnica
    const sway = 6 * Math.sin(t * 1.7 + ph) + walk * 9 * Math.sin(step * 2);
    piece(ctx, () => { ctx.moveTo(-58, shY + 10); ctx.quadraticCurveTo(-64, (shY + hipY) / 2, -hemW + sway * 0.4, hipY); ctx.quadraticCurveTo(0, hipY + 12 + sway * 0.3, hemW + sway * 0.4, hipY); ctx.quadraticCurveTo(64, (shY + hipY) / 2, 58, shY + 10); ctx.quadraticCurveTo(0, shY - 18, -58, shY + 10); ctx.closePath(); }, o.robe, k);
    ctx.strokeStyle = LEAD; ctx.lineWidth = 4; [-24, 22].forEach((fx, i) => { ctx.beginPath(); ctx.moveTo(fx * 0.5, shY + 40); ctx.quadraticCurveTo(fx + sway * 0.3, (shY + hipY) / 2, fx * 1.3 + sway * 0.5, hipY - 6); ctx.stroke(); });
    // manto / capa
    if (o.mantle && !o.noMantle) piece(ctx, () => { ctx.moveTo(-58, shY + 10); ctx.quadraticCurveTo(-20, shY - 6, 30, shY + 4); ctx.lineTo(62, shY + 40); ctx.quadraticCurveTo(10, (shY + hipY) / 2, -30 + sway * 0.4, hipY - 10); ctx.quadraticCurveTo(-70, (shY + hipY) / 2 + 40, -64, shY + 30); ctx.closePath(); }, o.mantle, k);
    // cuello y cabeza
    piece(ctx, () => { ctx.rect(hx * 0.4 - 15, shY - 22, 30, 30); }, o.skin, k * 0.9, 5);
    piece(ctx, () => { ctx.arc(hx, hy, 48, 0, TAU); }, o.skin, k);
    if (o.hair) piece(ctx, () => { ctx.moveTo(hx - 50, hy + 4); ctx.arc(hx, hy, 52, Math.PI * 1.02, -0.02); ctx.quadraticCurveTo(hx, hy - 58, hx - 50, hy + 4); ctx.closePath(); }, o.hair, k, 6);
    if (o.beard) piece(ctx, () => { ctx.moveTo(hx - 47, hy + 2); ctx.quadraticCurveTo(hx - 44, hy + 62, hx, hy + 70); ctx.quadraticCurveTo(hx + 44, hy + 62, hx + 47, hy + 2); ctx.lineTo(hx + 36, hy + 12); ctx.quadraticCurveTo(hx + 30, hy + 44, hx, hy + 46); ctx.quadraticCurveTo(hx - 30, hy + 44, hx - 36, hy + 12); ctx.closePath(); }, o.hair, k * 1.15, 5);
    // cara pintada en el vidrio
    ctx.strokeStyle = 'rgba(30,20,20,0.9)'; ctx.fillStyle = 'rgba(30,20,20,0.9)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    const ex = hx + (o.look || 0) * 6, ey = hy - 4;
    if (o.eyes === 'closed') { [-1, 1].forEach((sd) => { ctx.beginPath(); ctx.arc(ex + sd * 17, ey - 2, 9, 0.2, Math.PI - 0.2); ctx.stroke(); }); }
    else { const op = o.eyesOpen == null ? 1 : o.eyesOpen; [-1, 1].forEach((sd) => { ctx.beginPath(); ctx.ellipse(ex + sd * 17, ey, 6, 6 * op + 0.5, 0, 0, TAU); ctx.fill(); if (op > 0.6) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(ex + sd * 17 + 2, ey - 2, 2, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(30,20,20,0.9)'; } }); }
    ctx.beginPath(); ctx.moveTo(ex - 26, ey - 16); ctx.lineTo(ex - 10, ey - 18); ctx.moveTo(ex + 10, ey - 18); ctx.lineTo(ex + 26, ey - 16); ctx.stroke();
    if (!o.beard) { if ((o.shout || 0) > 0.05) { ctx.beginPath(); ctx.ellipse(ex, ey + 24, 9, 4 + 10 * o.shout, 0, 0, TAU); ctx.fill(); } else { ctx.beginPath(); ctx.arc(ex, ey + 18, 9, 0.3, Math.PI - 0.3); ctx.stroke(); } }
    else if ((o.shout || 0) > 0.05) { ctx.fillStyle = 'rgba(30,20,20,0.95)'; ctx.beginPath(); ctx.ellipse(ex, ey + 26, 10, 4 + 11 * o.shout, 0, 0, TAU); ctx.fill(); } else { ctx.beginPath(); ctx.moveTo(ex - 8, ey + 24); ctx.lineTo(ex + 8, ey + 24); ctx.stroke(); }
    arm(1);
    ctx.restore();
  }
  // personajes
  const BART = { robe: [64, 86, 150], mantle: [150, 70, 44], skin: [232, 184, 144], hair: [120, 88, 64], beard: 1 };
  const JESUS = { robe: [240, 234, 216], mantle: [176, 34, 44], skin: [230, 184, 140], hair: [128, 84, 46], beard: 1, halo: 1, eyes: 'open' };
  const CROWD = [[150, 60, 60], [70, 120, 90], [180, 140, 70], [110, 70, 130], [80, 110, 160], [170, 100, 60], [120, 120, 120]];
  const SKINS = [[226, 176, 136], [200, 150, 110], [180, 130, 95], [235, 190, 150]];
  function crowd(ctx, t, n, o = {}) {
    for (let i = 0; i < n; i++) { const dpt = U.hash(i, 31), s = (o.s || 0.6) * (0.8 + 0.3 * dpt), dir = o.dir || (U.hash(i, 33) > 0.5 ? 1 : -1), sp = (o.speed == null ? 50 : o.speed) * (0.7 + 0.5 * U.hash(i, 34));
      let x = (U.hash(i, 32) * 1400 - 160 + dir * sp * t) % 1400; if (x < -160) x += 1400; x -= 160; if (o.avoid != null && Math.abs(x - o.avoid) < 140) continue;
      person(ctx, { x, y: (o.y || FLOOR) - 30 + dpt * 60, s, t, ph: i * 1.9, dir, walk: o.speed === 0 ? 0 : 1, robe: CROWD[i % CROWD.length], mantle: U.hash(i, 35) > 0.5 ? CROWD[(i + 3) % CROWD.length] : null, skin: SKINS[i % 4], hair: [60 + 40 * dpt, 40, 30], beard: i % 3 === 0, k: o.k || 0.85, arms: o.arms ? o.arms(i) : null, look: o.look || 0, lean: o.lean ? o.lean(i) : 0 }); }
  }

  // ---------- objetos ----------
  function palm(ctx, x, y, s, t, ph = 0) { const sw = 0.05 * N(t * 0.9 + ph);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); let px = 0, py = 0, an = 0;
    for (let i = 0; i < 7; i++) { an += sw; const nx = px + Math.sin(an) * 60, ny = py - 60; piece(ctx, () => { ctx.moveTo(px - 22, py); ctx.lineTo(nx - 18, ny); ctx.lineTo(nx + 18, ny); ctx.lineTo(px + 22, py); ctx.closePath(); }, [120 + 10 * (i % 2), 80, 46], 1, 6); px = nx; py = ny; }
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.48 + 0.1 * Math.sin(t * 1.6 + i + ph); const L = 190 - Math.abs(i - 3) * 14, tx = px + Math.cos(a) * L, ty = py + Math.sin(a) * L + Math.abs(i - 3) * 22, mx = px + Math.cos(a) * L * 0.55, my = py + Math.sin(a) * L * 0.55 - 26;
      piece(ctx, () => { ctx.moveTo(px, py); ctx.quadraticCurveTo(mx - 24 * Math.sin(a), my + 24 * Math.cos(a), tx, ty); ctx.quadraticCurveTo(mx + 24 * Math.sin(a), my - 24 * Math.cos(a), px, py); ctx.closePath(); }, i % 2 ? [60, 140, 70] : [90, 160, 80], 1, 6);
      ctx.strokeStyle = LEAD; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke(); }
    ctx.restore(); }
  function walls(ctx, t, a = 1) { ctx.save(); ctx.globalAlpha = a; [[40, 1180, 200, 'T'], [240, 1240, 180, 'W'], [420, 1150, 150, 'T'], [570, 1240, 220, 'W'], [790, 1170, 170, 'T'], [960, 1240, 140, 'W']].forEach(([x, y, w, kind], i) => {
      piece(ctx, () => { ctx.rect(x, y, w, FLOOR - y); }, [196 - i * 6, 160, 110], 0.9, 6); ctx.strokeStyle = LEAD; ctx.lineWidth = 3; for (let r = y + 40; r < FLOOR; r += 40) { ctx.beginPath(); ctx.moveTo(x, r); ctx.lineTo(x + w, r); ctx.stroke(); }
      if (kind === 'T') for (let c = 0; c < 4; c++) piece(ctx, () => ctx.rect(x + c * w / 4 + 4, y - 28, w / 8, 28), [196, 160, 110], 0.9, 5); }); ctx.restore(); }
  function arcs(ctx, x, y, t, k, col = [255, 220, 120], dir = 1) { for (let i = 0; i < 4; i++) { const p = ((t * 1.4 + i / 4) % 1); const r = 60 + p * 260 * (0.6 + 0.6 * k); ctx.save(); ctx.globalAlpha = (1 - p) * clamp(k * 1.5); ctx.strokeStyle = LEAD; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(x, y, r, dir > 0 ? -0.6 : Math.PI - 0.6, dir > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); ctx.strokeStyle = rgb(col, 1.1); ctx.lineWidth = 11; ctx.stroke(); ctx.restore(); } }
  function bowl(ctx, x, y, t) { piece(ctx, () => { ctx.moveTo(x - 56, y - 30); ctx.quadraticCurveTo(x - 50, y + 6, x, y + 6); ctx.quadraticCurveTo(x + 50, y + 6, x + 56, y - 30); ctx.closePath(); }, [130, 84, 50], 1, 6); [-20, 4, 24].forEach((dx, i) => piece(ctx, () => ctx.ellipse(x + dx, y - 34 - (i === 1 ? 6 : 0), 14, 6, 0, 0, TAU), [250, 205, 90], 1.05, 4)); }
  function banner(ctx, txt, x, y, kk, o = {}) { if (kk <= 0) return; const size = o.size || 48; ctx.save(); ctx.translate(x, y + (1 - clamp(kk)) * 30); ctx.rotate((o.tilt || 0) + (1 - clamp(kk)) * 0.1); ctx.scale(Math.max(0.01, kk), Math.max(0.01, kk));
    ctx.font = `700 ${size}px Playfair, serif`; const w = ctx.measureText(txt).width + size * 1.6, h = size * 1.9; const col = o.col || [243, 230, 196];
    ctx.shadowColor = o.glow ? 'rgba(255,220,140,0.8)' : 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.fillStyle = rgb(col); ctx.beginPath(); ctx.moveTo(-w / 2 - 20, -h / 2); ctx.lineTo(w / 2 + 20, -h / 2); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2 + 20, h / 2); ctx.lineTo(-w / 2 - 20, h / 2); ctx.lineTo(-w / 2, 0); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = LEAD; ctx.lineWidth = 7; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20);
    ctx.fillStyle = o.ink || '#3A1420'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 3); ctx.restore(); }
  function bigText(ctx, txt, x, y, size, a, col = '#FFF6E0', font = 'PlayfairI', weight = 500) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = `${weight} ${size}px ${font}, serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeStyle = LEAD; ctx.lineWidth = 14; ctx.strokeText(txt, x, y + (1 - clamp(a)) * 18); ctx.fillStyle = col; ctx.shadowColor = 'rgba(255,220,140,0.6)'; ctx.shadowBlur = 20; ctx.fillText(txt, x, y + (1 - clamp(a)) * 18); ctx.restore(); }
  const zoomAt = (ctx, cx, cy, z, fn) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
  function shots(ctx, t, lt, D, list) {
    let k = 0; for (let i = 0; i < list.length; i++) if (lt >= list[i][0] * D) k = i;
    const s0 = list[k][0] * D, s1 = k + 1 < list.length ? list[k + 1][0] * D : D, st = lt - s0;
    zoomAt(ctx, 540, 1100, 1 + 0.05 * (1 - ease.outCubic(clamp(st / 0.6))) * (k > 0 ? 1 : 0), () => list[k][1](ctx, t, st, s1 - s0));
    const f = Math.max(k > 0 ? 1 - clamp(st / 0.12) : 0, k + 1 < list.length ? 1 - clamp((s1 - lt) / 0.12) : 0);
    if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
  }

  // ---------- escenas ----------
  // 1 — Un ciego gritó tan fuerte que Jesús se detuvo en medio de la multitud.
  function scene1(ctx, t, lt, D) {
    const stop = sm(lt, D * 0.45, D * 0.65);
    zoomAt(ctx, 540, 1300, lerp(1, 1.06, lt / D), () => {
      mosaic(ctx, t, 'noche', { light: { x: 760, y: 700, r: 420, k: 0.35 + 0.3 * stop } });
      crowd(ctx, t * (1 - stop * 0.9), 7, { s: 0.62, speed: 45, dir: 1, y: FLOOR - 40, avoid: 760, k: 0.75 });
      person(ctx, Object.assign({}, JESUS, { x: lerp(620, 760, sm(lt, 0, D * 0.55)), y: FLOOR + 10, s: 0.9, t, walk: 1 - stop, dir: 1, look: -stop }));
      person(ctx, Object.assign({}, BART, { x: 210, y: FLOOR + 40, s: 0.9, t, sit: 1, dir: 1, eyes: 'closed', shout: 0.5 + 0.5 * Math.abs(Math.sin(t * 6)), arms: [2.6, 2.4] }));
      arcs(ctx, 260, FLOOR - 230, t, 1, [255, 220, 120], 1);
    });
    banner(ctx, 'SE DETUVO', 540, 760, pop(lt, D * 0.6), { glow: 1 });
  }
  // 2 — Bartimeo, sentado junto al camino, pidiendo limosna.
  function scene2(ctx, t, lt, D) {
    zoomAt(ctx, 420, 1350, lerp(1.08, 1.16, lt / D), () => {
      mosaic(ctx, t, 'dia', { horizon: 1250, light: { x: 860, y: 520, r: 380, k: 0.4 } });
      walls(ctx, t, 1); palm(ctx, 860, FLOOR + 20, 1.1, t, 0); palm(ctx, 120, FLOOR + 20, 0.8, t, 2);
      crowd(ctx, t, 4, { s: 0.5, speed: 40, y: FLOOR - 70, k: 0.7 });
      person(ctx, Object.assign({}, BART, { x: 400, y: FLOOR + 40, s: 1.05, t, sit: 1, dir: 1, eyes: 'closed', arms: [0.4, 0.9 + 0.12 * Math.sin(t * 2)], look: 0.2 }));
      bowl(ctx, 600, FLOOR + 20, t);
    });
    banner(ctx, 'BARTIMEO', 540, 740, pop(lt, 0.3));
  }
  // 3 — Cuando oyó que Jesús pasaba, empezó a clamar: ¡Hijo de David, ten misericordia de mí!
  function scene3(ctx, t, lt, D) {
    const sh = sm(lt, D * 0.3, D * 0.42);
    zoomAt(ctx, 380, 1300, lerp(1.05, 1.18, lt / D), () => {
      mosaic(ctx, t, 'noche', { light: { x: 900, y: 900, r: 380, k: 0.45 } });
      crowd(ctx, t, 6, { s: 0.55, speed: 40, dir: 1, y: FLOOR - 60, k: 0.7 });
      person(ctx, Object.assign({}, JESUS, { x: lerp(780, 980, lt / D), y: FLOOR - 40, s: 0.6, t, walk: 1, dir: 1 }));
      person(ctx, Object.assign({}, BART, { x: 330, y: FLOOR + 40, s: 1.05, t, sit: 1, dir: 1, eyes: 'closed', look: lerp(0, 1, sm(lt, 0, 0.8)), shout: sh * (0.5 + 0.5 * Math.abs(Math.sin(t * 7))), arms: [lerp(0.4, 2.7, sh), lerp(0.9, 2.5, sh)] }));
      arcs(ctx, 400, FLOOR - 300, t, sh, [255, 220, 120], 1);
    });
    banner(ctx, '¡TEN MISERICORDIA!', 540, 760, pop(lt, D * 0.45), { size: 44 });
  }
  // 4 — La gente le decía que se callara. Pero él gritaba mucho más.
  function scene4(ctx, t, lt, D) {
    const more = sm(lt, D * 0.5, D * 0.62);
    zoomAt(ctx, 540, 1300, 1.04 + 0.03 * more + 0.008 * Math.sin(t * 30) * more, () => {
      mosaic(ctx, t, 'rojo', { light: { x: 540, y: 1100, r: 400, k: 0.2 + 0.4 * more } });
      [[700, 0.8, 0], [860, 0.75, 1], [1000, 0.7, 2], [600, 0.7, 3]].forEach(([x, s, i]) => person(ctx, { x, y: FLOOR - 10 + i * 8, s, t, ph: i * 2, dir: -1, robe: CROWD[i + 1], skin: SKINS[i], hair: [70, 50, 40], beard: i === 1, look: -1, lean: -0.08, arms: [0.2, i % 2 ? 2.6 : 2.2], eyes: 'open', k: 0.85 }));
      person(ctx, Object.assign({}, BART, { x: 250, y: FLOOR + 40, s: 1.05, t, sit: 1, dir: 1, eyes: 'closed', shout: (0.4 + 0.6 * more) * (0.6 + 0.4 * Math.abs(Math.sin(t * 8))), arms: [2.7, 2.6] }));
      arcs(ctx, 320, FLOOR - 300, t * (1 + more), 0.5 + more, more > 0.5 ? [255, 210, 90] : [230, 230, 240], 1);
    });
    banner(ctx, '¡CÁLLATE!', 760, 760, pop(lt, 0.3) * (1 - sm(lt, D * 0.48, D * 0.55)), { col: [200, 60, 60], ink: '#FFF1E0', tilt: 0.05 });
    banner(ctx, '¡MUCHO MÁS!', 540, 760, pop(lt, D * 0.55), { glow: 1, size: 44 });
  }
  // 5 — Jesús se detuvo y lo mandó llamar. Él tiró su capa y se levantó enseguida.
  function scene5(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => zoomAt(ctx, 640, 1250, lerp(1.0, 1.08, st / d), () => { mosaic(ctx, t, 'oro', { rays: 1, light: { x: 640, y: 600, r: 520, k: 0.6 } });
        crowd(ctx, 0, 6, { s: 0.6, speed: 0, y: FLOOR - 50, avoid: 640, k: 0.7 });
        person(ctx, Object.assign({}, JESUS, { x: 640, y: FLOOR + 10, s: 1.05, t, look: -1, arms: [0.3, lerp(0.2, 1.9, sm(st, 0.3, 1.0))] })); })],
      [0.42, (ctx, t, st, d) => { mosaic(ctx, t, 'oro', { rays: 0.8, light: { x: 900, y: 700, r: 460, k: 0.5 } });
        const up = sm(st, 0.5, 1.4), fly = clamp((st - 0.1) / 1.0);
        person(ctx, Object.assign({}, BART, { x: lerp(420, 520, up), y: FLOOR + 30, s: 1.1, t, sit: 1 - up, dir: 1, eyes: 'closed', noMantle: fly > 0, arms: [lerp(2.2, 0.3, up), lerp(2.6, 0.5, up)], walk: up > 0.95 ? 0.6 : 0 }));
        if (fly > 0 && fly < 1) { ctx.save(); ctx.translate(lerp(380, 120, fly), lerp(FLOOR - 220, FLOOR - 40, ease.inOutQuad(fly)) - Math.sin(fly * Math.PI) * 220); ctx.rotate(fly * 5); piece(ctx, () => { ctx.moveTo(-90, -40); ctx.quadraticCurveTo(0, -70 + 30 * Math.sin(t * 9), 90, -40); ctx.lineTo(70, 50); ctx.quadraticCurveTo(0, 30 + 20 * Math.sin(t * 9 + 1), -70, 50); ctx.closePath(); }, BART.mantle, 1); ctx.restore(); }
        if (fly >= 1) piece(ctx, () => { ctx.moveTo(40, FLOOR + 30); ctx.quadraticCurveTo(120, FLOOR - 10, 220, FLOOR + 30); ctx.closePath(); }, BART.mantle, 0.9);
        banner(ctx, 'TIRÓ SU CAPA', 540, 760, pop(st, 0.2)); }],
    ]);
  }
  // 6 — Y en ese mismo instante, recobró la vista.
  function scene6(ctx, t, lt, D) {
    const open = sm(lt, D * 0.2, D * 0.45);
    zoomAt(ctx, 540, 900, lerp(1.9, 1.75, lt / D), () => {
      mosaic(ctx, t, 'dia', { rays: open, base: lerp(0.35, 0.75, open), flash: 0.4 * (1 - clamp((lt - D * 0.45) / 0.6)) * (lt > D * 0.45 ? 1 : 0), light: { x: 540, y: 700, r: 300 + 600 * open, k: 0.3 + 0.6 * open } });
      person(ctx, Object.assign({}, BART, { x: 540, y: 1300, s: 1.1, t, noMantle: 1, eyes: open > 0.5 ? 'open' : 'closed', eyesOpen: clamp((open - 0.5) * 2), arms: [0.3, 0.3] }));
    });
    banner(ctx, 'RECOBRÓ LA VISTA', 540, 1500, pop(lt, D * 0.45), { glow: 1 });
  }
  // 7 — Jeremías 33:3: Clama a mí, y yo te responderé.
  function scene7(ctx, t, lt, D) {
    mosaic(ctx, t, 'oro', { rays: 1, light: { x: 540, y: 820, r: 520, k: 0.55 } });
    // ventana en arco
    ctx.save(); ctx.shadowColor = 'rgba(255,220,140,0.7)'; ctx.shadowBlur = 40; ctx.strokeStyle = LEAD; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(220, 1420); ctx.lineTo(220, 900); ctx.quadraticCurveTo(220, 600, 540, 520); ctx.quadraticCurveTo(860, 600, 860, 900); ctx.lineTo(860, 1420); ctx.stroke(); ctx.restore();
    banner(ctx, 'JEREMÍAS 33:3', 540, 680, pop(lt, 0.2), { size: 42 });
    if (lt > D * 0.35) { ctx.save(); ctx.globalAlpha = sm(lt, D * 0.35, D * 0.5); ctx.fillStyle = 'rgba(24,14,28,0.82)'; ctx.strokeStyle = LEAD; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(150, 830, 780, 290, 30); ctx.fill(); ctx.stroke(); ctx.restore(); }
    bigText(ctx, 'Clama a mí,', 540, 930, 100, sm(lt, D * 0.4, D * 0.55));
    bigText(ctx, 'y yo te responderé', 540, 1060, 76, sm(lt, D * 0.6, D * 0.75), '#FFD878');
    person(ctx, Object.assign({}, BART, { x: 540, y: 1420, s: 0.6, t, noMantle: 1, eyes: 'open', arms: [2.5 + 0.1 * Math.sin(t * 2), 2.5 + 0.1 * Math.sin(t * 2 + 1)] }));
  }
  // 8 — Aunque todos te pidan que te calles, no dejes de clamar.
  function scene8(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1300, lerp(1.0, 1.07, lt / D), () => {
      mosaic(ctx, t, 'oro', { rays: 1, light: { x: 860, y: 900, r: 480, k: 0.6 } });
      palm(ctx, 120, FLOOR + 20, 0.9, t, 1);
      person(ctx, Object.assign({}, JESUS, { x: lerp(760, 880, lt / D), y: FLOOR - 10, s: 0.75, t, walk: 1, dir: 1 }));
      person(ctx, Object.assign({}, BART, { x: lerp(430, 600, lt / D), y: FLOOR + 30, s: 0.95, t, walk: 1, dir: 1, noMantle: 1, eyes: 'open', look: 0.6 }));
    });
    banner(ctx, 'NO DEJES DE CLAMAR', 540, 760, pop(lt, D * 0.4), { glow: 1, size: 44 });
  }

  // ---------- portada ----------
  function cover(ctx) {
    const t = 0.6; mosaic(ctx, t, 'noche', { light: { x: 400, y: 1100, r: 420, k: 0.45 } });
    person(ctx, Object.assign({}, BART, { x: 380, y: FLOOR + 40, s: 1.15, t, sit: 1, dir: 1, eyes: 'closed', shout: 1, arms: [2.6, 2.5] }));
    arcs(ctx, 470, FLOOR - 330, 0.35, 1, [255, 220, 120], 1);
    banner(ctx, 'MARCOS 10', 540, 320, 1, { size: 40 });
    bigText(ctx, 'Le dijeron: cállate', 540, 520, 84, 1, '#FFF6E0', 'Mont', 800);
    bigText(ctx, 'y gritó más fuerte', 540, 660, 104, 1, '#FFD878');
  }

  // ---------- subtítulo arriba ----------
  function captions(ctx, t) {
    const line = S.subtitles.find((l) => t >= l.t - 0.05 && t < l.end); if (!line) return;
    const y = 390, sp = 15;
    ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    const fontOf = (w) => w.key ? '500 64px PlayfairI, serif' : '700 50px Mont, Inter, Arial';
    const ws = line.words.map((w) => { ctx.font = fontOf(w); return ctx.measureText(w.w).width; });
    const total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    let x = (W - total) / 2;
    line.words.forEach((w, i) => { const k = clamp((t - w.t + 0.05) / 0.28); if (k > 0) { const e = ease.outBack(k); ctx.globalAlpha = clamp(k * 2); ctx.font = fontOf(w); const yy = y + (1 - e) * 26;
      ctx.strokeStyle = 'rgba(14,10,18,0.95)'; ctx.lineWidth = 12; ctx.strokeText(w.w, x, yy); ctx.fillStyle = w.key ? '#FFD878' : '#FFFFFF'; ctx.fillText(w.w, x, yy); } x += ws[i] + sp; });
    ctx.restore();
  }

  const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
  Studio.film({
    draw(ctx, t) {
      ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.setLineDash([]);
      frame(ctx, t); ctx.restore();
    },
    post: { paper: 0, vignette: 0.45, grain: 0.03 },
  });
  function frame(ctx, t) {
    if (t < COVER) { cover(ctx); return; }
    const i = SEG.findIndex((s, k) => t < s[1] || k === SEG.length - 1);
    const into = t - SEG[i][0], out = SEG[i][1] - t;
    const z = 1.02 + 0.04 * (1 - ease.outCubic(clamp(into / 0.5))) * (i > 0 ? 1 : 0) + 0.05 * (1 - clamp(out / 0.3)) * (i < SEG.length - 1 ? 1 : 0);
    ctx.save(); ctx.translate(540 + 9 * N(t * 0.45), 960 + 7 * N(t * 0.37 + 2)); ctx.rotate(0.005 * N(t * 0.3 + 5)); ctx.scale(z, z); ctx.translate(-540, -960);
    ctx.save(); SCENES[i](ctx, t, into, SEG[i][1] - SEG[i][0]); ctx.restore();
    ctx.restore();
    const f = Math.max(i > 0 ? 1 - clamp(into / 0.12) : 0, i < SEG.length - 1 ? 1 - clamp(out / 0.12) : 0);
    if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
    if (t < COVER + 0.22) { ctx.save(); ctx.globalAlpha = 1 - (t - COVER) / 0.22; cover(ctx); ctx.restore(); }
    captions(ctx, t);
  }
})();
