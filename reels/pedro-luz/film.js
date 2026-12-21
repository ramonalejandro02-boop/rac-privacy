// "Lo negó 3 veces" — estilo LUZ MINIMALISTA (base: jose-luz).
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
  function tears(ctx, x, y, t, a) { for (let i = 0; i < 2; i++) { const k = ((t * 0.9 + i * 0.5) % 1); ctx.save(); ctx.globalAlpha = a * (1 - k); ink(ctx, 1, '255,255,255', 3); ctx.beginPath(); const yy = y + k * 60, xx = x + (i ? 12 : -12); ctx.moveTo(xx, yy - 8); ctx.quadraticCurveTo(xx + 6, yy, xx, yy + 5); ctx.quadraticCurveTo(xx - 6, yy, xx, yy - 8); ctx.fill(); ctx.restore(); } }

  // ---------- escenas ----------
  // 1 — ¿Sabías que Pedro negó a Jesús tres veces, la misma noche que prometió no fallarle?
  function scene1(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => zoomAt(ctx, 540, 1200, lerp(1, 1.08, st / d), () => { bg(ctx, t); spot(ctx, 540, sm(st, 0, 0.4)); pawn(ctx, { x: 540, y: FLOOR, s: 1.25, alpha: sm(st, 0.1, 0.5) }); pill(ctx, 'PEDRO', 540, 760, pop(st, 0.4)); })],
      [0.38, (ctx, t, st, d) => { bg(ctx, t, { floor: false });
        panel(ctx, 250, 700, 580, 150, sm(st, 0, 0.2)); small(ctx, 'SU PROMESA', 540, 750, sm(st, 0, 0.2)); big(ctx, '«Nunca te negaré»', 540, 815, 46, sm(st, 0.1, 0.3), '#FFFFFF', 'SerifI', 400);
        [0, 1, 2].forEach((i) => { const a = sm(st, 0.6 + i * 0.45, 0.8 + i * 0.45); ctx.save(); ctx.globalAlpha = a; panel(ctx, 230 + i * 220, 980, 180, 180, 1); ctx.restore(); icon2(ctx, 'x', 320 + i * 220, 1070, 1.1, a); small(ctx, 'NEGACIÓN ' + (i + 1), 320 + i * 220, 1210, a, undefined, 18); });
        icon2(ctx, 'luna', 860, 520, 0.7, 0.5); }],
    ]);
  }
  // 2 — Cantó el gallo, Jesús lo miró, y Pedro salió a llorar amargamente.
  function scene2(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { bg(ctx, t, { floor: false }); icon2(ctx, 'sonido', 600, 1000, 2.2, 1, undefined, sm(st, 0, 0.9));
        big(ctx, 'QUIQUIRIQUÍ', 540, 1280, 54, sm(st, 0.2, 0.5) * 0.8); small(ctx, 'AMANECE', 540, 1340, sm(st, 0.4, 0.7)); }],
      [0.35, (ctx, t, st, d) => { bg(ctx, t); spot(ctx, 330, 0.7); spot(ctx, 760, 0.5);
        pawn(ctx, { x: 330, y: FLOOR, s: 1.05, dim: 0.2 }); pawn(ctx, { x: 760, y: FLOOR, s: 1.0, dim: 0.35 });
        ctx.save(); ctx.globalAlpha = sm(st, 0.2, 0.6) * 0.6; ctx.setLineDash([6, 12]); ink(ctx, 0.7, '255,255,255', 3); ctx.beginPath(); ctx.moveTo(740, FLOOR - 128); ctx.lineTo(360, FLOOR - 128); ctx.stroke(); ctx.restore();
        small(ctx, 'JESÚS LO MIRÓ', 545, FLOOR - 170, sm(st, 0.3, 0.6)); }],
      [0.65, (ctx, t, st, d) => zoomAt(ctx, 540, 1300, lerp(1.05, 1.15, st / d), () => { bg(ctx, t); spot(ctx, 540, 0.4);
        ctx.save(); ctx.translate(540, FLOOR); ctx.rotate(0.0); pawn(ctx, { x: 0, y: 0, s: 1.1, dim: 0.5 }); ctx.restore();
        tears(ctx, 540, FLOOR - 140, t, 0.9); pill(ctx, 'LLORÓ AMARGAMENTE', 540, 1060, pop(st, 0.3)); })],
    ]);
  }
  // 3 — Pensó que todo había terminado para él.
  function scene3(ctx, t, lt, D) {
    bg(ctx, t); const off = sm(lt, 0.5, D - 0.4);
    spot(ctx, 540, 0.6 * (1 - off)); pawn(ctx, { x: 540, y: FLOOR, s: 1.0, dim: 0.5 + 0.4 * off });
    pill(ctx, 'SE ACABÓ', 540, 1080, pop(lt, 0.2) * (1 - off * 0.6));
    ctx.save(); ink(ctx, 0.25 + 0.4 * off, '255,255,255', 4); ctx.beginPath(); ctx.moveTo(160, 820); for (let i = 0; i <= 30; i++) { const u = i / 30; ctx.lineTo(160 + u * 760, 820 + u * u * 220 + Math.sin(u * 20) * 10); } ctx.stroke(); ctx.restore();
  }
  // 4 — Jesús lo buscó junto al fuego y le preguntó tres veces: ¿me amas? (aquí entra el dorado)
  function scene4(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { bg(ctx, t, { warm: true }); const fx = 540;
        glow(ctx, fx, FLOOR - 40, 300, GOLDRGB, 0.35 + 0.08 * Math.sin(t * 7)); icon2(ctx, 'fuego', fx, FLOOR - 60, 1.0, 1, GOLDRGB, t);
        pawn(ctx, { x: 300, y: FLOOR, s: 1.05, dim: 0.2 }); pawn(ctx, { x: lerp(1100, 780, sm(st, 0.1, 1.4)), y: FLOOR, s: 1.12, gold: 1 });
        small(ctx, 'JUNTO AL FUEGO', 540, 1180, sm(st, 0.4, 0.8), `rgba(${GOLDRGB},0.9)`); }],
      [0.4, (ctx, t, st, d) => { bg(ctx, t, { warm: true }); glow(ctx, 540, FLOOR - 40, 260, GOLDRGB, 0.3); icon2(ctx, 'fuego', 540, FLOOR - 60, 0.8, 0.9, GOLDRGB, t);
        pawn(ctx, { x: 330, y: FLOOR, s: 1.05, dim: 0.15 }); pawn(ctx, { x: 760, y: FLOOR, s: 1.12, gold: 1 });
        const n = Math.min(3, 1 + Math.floor(st / (d / 3)));
        pill(ctx, '¿ME AMAS?', 760, 1060 - (n - 1) * 0, 1, true, 30); small(ctx, n + ' / 3', 760, 1140, 1, `rgba(${GOLDRGB},0.95)`, 26); }],
    ]);
  }
  // 5 — Una pregunta por cada caída: las tres X se vuelven tres checks dorados; le devuelve su propósito.
  function scene5(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { bg(ctx, t, { floor: false });
        [0, 1, 2].forEach((i) => { const k = sm(st, 0.3 + i * 0.5, 0.6 + i * 0.5); panel(ctx, 230 + i * 220, 900, 180, 180, 1); icon2(ctx, 'x', 320 + i * 220, 990, 1.1, 1 - k); icon2(ctx, 'check', 320 + i * 220, 990, 1.2, k, GOLDRGB); if (k > 0.5) glow(ctx, 320 + i * 220, 990, 120, GOLDRGB, 0.3); small(ctx, k > 0.5 ? '¿ME AMAS?' : 'NEGACIÓN ' + (i + 1), 320 + i * 220, 1130, 1, k > 0.5 ? `rgba(${GOLDRGB},0.95)` : undefined, 18); }); }],
      [0.6, (ctx, t, st, d) => { bg(ctx, t, { warm: true }); spot(ctx, 540, 1, GOLDRGB, 190); pawn(ctx, { x: 540, y: FLOOR, s: 1.15, gold: 1, arms: [lerp(2.8, 0.45, sm(st, 0.2, 0.8)), lerp(2.8, 0.45, sm(st, 0.2, 0.8))] });
        pill(ctx, 'PROPÓSITO', 540, 1060, pop(st, 0.3), true); }],
    ]);
  }
  // 6 — Semanas después, Pedro predicó y tres mil personas creyeron.
  function scene6(ctx, t, lt, D) {
    bg(ctx, t, { warm: true }); spot(ctx, 540, 0.9, GOLDRGB, 160, FLOOR - 900);
    const lit = sm(lt, 0.6, D - 0.5);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { const idx = r * 8 + c, on = idx / 32 < lit; pawn(ctx, { x: 180 + c * 95 + (r % 2) * 40, y: 1180 + r * 70, s: 0.42, dim: on ? 0 : 0.8, glow: on ? 16 : 4, gold: on && idx % 7 === 0 ? 1 : 0 }); }
    pawn(ctx, { x: 540, y: 1040, s: 0.9, gold: 1, arms: [0.5, 2.6] });
    big(ctx, ((n) => n >= 1000 ? Math.floor(n / 1000) + ',' + String(n % 1000).padStart(3, '0') : String(n))(Math.round(3000 * lit)), 540, 780, 130, sm(lt, 0.2, 0.5)); small(ctx, 'PERSONAS CREYERON', 540, 840, sm(lt, 0.3, 0.6));
  }
  // 7 — Lamentaciones 3:22-23: nuevas son cada mañana.
  function scene7(ctx, t, lt, D) {
    bg(ctx, t, { floor: false, warm: true });
    pill(ctx, 'LAMENTACIONES 3:22-23', 540, 760, pop(lt, 0.2));
    const up = sm(lt, 0.4, D - 1.0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1200); ctx.clip(); icon2(ctx, 'sol', 540, 1200 + (1 - up) * 90, 1.6, 1, GOLDRGB, up); ctx.restore();
    ink(ctx, 0.9, '255,255,255', 5); ctx.beginPath(); ctx.moveTo(200, 1200); ctx.lineTo(880, 1200); ctx.stroke(); ctx.shadowBlur = 0;
    glow(ctx, 540, 1180, 360, GOLDRGB, 0.35 * up);
    const day = 1 + Math.floor(sm(lt, 0.8, D - 0.3) * 6); const names = ['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO', 'DOMINGO'];
    panel(ctx, 350, 1300, 380, 150, 1); small(ctx, 'NUEVAS CADA MAÑANA', 540, 1345, 1, `rgba(${GOLDRGB},0.95)`, 18); big(ctx, names[day - 1], 540, 1420, 50);
  }
  // 8 — Tu caída no cancela tu llamado.
  function scene8(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1200, lerp(1.0, 1.06, lt / D), () => {
      bg(ctx, t, { warm: true }); spot(ctx, 540, 0.95, GOLDRGB, 220, FLOOR - 900);
      pawn(ctx, { x: 540, y: FLOOR, s: 1.25, gold: 1 });
      ctx.save(); ctx.globalAlpha = 0.55; icon2(ctx, 'x', 330, 1180, 0.8, 0.5); ctx.restore();
      ink(ctx, 0.7, '255,255,255', 4); ctx.beginPath(); ctx.moveTo(280, 1180); ctx.lineTo(380, 1180); ctx.stroke(); ctx.shadowBlur = 0;
      small(ctx, 'TU CAÍDA', 330, 1260, sm(lt, 0.2, 0.5));
      pill(ctx, 'TU LLAMADO', 540, 1020, pop(lt, 0.6), true);
    });
  }

  // ---------- portada ----------
  function cover(ctx) {
    bg(ctx, 0.5); spot(ctx, 540, 0.9, GOLDRGB, 190);
    pawn(ctx, { x: 540, y: FLOOR, s: 1.2, gold: 1 });
    [0, 1, 2].forEach((i) => icon2(ctx, 'x', 330 + i * 210, 1040, 0.9, 0.7));
    pill(ctx, 'PEDRO', 540, 420, 1);
    big(ctx, 'Lo negó 3 veces', 540, 610, 112, 1, '#FFFFFF', 'Inter', 800);
    big(ctx, 'y Jesús volvió', 540, 760, 128, 1, GOLD, 'SerifI', 400);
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
