// "Para el matrimonio que está pasando por una tormenta" — cuento animado, todo en un mismo estilo. Función pura de t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const GROUND = 1560;
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));

  const HUS = { skin: '#C98E64', hair: '#241812', hairStyle: 'short', facialHair: 'trimmed', outfit: 'shirt', shirt: '#4E7A6A', collar: '#3E6656', bottoms: 'pants', shorts: '#2E3442', build: 'regular', sleeves: 'long' };
  const WIF = { skin: '#D8A884', hair: '#3A2418', hairStyle: 'long', outfit: 'dress', shirt: '#B85A6E', build: 'slim', sleeves: 'long' };
  const JESUS = { skin: '#E0B089', hair: '#5A3A22', hairStyle: 'long', facialHair: 'beard', outfit: 'thobe', robe: '#F3EEE4', sleeves: 'long', build: 'regular' };
  globalThis.CAST = { esposo: HUS, esposa: WIF, jesus: JESUS };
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
  function grade(ctx, col, a) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = col; ctx.globalAlpha = a; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const MAT = 1320;
  function bed(ctx) { G.rrect(ctx, 60, 1060, 70, 500, 14, { fill: '#5A3E2E', seed: 200 }); G.rrect(ctx, 80, MAT, 820, 130, 22, { fill: '#D8D4CC', seed: 201 }); G.rrect(ctx, 80, MAT + 120, 820, 140, 10, { fill: '#5A4030', seed: 202, hatch: { color: 'rgba(0,0,0,0.2)', gap: 9 } }); G.rrect(ctx, 110, MAT - 70, 200, 90, 40, { fill: '#EEEAE2', seed: 203 }); G.rrect(ctx, 320, MAT - 70, 200, 90, 40, { fill: '#EEEAE2', seed: 204 }); }
  function scene1(ctx, t) { // ella acostada despierta; él sentado de espaldas en la orilla de la cama
    const lt = t - SEG[0][0];
    zoomAt(ctx, 540, 1250, lerp(1.0, 1.1, sm(lt, 0, 6)), () => {
      interior(ctx, t, 0); bed(ctx);
      Ch.person(ctx, { x: 700, y: MAT - 34, s: 1.15, rot: -Math.PI / 2, pose: 'stand', style: WIF, eyes: 'normal', brows: 'worried', mouth: 'flat', look: -1, crossArms: true });
      G.poly(ctx, [[300, MAT - 60], [890, MAT - 50], [895, MAT + 115], [290, MAT + 120]], { fill: '#5A6E96', lw: 5, seed: 205, hatch: { color: 'rgba(255,255,255,0.08)', gap: 10 } });
      Ch.person(ctx, { x: 820, y: MAT + 20, s: 1.25, pose: 'sit', style: HUS, eyes: 'normal', brows: 'worried', mouth: 'flat', look: 1, headRot: 0.1 });
    });
    grade(ctx, '#3A4A8A', 0.35);
  }
  function scene2(ctx, t) { // la mesa del desayuno: silencio, cada quien mira a otro lado; una grieta entre los dos
    const lt = t - SEG[1][0], crack = sm(lt, 0.6, 3.5);
    kitchen(ctx, t, 0.15); chair(ctx, 260); chair(ctx, 860);
    Ch.person(ctx, { x: 260, y: 1340, s: 1.25, pose: 'sit', style: WIF, eyes: 'normal', brows: 'worried', mouth: 'flat', look: -1 });
    Ch.person(ctx, { x: 860, y: 1340, s: 1.25, pose: 'sit', style: HUS, eyes: 'normal', brows: 'neutral', mouth: 'flat', look: 1, gesture: 'phone' });
    grade(ctx, '#5A7AAA', 0.3);
  }
  function scene3(ctx, t) { // cada quien en su lado de la casa: ella llora en la ventana, él con la cabeza entre las manos
    const lt = t - SEG[2][0];
    interior(ctx, t, 0);
    G.rrect(ctx, 520, 0, 40, GROUND, 0, { fill: '#2A2230', seed: 220 }); // pared que los separa
    G.rrect(ctx, 600, 1300, 380, 140, 28, { fill: '#5E6A80', seed: 221 }); G.rrect(ctx, 600, 1200, 380, 120, 28, { fill: '#56627A', seed: 222 });
    Ch.person(ctx, { x: 300, y: GROUND, s: 1.25, pose: 'stand', style: WIF, gesture: 'facepalm', eyes: 'closed', brows: 'worried', mouth: 'wavy' });
    const k = (t * 0.6) % 1; spark(ctx, 330, 1100 + k * 80, 3, 1 - k);
    Ch.person(ctx, { x: 790, y: 1310, s: 1.25, pose: 'sit', style: HUS, gesture: 'facepalm', eyes: 'closed', brows: 'worried', mouth: 'flat' });
    grade(ctx, '#3A4A8A', 0.38);
  }
  function scene4(ctx, t) { // entra la luz; Jesús toma la mano de cada uno y los acerca
    const lt = t - SEG[3][0], light = sm(lt, 0, 0.9), reach = sm(lt, 0.7, 1.5), close = sm(lt, 1.5, 3.0);
    interior(ctx, t, light * 0.6); glow(ctx, 540, 600, 700, '255,214,160', 0.5 * light);
    const wx = lerp(230, 330, close), hx = lerp(850, 750, close);
    Ch.person(ctx, { x: wx, y: GROUND, s: 1.25, pose: 'stand', style: WIF, eyes: close > 0.3 ? 'normal' : 'closed', brows: 'up', mouth: close > 0.5 ? 'smile' : 'flat', look: 1, handR: reach > 0 ? [lerp(92, 150, reach), lerp(-90, -170, reach)] : undefined });
    Ch.person(ctx, { x: hx, y: GROUND, s: 1.25, pose: 'stand', style: HUS, eyes: close > 0.3 ? 'normal' : 'closed', brows: 'up', mouth: close > 0.5 ? 'smile' : 'flat', look: -1, handL: reach > 0 ? [lerp(-92, -150, reach), lerp(-90, -170, reach)] : undefined });
    jesus(ctx, { x: 540, y: GROUND, s: 1.4, facing: 1, look: 0, handL: reach > 0 ? [lerp(-92, -150 + 70 * close, reach), lerp(-90, -150, reach)] : undefined, handR: reach > 0 ? [lerp(92, 150 - 70 * close, reach), lerp(-90, -150, reach)] : undefined }, light);
    grade(ctx, '#F0A060', 0.15 * light);
  }
  function braid(ctx, x, y0, y1, k, t) { // cordón de tres dobleces que se trenza con luz
    const cols = [['255,226,150', 0], ['255,250,240', 2.09], ['240,120,110', 4.19]];
    for (const [col, ph] of cols) { const pts = []; const yEnd = lerp(y0, y1, k); for (let y = y0; y >= yEnd; y -= 6) pts.push([x + Math.sin((y0 - y) * 0.035 + ph + t * 0.6) * 34, y]);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (const [lw, al] of [[26, 0.15], [11, 0.45], [5, 1]]) { ctx.strokeStyle = `rgba(${col},${al})`; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
      ctx.restore(); }
    glow(ctx, x, lerp(y0, y1, k), 140, '255,230,170', 0.6 * k);
  }
  function scene5(ctx, t) { // versículo: el cordón de tres dobleces se trenza entre los dos
    const lt = t - SEG[4][0], D = SEG[4][1] - SEG[4][0];
    interior(ctx, t, 0.75); glow(ctx, 540, 700, 750, '255,214,160', 0.5);
    Ch.person(ctx, { x: 300, y: GROUND, s: 1.25, pose: 'stand', style: WIF, eyes: 'normal', brows: 'up', mouth: 'smile', look: 1, handR: [160, -170] });
    Ch.person(ctx, { x: 780, y: GROUND, s: 1.25, pose: 'stand', style: HUS, eyes: 'normal', brows: 'up', mouth: 'smile', look: -1, handL: [-160, -170] });
    braid(ctx, 540, 1400, 700, sm(lt, 0.5, D - 1.0), t);
    for (let i = 0; i < 16; i++) spark(ctx, 300 + U.hash(i, 9) * 480, 700 + U.hash(i, 10) * 700 - (t * 18 % 200), 2 + U.hash(i, 11) * 2, 0.7 * Math.max(0, Math.sin(t * 1.5 + i)));
    grade(ctx, '#F0A060', 0.15);
  }
  function scene6(ctx, t) { // al atardecer caminan tomados de la mano; Jesús detrás, en la luz
    const lt = t - SEG[5][0];
    sky(ctx, '#5A86BE', '#F4C08E', '#FFE0B4'); glow(ctx, 540, 1150, 650, '255,200,140', 0.55); G.ellipse(ctx, 540, 1150, 80, 80, { fill: '#FFF2C8', seed: 230, lw: 2 });
    G.poly(ctx, [[-60, 1300], [300, 1230], [700, 1290], [1140, 1220], [1140, H + 50], [-60, H + 50]], { fill: '#7A9A5E', seed: 231, hatch: { color: 'rgba(0,0,0,0.12)', gap: 10 } });
    G.poly(ctx, [[-60, GROUND], [1140, GROUND], [1140, H + 50], [-60, H + 50]], { fill: '#C8A47A', seed: 232, hatch: { color: 'rgba(0,0,0,0.12)', gap: 11 } });
    jesus(ctx, { x: 900, y: GROUND - 90, s: 1.05, facing: -1, look: -1, mouth: 'smile' }, 0.85);
    const x = 170 + lt * 35;
    Ch.person(ctx, { x, y: GROUND, s: 1.25, pose: 'walk', walk: lt * 1.5, style: WIF, eyes: 'happy', mouth: 'smile', look: 1, handR: [110, -150] });
    Ch.person(ctx, { x: x + 230, y: GROUND, s: 1.25, pose: 'walk', walk: lt * 1.5 + 0.4, style: HUS, eyes: 'happy', mouth: 'smile', look: -1, handL: [-110, -150] });
    for (let i = 0; i < 18; i++) spark(ctx, U.hash(i, 12) * W, 400 + U.hash(i, 13) * 900 - (t * 18 % 200), 2 + U.hash(i, 14) * 2, 0.7 * Math.max(0, Math.sin(t * 1.5 + i)));
    grade(ctx, '#F0A060', 0.18);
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
