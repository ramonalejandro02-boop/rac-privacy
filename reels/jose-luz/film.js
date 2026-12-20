// "Del pozo al palacio" — estilo LUZ MINIMALISTA: fondo negro, figuritas blancas que brillan, focos de luz,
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

  // ---------- escenas ----------
  // 1 — ¿Sabías que José pasó 13 años entre un pozo y una cárcel antes del palacio?
  function scene1(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => zoomAt(ctx, 540, 1200, lerp(1, 1.08, st / d), () => { bg(ctx, t); spot(ctx, 540, sm(st, 0, 0.4)); pawn(ctx, { x: 540, y: FLOOR, s: 1.25, alpha: sm(st, 0.1, 0.5) }); pill(ctx, 'JOSÉ', 540, 760, pop(st, 0.4)); })],
      [0.42, (ctx, t, st, d) => { bg(ctx, t, { floor: false });
        small(ctx, 'AÑOS', 540, 700, sm(st, 0, 0.3)); big(ctx, String(Math.round(13 * sm(st, 0.1, d * 0.7))), 540, 840, 150, sm(st, 0, 0.3));
        [['pozo', 220], ['cadenas', 420], ['carcel', 640], ['corona', 860]].forEach(([k, x], i) => { const a = sm(st, 0.2 + i * 0.35, 0.45 + i * 0.35); icon(ctx, k, x, 1100, 0.95, a, i === 3 ? GOLDRGB : '255,255,255'); if (i < 3) { ctx.save(); ctx.globalAlpha = a * 0.5; ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(x + 110, 1100, 4, 0, TAU); ctx.fill(); ctx.restore(); } });
        small(ctx, 'POZO', 220, 1230, sm(st, 0.3, 0.5), undefined, 20); small(ctx, 'ESCLAVO', 420, 1230, sm(st, 0.65, 0.85), undefined, 20); small(ctx, 'CÁRCEL', 640, 1230, sm(st, 1.0, 1.2), undefined, 20); small(ctx, 'PALACIO', 860, 1230, sm(st, 1.35, 1.55), `rgba(${GOLDRGB},0.9)`, 20); }],
    ]);
  }
  // 2 — Sus hermanos lo vendieron por 20 piezas de plata. Tenía 17 años.
  function scene2(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { bg(ctx, t); spot(ctx, 540, 1);
        for (let i = 0; i < 10; i++) { const side = i < 5 ? -1 : 1, k = i % 5, x = 540 + side * (170 + k * 72) + side * sm(st, 0.6, 1.6) * 40; pawn(ctx, { x, y: FLOOR - 30 - (k % 2) * 16, s: 0.62, dim: 0.75, glow: 10 }); }
        pawn(ctx, { x: 540, y: FLOOR, s: 1.0 }); pill(ctx, 'SUS HERMANOS', 540, 980, pop(st, 0.3)); }],
      [0.36, (ctx, t, st, d) => { bg(ctx, t, { floor: false });
        const n = Math.min(20, Math.floor(sm(st, 0.1, d * 0.8) * 20 + 0.001));
        for (let i = 0; i < n; i++) icon(ctx, 'moneda', 540 + (i % 2 ? 6 : -6), 1240 - i * 18, 1, 0.9);
        big(ctx, String(n), 540, 820, 150); small(ctx, 'PIEZAS DE PLATA', 540, 880, 1); }],
      [0.7, (ctx, t, st, d) => zoomAt(ctx, 540, 1100, lerp(1, 1.1, st / d), () => { bg(ctx, t, { floor: false });
        icon(ctx, 'pozo', 540, 1200, 2.2, 1);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1112); ctx.clip(); pawn(ctx, { x: 540, y: lerp(1060, 1260, sm(st, 0.1, 1.0)), s: 0.9 }); ctx.restore();
        pill(ctx, '17 AÑOS', 540, 860, pop(st, 0.3)); })],
    ]);
  }
  // 3 — Hizo lo correcto, y aun así lo acusaron y lo encerraron.
  function scene3(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { bg(ctx, t, { floor: false }); panel(ctx, 230, 860, 620, 330, sm(st, 0, 0.25));
        small(ctx, 'HIZO LO CORRECTO', 540, 920, sm(st, 0.1, 0.3), 'rgba(255,255,255,0.85)');
        ['TRABAJÓ CON FIDELIDAD', 'DIJO QUE NO AL PECADO', 'FUE HONESTO'].forEach((s, i) => { const a = sm(st, 0.3 + i * 0.3, 0.5 + i * 0.3); ctx.save(); ctx.globalAlpha = a; ctx.font = '700 28px Inter, Arial'; ctx.fillStyle = '#EEE'; ctx.fillText(s, 290, 1000 + i * 62); ink(ctx, a, '255,255,255', 4); ctx.beginPath(); ctx.roundRect(762, 978 + i * 62, 30, 30, 6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(768, 994 + i * 62); ctx.lineTo(776, 1002 + i * 62); ctx.lineTo(788, 984 + i * 62); ctx.stroke(); ctx.restore(); }); }],
      [0.5, (ctx, t, st, d) => { bg(ctx, t); spot(ctx, 540, 0.8); pawn(ctx, { x: 540, y: FLOOR, s: 1.1, dim: sm(st, 0.6, 1.4) * 0.4 });
        const by = lerp(-600, 0, ease.outQuad(clamp(st / 0.45)));
        ctx.save(); ctx.translate(0, by); ink(ctx, 0.95, '255,255,255', 9); ctx.beginPath(); ctx.moveTo(300, 1000); ctx.lineTo(780, 1000); ctx.stroke(); for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(320 + i * 88, 1000); ctx.lineTo(320 + i * 88, FLOOR); ctx.stroke(); } ctx.restore();
        pill(ctx, 'ACUSADO', 540, 900, pop(st, 0.6)); }],
    ]);
  }
  // 4 — Ayudó a otro a salir, y ese hombre se olvidó de él por dos años.
  function scene4(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { bg(ctx, t); spot(ctx, 420, 0.7); spot(ctx, 660, 0.7 * (1 - sm(st, 0.8, 1.6)));
        pawn(ctx, { x: 420, y: FLOOR, s: 1.0 }); pawn(ctx, { x: lerp(660, 1150, sm(st, 0.8, 2.4)), y: FLOOR, s: 0.95, dim: 0.35 });
        icon(ctx, 'puerta', 900, FLOOR - 92, 1.0, 0.8); pill(ctx, 'LIBRE', lerp(660, 1150, sm(st, 0.8, 2.4)), 1180, pop(st, 0.4) * (1 - sm(st, 1.8, 2.2)), false, 22); }],
      [0.5, (ctx, t, st, d) => { bg(ctx, t); const fl = 0.35 + 0.15 * Math.sin(t * 9) * (U.hash(Math.floor(t * 8), 9) > 0.7 ? 1 : 0); spot(ctx, 540, fl);
        pawn(ctx, { x: 540, y: FLOOR, s: 1.0, dim: 0.45 });
        panel(ctx, 380, 760, 320, 250, 1); ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(380, 760, 320, 50); ctx.restore(); small(ctx, 'DÍAS', 540, 795, 1, '#0A0A0A', 22);
        big(ctx, String(Math.max(1, Math.round(730 * sm(st, 0.05, d * 0.85)))), 540, 950, 110);
        pill(ctx, 'OLVIDADO', 540, 1120, pop(st, 0.5)); }],
    ]);
  }
  // 5 — Pero Dios nunca lo olvidó. En un solo día, de la cárcel al palacio. (el ÚNICO dorado)
  function scene5(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { bg(ctx, t, { warm: true }); const g = sm(st, 0.2, 1.0); spot(ctx, 540, 0.3 + 0.9 * g, GOLDRGB, 190); glow(ctx, 540, 1250, 420, GOLDRGB, 0.3 * g);
        pawn(ctx, { x: 540, y: FLOOR, s: 1.15, gold: g > 0.5 ? 1 : 0, dim: 0.45 * (1 - g), arms: g > 0.8 ? [lerp(2.8, 0.4, sm(st, 1.2, 1.8)), lerp(2.8, 0.4, sm(st, 1.2, 1.8))] : null }); }],
      [0.42, (ctx, t, st, d) => { bg(ctx, t, { warm: true }); icon(ctx, 'puerta', 300, 1100, 1.2, 0.85); icon(ctx, 'candado', 300, 1100, 0.8, 1, GOLDRGB, sm(st, 0.1, 0.5));
        ink(ctx, 0.9, GOLDRGB, 6); ctx.save(); ctx.beginPath(); const steps = 5; let x = 420, y = FLOOR; ctx.moveTo(x, y); for (let i = 0; i < steps; i++) { y -= 80; ctx.lineTo(x, y); x += 100; ctx.lineTo(x, y); } ctx.stroke(); ctx.restore();
        const k = sm(st, 0.4, d - 0.3), sx = 470 + k * 500, sy = FLOOR - Math.min(5, Math.floor(k * 5 + 0.6)) * 80;
        spot(ctx, 900, k, GOLDRGB, 150, 200); pawn(ctx, { x: sx, y: sy, s: 0.9, gold: 1 });
        icon(ctx, 'corona', 900, FLOOR - 560, 0.9, sm(st, d - 0.9, d - 0.4), GOLDRGB); pill(ctx, 'PALACIO', 900, FLOOR - 680, pop(st, d - 0.8), true); }],
    ]);
  }
  // 6 — Génesis 50:20: lo que ellos pensaron para mal / lo que Dios encaminó a bien.
  function scene6(ctx, t, lt, D) {
    bg(ctx, t, { floor: false });
    pill(ctx, 'GÉNESIS 50:20', 540, 780, pop(lt, 0.2));
    const pa = sm(lt, 0.3, 0.8); panel(ctx, 110, 860, 420, 420, pa); panel(ctx, 550, 860, 420, 420, pa);
    small(ctx, 'ELLOS', 320, 1330, pa); small(ctx, 'DIOS', 760, 1330, pa, `rgba(${GOLDRGB},0.95)`);
    const k1 = sm(lt, 0.6, 2.6); ink(ctx, 0.8, '255,255,255', 5); ctx.save(); ctx.beginPath(); for (let i = 0; i <= 40 * k1; i++) { const u = i / 40, x = 150 + u * 340, y = 920 + u * 300 + Math.sin(u * 14) * 24; ctx[i ? 'lineTo' : 'moveTo'](x, y); } ctx.stroke(); ctx.restore();
    const k2 = sm(lt, 2.0, D - 0.6); ink(ctx, 1, GOLDRGB, 7); ctx.save(); ctx.beginPath(); let ex = 590, ey = 1220; for (let i = 0; i <= 60 * k2; i++) { const u = i / 60; ex = 590 + u * 340; ey = 1220 - Math.pow(u, 1.8) * 300 + (u < 0.15 ? Math.sin(u * 40) * 8 : 0); ctx[i ? 'lineTo' : 'moveTo'](ex, ey); } ctx.stroke(); ctx.restore();
    if (k2 > 0.05) glow(ctx, ex, ey, 120, GOLDRGB, 0.5);
  }
  // 7 — Si hoy estás en tu pozo: tu proceso no es tu final.
  function scene7(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => zoomAt(ctx, 540, 1100, lerp(1.1, 1, st / d), () => { bg(ctx, t, { floor: false }); icon(ctx, 'pozo', 540, 1200, 2.2, 1);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1112); ctx.clip(); pawn(ctx, { x: 540, y: 1205, s: 0.9 }); ctx.restore();
        glow(ctx, 540, 1000, 260, '255,255,255', 0.15 + 0.1 * Math.sin(t * 2)); pill(ctx, 'TU POZO', 540, 860, pop(st, 0.2)); })],
      [0.45, (ctx, t, st, d) => { bg(ctx, t, { floor: false });
        const k = sm(st, 0.2, d - 0.4); ctx.save(); ink(ctx, 0.9, '255,255,255', 5); ctx.beginPath(); ctx.moveTo(200, 1100); ctx.lineTo(200 + 300 * clamp(k * 2), 1100); ctx.stroke(); ctx.setLineDash([12, 14]); ctx.beginPath(); ctx.moveTo(500, 1100); ctx.lineTo(500 + 380 * clamp(k * 2 - 1), 1100); ctx.stroke(); ctx.restore();
        ctx.save(); ink(ctx, 1); ctx.beginPath(); ctx.arc(200, 1100, 12, 0, TAU); ctx.fill(); ctx.restore(); small(ctx, 'TU PROCESO', 260, 1170, sm(st, 0.1, 0.4));
        if (k > 0.98) { glow(ctx, 880, 1100, 160, GOLDRGB, 0.6); } ctx.save(); ink(ctx, sm(st, d * 0.7, d - 0.2), GOLDRGB); ctx.beginPath(); ctx.arc(880, 1100, 14, 0, TAU); ctx.fill(); ctx.restore(); small(ctx, 'TU FINAL', 860, 1170, sm(st, d * 0.7, d - 0.2), `rgba(${GOLDRGB},0.95)`);
        pawn(ctx, { x: 200 + 300 * clamp(k * 2), y: 1080, s: 0.6 }); }],
    ]);
  }
  // 8 — Dios sigue escribiendo tu historia.
  function scene8(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1150, lerp(1.0, 1.06, lt / D), () => {
      bg(ctx, t, { warm: true }); spot(ctx, 540, 0.9, GOLDRGB, 230, FLOOR - 900);
      icon(ctx, 'libro', 540, FLOOR - 70, 1.5, 0.9);
      ctx.save(); ink(ctx, 0.85, GOLDRGB, 4); for (let i = 0; i < 4; i++) { const k = sm(lt, 0.3 + i * 0.35, 0.7 + i * 0.35); ctx.beginPath(); ctx.moveTo(340, FLOOR - 140 + i * 34); ctx.lineTo(340 + 160 * k, FLOOR - 140 + i * 34); ctx.stroke(); ctx.beginPath(); ctx.moveTo(580, FLOOR - 140 + i * 34); ctx.lineTo(580 + 160 * sm(lt, 0.5 + i * 0.35, 0.9 + i * 0.35), FLOOR - 140 + i * 34); ctx.stroke(); } ctx.restore();
      pawn(ctx, { x: 540, y: FLOOR - 160, s: 1.05, gold: 1, arms: [0.4, 0.4] });
      pill(ctx, 'TU HISTORIA', 540, 920, pop(lt, 0.6), true);
    });
  }

  // ---------- portada ----------
  function cover(ctx) {
    bg(ctx, 0.5, { floor: false }); icon(ctx, 'pozo', 540, 1260, 2.2, 0.9);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1172); ctx.clip(); pawn(ctx, { x: 540, y: 1300, s: 0.9 }); ctx.restore();
    glow(ctx, 540, 1080, 300, GOLDRGB, 0.25);
    pill(ctx, '13 AÑOS', 540, 420, 1);
    big(ctx, 'Del pozo', 540, 640, 150, 1, '#FFFFFF', 'Inter', 800);
    big(ctx, 'al palacio', 540, 800, 160, 1, GOLD, 'SerifI', 400);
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
