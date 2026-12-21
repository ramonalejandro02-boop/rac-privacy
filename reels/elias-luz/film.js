// "Basta ya" (Elías) — estilo LUZ MINIMALISTA (base: jose-luz / pedro-luz).
// íconos de línea blanca, subtítulo arriba con palabra clave en itálica y UN solo acento dorado (el giro de Dios).
// Todo se dibuja en código; función pura de t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const COVER = 0.32;
  const FLOOR = 1450;
  const GOLD = '#F2C14E', GOLDRGB = '242,193,78';
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));
  const pop = (t, a, d = 0.35) => ease.outBack ? ease.outBack(clamp((t - a) / d)) : ease.outQuad(clamp((t - a) / d));
  const TAU = Math.PI * 2;

  // ---------- fondo ----------
  function bg(ctx, t, o = {}) {
    ctx.fillStyle = '#040405'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(540, 900, 50, 540, 900, 1100); g.addColorStop(0, o.warm ? 'rgba(60,44,18,0.55)' : 'rgba(30,30,34,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (o.floor !== false) { const f = ctx.createLinearGradient(0, FLOOR - 4, 0, H); f.addColorStop(0, 'rgba(26,26,28,1)'); f.addColorStop(1, 'rgba(8,8,9,1)'); ctx.fillStyle = f; ctx.fillRect(0, FLOOR, W, H - FLOOR);
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, FLOOR, W, 2); }
    for (let i = 0; i < 46; i++) { const x = (U.hash(i, 3) * W + t * 6 * (U.hash(i, 4) - 0.5) * 4) % W, y = (U.hash(i, 5) * H - t * 9 * U.hash(i, 6) + H) % H, a = 0.12 + 0.3 * U.hash(i, 7) * (0.6 + 0.4 * Math.sin(t * 1.3 + i)); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(x, y, 1 + 1.4 * U.hash(i, 8), 0, TAU); ctx.fill(); }
  }
  function spot(ctx, x, a = 1, col = '255,255,255', w = 170, top = FLOOR - 820) {
    if (a <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, top, 0, FLOOR); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${0.2 * a})`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 26, top); ctx.lineTo(x + 26, top); ctx.lineTo(x + w, FLOOR); ctx.lineTo(x - w, FLOOR); ctx.closePath(); ctx.fill();
    const p = ctx.createRadialGradient(x, FLOOR, 0, x, FLOOR, w * 1.3); p.addColorStop(0, `rgba(${col},${0.35 * a})`); p.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = p; ctx.beginPath(); ctx.ellipse(x, FLOOR, w * 1.3, 34, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function glow(ctx, x, y, r, col, a) { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.4, `rgba(${col},${a * 0.3})`); g.addColorStop(1, `rgba(${col},0)`); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }

  // ---------- la figurita que brilla ----------
  function pawn(ctx, o) {
    const s = o.s || 1, a = o.alpha == null ? 1 : o.alpha, gold = o.gold || 0, dim = o.dim || 0;
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(o.x, o.y); ctx.scale(s, s);
    const base = gold ? [255, 238, 190] : [248, 248, 244], mid = gold ? [242, 193, 78] : [214, 214, 210], dark = gold ? [150, 104, 30] : [120, 120, 118];
    const mix = (c) => `rgb(${c.map((v) => Math.round(v * (1 - dim * 0.6))).join(',')})`;
    const fl = ctx.createRadialGradient(0, 0, 0, 0, 0, 80); fl.addColorStop(0, gold ? `rgba(${GOLDRGB},${0.45 * (1 - dim)})` : `rgba(255,255,255,${0.3 * (1 - dim)})`); fl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fl; ctx.beginPath(); ctx.ellipse(0, 0, 80, 16, 0, 0, TAU); ctx.fill();
    ctx.shadowColor = gold ? `rgba(${GOLDRGB},${0.9 * (1 - dim)})` : `rgba(255,255,255,${0.75 * (1 - dim)})`; ctx.shadowBlur = (o.glow == null ? 38 : o.glow) * (1 - dim * 0.8);
    const gr = ctx.createLinearGradient(-40, -110, 40, 0); gr.addColorStop(0, mix(base)); gr.addColorStop(0.55, mix(mid)); gr.addColorStop(1, mix(dark));
    ctx.fillStyle = gr; ctx.strokeStyle = gr; ctx.lineCap = 'round';
    if (o.arms) o.arms.forEach((ang, i) => { const side = i ? 1 : -1, sx = side * 22, sy = -82; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + side * Math.sin(ang) * 50, sy - Math.cos(ang) * 50); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(-38, 0); ctx.quadraticCurveTo(-41, -58, -26, -88); ctx.quadraticCurveTo(0, -104, 26, -88); ctx.quadraticCurveTo(41, -58, 38, 0); ctx.closePath(); ctx.fill();
    const hg = ctx.createRadialGradient(-9, -140, 3, 0, -128, 30); hg.addColorStop(0, mix(base)); hg.addColorStop(1, mix(mid));
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -128, 27, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function ghost(ctx, x, y, s, a) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.setLineDash([7, 7]); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-38, 0); ctx.quadraticCurveTo(-41, -58, -26, -88); ctx.quadraticCurveTo(0, -104, 26, -88); ctx.quadraticCurveTo(41, -58, 38, 0); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -128, 27, 0, TAU); ctx.stroke(); ctx.restore(); }

  // ---------- íconos de línea ----------
  function ink(ctx, a = 1, col = '255,255,255', lw = 6) { ctx.strokeStyle = `rgba(${col},${a})`; ctx.fillStyle = `rgba(${col},${a})`; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = `rgba(${col},${0.6 * a})`; ctx.shadowBlur = 16; }
  function icon(ctx, kind, x, y, s, a = 1, col, p = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, a, col);
    const L = (pts) => { ctx.beginPath(); pts.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](px, py)); ctx.stroke(); };
    if (kind === 'pozo') { ctx.beginPath(); ctx.ellipse(0, -40, 70, 20, 0, 0, TAU); ctx.stroke(); L([[-70, -40], [-70, 40]]); L([[70, -40], [70, 40]]); ctx.beginPath(); ctx.ellipse(0, 40, 70, 20, 0, 0, Math.PI); ctx.stroke();
      ctx.lineWidth = 3; for (let r = 0; r < 3; r++) { L([[-70, -14 + r * 24], [70, -14 + r * 24]]); for (let c = 0; c < 4; c++) { const bx = -52 + c * 35 + (r % 2) * 17; L([[bx, -14 + r * 24 - 24], [bx, -14 + r * 24]]); } } ctx.lineWidth = 6;
      L([[-58, -44], [-58, -130]]); L([[58, -44], [58, -130]]); L([[-74, -130], [74, -130]]); ctx.lineWidth = 3; L([[0, -130], [0, -86]]); ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-14, -86, 28, 24, 4); ctx.stroke(); }
    if (kind === 'cadenas') { for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(-48 + i * 48, 0); ctx.rotate(i % 2 ? Math.PI / 2 : 0); ctx.beginPath(); ctx.roundRect(-30, -17, 60, 34, 17); ctx.stroke(); ctx.restore(); } }
    if (kind === 'carcel') { ctx.beginPath(); ctx.roundRect(-70, -80, 140, 160, 10); ctx.stroke(); for (let i = 1; i < 4; i++) L([[-70 + i * 35, -80], [-70 + i * 35, 80]]); }
    if (kind === 'corona') { L([[-70, 40], [-70, -30], [-35, 5], [0, -50], [35, 5], [70, -30], [70, 40], [-70, 40]]); ctx.beginPath(); ctx.arc(0, -62, 8, 0, TAU); ctx.stroke(); }
    if (kind === 'puerta') { ctx.beginPath(); ctx.roundRect(-55, -90, 110, 180, 8); ctx.stroke(); ctx.beginPath(); ctx.arc(30, 4, 6, 0, TAU); ctx.fill(); }
    if (kind === 'candado') { const up = p; ctx.beginPath(); ctx.roundRect(-40, -10, 80, 64, 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-24, -10 - up * 34); ctx.lineTo(-24, -34 - up * 34); ctx.arc(0, -34 - up * 34, 24, Math.PI, 0); ctx.lineTo(24, -10 - up * 34 - (up > 0.3 ? 20 : 0)); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 18, 7, 0, TAU); ctx.fill(); }
    if (kind === 'moneda') { ctx.beginPath(); ctx.ellipse(0, 0, 44, 16, 0, 0, TAU); ctx.stroke(); }
    if (kind === 'libro') { ctx.beginPath(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(-60, -80, -150, -64); ctx.lineTo(-150, 70); ctx.quadraticCurveTo(-60, 54, 0, 74); ctx.quadraticCurveTo(60, 54, 150, 70); ctx.lineTo(150, -64); ctx.quadraticCurveTo(60, -80, 0, -60); ctx.lineTo(0, 74); ctx.stroke(); }
    ctx.restore();
  }
  function pill(ctx, txt, x, y, a = 1, gold = false, size = 26) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.font = `800 ${size}px Inter, Arial`; const sp = size * 0.14; const w = [...txt].reduce((s, ch) => s + ctx.measureText(ch).width + sp, 0) + size * 1.4;
    ctx.shadowColor = gold ? `rgba(${GOLDRGB},0.7)` : 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 20; ctx.fillStyle = gold ? GOLD : '#F5F5F2';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - size * 0.95, w, size * 1.9, size * 0.95); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#0A0A0A'; ctx.textBaseline = 'middle'; let cx = x - w / 2 + size * 0.7; [...txt].forEach((ch) => { ctx.fillText(ch, cx, y + 1); cx += ctx.measureText(ch).width + sp; });
    ctx.restore();
  }
  function small(ctx, txt, x, y, a = 1, col = 'rgba(255,255,255,0.6)', size = 24) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${size}px Inter, Arial`; ctx.fillStyle = col; ctx.textAlign = 'center'; const sp = size * 0.18; const w = [...txt].reduce((s, ch) => s + ctx.measureText(ch).width + sp, 0); let cx = x - w / 2; ctx.textAlign = 'left'; [...txt].forEach((ch) => { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + sp; }); ctx.restore(); }
  function big(ctx, txt, x, y, size, a = 1, col = '#FFFFFF', font = 'Inter', weight = 800) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = `${weight} ${size}px ${font}, Arial`; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.shadowColor = col === GOLD ? `rgba(${GOLDRGB},0.6)` : 'rgba(255,255,255,0.35)'; ctx.shadowBlur = 24; ctx.fillText(txt, x, y); ctx.restore(); }
  function panel(ctx, x, y, w, h, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,14,16,0.92)'; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4; ctx.shadowColor = 'rgba(255,255,255,0.35)'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill(); ctx.stroke(); ctx.restore(); }
  const zoomAt = (ctx, cx, cy, z, fn) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore(); };

  // un segmento se divide en tomas cortas (corte rápido con micro-fundido)
  function shots(ctx, t, lt, D, list) {
    let k = 0; for (let i = 0; i < list.length; i++) if (lt >= list[i][0] * D) k = i;
    const s0 = list[k][0] * D, s1 = k + 1 < list.length ? list[k + 1][0] * D : D, st = lt - s0;
    list[k][1](ctx, t, st, s1 - s0);
    const f = Math.max(k > 0 ? 1 - clamp(st / 0.14) : 0, k + 1 < list.length ? 1 - clamp((s1 - lt) / 0.14) : 0);
    if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
  }

  // íconos extra para esta historia
  function icon2(ctx, kind, x, y, s, a = 1, col, p = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, a, col);
    const L = (pts) => { ctx.beginPath(); pts.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](px, py)); ctx.stroke(); };
    if (kind === 'x') { L([[-34, -34], [34, 34]]); L([[34, -34], [-34, 34]]); }
    if (kind === 'check') { L([[-36, 2], [-10, 28], [38, -30]]); }
    if (kind === 'fuego') { const f = Math.sin(p * 9) * 6; ctx.beginPath(); ctx.moveTo(0, 50); ctx.bezierCurveTo(-60, 40, -50, -10, -20 + f * 0.5, -40); ctx.bezierCurveTo(-18, -10, -2, -6, 4, -70 - f); ctx.bezierCurveTo(30, -30, 60, 0, 44, 30); ctx.bezierCurveTo(36, 46, 18, 52, 0, 50); ctx.stroke(); L([[-60, 70], [60, 50]]); L([[-60, 50], [60, 70]]); }
    if (kind === 'luna') { ctx.beginPath(); ctx.arc(0, 0, 50, 0.6, Math.PI * 2 - 0.6); ctx.arc(26, 0, 38, Math.PI * 2 - 1.0, 1.0, true); ctx.closePath(); ctx.stroke(); }
    if (kind === 'sonido') { for (let i = 1; i <= 3; i++) { ctx.globalAlpha = a * (0.4 + 0.6 * clamp(p * 3 - i + 1)); ctx.beginPath(); ctx.arc(-40, 0, 26 * i, -0.7, 0.7); ctx.stroke(); } }
    if (kind === 'sol') { const r = 70; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.stroke(); L([[-200, 0], [200, 0]]); for (let i = 0; i < 7; i++) { const an = Math.PI + (i + 0.5) * Math.PI / 7, k = clamp(p); L([[Math.cos(an) * (r + 18), Math.sin(an) * (r + 18)], [Math.cos(an) * (r + 18 + 40 * k), Math.sin(an) * (r + 18 + 40 * k)]]); } }
    ctx.restore();
  }
  function icon3(ctx, kind, x, y, s, a = 1, col, p = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, a, col);
    const L = (pts) => { ctx.beginPath(); pts.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](px, py)); ctx.stroke(); };
    if (kind === 'arbol') { L([[0, 0], [0, -120]]); L([[0, -70], [-40, -110]]); L([[0, -85], [45, -125]]);
      [[-60, -130, 46], [0, -170, 56], [62, -140, 48], [-20, -120, 40], [30, -110, 38]].forEach(([cx, cy, r]) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); }); }
    if (kind === 'bateria') { ctx.beginPath(); ctx.roundRect(-90, -45, 170, 90, 14); ctx.stroke(); ctx.beginPath(); ctx.roundRect(84, -18, 16, 36, 5); ctx.fill();
      const w = 150 * clamp(p); if (w > 2) { ctx.beginPath(); ctx.roundRect(-80, -35, w, 70, 8); ctx.fill(); } }
    if (kind === 'pan') { ctx.beginPath(); ctx.moveTo(-90, 30); ctx.quadraticCurveTo(-100, -40, 0, -46); ctx.quadraticCurveTo(100, -40, 90, 30); ctx.closePath(); ctx.stroke(); L([[-40, -30], [-20, 0]]); L([[0, -36], [20, -6]]); L([[40, -30], [60, 0]]);
      ctx.globalAlpha = a * 0.7; for (let i = -1; i <= 1; i++) { const w = Math.sin(p * 6 + i) * 6; ctx.beginPath(); ctx.moveTo(i * 30, -64); ctx.quadraticCurveTo(i * 30 + 12 + w, -84, i * 30, -104); ctx.stroke(); } }
    if (kind === 'jarra') { ctx.beginPath(); ctx.moveTo(-30, -70); ctx.lineTo(30, -70); ctx.lineTo(22, -50); ctx.quadraticCurveTo(70, -20, 50, 50); ctx.lineTo(-50, 50); ctx.quadraticCurveTo(-70, -20, -22, -50); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-55, 0); ctx.quadraticCurveTo(0, 14, 55, 0); ctx.stroke(); }
    if (kind === 'camino') { const k = clamp(p); ctx.beginPath(); ctx.moveTo(-260, 0); ctx.lineTo(-260 + 250 * k, -520 * k); ctx.moveTo(260, 0); ctx.lineTo(260 - 250 * k, -520 * k); ctx.stroke();
      ctx.setLineDash([30, 34]); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -520 * k); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
  }
  function zzz(ctx, x, y, t, a, col = 'rgba(255,255,255,0.85)') { for (let i = 0; i < 3; i++) { const k = ((t * 0.5 + i / 3) % 1); ctx.save(); ctx.globalAlpha = a * Math.sin(k * Math.PI); ctx.font = `800 ${30 + 16 * k}px Inter, Arial`; ctx.fillStyle = col; ctx.fillText('z', x + k * 70, y - k * 120); ctx.restore(); } }
  // figurita acostada (durmiendo)
  function lying(ctx, x, y, s, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2); pawn(ctx, Object.assign({ x: 0, y: 0, s }, o)); ctx.restore(); }

  // ---------- escenas ----------
  // 1 — Después de su mayor victoria, se sentó bajo un árbol: basta ya.
  function scene1(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => zoomAt(ctx, 540, 1200, lerp(1, 1.06, st / d), () => { bg(ctx, t); spot(ctx, 540, 1);
        icon2(ctx, 'fuego', 760, FLOOR - 70, 0.9, 0.9, undefined, t); pawn(ctx, { x: 470, y: FLOOR, s: 1.2, arms: [0.3, 0.3] });
        pill(ctx, 'ELÍAS', 540, 760, pop(st, 0.2)); small(ctx, 'SU MAYOR VICTORIA', 540, 840, sm(st, 0.5, 0.9)); })],
      [0.55, (ctx, t, st, d) => zoomAt(ctx, 540, 1300, lerp(1.04, 1.12, st / d), () => { bg(ctx, t); spot(ctx, 600, 0.35);
        icon3(ctx, 'arbol', 700, FLOOR, 1.5, 0.75); ctx.save(); ctx.translate(560, FLOOR); ctx.scale(1, 0.78); pawn(ctx, { x: 0, y: 0, s: 1.05, dim: 0.45 }); ctx.restore();
        pill(ctx, 'BASTA YA', 540, 900, pop(st, 0.4)); })],
    ]);
  }
  // 2 — Agotado, con miedo, y solo.
  function scene2(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { bg(ctx, t, { floor: false }); const lv = 1 - sm(st, 0.1, d - 0.2) * 0.92;
        icon3(ctx, 'bateria', 540, 1000, 1.8, 1, lv < 0.3 ? '255,120,110' : undefined, lv); big(ctx, Math.round(lv * 100) + '%', 540, 1200, 70, 1); small(ctx, 'AGOTADO', 540, 1270, 1); }],
      [0.45, (ctx, t, st, d) => { bg(ctx, t); spot(ctx, 540, 0.3); pawn(ctx, { x: 540, y: FLOOR, s: 0.75, dim: 0.5 });
        ['AGOTADO', 'CON MIEDO', 'SOLO'].forEach((w, i) => pill(ctx, w, 540, 820 + i * 120, pop(st, 0.1 + i * 0.35), false, 28)); }],
    ]);
  }
  // 3 — Dios no lo regañó. No le dio un sermón.
  function scene3(ctx, t, lt, D) {
    bg(ctx, t, { floor: false });
    ['REGAÑO', 'SERMÓN'].forEach((w, i) => { const a = sm(lt, 0.1 + i * 0.9, 0.35 + i * 0.9), x = sm(lt, 0.5 + i * 0.9, 0.8 + i * 0.9);
      panel(ctx, 290, 820 + i * 260, 500, 170, a); big(ctx, w, 540, 930 + i * 260, 66, a * (1 - 0.5 * x));
      if (x > 0) { ink(ctx, x, '255,255,255', 8); ctx.beginPath(); ctx.moveTo(310, 905 + i * 260); ctx.lineTo(310 + 460 * x, 905 + i * 260); ctx.stroke(); ctx.shadowBlur = 0; } });
  }
  // 4 — Le dio pan caliente, agua y lo dejó dormir. (entra el dorado: el cuidado de Dios)
  function scene4(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { bg(ctx, t, { floor: false, warm: true });
        [['pan', 'PAN CALIENTE'], ['jarra', 'AGUA']].forEach(([k, w], i) => { const a = pop(st, 0.1 + i * 0.6); const x = 330 + i * 420;
          glow(ctx, x, 980, 200, GOLDRGB, 0.3 * a); icon3(ctx, k, x, 1000, 1.3, clamp(a), GOLDRGB, t); small(ctx, w, x, 1170, clamp(a), `rgba(${GOLDRGB},0.95)`); }); }],
      [0.55, (ctx, t, st, d) => { bg(ctx, t, { warm: true }); spot(ctx, 540, 0.8, GOLDRGB, 230);
        lying(ctx, 600, FLOOR - 40, 1.0, { glow: 22 }); zzz(ctx, 470, FLOOR - 120, t, 1); pill(ctx, 'DESCANSO', 540, 1000, pop(st, 0.2), true); }],
    ]);
  }
  // 5 — Con esas fuerzas caminó 40 días y 40 noches.
  function scene5(ctx, t, lt, D) {
    bg(ctx, t, { warm: true }); const k = sm(lt, 0.2, D - 0.3);
    icon3(ctx, 'bateria', 540, 820, 1.4, 1, GOLDRGB, 0.1 + 0.9 * k);
    const n = Math.max(1, Math.round(40 * k)); big(ctx, 'DÍA ' + n, 540, 1030, 96, 1); small(ctx, 'DE 40', 540, 1090, 1, `rgba(${GOLDRGB},0.95)`);
    ink(ctx, 0.5, '255,255,255', 4); ctx.setLineDash([16, 18]); ctx.beginPath(); ctx.moveTo(140, FLOOR - 10); ctx.lineTo(940, FLOOR - 10); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0;
    pawn(ctx, { x: lerp(200, 860, k), y: FLOOR, s: 0.95, gold: 1, arms: [0.25 * Math.sin(t * 8), -0.25 * Math.sin(t * 8)] });
  }
  // 6 — 1 Reyes 19:7: Levántate y come, porque largo camino te resta.
  function scene6(ctx, t, lt, D) {
    bg(ctx, t, { floor: false, warm: true });
    pill(ctx, '1 REYES 19:7', 540, 760, pop(lt, 0.2));
    icon3(ctx, 'camino', 540, 1450, 1, 0.9, undefined, sm(lt, 0.3, D * 0.6));
    glow(ctx, 540, 930, 260, GOLDRGB, 0.5 * sm(lt, 1, D * 0.7)); ctx.save(); ctx.globalAlpha = sm(lt, 1, D * 0.7); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(540, 930, 14, 0, TAU); ctx.fill(); ctx.restore();
    pawn(ctx, { x: 540, y: 1440, s: 0.9, arms: [lerp(2.9, 0.2, sm(lt, 0.6, 1.4)), lerp(2.9, 0.2, sm(lt, 0.6, 1.4))] });
    small(ctx, 'LARGO CAMINO TE RESTA', 540, 1540, sm(lt, D * 0.5, D * 0.7), `rgba(${GOLDRGB},0.95)`);
  }
  // 7 — Si hoy estás agotado, descansar también es parte del plan de Dios.
  function scene7(ctx, t, lt, D) {
    bg(ctx, t, { warm: true }); spot(ctx, 540, 0.7, GOLDRGB, 200);
    lying(ctx, 600, FLOOR - 40, 1.0, { glow: 18 }); zzz(ctx, 470, FLOOR - 120, t, 0.8);
    icon3(ctx, 'bateria', 540, 1130, 0.9, 1, GOLDRGB, 0.2 + 0.8 * sm(lt, 0.3, D - 0.2));
    pill(ctx, 'DESCANSAR', 540, 800, pop(lt, 0.3)); small(ctx, 'TAMBIÉN ES PARTE DEL PLAN', 540, 890, sm(lt, 0.8, 1.2), `rgba(${GOLDRGB},0.95)`);
  }
  // 8 — Todavía te queda camino por recorrer.
  function scene8(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1200, lerp(1.0, 1.06, lt / D), () => {
      bg(ctx, t, { floor: false, warm: true });
      icon3(ctx, 'camino', 540, 1450, 1, 0.9, GOLDRGB, 1);
      glow(ctx, 540, 930, 320, GOLDRGB, 0.55);
      pawn(ctx, { x: 540, y: 1440, s: 1.0, gold: 1 });
      pill(ctx, 'TODAVÍA HAY CAMINO', 540, 800, pop(lt, 0.5), true);
    });
  }

  // ---------- portada ----------
  function cover(ctx) {
    bg(ctx, 0.5); spot(ctx, 600, 0.45);
    icon3(ctx, 'arbol', 700, FLOOR, 1.5, 0.75); ctx.save(); ctx.translate(560, FLOOR); ctx.scale(1, 0.78); pawn(ctx, { x: 0, y: 0, s: 1.05, dim: 0.3 }); ctx.restore();
    pill(ctx, 'ELÍAS', 540, 420, 1);
    big(ctx, 'Le dijo a Dios:', 540, 620, 104, 1, '#FFFFFF', 'Inter', 800);
    big(ctx, '«basta ya»', 540, 780, 150, 1, GOLD, 'SerifI', 400);
  }

  // ---------- subtítulo arriba (estilo de la referencia) ----------
  function captions(ctx, t) {
    const line = S.subtitles.find((l) => t >= l.t - 0.05 && t < l.end); if (!line) return;
    const y = 390, sp = 16;
    ctx.save(); ctx.textBaseline = 'alphabetic';
    const fontOf = (w) => w.key ? '400 66px SerifI, serif' : '700 54px Inter, Arial';
    const ws = line.words.map((w) => { ctx.font = fontOf(w); return ctx.measureText(w.w).width; });
    const total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    let x = (W - total) / 2;
    line.words.forEach((w, i) => { const a = clamp((t - w.t + 0.05) / 0.12); if (a > 0) { ctx.globalAlpha = a; ctx.font = fontOf(w); ctx.fillStyle = '#FFFFFF'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 12; ctx.fillText(w.w, x, y + (1 - a) * 8); } x += ws[i] + sp; });
    ctx.restore();
  }

  const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
  Studio.film({
    draw(ctx, t) {
      ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.setLineDash([]);
      frame(ctx, t); ctx.restore();
    },
    post: { paper: 0, vignette: 0.55, grain: 0.035 },
  });
  function frame(ctx, t) {
    {
      if (t < COVER) { cover(ctx); return; }
      const i = SEG.findIndex((s, k) => t < s[1] || k === SEG.length - 1);
      ctx.save(); SCENES[i](ctx, t, t - SEG[i][0], SEG[i][1] - SEG[i][0]); ctx.restore();
      const into = t - SEG[i][0], out = SEG[i][1] - t;
      const f = Math.max(i > 0 ? 1 - clamp(into / 0.18) : 0, i < SEG.length - 1 ? 1 - clamp(out / 0.18) : 0);
      if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
      if (t < COVER + 0.22) { ctx.save(); ctx.globalAlpha = 1 - (t - COVER) / 0.22; cover(ctx); ctx.restore(); }
      captions(ctx, t);
    }
  }
})();
