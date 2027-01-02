// "Te falló quien más amabas" — estilo CINE ÍNTIMO: problemas reales de gente común, luz práctica (lámpara, celular,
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

  // ---------- escenas ----------
  const ELLA = { hair: 1, veil: 0 }, AMIGA = { hair: 1 };
  // 1 — ¿Alguna vez te lastimó la persona que menos esperabas?
  function scene1(ctx, t, lt, D) {
    zoomAt(ctx, 560, 1150, push(lt, D, 1.05, 1.22), () => { room(ctx, t); rainWindow(ctx, t, 120, 260, 560, 820); lamp(ctx, 900, 980, t, 0.6); bed(ctx, 90, 1590, 880);
      who(ctx, Object.assign({}, ELLA, { x: 580, y: 1500, s: 1.3, t, dir: -1, sit: 1, rim: 1, up: -0.5, arms: [1.0, 1.1], bend: [1.6, 1.6] }), [150, 190, 255]);
      phone(ctx, 457, 1213, 1.3, t, 1); });
    bubble(ctx, 540, 560, 'Ya no cuentes conmigo.', lt - 0.5, false);
    title(ctx, 'la persona que', 540, 760, 74, lt - D * 0.45); title(ctx, 'menos esperabas', 540, 850, 86, lt - D * 0.55, { col: '#F3C98B' });
  }
  // 2 — Alguien a quien le abriste tu casa, tu mesa y tu corazón.
  function scene2(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1200, push(lt, D, 1.12, 1.0), () => { room(ctx, t, { warm: 1 }); bokeh(ctx, t, 18, [255, 190, 120], 1.2, [0, 200, 1080, 800]); lamp(ctx, 540, 520, t, 1);
      const cheers = Math.max(0, Math.sin(lt * 2.2)) * 0.25;
      who(ctx, Object.assign({}, ELLA, { x: 250, y: 1450, s: 1.2, t, dir: 1, sit: 1, rim: 1, up: 0.15, arms: [0.6, 1.5 + cheers], bend: [1.2, 0.8] }), [255, 190, 120], ['#4A3A32', '#1C1512']);
      who(ctx, Object.assign({}, AMIGA, { x: 830, y: 1450, s: 1.2, t, dir: -1, sit: 1, rim: 1, up: 0.2, arms: [0.6, 1.5 + cheers], bend: [1.2, 0.8], ph: 2 }), [255, 190, 120], ['#3C3442', '#17131A']);
      table(ctx, 540, 1300, 720, t); cup(ctx, 400, 1272, t); cup(ctx, 680, 1272, t); ctx.fillStyle = '#EDE6DA'; ctx.beginPath(); ctx.ellipse(540, 1266, 80, 16, 0, 0, TAU); ctx.fill(); candle(ctx, 540, 1266, t); });
    const words = [['tu casa', 0.15], ['tu mesa', 0.38], ['tu corazón', 0.6]];
    words.forEach(([w, f], i) => title(ctx, w, 540, 600 + i * 110, i === 2 ? 96 : 76, lt - D * f, { col: i === 2 ? '#F3C98B' : '#FFF6E8' }));
  }
  // 3 — Y ahora te cuesta volver a confiar. Sonríes, pero por dentro todavía duele.
  function scene3(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1250, push(lt, D, 1.0, 1.14), () => { street(ctx, t, { rain: 1 });
      const x = lerp(380, 640, clamp(lt / D)); who(ctx, Object.assign({}, ELLA, { x, y: 1520, s: 1.05, t, dir: 1, walk: 1, spd: 0.5, rim: 1, arms: [0.2, 1.3], bend: [0.2, 1.5] }), [255, 190, 120]);
      umbrella(ctx, x + 26, 1520 - 330 * 1.05, 1.05); });
    title(ctx, 'volver a confiar', 540, 640, 90, lt - D * 0.15);
    title(ctx, 'sonríes… pero duele', 540, 760, 62, lt - D * 0.55, { col: '#C9D6F0' });
  }
  // 4 — Jesús también lo vivió: uno de los que comía en su mesa lo entregó.
  function scene4(ctx, t, lt, D) {
    const go = sm(lt, D * 0.45, D);
    zoomAt(ctx, 540, 1150, push(lt, D, 1.0, 1.12), () => { ctx.fillStyle = '#0D0906'; ctx.fillRect(-300, -300, W + 600, H + 600); glow(ctx, 540, 1000, 900, [255, 150, 70], 0.4);
      [[160, 600], [540, 520], [920, 600]].forEach(([x, y]) => { ctx.fillStyle = '#1C130D'; ctx.beginPath(); ctx.moveTo(x - 90, y + 300); ctx.lineTo(x - 90, y); ctx.arc(x, y, 90, Math.PI, 0); ctx.lineTo(x + 90, y + 300); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(60,80,120,0.5)'; ctx.fill(); });
      for (let i = 0; i < 12; i++) { if (i === 9) continue; const x = 90 + i * 82 + (i >= 6 ? 82 : 0); who(ctx, { x, y: 1260, s: 0.55, t, dir: x < 540 ? 1 : -1, hood: i % 3 === 0, beard: i % 2, hair: 1, rim: x < 540 ? 1 : -1, up: 0.1, ph: i, arms: [0.5, 1.2], bend: [1.2, 1.0] }, [255, 170, 90], ['#3A2A1E', '#150E09']); }
      who(ctx, { x: 540, y: 1260, s: 0.62, t, dir: 1, beard: 1, hair: 1, rim: 0, glow: 0.8, up: 0.2, arms: [0.6, 0.6], bend: [1.3, 1.3] }, [255, 220, 160], ['#F0E2C8', '#9C8A6E']);
      // Judas se levanta y se va a la oscuridad
      const jx = lerp(90 + 9 * 82 + 82, 1060, go); who(ctx, { x: jx, y: 1260 + 40 * go, s: 0.58, t, dir: 1, hood: 1, beard: 1, rim: -1, walk: go > 0.02 ? 1 : 0, spd: 0.6, arms: [0.2, 0.3] }, [120, 60, 40], ['#15100C', '#050302']);
      ctx.fillStyle = '#2A1A10'; ctx.fillRect(40, 1260, 1000, 60); ctx.fillStyle = 'rgba(240,226,200,0.85)'; ctx.fillRect(40, 1254, 1000, 10);
      for (let i = 0; i < 7; i++) candle(ctx, 110 + i * 143, 1254, t, i); });
    kicker(ctx, 'JESÚS TAMBIÉN LO VIVIÓ', 540, 560, lt - 0.2);
    title(ctx, 'uno de su mesa', 540, 680, 88, lt - D * 0.45, { col: '#F3C98B' });
  }
  // 5 — Por eso Él entiende exactamente lo que sientes.
  function scene5(ctx, t, lt, D) {
    const k = sm(lt, 0, D * 0.6);
    zoomAt(ctx, 540, 1150, push(lt, D, 1.15, 1.0), () => { room(ctx, t); rainWindow(ctx, t, 120, 260, 560, 820, { rain: 1 - k * 0.5 }); bed(ctx, 90, 1590, 880);
      glow(ctx, 760, 700, 900, [255, 226, 170], 0.6 * k); lightRays(ctx, 760, 300, t, k);
      who(ctx, Object.assign({}, ELLA, { x: 470, y: 1500, s: 1.3, t, dir: -1, sit: 1, rim: 1, up: -0.3 + 0.3 * k, arms: [0.6, 1.1], bend: [1.4, 1.6] }), [255, 210, 150]);
      ctx.save(); ctx.globalAlpha = k; who(ctx, { x: 740, y: 1590, s: 1.3, t, dir: -1, beard: 1, hair: 1, rim: 0, glow: 1, up: -0.3, arms: [1.55, 0.2], bend: [0.1, 0.2] }, [255, 230, 180], ['#FFF4DE', '#CDB894']); ctx.restore(); motes(ctx, t, k); });
    title(ctx, 'Él entiende', 540, 660, 104, lt - D * 0.2, { col: '#FFF1D6' });
    title(ctx, 'lo que sientes', 540, 780, 66, lt - D * 0.5);
  }
  // 6 — Salmo 147:3 (corazón roto reparado con oro)
  function scene6(ctx, t, lt, D) {
    const mend = sm(lt, D * 0.35, D * 0.85);
    zoomAt(ctx, 540, 960, push(lt, D, 1.0, 1.08), () => { const g = ctx.createRadialGradient(540, 1000, 0, 540, 1000, 1200); g.addColorStop(0, rgb([lerp(40, 90, mend), lerp(30, 60, mend), 40])); g.addColorStop(1, '#07060A'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
      lightRays(ctx, 540, -100, t, 0.4 + 0.6 * mend); motes(ctx, t, 0.8); heart(ctx, 540, 1120 + 8 * Math.sin(t * 1.5), 2.2, t, mend); });
    kicker(ctx, 'SALMO 147:3', 540, 470, lt - 0.2);
    title(ctx, 'Él sana a los', 540, 580, 70, lt - D * 0.25); title(ctx, 'quebrantados de corazón', 540, 665, 64, lt - D * 0.35, { col: '#F3C98B' });
    title(ctx, 'y venda sus heridas', 540, 1420, 66, lt - D * 0.7);
  }
  // 7 — Tal vez no se arregle todo hoy, pero tu herida está en las mejores manos.
  function scene7(ctx, t, lt, D) {
    const day = sm(lt, 0, D * 0.7);
    zoomAt(ctx, 540, 1100, push(lt, D, 1.0, 1.12), () => { room(ctx, t, { day }); rainWindow(ctx, t, 120, 260, 840, 900, { day: day * 0.5, rain: 1 - day });
      // cortinas que se abren
      const op = ease.inOutQuad(clamp(lt / (D * 0.6))); ctx.fillStyle = '#3A2A24'; ctx.fillRect(80 - 300 * op, 220, 480, 1020); ctx.fillRect(520 + 420 * op, 220, 480, 1020);
      lightRays(ctx, 800, 300, t, day); motes(ctx, t, day);
      heart(ctx, 540, 1250, 1.1, t, 1); hands(ctx, 540, 1330, 1.3, 1); });
    title(ctx, 'no se arregla todo hoy', 540, 580, 62, lt - D * 0.1, { out: D * 0.45, scrim: 1 });
    title(ctx, 'en las mejores manos', 540, 660, 84, lt - D * 0.5, { col: '#FFE3A8', scrim: 1 });
  }
  // 8 — Dios no te va a fallar, como te fallaron a ti.
  function scene8(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1250, push(lt, D, 1.0, 1.18), () => { street(ctx, t, { day: 1 }); lightRays(ctx, 540, 1150, t, 0.8); motes(ctx, t, 0.7);
      who(ctx, Object.assign({}, ELLA, { x: lerp(460, 560, clamp(lt / D)), y: 1520, s: 1.05, t, dir: -1, walk: 1, spd: 0.5, rim: 1, up: 0.3 }), [255, 200, 130]); });
    title(ctx, 'Dios no te va a fallar', 540, 640, 80, lt - 0.3, { col: '#FFF1D6' });
    title(ctx, 'como te fallaron a ti', 540, 740, 60, lt - D * 0.4);
  }
  // ---------- portada ----------
  function cover(ctx) { const t = 1.5; room(ctx, t); rainWindow(ctx, t, 120, 260, 560, 820); lamp(ctx, 900, 980, t, 0.6); bed(ctx, 90, 1590, 880);
    who(ctx, Object.assign({}, ELLA, { x: 580, y: 1500, s: 1.3, t, dir: -1, sit: 1, rim: 1, up: -0.5, arms: [1.0, 1.1], bend: [1.6, 1.6] }), [150, 190, 255]); phone(ctx, 457, 1213, 1.3, t, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 300, W, 560);
    title(ctx, 'Te falló', 540, 470, 150, 3, { col: '#FFF6E8' }); title(ctx, 'quien más amabas', 540, 620, 96, 3, { col: '#F3C98B' }); }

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
