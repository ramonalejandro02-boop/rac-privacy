// "Para el que está lejos de su familia" — cuento animado, todo dibujado en el mismo estilo. Función pura de t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const GROUND = 1560;
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));

  const MAN = { skin: '#C98E64', hair: '#1E140E', hairStyle: 'short', facialHair: 'mustache', outfit: 'shirt', shirt: '#4E6E8E', collar: '#3E5A76', bottoms: 'pants', shorts: '#2E3442', build: 'regular', sleeves: 'long' };
  const WIFE = { skin: '#D2A07A', hair: '#2A1D16', hairStyle: 'ponytail', outfit: 'dress', shirt: '#C86A5A', build: 'slim' };
  const KID = { skin: '#D6A07A', hair: '#1E140E', hairStyle: 'quiff', outfit: 'tee', shirt: '#F2B84B', bottoms: 'shorts', shorts: '#3A5A7A', build: 'slim' };
  const JESUS = { skin: '#E0B089', hair: '#5A3A22', hairStyle: 'long', facialHair: 'beard', outfit: 'thobe', robe: '#F3EEE4', sleeves: 'long', build: 'regular' };
  globalThis.CAST = { hombre: MAN, esposa: WIFE, hijo: KID, jesus: JESUS };
  function glow(ctx, x, y, r, col, a) { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.3, `rgba(${col},${a * 0.4})`); g.addColorStop(1, `rgba(${col},0)`); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
  function spark(ctx, x, y, s, a) { if (a < 0.03) return; glow(ctx, x, y, s * 6, '255,232,180', a * 0.6); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,250,236,${a})`; ctx.beginPath(); ctx.moveTo(x, y - s * 2.4); ctx.quadraticCurveTo(x, y, x + s * 2.4, y); ctx.quadraticCurveTo(x, y, x, y + s * 2.4); ctx.quadraticCurveTo(x, y, x - s * 2.4, y); ctx.quadraticCurveTo(x, y, x, y - s * 2.4); ctx.fill(); ctx.restore(); }
  function sky(ctx, a, b, c) { const g = ctx.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, a); g.addColorStop(0.6, b); g.addColorStop(1, c); ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, GROUND + 60); }
  function stars(ctx, t, a) { for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(235,240,255,${a * (0.35 + 0.65 * Math.abs(Math.sin(t * 1.2 + i)))})`; ctx.beginPath(); ctx.arc(U.hash(i, 1) * W, U.hash(i, 2) * 900, 1 + U.hash(i, 3) * 2, 0, 7); ctx.fill(); } }
  function street(ctx, col) { G.poly(ctx, [[-30, GROUND], [W + 30, GROUND], [W + 30, H + 30], [-30, H + 30]], { fill: col, seed: 6, hatch: { color: 'rgba(0,0,0,0.15)', gap: 11 } }); }
  function house(ctx, lit, warm) { // casita a la izquierda
    G.poly(ctx, [[40, 1000], [330, 790], [620, 1000]], { fill: '#6E3B2E', seed: 30, hatch: { color: 'rgba(0,0,0,0.2)', gap: 9 } });
    G.rrect(ctx, 70, 1000, 520, GROUND - 1000, 6, { fill: lerpCol('#5A6478', '#E8D2B4', warm), seed: 31, hatch: { color: 'rgba(0,0,0,0.1)', gap: 12 } });
    G.rrect(ctx, 130, 1120, 160, 140, 6, { fill: lit > 0 ? '#FFD98A' : '#2A3248', seed: 32 }); if (lit > 0) glow(ctx, 210, 1190, 180, '255,210,130', 0.35 * lit);
    G.rrect(ctx, 380, 1200, 130, GROUND - 1200, 8, { fill: '#5A3A28', seed: 33 }); G.ellipse(ctx, 490, 1390, 8, 8, { fill: '#E8C060', seed: 34, lw: 2 });
  }
  function lamp(ctx, x, a) { G.line(ctx, [[x, GROUND], [x, 900]], { lw: 12, seed: 40 }); G.line(ctx, [[x, 905], [x - 70, 905]], { lw: 10, seed: 41 }); glow(ctx, x - 70, 930, 260, '255,214,150', 0.5 * a); G.ellipse(ctx, x - 70, 930, 22, 14, { fill: '#FFE3A8', seed: 42, lw: 3 }); }
  function lerpCol(a, b, k) { const p = (h) => h[0] === '#' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : h.match(/\d+/g).map(Number); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; }
  function sack(ctx, x, y, s, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; G.ellipse(ctx, x, y, 120 * s, 72 * s, { fill: '#B49A6A', seed: 50, hatch: { color: 'rgba(80,50,20,0.25)', gap: 7 } }); G.line(ctx, [[x - 40 * s, y - 60 * s], [x - 30 * s, y - 80 * s], [x - 10 * s, y - 70 * s]], { lw: 5, seed: 51 }); ctx.restore(); }
  function jesus(ctx, o, a = 1) {
    ctx.save(); ctx.globalAlpha = a;
    glow(ctx, o.x, o.y - (o.pose === 'sit' ? 180 : 330) * o.s, 420 * o.s, '255,236,200', 0.35 * a);
    Ch.person(ctx, { pose: 'stand', eyes: 'normal', mouth: 'smile', brows: 'neutral', style: JESUS, ...o });
    const s = o.s, x = o.x, sitd = o.pose === 'sit', y = o.y + (sitd ? 150 * s : 0), f = o.facing === -1 ? -1 : 1;
    G.poly(ctx, [[x - 62 * s * f, y - 300 * s], [x - 20 * s * f, y - 312 * s], [x + 58 * s * f, y - 150 * s], [x + 66 * s * f, y - (sitd ? 150 : 40) * s], [x + 34 * s * f, y - (sitd ? 150 : 30) * s], [x + 20 * s * f, y - 140 * s]], { fill: '#B3262E', seed: 61, lw: 3, step: 14 });
    ctx.restore();
  }
  // interior (cuarto de los niños / cocina)
  function interior(ctx, t, warm) {
    const wall = ctx.createLinearGradient(0, 0, 0, GROUND); wall.addColorStop(0, lerpCol('#121A34', '#5A4650', warm)); wall.addColorStop(1, lerpCol('#1C2642', '#7A5E58', warm)); ctx.fillStyle = wall; ctx.fillRect(0, 0, W, GROUND);
    G.poly(ctx, [[-20, GROUND], [W + 20, GROUND], [W + 20, H + 20], [-20, H + 20]], { fill: lerpCol('#241E26', '#5A4438', warm), seed: 5, hatch: { color: 'rgba(0,0,0,0.18)', gap: 12 } });
    const wx = 620, wy = 300, ww = 320, wh = 420; ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
    const sk = ctx.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, '#071029'); sk.addColorStop(1, '#1A2A50'); ctx.fillStyle = sk; ctx.fillRect(wx, wy, ww, wh); stars(ctx, t, 0.9); glow(ctx, wx + 220, wy + 120, 160, '200,215,255', 0.45); ctx.fillStyle = '#F1F4FF'; ctx.beginPath(); ctx.arc(wx + 220, wy + 120, 40, 0, 7); ctx.fill(); ctx.restore();
    G.rrect(ctx, wx - 16, wy - 16, ww + 32, wh + 32, 8, { fill: null, lw: 10, seed: 8 }); G.line(ctx, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], { lw: 7, seed: 9 });
  }
  function kidsBed(ctx, t) { // dos niños dormidos
    G.rrect(ctx, 80, 1180, 60, 380, 12, { fill: '#5A4030', seed: 20 });
    G.rrect(ctx, 100, 1330, 640, 120, 22, { fill: '#E2DCD2', seed: 21 }); G.rrect(ctx, 100, 1430, 640, 130, 10, { fill: '#6A4A34', seed: 22, hatch: { color: 'rgba(0,0,0,0.2)', gap: 9 } });
    G.rrect(ctx, 130, 1250, 200, 90, 40, { fill: '#F2EEE6', seed: 23 });
    const br = Math.sin(t * 1.3) * 0.015;
    Ch.person(ctx, { x: 560, y: 1290, s: 0.78, rot: -Math.PI / 2, style: GIRL, eyes: 'sleep', mouth: 'smile', handL: [-28, -205], handR: [30, -215], sy: 1 + br });
    Ch.person(ctx, { x: 600, y: 1345, s: 0.78, rot: -Math.PI / 2, style: BOY, eyes: 'sleep', mouth: 'flat', handL: [-28, -205], handR: [30, -215], sy: 1 - br });
    G.poly(ctx, [[330, 1270], [740, 1280], [745, 1440], [320, 1445]], { fill: '#E0A35A', lw: 5, seed: 24, hatch: { color: 'rgba(255,255,255,0.12)', gap: 10 } });
  }
  function kitchen(ctx, t, warm) {
    interior(ctx, t, warm);
    G.line(ctx, [[540, 0], [540, 520]], { lw: 5, seed: 70 }); G.poly(ctx, [[470, 600], [610, 600], [580, 520], [500, 520]], { fill: '#3A4250', seed: 71, lw: 4 }); glow(ctx, 540, 640, 520, '255,210,140', 0.42 + 0.3 * warm);
    G.rrect(ctx, 250, 1240, 640, 40, 8, { fill: '#7A5236', seed: 72 }); G.line(ctx, [[300, 1280], [300, GROUND]], { lw: 14, seed: 73 }); G.line(ctx, [[840, 1280], [840, GROUND]], { lw: 14, seed: 74 });
    G.rrect(ctx, 520, 1205, 110, 36, 4, { fill: '#F2EEE6', seed: 75, lw: 3 }); G.rrect(ctx, 600, 1212, 100, 30, 4, { fill: '#E8E2D8', seed: 76, lw: 3 }); // papeles / cuentas
    G.rrect(ctx, 720, 1180, 46, 62, 8, { fill: '#C0D8E8', seed: 77, lw: 3 }); // taza
  }
  const CHAIR_Y = 1330;
  function chair(ctx, x) { G.rrect(ctx, x - 70, CHAIR_Y, 150, 20, 4, { fill: '#5A3A28', seed: 80 }); G.line(ctx, [[x - 60, CHAIR_Y], [x - 60, GROUND]], { lw: 10, seed: 81 }); G.line(ctx, [[x + 70, CHAIR_Y], [x + 70, GROUND]], { lw: 10, seed: 82 }); G.line(ctx, [[x - 70, CHAIR_Y], [x - 70, CHAIR_Y - 260]], { lw: 12, seed: 83 }); }

  function captions(ctx, t) {
    const line = S.subtitles.find((l) => t >= l.t - 0.05 && t < l.end); if (!line) return;
    const size = 50, y = 600;
    ctx.save(); ctx.font = `700 ${size}px Inter, Arial, sans-serif`;
    const sp = 16, ws = line.words.map((w) => ctx.measureText(w.w).width), total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    let x = (W - total) / 2;
    ctx.fillStyle = 'rgba(10,14,22,0.35)'; ctx.beginPath(); ctx.roundRect(x - 26, y - size * 0.98, total + 52, size * 1.42, 22); ctx.fill();
    line.words.forEach((w, i) => { if (t >= w.t - 0.03) { const cur = t < w.end + 0.05; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 14; ctx.fillStyle = cur || w.key ? '#FFFFFF' : 'rgba(230,234,240,0.62)'; ctx.fillText(w.w, x, y); } x += ws[i] + sp; });
    ctx.restore();
  }



  const zoomAt = (ctx, cx, cy, z, fn) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
  function grade(ctx, col, a) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = col; ctx.globalAlpha = a; ctx.fillRect(0, 0, W, H); ctx.restore(); } // paleta común para fondo y personajes
  // ---------- ciudad dibujada en capas ----------
  function buildings(ctx, t, y0, n, hMin, hMax, col, winCol, seed, lit = 0.5, sx = 0) {
    let x = -40 + sx;
    for (let i = 0; i < n && x < W + 40; i++) {
      const w = 90 + U.hash(i, seed) * 120, h = lerp(hMin, hMax, U.hash(i, seed + 1));
      G.rrect(ctx, x, y0 - h, w, h + 20, 3, { fill: col, seed: seed * 10 + i, lw: 3, hatch: { color: 'rgba(0,0,0,0.12)', gap: 10 } });
      if (U.hash(i, seed + 4) > 0.6) G.line(ctx, [[x + w * 0.6, y0 - h], [x + w * 0.6, y0 - h - 40]], { lw: 3, seed: seed + i }); // antena
      for (let r = 0; r < Math.floor((h - 30) / 46); r++) for (let c = 0; c < Math.floor((w - 20) / 30); c++) {
        const on = U.hash(i * 97 + r * 13 + c, seed + 2) < lit, tw = on && U.hash(i, r * 7 + c) > 0.94 ? 0.6 + 0.4 * Math.sin(t * 2 + r) : 1;
        ctx.fillStyle = on ? winCol : 'rgba(0,0,0,0.25)'; ctx.globalAlpha = on ? tw : 1; ctx.fillRect(x + 12 + c * 30, y0 - h + 22 + r * 46, 16, 22); ctx.globalAlpha = 1;
      }
      x += w + 8 + U.hash(i, seed + 3) * 20;
    }
  }
  function cityNight(ctx, t, x0, y0, w, h, warm = 0) { // vista por una ventana
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, lerpCol('#08102A', '#3A4A7A', warm)); g.addColorStop(1, lerpCol('#22305A', '#E8A878', warm)); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
    stars(ctx, t, 0.8 * (1 - warm));
    ctx.translate(x0, y0 + h); ctx.scale(w / W, w / W); ctx.translate(0, -0);
    buildings(ctx, t, 0, 12, 300, 700, '#1A2240', '#FFD98A', 11, 0.35); buildings(ctx, t, 60, 10, 200, 460, '#232C50', '#FFE3A0', 12, 0.45);
    ctx.restore();
  }
  function room(ctx, t, dim) {
    const wall = ctx.createLinearGradient(0, 0, 0, GROUND); wall.addColorStop(0, '#2A3150'); wall.addColorStop(1, '#3A3E5A'); ctx.fillStyle = wall; ctx.fillRect(0, 0, W, GROUND);
    G.poly(ctx, [[-20, GROUND], [W + 20, GROUND], [W + 20, H + 20], [-20, H + 20]], { fill: '#3A2E2A', seed: 5, hatch: { color: 'rgba(0,0,0,0.2)', gap: 12 } });
    cityNight(ctx, t, 560, 300, 420, 520); G.rrect(ctx, 544, 284, 452, 552, 8, { fill: null, lw: 12, seed: 8 }); G.line(ctx, [[770, 300], [770, 820]], { lw: 8, seed: 9 }); G.rrect(ctx, 530, 820, 480, 26, 4, { fill: '#5A4A40', seed: 10 });
    // foto de la familia pegada en la pared
    G.rrect(ctx, 150, 880, 190, 145, 4, { fill: '#F2EEE6', seed: 11, lw: 3 }); G.rrect(ctx, 163, 893, 164, 108, 2, { fill: '#9AC0D8', seed: 12, lw: 2 }); G.ellipse(ctx, 215, 942, 18, 20, { fill: '#D2A07A', seed: 13, lw: 2 }); G.ellipse(ctx, 272, 956, 13, 15, { fill: '#D6A07A', seed: 14, lw: 2 });
    // cama, maleta, lámpara
    G.rrect(ctx, 80, 1330, 560, 110, 20, { fill: '#C8CCD8', seed: 16 }); G.rrect(ctx, 80, 1430, 560, 130, 8, { fill: '#5A4434', seed: 17 }); G.rrect(ctx, 100, 1260, 170, 80, 36, { fill: '#E8E8EE', seed: 18 });
    G.rrect(ctx, 420, 1460, 170, 100, 10, { fill: '#7A3A2E', seed: 19 }); G.line(ctx, [[480, 1460], [480, 1440], [530, 1440], [530, 1460]], { lw: 5, seed: 20 });
    G.rrect(ctx, 760, 1240, 200, 26, 4, { fill: '#6A4A34', seed: 21 }); G.line(ctx, [[780, 1266], [780, GROUND]], { lw: 8, seed: 22 }); G.line(ctx, [[940, 1266], [940, GROUND]], { lw: 8, seed: 23 });
    G.line(ctx, [[860, 1240], [860, 1130]], { lw: 5, seed: 24 }); G.poly(ctx, [[810, 1130], [910, 1130], [885, 1060], [835, 1060]], { fill: '#E8C070', seed: 25, lw: 3 }); glow(ctx, 860, 1110, 360, '255,205,130', 0.45 * (1 - dim));
    if (dim > 0) { ctx.fillStyle = `rgba(6,8,20,${0.35 * dim})`; ctx.fillRect(0, 0, W, H); }
  }
  function phoneCall(ctx, x, y, s, t, on) { // teléfono con la familia en la pantalla
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12);
    G.rrect(ctx, -60 * s, -100 * s, 120 * s, 200 * s, 18 * s, { fill: '#15181E', seed: 30, lw: 3 });
    if (on > 0) { ctx.globalAlpha = on; ctx.fillStyle = '#BFD8EE'; ctx.fillRect(-50 * s, -86 * s, 100 * s, 172 * s); ctx.save(); ctx.beginPath(); ctx.rect(-50 * s, -86 * s, 100 * s, 172 * s); ctx.clip();
      Ch.person(ctx, { x: -18 * s, y: 110 * s, s: 0.32 * s, pose: 'stand', style: WIFE, eyes: 'happy', mouth: 'smile', gesture: 'wave' }); Ch.person(ctx, { x: 26 * s, y: 110 * s, s: 0.24 * s, pose: 'stand', style: KID, eyes: 'happy', mouth: 'open', gesture: 'wave' }); ctx.restore(); ctx.globalAlpha = 1; }
    ctx.restore(); if (on > 0) glow(ctx, x, y, 260, '190,220,255', 0.4 * on);
  }
  function scene1(ctx, t) { // de noche, sentado en la cama, mira la foto de su familia
    const lt = t - SEG[0][0];
    zoomAt(ctx, 420, 1100, lerp(1.0, 1.1, sm(lt, 0, 6)), () => { room(ctx, t, 0); Ch.person(ctx, { x: 380, y: 1330, s: 1.3, pose: 'sit', style: MAN, eyes: 'normal', brows: 'worried', mouth: 'flat', look: -0.6, lookY: -0.6, headRot: -0.05 }); });
    grade(ctx, '#3A4A8A', 0.35);
  }
  function scene2(ctx, t) { // videollamada; luego la pantalla se apaga y pesa el silencio
    const lt = t - SEG[1][0], D = SEG[1][1] - SEG[1][0], on = 1 - sm(lt, D * 0.55, D * 0.65), dim = sm(lt, D * 0.6, D * 0.8);
    room(ctx, t, dim);
    Ch.person(ctx, { x: 380, y: 1330, s: 1.3, pose: 'sit', style: MAN, eyes: on > 0.5 ? 'happy' : 'normal', brows: on > 0.5 ? 'up' : 'worried', mouth: on > 0.5 ? 'smile' : 'flat', look: 0.6, lookY: on > 0.5 ? 0 : 0.8, handR: [90, -175] });
    phoneCall(ctx, 380 + 1.3 * 115, 1330 - 1.3 * 190, 1.15, t, on);
    grade(ctx, '#3A4A8A', 0.35);
  }
  function busAt(ctx, x) { G.rrect(ctx, x, 1300, 520, 230, 24, { fill: '#E2A23E', seed: 40, hatch: { color: 'rgba(0,0,0,0.1)', gap: 9 } }); for (let k = 0; k < 4; k++) G.rrect(ctx, x + 30 + k * 120, 1330, 96, 80, 8, { fill: '#BFD8EE', seed: 41 + k, lw: 3 }); for (const wx of [x + 100, x + 420]) G.ellipse(ctx, wx, 1530, 38, 38, { fill: '#222', seed: 46 + wx, lw: 3 }); }
  function scene3(ctx, t) { // amanecer en la ciudad: camina al trabajo entre gente que no lo mira
    const lt = t - SEG[2][0];
    const g = ctx.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, '#5A78A8'); g.addColorStop(0.7, '#E8B890'); g.addColorStop(1, '#F2CDA0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, GROUND);
    buildings(ctx, t, GROUND - 60, 10, 500, 980, '#7A86A8', '#FFE3A0', 21, 0.15, -lt * 6); buildings(ctx, t, GROUND - 20, 8, 300, 640, '#5E6888', '#FFE3A0', 22, 0.2, -lt * 14);
    G.poly(ctx, [[-20, GROUND - 20], [W + 20, GROUND - 20], [W + 20, H + 20], [-20, H + 20]], { fill: '#8A8890', seed: 50, hatch: { color: 'rgba(0,0,0,0.12)', gap: 12 } });
    busAt(ctx, lerp(1200, -700, clamp(lt / 3.2)));
    for (let k = 0; k < 3; k++) { const px = ((900 - lt * (90 + k * 30) + k * 380) % 1300) - 100; ctx.save(); ctx.globalAlpha = 0.85; Ch.person(ctx, { x: px, y: GROUND + 20, s: 1.0, pose: 'walk', walk: t * 1.8 + k, facing: -1, style: { ...MAN, shirt: ['#6A6A70', '#7A6050', '#506A60'][k], hairStyle: ['bun', 'short', 'buzz'][k], facialHair: 'none' }, eyes: 'normal', look: -1 }); ctx.restore(); }
    const p = Ch.walk(lt, { x0: 200, speed: 80, t0: 0, s: 1.3 });
    Ch.person(ctx, { ...p, y: GROUND, s: 1.3, style: MAN, eyes: 'normal', brows: 'neutral', mouth: 'flat', lookY: 0.4 });
    grade(ctx, '#E8A070', 0.18);
  }
  function scene4(ctx, t) { // azotea al amanecer: Jesús se acerca y lo llama por su nombre
    const lt = t - SEG[3][0], app = sm(lt, 0, 1.2), reach = sm(lt, 1.4, 2.2), looks = sm(lt, 2.0, 3.0);
    const g = ctx.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, '#4A78B0'); g.addColorStop(0.6, '#F4B47A'); g.addColorStop(1, '#FFD8A0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, GROUND);
    glow(ctx, 540, 1080, 700, '255,214,150', 0.6); G.ellipse(ctx, 540, 1080, 90, 90, { fill: '#FFF2C8', seed: 60, lw: 2 });
    buildings(ctx, t, GROUND - 120, 10, 200, 520, '#7A6A8A', '#FFE3A0', 31, 0.1);
    G.poly(ctx, [[-20, GROUND - 120], [W + 20, GROUND - 120], [W + 20, H + 20], [-20, H + 20]], { fill: '#9A8478', seed: 61, hatch: { color: 'rgba(0,0,0,0.12)', gap: 12 } });
    G.rrect(ctx, 760, GROUND - 200, 90, 80, 10, { fill: '#B8603E', seed: 62 }); for (let k = 0; k < 5; k++) G.ellipse(ctx, 780 + k * 12, GROUND - 230 - (k % 2) * 16, 22, 30, { fill: '#5E8A4E', seed: 63 + k, lw: 2 });
    G.rrect(ctx, 200, GROUND - 120 - 10, 460, 24, 6, { fill: '#6A4A34', seed: 70 }); // banca
    Ch.person(ctx, { x: 340, y: GROUND - 130, s: 1.3, pose: 'sit', style: MAN, eyes: looks > 0.3 ? 'normal' : 'closed', brows: looks > 0.5 ? 'up' : 'worried', mouth: looks > 0.6 ? 'smile' : 'flat', look: looks });
    jesus(ctx, { x: lerp(820, 600, sm(lt, 0.3, 1.4)), y: GROUND - 120, s: 1.35, facing: -1, look: -1, ...(lt > 0.3 && lt < 1.4 ? { pose: 'walk', walk: lt * 1.5 } : {}), handL: reach > 0 ? [lerp(-92, -150, reach), lerp(-90, -200, reach)] : undefined }, app);
    for (let i = 0; i < 16; i++) spark(ctx, U.hash(i, 9) * W, 300 + U.hash(i, 10) * 900 - (t * 18 % 200), 2 + U.hash(i, 11) * 2, 0.7 * app * Math.max(0, Math.sin(t * 1.5 + i)));
    grade(ctx, '#F0A060', 0.15);
  }
  function scene5(ctx, t) { // versículo: el camino de su pueblo a la ciudad; en cada paso, una luz lo acompaña
    const lt = t - SEG[4][0], D = SEG[4][1] - SEG[4][0], k = sm(lt, 0.4, D - 1.5);
    G.rrect(ctx, 0, 0, W, H, 0, { fill: '#E8D8B8', seed: 80, lw: 0, hatch: { color: 'rgba(120,90,50,0.08)', gap: 14 } }); // papel de mapa
    G.poly(ctx, [[140, 1500], [260, 1400], [380, 1500]], { fill: '#B8603E', seed: 81 }); G.rrect(ctx, 170, 1500, 180, 120, 4, { fill: '#F2E2C8', seed: 82 }); G.line(ctx, [[420, 1620], [440, 1440]], { lw: 8, color: '#6A4A2E', seed: 83 }); for (let a = 0; a < 5; a++) G.line(ctx, [[440, 1440], [440 + Math.cos(a * 1.25 - 2.6) * 70, 1440 + Math.sin(a * 1.25 - 2.6) * 50]], { lw: 8, color: '#4E7A3E', seed: 84 + a });
    G.text(ctx, 'mi tierra', 160, 1700, { size: 56, color: '#5A3E28', fam: 'Caveat' });
    buildings(ctx, t, 640, 5, 160, 340, '#7A86A8', '#FFE3A0', 41, 0.3, 560); G.text(ctx, 'aquí', 760, 720, { size: 56, color: '#5A3E28', fam: 'Caveat' });
    const P = [[290, 1450], [420, 1250], [300, 1080], [520, 960], [700, 860], [820, 700]], N = 60, pts = [];
    for (let i = 0; i <= N * k; i++) { const u = i / N * (P.length - 1), a = Math.floor(u), f = u - a, p0 = P[a], p1 = P[Math.min(a + 1, P.length - 1)]; pts.push([lerp(p0[0], p1[0], f), lerp(p0[1], p1[1], f)]); }
    ctx.save(); ctx.setLineDash([18, 16]); if (pts.length > 1) G.line(ctx, pts, { lw: 7, color: '#B8603E', seed: 90 }); ctx.restore();
    const head = pts[pts.length - 1] || P[0]; glow(ctx, head[0], head[1], 140, '255,220,150', 0.7); spark(ctx, head[0], head[1], 5, 1);
    pts.forEach((p, i) => { if (i % 8 === 0) spark(ctx, p[0] + 26, p[1] - 10, 2.5, 0.8 * Math.max(0, Math.sin(t * 2 + i))); });
  }
  function scene6(ctx, t) { // en el balcón, bajo la misma luna que mira su familia; Jesús a su lado
    const lt = t - SEG[5][0], inset = sm(lt, 0.4, 1.4);
    const g = ctx.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, '#06102A'); g.addColorStop(1, '#22305A'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, GROUND); stars(ctx, t, 1);
    glow(ctx, 540, 360, 380, '210,225,255', 0.5); G.ellipse(ctx, 540, 360, 120, 120, { fill: '#F1F4FF', seed: 100, lw: 3 });
    buildings(ctx, t, GROUND - 120, 12, 200, 560, '#1A2240', '#FFD98A', 51, 0.4);
    G.poly(ctx, [[-20, GROUND - 120], [W + 20, GROUND - 120], [W + 20, H + 20], [-20, H + 20]], { fill: '#3A3A46', seed: 101 }); G.line(ctx, [[0, GROUND - 330], [W, GROUND - 330]], { lw: 10, seed: 102 }); for (let x = 40; x < W; x += 80) G.line(ctx, [[x, GROUND - 330], [x, GROUND - 120]], { lw: 6, seed: 103 + x });
    Ch.person(ctx, { x: 470, y: GROUND - 120, s: 1.3, pose: 'stand', style: MAN, eyes: 'normal', brows: 'up', mouth: 'smile', lookY: -1, look: 0.2 });
    jesus(ctx, { x: 710, y: GROUND - 120, s: 1.35, facing: -1, look: -0.4, lookY: -0.7, handL: [-150, -300] });
    if (inset > 0) { // burbuja: su familia allá, mirando la misma luna
      ctx.save(); ctx.globalAlpha = inset; G.ellipse(ctx, 250, 790, 175, 125, { fill: '#2A3A6A', seed: 110, lw: 5 }); ctx.beginPath(); ctx.ellipse(250, 790, 166, 116, 0, 0, 7); ctx.clip();
      ctx.fillStyle = '#3A6A4A'; ctx.fillRect(80, 840, 340, 100); G.ellipse(ctx, 190, 720, 22, 22, { fill: '#F1F4FF', seed: 111, lw: 2 });
      Ch.person(ctx, { x: 230, y: 880, s: 0.36, pose: 'stand', style: WIFE, eyes: 'normal', mouth: 'smile', lookY: -1 }); Ch.person(ctx, { x: 290, y: 880, s: 0.27, pose: 'stand', style: KID, eyes: 'normal', mouth: 'smile', lookY: -1 }); ctx.restore();
      ctx.globalAlpha = inset; for (let k = 0; k < 3; k++) G.ellipse(ctx, 400 + k * 22, 920 + k * 30, 14 - k * 3, 12 - k * 3, { fill: '#F2EEE6', seed: 112 + k, lw: 2 }); ctx.globalAlpha = 1;
    }
    grade(ctx, '#3A4A8A', 0.3);
  }
  Studio.film({
    draw(ctx, t) {
      const i = SEG.findIndex((s, k) => t < s[1] || k === SEG.length - 1);
      [scene1, scene2, scene3, scene4, scene5, scene6][i](ctx, t);
      const into = t - SEG[i][0], out = SEG[i][1] - t;
      const f = Math.max(i > 0 ? 1 - clamp(into / 0.35) : 0, i < SEG.length - 1 ? 1 - clamp(out / 0.35) : 0);
      if (f > 0) { ctx.fillStyle = `rgba(6,8,14,${f * 0.85})`; ctx.fillRect(0, 0, W, H); }
      captions(ctx, t);
      if (t < 0.4) { ctx.fillStyle = `rgba(0,0,0,${1 - t / 0.4})`; ctx.fillRect(0, 0, W, H); }
    },
    post: { paper: 0.35, vignette: 0.42, grain: 0.05 },
  });
})();
