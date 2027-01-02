// "Esperabas a papá" — estilo CINE ÍNTIMO: problemas reales de gente común, luz práctica (lámpara, celular,
// velas), lluvia en la ventana, bokeh, cámara que se acerca despacio, fundidos lentos entre escenas, títulos en
// Playfair itálica que pasan de desenfocados a nítidos, y subtítulos sobrios con las palabras clave en dorado.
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

  // ---------- CINE ÍNTIMO: luz práctica, lluvia, bokeh, fundidos lentos ----------
  const fig = (ctx, top = '#2C3649', bot = '#0E121A') => { const g = ctx.createLinearGradient(0, -340, 0, 0); g.addColorStop(0, top); g.addColorStop(1, bot); return g; };
  function who(ctx, o, rimCol, cols) { const r0 = RIM, i0 = INKX; RIM = rimCol || [255, 190, 120]; INKX = fig(ctx, ...(cols || [])); person(ctx, o); RIM = r0; INKX = i0; }
  function glow(ctx, x, y, r, col, a) { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgb(col, a)); g.addColorStop(0.4, rgb(col, a * 0.35)); g.addColorStop(1, rgb(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
  function bokeh(ctx, t, n, col, k = 1, area = [0, 0, W, H]) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const x = area[0] + ((U.hash(i, 201) * area[2] + t * (8 + 14 * U.hash(i, 202))) % area[2]), y = area[1] + U.hash(i, 203) * area[3] + 20 * Math.sin(t * 0.4 + i), r = 18 + U.hash(i, 204) * 60, a = k * (0.05 + 0.1 * U.hash(i, 205)) * (0.7 + 0.3 * Math.sin(t + i));
      const c = Array.isArray(col[0]) ? col[i % col.length] : col; ctx.fillStyle = rgb(c, a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = rgb(c, a * 1.6); ctx.lineWidth = 2; ctx.stroke(); } ctx.restore(); }
  // ventana con lluvia (gotas que bajan, reflejos de ciudad desenfocada detrás)
  function rainWindow(ctx, t, x, y, w, h, o = {}) {
    const day = o.day || 0, rain = o.rain == null ? 1 : o.rain;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, rgb([lerp(10, 255, day), lerp(18, 200, day), lerp(38, 140, day)])); g.addColorStop(1, rgb([lerp(26, 255, day), lerp(34, 236, day), lerp(58, 190, day)])); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    bokeh(ctx, t * 0.3, 26, [[255, 170, 90], [120, 170, 255], [255, 120, 80]], (1 - day) * 1.6, [x, y + h * 0.35, w, h * 0.6]);
    if (day > 0) glow(ctx, x + w * 0.7, y + h * 0.75, w, [255, 210, 140], 0.7 * day);
    if (rain > 0) { ctx.strokeStyle = `rgba(200,220,255,${0.18 * rain})`; ctx.lineWidth = 2; for (let i = 0; i < 60; i++) { const xx = x + U.hash(i, 211) * w, yy = y + ((U.hash(i, 212) * h + t * 900) % h), L = 30 + 30 * U.hash(i, 213); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - 6, yy + L); ctx.stroke(); }
      for (let i = 0; i < 46; i++) { const xx = x + U.hash(i, 221) * w, sp = U.hash(i, 222), yy = y + ((U.hash(i, 223) * h + t * (20 + 120 * sp * sp)) % h), r = 3 + 7 * U.hash(i, 224); ctx.fillStyle = `rgba(160,190,230,${0.35 * rain})`; ctx.beginPath(); ctx.ellipse(xx, yy, r * 0.8, r, 0, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${0.55 * rain})`; ctx.beginPath(); ctx.arc(xx - r * 0.25, yy - r * 0.35, r * 0.28, 0, TAU); ctx.fill(); if (sp > 0.6) { ctx.strokeStyle = `rgba(170,200,240,${0.2 * rain})`; ctx.lineWidth = r * 0.5; ctx.beginPath(); ctx.moveTo(xx, yy - r); ctx.lineTo(xx, yy - r - 60 * sp); ctx.stroke(); } } }
    ctx.restore();
    ctx.strokeStyle = o.frame || '#1A1410'; ctx.lineWidth = 22; ctx.strokeRect(x, y, w, h); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h * 0.45); ctx.lineTo(x + w, y + h * 0.45); ctx.stroke();
  }
  function room(ctx, t, o = {}) {
    const warm = o.warm || 0, day = o.day || 0;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgb([lerp(16, 60, warm + day * 0.8), lerp(20, 42, warm) + day * 60, lerp(32, 30, warm) + day * 40])); g.addColorStop(1, rgb([lerp(8, 24, warm) + day * 40, lerp(10, 16, warm) + day * 30, lerp(16, 12, warm) + day * 20])); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = rgb([lerp(14, 40, warm) + day * 70, lerp(12, 26, warm) + day * 50, lerp(14, 18, warm) + day * 30]); ctx.fillRect(-300, 1380, W + 600, H); // piso
    ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(-300, 1380 + i * i * 6); ctx.lineTo(W + 300, 1380 + i * i * 6); ctx.stroke(); }
  }
  function lamp(ctx, x, y, t, k = 1) { ctx.fillStyle = '#120E0A'; ctx.fillRect(x - 4, y, 8, 160); ctx.beginPath(); ctx.ellipse(x, y + 160, 50, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(255,${200 + 10 * Math.sin(t * 7)},140,${0.9 * k})`; ctx.beginPath(); ctx.moveTo(x - 40, y); ctx.lineTo(x + 40, y); ctx.lineTo(x + 60, y - 70); ctx.lineTo(x - 60, y - 70); ctx.closePath(); ctx.fill(); glow(ctx, x, y - 30, 520, [255, 180, 100], 0.55 * k); }
  function bed(ctx, x, y, w) { ctx.fillStyle = '#1C2230'; ctx.beginPath(); ctx.roundRect(x, y - 120, w, 120, 18); ctx.fill(); ctx.fillStyle = '#2B3346'; ctx.beginPath(); ctx.roundRect(x - 10, y - 150, w + 20, 50, 24); ctx.fill(); ctx.fillStyle = '#151A24'; ctx.fillRect(x + w - 30, y - 300, 40, 300); ctx.fillStyle = '#39425A'; ctx.beginPath(); ctx.ellipse(x + w - 90, y - 160, 70, 26, 0, 0, TAU); ctx.fill(); }
  function phone(ctx, x, y, s, t, k, msg) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.25); ctx.fillStyle = '#05070A'; ctx.beginPath(); ctx.roundRect(-22 * s, -40 * s, 44 * s, 80 * s, 8 * s); ctx.fill(); ctx.fillStyle = `rgba(150,200,255,${0.9 * k})`; ctx.beginPath(); ctx.roundRect(-19 * s, -36 * s, 38 * s, 72 * s, 6 * s); ctx.fill(); ctx.restore(); glow(ctx, x, y - 20, 360 * s, [120, 170, 255], 0.5 * k); }
  function bubble(ctx, x, y, txt, k, mine) { if (k <= 0) return; const e = ease.outBack(clamp(k / 0.4)); ctx.save(); ctx.globalAlpha = clamp(k / 0.25); ctx.translate(x, y); ctx.scale(e, e); ctx.font = '700 40px Mont7, Inter, sans-serif'; const w = ctx.measureText(txt).width + 60;
    ctx.fillStyle = mine ? 'rgba(40,110,255,0.95)' : 'rgba(245,245,250,0.96)'; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.roundRect(-w / 2, -42, w, 84, 42); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = mine ? '#fff' : '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 2); ctx.restore(); }
  function table(ctx, x, y, w, t, k = 1) { ctx.fillStyle = '#2A1A10'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 24, w, 30, 8); ctx.fill(); ctx.fillStyle = '#1A100A'; ctx.fillRect(x - w / 2 + 30, y, 20, 180); ctx.fillRect(x + w / 2 - 50, y, 20, 180);
    ctx.fillStyle = 'rgba(255,245,230,0.9)'; ctx.fillRect(x - w / 2 + 10, y - 30, w - 20, 8); }
  function cup(ctx, x, y, t, steam = 1) { ctx.fillStyle = '#E9E2D6'; ctx.beginPath(); ctx.roundRect(x - 20, y - 44, 40, 44, 6); ctx.fill(); ctx.strokeStyle = '#E9E2D6'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x + 22, y - 24, 10, -1.4, 1.4); ctx.stroke();
    if (steam) { ctx.strokeStyle = `rgba(255,255,255,${0.18 * steam})`; ctx.lineWidth = 5; for (let j = 0; j < 2; j++) { ctx.beginPath(); for (let i = 0; i < 20; i++) { const yy = y - 50 - i * 6, xx = x - 6 + j * 12 + 8 * Math.sin(i * 0.5 - t * 3 + j); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } } }
  function candle(ctx, x, y, t, i = 0) { ctx.fillStyle = '#E8DCC0'; ctx.fillRect(x - 6, y - 50, 12, 50); ctx.fillStyle = `rgba(255,${200 + 30 * Math.sin(t * 9 + i)},120,0.95)`; ctx.beginPath(); ctx.ellipse(x, y - 62 + Math.sin(t * 11 + i), 6, 13, 0, 0, TAU); ctx.fill(); glow(ctx, x, y - 62, 200, [255, 170, 80], 0.45); }
  function street(ctx, t, o = {}) { const day = o.day || 0;
    const g = ctx.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, rgb([lerp(8, 90, day), lerp(12, 120, day), lerp(26, 190, day)])); g.addColorStop(1, rgb([lerp(30, 255, day), lerp(36, 190, day), lerp(60, 130, day)])); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, 1700);
    if (day > 0) glow(ctx, 540, 1250, 900, [255, 200, 120], 0.8 * day);
    ctx.fillStyle = rgb([lerp(10, 120, day), lerp(12, 84, day), lerp(20, 70, day)]); [[-200, 700, 380], [160, 820, 200], [340, 600, 220], [760, 760, 240], [980, 640, 400]].forEach(([x, y, w]) => { ctx.fillRect(x, y, w, 1400 - y); });
    for (let i = 0; i < 40; i++) { const x = U.hash(i, 231) * W, y = 650 + U.hash(i, 232) * 650; ctx.fillStyle = `rgba(255,200,120,${(1 - day) * (0.25 + 0.5 * U.hash(i, 233))})`; ctx.fillRect(x, y, 14, 20); }
    ctx.fillStyle = rgb([lerp(14, 70, day), lerp(16, 60, day), lerp(22, 60, day)]); ctx.fillRect(-300, 1400, W + 600, H);
    // reflejos mojados
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const x = U.hash(i, 241) * W, c = day > 0.5 ? [255, 190, 110] : (i % 2 ? [255, 170, 90] : [120, 160, 255]); const gg = ctx.createLinearGradient(0, 1400, 0, 1900); gg.addColorStop(0, rgb(c, 0.22)); gg.addColorStop(1, rgb(c, 0)); ctx.fillStyle = gg; ctx.fillRect(x - 6 + 3 * Math.sin(t * 2 + i), 1400, 12 + 8 * U.hash(i, 242), 500); } ctx.restore();
    [[120, 1400], [960, 1400]].forEach(([x, y]) => { ctx.fillStyle = '#07090D'; ctx.fillRect(x - 6, y - 560, 12, 560); ctx.fillRect(x - 6, y - 560, x < 540 ? 70 : -70, 10); const lx = x + (x < 540 ? 64 : -64); glow(ctx, lx, y - 540, 420, [255, 190, 110], 0.6 * (1 - day)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const cg = ctx.createLinearGradient(0, y - 540, 0, y); cg.addColorStop(0, `rgba(255,200,130,${0.18 * (1 - day)})`); cg.addColorStop(1, 'rgba(255,200,130,0)'); ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(lx - 20, y - 540); ctx.lineTo(lx + 20, y - 540); ctx.lineTo(lx + 160, y); ctx.lineTo(lx - 160, y); ctx.closePath(); ctx.fill(); ctx.restore(); });
    if (o.rain) { ctx.strokeStyle = 'rgba(190,210,255,0.22)'; ctx.lineWidth = 2; for (let i = 0; i < 140; i++) { const x = U.hash(i, 251) * (W + 200) - 100, y = ((U.hash(i, 252) * 2000 + t * 1500) % 2000) - 100; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 40); ctx.stroke(); } }
  }
  function umbrella(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#0B0E14'; ctx.beginPath(); ctx.moveTo(-130, 0); ctx.quadraticCurveTo(0, -140, 130, 0); for (let i = 4; i >= 0; i--) ctx.quadraticCurveTo(-130 + (i + 0.5) * 52, -20, -130 + i * 52, 0); ctx.fill(); ctx.strokeStyle = 'rgba(255,190,120,0.55)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-130, 0); ctx.quadraticCurveTo(0, -140, 130, 0); ctx.stroke(); ctx.strokeStyle = '#0B0E14'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(0, 160); ctx.stroke(); ctx.restore(); }
  // corazón roto que se repara con oro (kintsugi)
  function heart(ctx, x, y, s, t, mend, k = 1) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.translate(x, y); ctx.scale(s, s);
    const path = () => { ctx.beginPath(); ctx.moveTo(0, 60); ctx.bezierCurveTo(-140, -30, -90, -150, 0, -80); ctx.bezierCurveTo(90, -150, 140, -30, 0, 60); ctx.closePath(); };
    const sep = 14 * (1 - mend);
    [-1, 1].forEach((sd) => { ctx.save(); ctx.translate(sd * sep, sep * 0.3); ctx.rotate(sd * 0.05 * (1 - mend)); ctx.beginPath(); ctx.rect(sd < 0 ? -200 : 0, -200, 200, 400); ctx.clip(); path(); const g = ctx.createLinearGradient(0, -120, 0, 60); g.addColorStop(0, '#E0584E'); g.addColorStop(1, '#8E1E24'); ctx.fillStyle = g; ctx.fill(); ctx.restore(); });
    const crack = [[0, -80], [-12, -50], [10, -26], [-14, 0], [8, 24], [0, 60]];
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,214,120,${mend})`; ctx.lineWidth = 7; ctx.shadowColor = 'rgba(255,200,100,1)'; ctx.shadowBlur = 30 * mend; ctx.beginPath(); crack.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke();
    ctx.lineWidth = 4; [[[-12, -50], [-50, -70]], [[-14, 0], [-60, -10]], [[8, 24], [40, 30]], [[10, -26], [58, -50]]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }); ctx.restore();
    glow(ctx, 0, -20, 260, [255, 200, 120], 0.5 * mend); ctx.restore(); }
  function hands(ctx, x, y, s, k) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, -40, 0, 120); g.addColorStop(0, '#C89B7B'); g.addColorStop(1, '#5A3E30'); ctx.fillStyle = g;
    [-1, 1].forEach((sd) => { ctx.save(); ctx.scale(sd, 1); ctx.beginPath(); ctx.moveTo(0, 90); ctx.quadraticCurveTo(-150, 80, -190, 10); ctx.quadraticCurveTo(-200, -20, -170, -24); ctx.quadraticCurveTo(-120, 30, -10, 40); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-10, 40); ctx.quadraticCurveTo(-120, 30, -170, -24); ctx.quadraticCurveTo(-210, 60, -150, 110); ctx.quadraticCurveTo(-60, 150, 0, 90); ctx.closePath(); ctx.fill(); ctx.restore(); }); const fg = ctx.createLinearGradient(0, 40, 0, 200); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = fg; ctx.fillRect(-260, 40, 520, 180); ctx.restore(); }
  function lightRays(ctx, x, y, t, k, col = [255, 220, 160]) { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.12 + 0.03 * Math.sin(t * 0.5 + i); const gg = ctx.createLinearGradient(x, y, x + Math.cos(a) * 1800, y + Math.sin(a) * 1800); gg.addColorStop(0, rgb(col, 0.18 * k)); gg.addColorStop(1, rgb(col, 0)); ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - 0.03) * 1800, y + Math.sin(a - 0.03) * 1800); ctx.lineTo(x + Math.cos(a + 0.03) * 1800, y + Math.sin(a + 0.03) * 1800); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  function motes(ctx, t, k, col = [255, 230, 180]) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 50; i++) { const x = (U.hash(i, 261) * W + 20 * Math.sin(t * 0.3 + i)), y = ((U.hash(i, 262) * H - t * 12) % H + H) % H; ctx.fillStyle = rgb(col, k * (0.2 + 0.4 * U.hash(i, 263))); ctx.beginPath(); ctx.arc(x, y, 1.5 + 2.5 * U.hash(i, 264), 0, TAU); ctx.fill(); } ctx.restore(); }

  // ---------- títulos elegantes (desenfoque a nítido, espaciado que se cierra) ----------
  function title(ctx, txt, x, y, size, k, o = {}) { if (k <= 0) return; const e = ease.outCubic(clamp(k / 0.9)), out = o.out != null ? clamp(1 - (k - o.out) / 0.5) : 1; if (out <= 0) return;
    ctx.save(); ctx.globalAlpha = e * out * (o.a == null ? 1 : o.a); ctx.font = `${o.serif === false ? '700' : '500'} ${size}px ${o.serif === false ? 'Mont7, Inter' : 'PlayI, serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = `${(o.sp || 2) + 18 * (1 - e)}px`;
    ctx.save(); ctx.globalAlpha *= (o.scrim || 0.5); const sg = ctx.createRadialGradient(x, y, 0, x, y, size * 5); sg.addColorStop(0, 'rgba(0,0,0,0.75)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sg; ctx.scale(1, 0.35); ctx.fillRect(x - size * 6, y / 0.35 - size * 6, size * 12, size * 12); ctx.restore();
    ctx.filter = `blur(${(1 - e) * 10}px)`; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 30; ctx.fillStyle = o.col || '#FFF6E8'; ctx.fillText(txt, x, y + (1 - e) * 20); ctx.restore(); }
  function kicker(ctx, txt, x, y, k, col = '#E8C27A') { if (k <= 0) return; const e = ease.outCubic(clamp(k / 0.8)); ctx.save(); ctx.globalAlpha = e; ctx.font = '700 30px Mont7, Inter, sans-serif'; ctx.letterSpacing = '10px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 16; ctx.fillText(txt, x, y); const w = ctx.measureText(txt).width; ctx.fillRect(x - w / 2 * e, y + 30, w * e, 2); ctx.restore(); }
  const push = (lt, D, a = 1.0, b = 1.1) => lerp(a, b, ease.inOutQuad(clamp(lt / D)));

  // ---------- tarjetas de redes, cuentas, planta, cielo ----------
  function post(ctx, x, y, w, rot, kind, t, k = 1, o = {}) { if (k <= 0) return; const h = w * 1.18; ctx.save(); ctx.globalAlpha = clamp(k) * (o.a == null ? 1 : o.a); ctx.translate(x, y); ctx.rotate(rot); const e = ease.outBack(clamp(k / 0.6)); ctx.scale(e, e);
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 40; ctx.fillStyle = '#F6F3EE'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); ctx.fill(); ctx.shadowBlur = 0;
    const px = -w / 2 + 16, py = -h / 2 + 64, pw = w - 32, ph = w - 32;
    ctx.fillStyle = '#D9D2C8'; ctx.beginPath(); ctx.arc(-w / 2 + 38, -h / 2 + 34, 16, 0, TAU); ctx.fill(); ctx.fillRect(-w / 2 + 64, -h / 2 + 26, w * 0.35, 14);
    ctx.save(); ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 12); ctx.clip();
    if (kind === 'playa') { const g = ctx.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#FF9E6B'); g.addColorStop(0.55, '#FFD39A'); g.addColorStop(0.56, '#2E8FB0'); g.addColorStop(1, '#1B5E7A'); ctx.fillStyle = g; ctx.fillRect(px, py, pw, ph); ctx.fillStyle = '#FFF2C8'; ctx.beginPath(); ctx.arc(px + pw * 0.6, py + ph * 0.52, pw * 0.12, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#1E2A2E'; ctx.fillRect(px + pw * 0.2, py + ph * 0.2, 8, ph * 0.5); ctx.beginPath(); ctx.ellipse(px + pw * 0.2, py + ph * 0.2, pw * 0.16, 12, -0.3, 0, TAU); ctx.fill(); }
    else if (kind === 'fiesta') { ctx.fillStyle = '#3A2350'; ctx.fillRect(px, py, pw, ph); for (let i = 0; i < 30; i++) { ctx.fillStyle = ['#FFD34D', '#FF6B8B', '#6BD3FF', '#A6FF8B'][i % 4]; ctx.fillRect(px + U.hash(i, 301) * pw, py + ((U.hash(i, 302) * ph + t * 60) % ph), 8, 14); } ctx.fillStyle = '#FFF'; ctx.fillRect(px + pw * 0.3, py + ph * 0.55, pw * 0.4, ph * 0.25); ctx.fillStyle = '#FF6B8B'; ctx.fillRect(px + pw * 0.3, py + ph * 0.55, pw * 0.4, 14); ctx.fillStyle = '#FFD34D'; [0.4, 0.5, 0.6].forEach((f) => { ctx.fillRect(px + pw * f - 3, py + ph * 0.45, 6, ph * 0.1); }); }
    else if (kind === 'carro') { const g = ctx.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#9CC8F0'); g.addColorStop(1, '#E8EEF4'); ctx.fillStyle = g; ctx.fillRect(px, py, pw, ph); ctx.fillStyle = '#C8283A'; ctx.beginPath(); ctx.roundRect(px + pw * 0.1, py + ph * 0.55, pw * 0.8, ph * 0.18, 20); ctx.fill(); ctx.beginPath(); ctx.roundRect(px + pw * 0.25, py + ph * 0.42, pw * 0.45, ph * 0.18, 24); ctx.fill(); ctx.fillStyle = '#1A1A1A'; [0.28, 0.72].forEach((f) => { ctx.beginPath(); ctx.arc(px + pw * f, py + ph * 0.74, pw * 0.08, 0, TAU); ctx.fill(); }); ctx.fillStyle = '#FFF'; ctx.font = `700 ${pw * 0.1}px Mont7, Inter`; ctx.textAlign = 'center'; ctx.fillText('¡NUEVO!', px + pw / 2, py + ph * 0.25); }
    else if (kind === 'pareja') { const g = ctx.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#F7B27A'); g.addColorStop(1, '#C06A6A'); ctx.fillStyle = g; ctx.fillRect(px, py, pw, ph); ctx.save(); ctx.translate(px + pw / 2, py + ph); ctx.scale(pw / 700, pw / 700); INKX = '#3A1E22'; person(ctx, { x: -70, y: 0, s: 1, t, dir: 1, hair: 1, rim: 0 }); person(ctx, { x: 70, y: 0, s: 1.05, t, dir: -1, rim: 0, ph: 2 }); INKX = INK; ctx.restore(); }
    else if (kind === 'llanto') { ctx.fillStyle = '#121826'; ctx.fillRect(px, py, pw, ph); ctx.save(); ctx.translate(px + pw / 2, py + ph); ctx.scale(pw / 640, pw / 640); RIM = [120, 160, 255]; INKX = '#05070C'; person(ctx, { x: 0, y: 0, s: 1, t, dir: 1, hair: 1, sit: 1, rim: 1, up: -0.7, arms: [2.2, 2.3], bend: [1.8, 1.8] }); INKX = INK; RIM = [255, 140, 50]; ctx.restore(); for (let i = 0; i < 6; i++) { const p = (t * 0.5 + i / 6) % 1; ctx.fillStyle = `rgba(140,180,255,${0.6 * (1 - p)})`; ctx.beginPath(); ctx.arc(px + pw * 0.56, py + ph * (0.45 + p * 0.3), 4, 0, TAU); ctx.fill(); } }
    ctx.restore();
    // corazón y contador
    const hk = o.likes == null ? 1 : o.likes; ctx.fillStyle = '#E8455A'; ctx.save(); ctx.translate(-w / 2 + 34, h / 2 - 34); ctx.scale(0.18, 0.18); ctx.beginPath(); ctx.moveTo(0, 60); ctx.bezierCurveTo(-140, -30, -90, -150, 0, -80); ctx.bezierCurveTo(90, -150, 140, -30, 0, 60); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#333'; ctx.font = `700 ${w * 0.075}px Mont7, Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(o.label || `${Math.round(hk * (o.n || 2480)).toLocaleString('es')} me gusta`, -w / 2 + 62, h / 2 - 34);
    ctx.restore(); }
  function bills(ctx, x, y, t) { for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(x + i * 38 - 60, y - i * 4); ctx.rotate(-0.2 + i * 0.13); ctx.fillStyle = i % 2 ? '#EDE7DC' : '#F7F2E8'; ctx.fillRect(-70, -46, 140, 92); ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let l = 0; l < 4; l++) ctx.fillRect(-56, -30 + l * 16, 90 - l * 12, 5); ctx.fillStyle = '#B83030'; ctx.fillRect(20, 24, 40, 12); ctx.restore(); } }
  function plant(ctx, x, y, s, g, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#8A4E32'; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(60, 0); ctx.lineTo(46, 90); ctx.lineTo(-46, 90); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#6E3C26'; ctx.fillRect(-66, -10, 132, 18);
    const H2 = 260 * g; ctx.strokeStyle = '#3F7A3A'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(10 * Math.sin(t), -H2 / 2, 4 * Math.sin(t * 0.8), -H2); ctx.stroke();
    for (let i = 0; i < 6; i++) { const f = (i + 1) / 7; if (g < f * 0.9) continue; const lk = clamp((g - f * 0.9) / 0.15), ly = -H2 * f, sd = i % 2 ? 1 : -1; ctx.save(); ctx.translate(2, ly); ctx.rotate(sd * (0.9 - 0.1 * Math.sin(t + i))); ctx.scale(lk, lk); ctx.fillStyle = i % 2 ? '#5FA65A' : '#4E9449'; ctx.beginPath(); ctx.ellipse(sd * 40, 0, 44, 18, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    if (g > 0.95) { const fk = clamp((g - 0.95) / 0.05); ctx.save(); ctx.translate(4 * Math.sin(t * 0.8), -H2); ctx.scale(fk, fk); for (let p = 0; p < 6; p++) { ctx.fillStyle = '#FFD7E0'; ctx.beginPath(); ctx.ellipse(Math.cos(p / 6 * TAU) * 22, Math.sin(p / 6 * TAU) * 22, 18, 11, p / 6 * TAU, 0, TAU); ctx.fill(); } ctx.fillStyle = '#FFC24A'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill(); ctx.restore(); glow(ctx, x, y - H2 * s, 200, [255, 220, 160], 0.4 * fk); }
    ctx.restore(); }
  const STARS2 = []; for (let i = 0; i < 160; i++) STARS2.push([U.hash(i, 311) * W, U.hash(i, 312) * 1300, 0.6 + 2 * U.hash(i, 313), U.hash(i, 314) * 9]);
  function sky(ctx, t, k = 1) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060818'); g.addColorStop(0.6, '#1A1C3E'); g.addColorStop(0.85, '#4A3558'); g.addColorStop(1, '#1A1020'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const mw = ctx.createLinearGradient(100, 0, 980, 1300); mw.addColorStop(0, 'rgba(120,110,200,0)'); mw.addColorStop(0.5, 'rgba(170,150,230,0.22)'); mw.addColorStop(1, 'rgba(120,110,200,0)'); ctx.fillStyle = mw; ctx.save(); ctx.translate(540, 650); ctx.rotate(-0.6); ctx.fillRect(-900, -160, 1800, 320); ctx.restore();
    STARS2.forEach(([x, y, r, p]) => { ctx.fillStyle = `rgba(255,250,240,${k * (0.35 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2 + p)))})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }); ctx.restore();
    ctx.fillStyle = '#07060C'; ctx.beginPath(); ctx.moveTo(-300, H); ctx.lineTo(-300, 1500); ctx.quadraticCurveTo(300, 1380, 600, 1470); ctx.quadraticCurveTo(900, 1540, W + 300, 1440); ctx.lineTo(W + 300, H); ctx.closePath(); ctx.fill(); }
  // trazo dorado que dibuja a la persona "hecha a mano"
  function traced(ctx, x, y, s, t, k) { if (k <= 0) return; const top = y - 360 * s, rev = lerp(y + 20, top - 20, ease.inOutQuad(k));
    ctx.save(); ctx.beginPath(); ctx.rect(x - 300 * s, rev, 600 * s, y + 60 - rev); ctx.clip(); const r0 = RIM, i0 = INKX; RIM = [255, 214, 140]; INKX = fig(ctx, '#3C3448', '#15121C'); person(ctx, { x, y, s, t, dir: 1, hair: 1, rim: 1, up: 0.2 * k }); RIM = r0; INKX = i0; ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const pen = [x + 80 * s * Math.sin(t * 6), rev]; glow(ctx, pen[0], pen[1], 120, [255, 214, 140], 0.9 * (k < 1 ? 1 : 0)); ctx.restore(); }

  // ---------- caja, laptop, puerta de luz ----------
  function box(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#B08A5A'; ctx.fillRect(-80, -60, 160, 90); ctx.fillStyle = '#8E6C42'; ctx.fillRect(-80, -60, 160, 16);
    ctx.fillStyle = '#2E7D4F'; ctx.beginPath(); ctx.ellipse(-40, -80, 18, 30, -0.3, 0, TAU); ctx.fill(); ctx.fillStyle = '#6E4A30'; ctx.fillRect(-52, -66, 24, 14); ctx.fillStyle = '#D9D2C4'; ctx.fillRect(10, -96, 40, 44); ctx.fillStyle = '#3A3A3A'; ctx.fillRect(16, -90, 28, 24); ctx.restore(); }
  function laptop(ctx, x, y, s, t, k = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#1C2028'; ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(170, 0); ctx.lineTo(190, 14); ctx.lineTo(-190, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#242A34'; ctx.beginPath(); ctx.roundRect(-160, -220, 320, 216, 10); ctx.fill(); ctx.fillStyle = '#EEF2F8'; ctx.fillRect(-148, -208, 296, 192);
    ctx.font = '700 17px Mont7, Inter'; ctx.textBaseline = 'middle'; for (let i = 0; i < 6; i++) { const yy = -186 + i * 30; ctx.fillStyle = i % 2 ? '#F4F6FA' : '#FFFFFF'; ctx.fillRect(-148, yy - 14, 296, 28); ctx.fillStyle = '#44506A'; ctx.fillText(['Solicitud enviada', 'Solicitud enviada', 'Currículum enviado', 'Solicitud enviada', 'Currículum enviado', 'Solicitud enviada'][i], -136, yy); ctx.fillStyle = '#9AA3B5'; ctx.textAlign = 'right'; ctx.fillText('Sin respuesta', 136, yy); ctx.textAlign = 'left'; }
    ctx.restore(); glow(ctx, x, y - 120 * s, 520 * s, [170, 200, 255], 0.45 * k); }
  function lightDoor(ctx, x, y, w, h, k, t) { ctx.fillStyle = '#0A0B10'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.fillStyle = '#12141C'; ctx.fillRect(-300, y + h, W + 600, H);
    const o = ease.inOutQuad(k); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(x, y + h, x, y + h + 900); g.addColorStop(0, `rgba(255,220,160,${0.5 * o})`); g.addColorStop(1, 'rgba(255,220,160,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w / 2 * o, y + h); ctx.lineTo(x + w / 2 * o, y + h); ctx.lineTo(x + w * 1.6 * o, y + h + 900); ctx.lineTo(x - w * 1.6 * o, y + h + 900); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.fillStyle = `rgba(255,240,205,${0.2 + 0.8 * o})`; ctx.fillRect(x - w / 2 * o, y, w * o, h); glow(ctx, x, y + h / 2, 700, [255, 214, 150], 0.8 * o);
    ctx.fillStyle = '#1A140E'; ctx.save(); ctx.translate(x + w / 2, y); ctx.transform(1 - o * 0.85, o * 0.18, 0, 1, 0, 0); ctx.fillRect(-w, 0, w, h); ctx.restore(); ctx.strokeStyle = '#2A2016'; ctx.lineWidth = 18; ctx.strokeRect(x - w / 2 - 9, y - 9, w + 18, h + 18); }

  // ---------- pastel, silla, figura de luz ----------
  function cake(ctx, x, y, s, t, lit = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#F2E6D8'; ctx.beginPath(); ctx.ellipse(0, 0, 110, 22, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#E8A0B0'; ctx.fillRect(-80, -80, 160, 80); ctx.beginPath(); ctx.ellipse(0, -80, 80, 16, 0, 0, TAU); ctx.fillStyle = '#F6C6D0'; ctx.fill(); ctx.fillStyle = '#FFF'; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(-70 + i * 20, -62, 7, 0, Math.PI); ctx.fill(); } ctx.restore();
    [-30, 0, 30].forEach((dx, i) => candle(ctx, x + dx * s, y - 84 * s, t, i + 3)); }
  function chair(ctx, x, y, s, dir = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.fillStyle = '#6A4A32'; ctx.fillRect(-60, -120, 120, 18); ctx.fillRect(44, -330, 16, 330); ctx.fillRect(-60, -120, 14, 120); ctx.fillRect(30, -330, 30, 18); ctx.fillRect(30, -260, 30, 12); ctx.fillRect(30, -200, 30, 12); ctx.restore(); }
  function father(ctx, x, y, s, t, k, arms = 1) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; glow(ctx, x, y - 260 * s, 700 * s, [255, 236, 190], 0.7); who(ctx, { x, y, s, t, dir: -1, beard: 1, hair: 1, rim: 0, glow: 1, up: 0.2, arms: [lerp(0.2, 1.9, arms), lerp(0.2, 1.9, arms)], bend: [0.1, 0.1] }, [255, 236, 190], ['#FFF6E4', '#D9C6A0']); ctx.restore(); }

  // ---------- escenas ----------
  const NINO = { hair: 0 }, ADULTO = { beard: 1 };
  // 1 — ¿Creciste esperando a un papá que nunca llegó?
  function scene1(ctx, t, lt, D) {
    zoomAt(ctx, 420, 1150, push(lt, D, 1.05, 1.2), () => { room(ctx, t, { warm: 0.2 }); rainWindow(ctx, t, 120, 300, 620, 860, { rain: 0, day: 0.18, frame: '#1A1410' }); lamp(ctx, 920, 980, t, 0.5);
      who(ctx, Object.assign({}, NINO, { x: 420, y: 1520, s: 0.7, t, dir: -1, rim: 1, up: 0.5, arms: [1.4, 1.5], bend: [1.2, 1.2] }), [255, 170, 110], ['#38303E', '#15111A']); });
    title(ctx, 'un papá', 540, 560, 100, lt - 0.2); title(ctx, 'que nunca llegó', 540, 680, 80, lt - D * 0.4, { col: '#F3C98B' });
  }
  // 2 — Lo esperabas en cada cumpleaños, y su silla seguía vacía.
  function scene2(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1250, push(lt, D, 1.12, 1.0), () => { room(ctx, t, { warm: 0.9 }); bokeh(ctx, t, 14, [255, 190, 120], 1, [0, 200, 1080, 700]);
      chair(ctx, 840, 1500, 1.1, -1); glow(ctx, 840, 1300, 260, [255, 200, 140], 0.25); who(ctx, Object.assign({}, NINO, { x: 250, y: 1440, s: 0.9, t, dir: 1, sit: 1, rim: 1, up: 0.1, arms: [0.5, 1.2], bend: [1.2, 1.0] }), [255, 190, 120], ['#38303E', '#15111A']);
      table(ctx, 540, 1350, 760, t); cake(ctx, 540, 1322, 1.0, t); glow(ctx, 860, 1250, 300, [120, 150, 220], 0.15); });
    title(ctx, 'cada cumpleaños', 540, 560, 84, lt - 0.2); title(ctx, 'la silla vacía', 540, 670, 92, lt - D * 0.45, { col: '#F3C98B' });
  }
  // 3 — Hoy eres adulto, pero ese niño todavía pregunta por qué.
  function scene3(ctx, t, lt, D) { const g = sm(lt, D * 0.3, D * 0.7);
    zoomAt(ctx, 540, 1200, push(lt, D, 1.0, 1.12), () => { room(ctx, t); rainWindow(ctx, t, 120, 300, 620, 860, { rain: 0.5 }); bed(ctx, 90, 1590, 880);
      who(ctx, Object.assign({}, ADULTO, { x: 620, y: 1500, s: 1.3, t, dir: -1, sit: 1, rim: 1, up: -0.4, arms: [1.0, 1.2], bend: [1.6, 1.6] }), [150, 180, 230]);
      ctx.save(); ctx.globalAlpha = 0.55 * g; who(ctx, Object.assign({}, NINO, { x: 330, y: 1590, s: 0.75, t, dir: 1, rim: 0, glow: 0.6, up: 0.4 }), [255, 220, 170], ['#E8E2F0', '#9C94B0']); ctx.restore(); });
    title(ctx, 'ese niño', 540, 560, 100, lt - D * 0.3); title(ctx, 'todavía pregunta por qué', 540, 680, 64, lt - D * 0.5, { col: '#C9D6F0' });
  }
  // 4 — Y a veces sientes que no fuiste suficiente para que se quedara.
  function scene4(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1300, push(lt, D, 1.1, 1.3), () => { room(ctx, t); bed(ctx, 90, 1590, 880);
      who(ctx, Object.assign({}, ADULTO, { x: 540, y: 1500, s: 1.3, t, dir: 1, sit: 1, rim: 1, up: -0.8, arms: [2.3, 2.4], bend: [1.9, 1.9] }), [120, 150, 220]); });
    title(ctx, '"no fui suficiente"', 540, 640, 86, lt - D * 0.25, { col: '#C9D6F0' });
  }
  // 5 — Pero que él se fuera, nunca fue culpa tuya.
  function scene5(ctx, t, lt, D) { const k = sm(lt, 0, D * 0.7);
    zoomAt(ctx, 540, 1200, push(lt, D, 1.15, 1.0), () => { room(ctx, t, { warm: 0.5 * k }); bed(ctx, 90, 1590, 880); glow(ctx, 760, 500, 900, [255, 226, 170], 0.6 * k); lightRays(ctx, 800, 260, t, k); motes(ctx, t, k);
      who(ctx, Object.assign({}, ADULTO, { x: 540, y: 1500, s: 1.3, t, dir: 1, sit: 1, rim: 1, up: lerp(-0.8, 0.5, k), arms: [lerp(2.3, 0.6, k), lerp(2.4, 0.7, k)], bend: [lerp(1.9, 1.2, k), lerp(1.9, 1.2, k)] }), [255, 210, 150]); });
    title(ctx, 'nunca fue', 540, 560, 96, lt - 0.2); title(ctx, 'culpa tuya', 540, 680, 110, lt - D * 0.35, { col: '#F3C98B' });
  }
  // 6 — Salmo 27:10
  function scene6(ctx, t, lt, D) { const dawn = sm(lt, 0, D);
    zoomAt(ctx, 540, 1200, push(lt, D, 1.0, 1.1), () => { sky(ctx, t, 1 - dawn * 0.8); glow(ctx, 540, 1500, 900, [255, 180, 110], 0.3 + 0.5 * dawn); lightRays(ctx, 540, 1450, t, dawn);
      who(ctx, Object.assign({}, ADULTO, { x: 540, y: 1470, s: 0.95, t, dir: 1, rim: 1, up: 0.7 }), [255, 200, 140], ['#1A1828', '#06050A']); });
    kicker(ctx, 'SALMO 27:10', 540, 470, lt - 0.2);
    title(ctx, 'Aunque mi padre y mi madre', 540, 580, 58, lt - D * 0.25); title(ctx, 'me dejaran,', 540, 660, 58, lt - D * 0.35); title(ctx, 'Jehová me recogerá', 540, 760, 76, lt - D * 0.6, { col: '#F3C98B' });
  }
  // 7 — Tienes un Padre que nunca se va, y que nunca llega tarde.
  function scene7(ctx, t, lt, D) { const k = sm(lt, D * 0.1, D * 0.6);
    zoomAt(ctx, 540, 1100, push(lt, D, 1.0, 1.15), () => { lightDoor(ctx, 540, 700, 320, 660, k, t); motes(ctx, t, k); father(ctx, 540, 1370, 1.0, t, sm(lt, D * 0.35, D * 0.75), sm(lt, D * 0.5, D)); });
    title(ctx, 'un Padre que nunca se va', 540, 520, 70, lt - D * 0.2, { col: '#FFE3A8', scrim: 1 }); title(ctx, 'ni llega tarde', 540, 610, 64, lt - D * 0.5, { scrim: 1 });
  }
  // 8 — Ese niño que esperaba, hoy está en los brazos de Dios.
  function scene8(ctx, t, lt, D) { const p = ease.inOutQuad(clamp(lt / (D * 0.7)));
    zoomAt(ctx, 540, 1250, push(lt, D, 1.0, 1.12), () => { street(ctx, t, { day: 1 }); lightRays(ctx, 540, 1150, t, 0.9); motes(ctx, t, 0.8);
      father(ctx, 640, 1520, 1.05, t, 1, 1); who(ctx, Object.assign({}, NINO, { x: lerp(300, 560, p), y: 1520, s: 0.7, t, dir: 1, walk: p < 1 ? 1 : 0, spd: 1.2, rim: 1, up: 0.5, arms: [0.3 + 1.4 * p, 0.3 + 1.4 * p], bend: [0.3, 0.3] }), [255, 210, 150], ['#38303E', '#15111A']); });
    title(ctx, 'en los brazos', 540, 600, 96, lt - D * 0.3, { col: '#FFF1D6', scrim: 1 }); title(ctx, 'de Dios', 540, 720, 120, lt - D * 0.45, { col: '#F3C98B', scrim: 1 });
  }
  // ---------- portada ----------
  function cover(ctx) { const t = 1.5; room(ctx, t, { warm: 0.9 }); bokeh(ctx, t, 14, [255, 190, 120], 1, [0, 200, 1080, 700]); chair(ctx, 840, 1500, 1.1, -1); glow(ctx, 840, 1300, 260, [255, 200, 140], 0.25);
    who(ctx, Object.assign({}, NINO, { x: 250, y: 1440, s: 0.9, t, dir: 1, sit: 1, rim: 1, up: 0.1, arms: [0.5, 1.2], bend: [1.2, 1.0] }), [255, 190, 120], ['#38303E', '#15111A']); table(ctx, 540, 1350, 760, t); cake(ctx, 540, 1322, 1.0, t);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 300, W, 480);
    title(ctx, 'Esperabas a', 540, 450, 130, 3, { col: '#FFF6E8' }); title(ctx, 'papá', 540, 610, 160, 3, { col: '#F3C98B' }); }

  // ---------- subtítulos elegantes (frase corta, palabras que aparecen al decirse) ----------
  const CH = []; S.subtitles.forEach((line) => { let g = []; const push2 = () => { if (g.length) CH.push({ words: g, end: line.end }); g = []; };
    line.words.forEach((w) => { if (g.length >= 5 || (g.map((x) => x.w).join(' ').length + w.w.length > 24)) push2(); g.push(w); }); push2(); });
  CH.forEach((c, i) => { c.t = c.words[0].t; if (i + 1 < CH.length && CH[i + 1].t < c.end) c.end = CH[i + 1].t; });
  function captions(ctx, t) {
    const c = CH.find((x) => t >= x.t - 0.04 && t < x.end); if (!c) return;
    const y = 1585, sp = 18, size = 50;
    ctx.save(); ctx.textBaseline = 'alphabetic';
    const fnt = (w) => (w.key ? `500 ${size + 6}px PlayI, serif` : `700 ${size}px Mont7, Inter, sans-serif`);
    const ws = c.words.map((w) => { ctx.font = fnt(w); return ctx.measureText(w.w).width; }); const total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    const fade = clamp((t - c.t + 0.04) / 0.25) * clamp((c.end - t) / 0.2); let x = (W - total) / 2;
    ctx.globalAlpha = fade; const pg = ctx.createLinearGradient(0, y - 80, 0, y + 40); ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.roundRect(x - 30, y - 66, total + 60, 96, 48); ctx.fill();
    c.words.forEach((w, i) => { const said = clamp((t - w.t + 0.05) / 0.18); ctx.font = fnt(w); ctx.globalAlpha = fade * (0.35 + 0.65 * said); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 12;
      ctx.fillStyle = w.key ? '#F3C98B' : '#FFFFFF'; ctx.fillText(w.w, x, y - 4 * (1 - said)); x += ws[i] + sp; });
    ctx.restore();
  }

  const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
  let BUF = null;
  function drawScene(ctx, i, t) { ctx.save(); const into = t - SEG[i][0]; ctx.translate(540 + 5 * N(t * 0.3), 960 + 4 * N(t * 0.25 + 2)); ctx.translate(-540, -960); SCENES[i](ctx, t, Math.max(0, into), SEG[i][1] - SEG[i][0]); ctx.restore(); }
  Studio.film({
    draw(ctx, t) {
      ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.setLineDash([]);
      frame(ctx, t); ctx.restore();
    },
    post: { paper: 0, vignette: 0.5, grain: 0.045 },
  });
  function frame(ctx, t) {
    if (t < COVER) { cover(ctx); return; }
    const i = SEG.findIndex((s, k) => t < s[1] || k === SEG.length - 1), into = t - SEG[i][0], XF = 0.7;
    drawScene(ctx, i, t);
    // fundido lento desde la escena anterior
    if (i > 0 && into < XF) { const c = ctx.canvas; if (!BUF || BUF.width !== c.width) { BUF = document.createElement('canvas'); BUF.width = c.width; BUF.height = c.height; }
      const b = BUF.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, c.width, c.height); b.setTransform(ctx.getTransform()); drawScene(b, i - 1, t);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - ease.inOutQuad(into / XF); ctx.drawImage(BUF, 0, 0); ctx.restore(); }
    // franjas de cine finas + destello de lente suave
    ctx.fillStyle = 'rgba(0,0,0,0.92)'; ctx.fillRect(0, 0, W, 56); ctx.fillRect(0, H - 56, W, 56);
    if (t < COVER + 0.25) { ctx.save(); ctx.globalAlpha = 1 - (t - COVER) / 0.25; cover(ctx); ctx.restore(); }
    captions(ctx, t);
  }
})();
