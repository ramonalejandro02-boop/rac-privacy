// "Para el que está en un hospital" — cuento animado. Cada cuadro es función pura de t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const GROUND = 1560;
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));

  const PAT = { skin: '#D2A07A', hair: '#3A2A20', hairStyle: 'long', outfit: 'dress', shirt: '#A8C8DC', build: 'regular', sleeves: 'short' };
  const DOC = { skin: '#C08A62', hair: '#2A1E16', hairStyle: 'short', glasses: 'square', outfit: 'suit', robe: '#F4F4F2', trim: '#3A8A8A', bottoms: 'pants', shorts: '#3A4458', build: 'regular' };
  const JESUS = { skin: '#E0B089', hair: '#5A3A22', hairStyle: 'long', facialHair: 'beard', outfit: 'thobe', robe: '#F3EEE4', sleeves: 'long', build: 'regular' };
  globalThis.CAST = { paciente: PAT, doctor: DOC, jesus: JESUS };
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
  // ---------- habitación de hospital ----------
  const MAT = 1290;
  function hospRoom(ctx, t, warm, flowersA = 0) {
    interior(ctx, t, warm);
    ctx.fillStyle = `rgba(150,200,210,${0.12 * (1 - warm)})`; ctx.fillRect(0, 0, W, GROUND); // luz fría de hospital
    // monitor cardiaco
    G.rrect(ctx, 90, 760, 230, 160, 12, { fill: '#1A2228', seed: 300 }); G.line(ctx, [[205, 920], [205, 1000]], { lw: 10, seed: 301 });
    ctx.save(); ctx.beginPath(); ctx.rect(104, 774, 202, 132); ctx.clip(); ctx.strokeStyle = '#5AF0A0'; ctx.lineWidth = 4; ctx.shadowColor = '#5AF0A0'; ctx.shadowBlur = 10; ctx.beginPath();
    for (let x = 0; x <= 202; x += 2) { const ph = ((x + t * 120) % 200) / 200; const y = ph > 0.45 && ph < 0.5 ? -50 : ph >= 0.5 && ph < 0.55 ? 30 : Math.sin(ph * 30) * 3; x === 0 ? ctx.moveTo(104 + x, 840 + y) : ctx.lineTo(104 + x, 840 + y); } ctx.stroke(); ctx.restore();
    // suero
    G.line(ctx, [[960, GROUND], [960, 700]], { lw: 8, seed: 302 }); G.line(ctx, [[920, 700], [1000, 700]], { lw: 6, seed: 303 }); G.rrect(ctx, 935, 710, 50, 90, 14, { fill: 'rgba(210,235,245,0.85)', seed: 304, lw: 3 }); G.line(ctx, [[960, 800], [930, 1000], [820, 1180]], { lw: 3, seed: 305, color: '#9AB8C8' });
    // flores en el buró
    if (flowersA > 0) { ctx.save(); ctx.globalAlpha = flowersA; G.rrect(ctx, 840, 1150, 60, 90, 10, { fill: '#8AB8D8', seed: 306 }); for (let i = 0; i < 5; i++) { G.line(ctx, [[870, 1150], [840 + i * 16, 1080 - (i % 2) * 20]], { lw: 3, color: '#4E7A3E', seed: 307 + i }); G.ellipse(ctx, 840 + i * 16, 1080 - (i % 2) * 20, 16, 16, { fill: ['#F2C14E', '#E87A9A', '#F4EEDC'][i % 3], seed: 312 + i, lw: 2 }); } ctx.restore(); }
  }
  function hospBed(ctx) { G.rrect(ctx, 150, MAT, 700, 120, 20, { fill: '#EEF2F4', seed: 320 }); G.rrect(ctx, 150, MAT + 110, 700, 40, 8, { fill: '#9AA8B4', seed: 321 }); for (const x of [190, 810]) G.line(ctx, [[x, MAT + 150], [x, GROUND]], { lw: 12, seed: 322 + x }); G.rrect(ctx, 130, MAT - 220, 40, 380, 10, { fill: '#B8C4CC', seed: 324 }); G.rrect(ctx, 180, MAT - 60, 220, 80, 36, { fill: '#FFFFFF', seed: 325 }); }
  function sheet(ctx) { G.poly(ctx, [[400, MAT - 60], [850, MAT - 50], [860, MAT + 110], [380, MAT + 115]], { fill: '#D8E6EE', lw: 4, seed: 326, hatch: { color: 'rgba(0,0,0,0.05)', gap: 10 } }); }
  function lyingPat(ctx, o) { Ch.person(ctx, { x: 800, y: MAT - 30, s: 1.2, rot: -Math.PI / 2, pose: 'stand', style: PAT, handL: [-28, -205], handR: [30, -215], ...o }); }
  function scene1(ctx, t) { // de noche, acostada, despierta; el monitor late
    const lt = t - SEG[0][0];
    zoomAt(ctx, 540, 1200, lerp(1.0, 1.1, sm(lt, 0, 6)), () => { hospRoom(ctx, t, 0); hospBed(ctx); lyingPat(ctx, { eyes: 'normal', brows: 'worried', mouth: 'flat', look: Math.sin(t * 0.7) * 0.6 }); sheet(ctx); });
  }
  function scene2(ctx, t) { // el doctor le explica con su tabla; ella siente miedo
    const lt = t - SEG[1][0];
    hospRoom(ctx, t, 0.1); hospBed(ctx);
    Ch.person(ctx, { x: 380, y: MAT + 10, s: 1.25, pose: 'sit', style: PAT, eyes: lt > 2 ? 'wide' : 'normal', brows: 'worried', mouth: lt > 2 ? 'o' : 'flat', look: 1 });
    Ch.person(ctx, { x: 760, y: GROUND, s: 1.35, pose: 'stand', style: DOC, eyes: 'normal', brows: 'neutral', mouth: Math.sin(t * 9) > 0 ? 'open' : 'flat', look: -1, handR: [60, -260], handL: [-40, -250] });
    G.rrect(ctx, 760 + 10, GROUND - 1.35 * 300, 70, 95, 6, { fill: '#C9A06A', seed: 330 }); G.rrect(ctx, 778, GROUND - 1.35 * 300 + 14, 54, 70, 3, { fill: '#F6F2EA', seed: 331, lw: 2 });
    for (let i = 0; i < 3; i++) { const a = sm(lt, 0.8 + i * 0.7, 1.2 + i * 0.7) * (1 - sm(lt, 4.5, 5.2)); if (a > 0) G.text(ctx, ['?', '¿?', '?'][i], 520 + i * 70, 860 - i * 50, { size: 70, color: `rgba(240,240,250,${a})`, fam: 'Caveat' }); }
  }
  function scene3(ctx, t) { // sola, sentada en la orilla de la cama, la mano en el pecho
    const lt = t - SEG[2][0];
    zoomAt(ctx, 420, 1150, lerp(1.05, 1.18, sm(lt, 0, 5)), () => {
      hospRoom(ctx, t, 0); hospBed(ctx);
      Ch.person(ctx, { x: 420, y: MAT + 10, s: 1.25, pose: 'sit', style: PAT, eyes: 'closed', brows: 'worried', mouth: 'wavy', handR: [10, -150], headRot: 0.12 });
    });
  }
  function scene4(ctx, t) { // entra la luz; Jesús toma su mano
    const lt = t - SEG[3][0], light = sm(lt, 0, 1.5), reach = sm(lt, 1.4, 2.4), looks = sm(lt, 2.0, 3.0);
    hospRoom(ctx, t, light * 0.5); glow(ctx, 780, 520, 650, '255,214,160', 0.5 * light); hospBed(ctx);
    Ch.person(ctx, { x: 420, y: MAT + 10, s: 1.25, pose: 'sit', style: PAT, eyes: looks > 0.3 ? 'normal' : 'closed', brows: looks > 0.5 ? 'up' : 'worried', mouth: looks > 0.6 ? 'smile' : 'wavy', look: looks, handR: [lerp(10, 110, reach), lerp(-150, -120, reach)] });
    jesus(ctx, { x: 700, y: GROUND, s: 1.4, facing: -1, look: -1, handL: reach > 0 ? [lerp(-92, -150, reach), lerp(-90, -150, reach)] : undefined }, light);
    for (let i = 0; i < 14; i++) spark(ctx, 560 + U.hash(i, 3) * 400, 300 + U.hash(i, 4) * 900 - (t * 20 % 200), 2 + U.hash(i, 5) * 2, light * Math.max(0, Math.sin(t * 1.7 + i)));
  }
  function scene5(ctx, t) { // versículo: un valle oscuro; caminan juntos con una luz que los rodea
    const lt = t - SEG[4][0];
    sky(ctx, '#05070E', '#141A28', '#1A2232');
    G.poly(ctx, [[-60, 700], [260, 1000], [420, 1200], [540, 1300], [-60, 1300]], { fill: '#0E1218', seed: 340 }); G.poly(ctx, [[1140, 650], [820, 980], [660, 1200], [540, 1300], [1140, 1300]], { fill: '#0E1218', seed: 341 });
    G.poly(ctx, [[-60, 1300], [1140, 1300], [1140, H + 40], [-60, H + 40]], { fill: '#1A1E26', seed: 342 });
    const x = lerp(300, 520, sm(lt, 0, 8)), lightR = 420 + 40 * Math.sin(t * 2);
    glow(ctx, x + 120, 1250, lightR, '255,220,160', 0.55);
    Ch.person(ctx, { x, y: GROUND, s: 1.25, pose: 'walk', walk: lt * 1.4, style: PAT, eyes: 'normal', brows: 'neutral', mouth: 'smile', look: 1 });
    jesus(ctx, { x: x + 240, y: GROUND, s: 1.35, pose: 'walk', walk: lt * 1.4 + 0.5, facing: 1, look: -0.6 });
    for (let i = 0; i < 16; i++) spark(ctx, x - 100 + U.hash(i, 8) * 500, 900 + U.hash(i, 9) * 500 - (t * 25 % 200), 2 + U.hash(i, 10) * 2, 0.8 * Math.max(0, Math.sin(t * 1.6 + i)));
  }
  function scene6(ctx, t) { // amanece en la habitación: flores, el monitor estable, ella sonríe en paz
    const lt = t - SEG[5][0];
    zoomAt(ctx, 540, 1200, lerp(1.08, 1.0, sm(lt, 0, 6)), () => {
      hospRoom(ctx, t, 0.9, 1); glow(ctx, 780, 500, 700, '255,214,160', 0.6); hospBed(ctx);
      Ch.person(ctx, { x: 420, y: MAT + 10, s: 1.25, pose: 'sit', style: PAT, eyes: 'happy', brows: 'up', mouth: 'smile', gesture: lt > 1.5 ? 'dua' : undefined });
      jesus(ctx, { x: 960 - 60, y: GROUND, s: 1.25, facing: -1, look: -1, mouth: 'smile' });
      for (let i = 0; i < 16; i++) spark(ctx, 300 + U.hash(i, 11) * 650, 300 + U.hash(i, 12) * 900 - (t * 18 % 200), 2 + U.hash(i, 13) * 2, 0.7 * Math.max(0, Math.sin(t * 1.5 + i)));
    });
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
