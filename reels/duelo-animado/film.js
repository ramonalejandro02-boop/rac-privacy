// "Para el que extraña a alguien que ya no está" — cuento animado. Cada cuadro es función pura de t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const GROUND = 1560;
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));

  const MAN = { skin: '#CF9A74', hair: '#8A7C72', hairStyle: 'short', facialHair: 'mustache', outfit: 'shirt', shirt: '#5E7A6A', collar: '#4E6858', bottoms: 'pants', shorts: '#3A3A44', build: 'regular', sleeves: 'long' };
  const WIFE = { skin: '#D8A884', hair: '#6A5040', hairStyle: 'long', outfit: 'dress', shirt: '#C88AA0', build: 'slim', sleeves: 'long' };
  const JESUS = { skin: '#E0B089', hair: '#5A3A22', hairStyle: 'long', facialHair: 'beard', outfit: 'thobe', robe: '#F3EEE4', sleeves: 'long', build: 'regular' };
  globalThis.CAST = { senor: MAN, esposa: WIFE, jesus: JESUS };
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
  // ---------- comedor con la silla vacía ----------
  const SEAT = 1330;
  function chairAt(ctx, x, f = 1, glowA = 0) { if (glowA > 0) glow(ctx, x, SEAT - 120, 260, '255,222,170', glowA); G.rrect(ctx, x - 75, SEAT, 150, 20, 4, { fill: '#5A3A28', seed: 80 + x }); G.line(ctx, [[x - 62, SEAT], [x - 62, GROUND]], { lw: 10, seed: 81 + x }); G.line(ctx, [[x + 62, SEAT], [x + 62, GROUND]], { lw: 10, seed: 82 + x }); G.line(ctx, [[x + 75 * f, SEAT], [x + 75 * f, SEAT - 280]], { lw: 12, seed: 83 + x }); G.line(ctx, [[x + 75 * f, SEAT - 200], [x + 40 * f, SEAT - 200]], { lw: 8, seed: 84 + x }); }
  function table(ctx, t) {
    G.rrect(ctx, 260, 1220, 560, 36, 8, { fill: '#7A5236', seed: 72 }); G.line(ctx, [[300, 1256], [300, GROUND]], { lw: 14, seed: 73 }); G.line(ctx, [[780, 1256], [780, GROUND]], { lw: 14, seed: 74 });
    G.ellipse(ctx, 400, 1214, 60, 12, { fill: '#F2EEE6', seed: 75, lw: 3 }); G.ellipse(ctx, 680, 1214, 60, 12, { fill: '#F2EEE6', seed: 76, lw: 3 });
    G.rrect(ctx, 528, 1130, 24, 86, 4, { fill: '#F4EEDC', seed: 77, lw: 3 }); const fl = 1 + 0.12 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23); glow(ctx, 540, 1112, 220, '255,200,120', 0.55); G.ellipse(ctx, 540, 1112, 9 * fl, 18 * fl, { fill: '#FFD27A', seed: 78, lw: 2 });
  }
  function photo(ctx, x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); G.rrect(ctx, -46 * s, -58 * s, 92 * s, 116 * s, 6, { fill: '#C9B48A', seed: 150, lw: 3 }); G.rrect(ctx, -34 * s, -46 * s, 68 * s, 84 * s, 4, { fill: '#8AA4C0', seed: 151, lw: 2 }); G.ellipse(ctx, 0, -14 * s, 14 * s, 16 * s, { fill: '#D8A884', seed: 152, lw: 2 }); G.ellipse(ctx, 0, 22 * s, 22 * s, 16 * s, { fill: '#C88AA0', seed: 153, lw: 2 }); ctx.restore(); }
  function scene1(ctx, t) { // cena con la silla vacía
    const lt = t - SEG[0][0];
    zoomAt(ctx, 540, 1250, lerp(1.0, 1.1, sm(lt, 0, 6)), () => {
      interior(ctx, t, 0.35); chairAt(ctx, 760, 1, 0.25 + 0.1 * Math.sin(t * 1.5)); table(ctx, t); chairAt(ctx, 320, -1);
      Ch.person(ctx, { x: 330, y: SEAT + 10, s: 1.3, pose: 'sit', style: MAN, eyes: 'normal', brows: 'worried', mouth: 'flat', look: 1, headRot: 0.05 });
      photo(ctx, 610, 1175, 0.55, 0.05);
    });
  }
  function scene2(ctx, t) { // toma la foto entre sus manos; una lágrima
    const lt = t - SEG[1][0];
    zoomAt(ctx, 380, 1150, lerp(1.1, 1.22, sm(lt, 0, 6)), () => {
      interior(ctx, t, 0.35); chairAt(ctx, 760, 1, 0.3); table(ctx, t); chairAt(ctx, 320, -1);
      Ch.person(ctx, { x: 330, y: SEAT + 10, s: 1.3, pose: 'sit', style: MAN, eyes: 'normal', brows: 'worried', mouth: 'wavy', lookY: 0.7, look: 0.4, handL: [40, -150], handR: [90, -150] });
      photo(ctx, 330 + 70 * 1.3, SEAT + 10 - 165 * 1.3, 0.8, -0.15);
      const k = (t * 0.6) % 1; spark(ctx, 360, SEAT - 300 + k * 80, 3, 1 - k);
    });
  }
  // ---------- parque con banca ----------
  const BENCH = 1350;
  function park(ctx, t, mood) { // mood 0 lluvioso gris .. 1 atardecer dorado .. 2 noche estrellada
    const night = clamp(mood - 1), day = clamp(mood) * (1 - night);
    const top = mood < 1 ? lerpCol('#5A6270', '#5A86BE', day) : lerpCol('#5A86BE', '#081230', night), mid = mood < 1 ? lerpCol('#7E8694', '#F2C08C', day) : lerpCol('#F2C08C', '#1C2A50', night);
    sky(ctx, top, mid, mid); if (night > 0) stars(ctx, t, night);
    if (day > 0.3 && night < 0.5) glow(ctx, W / 2, 1000, 600, '255,200,140', 0.45 * day * (1 - night));
    G.poly(ctx, [[-60, 1250], [300, 1180], [700, 1240], [1140, 1170], [1140, H + 50], [-60, H + 50]], { fill: lerpCol(lerpCol('#4E5E50', '#6E8A58', day), '#1C2A24', night), seed: 160, hatch: { color: 'rgba(0,0,0,0.12)', gap: 10 } });
    G.line(ctx, [[930, GROUND], [930, 820]], { lw: 22, seed: 161 }); for (let k = 0; k < 7; k++) G.ellipse(ctx, 930 + Math.cos(k) * 110, 780 + Math.sin(k * 1.7) * 70, 110, 80, { fill: lerpCol(lerpCol('#46604A', '#5E8A4E', day), '#16241E', night), seed: 162 + k, lw: 3 });
    G.poly(ctx, [[-60, GROUND], [1140, GROUND], [1140, H + 50], [-60, H + 50]], { fill: lerpCol(lerpCol('#5A5E58', '#B89C7A', day), '#22242A', night), seed: 170, hatch: { color: 'rgba(0,0,0,0.15)', gap: 11 } });
  }
  function bench(ctx) { G.rrect(ctx, 200, BENCH, 600, 26, 6, { fill: '#7A5236', seed: 180 }); G.rrect(ctx, 200, BENCH - 150, 600, 22, 6, { fill: '#7A5236', seed: 181 }); G.rrect(ctx, 200, BENCH - 90, 600, 22, 6, { fill: '#7A5236', seed: 182 }); for (const x of [230, 770]) G.line(ctx, [[x, BENCH - 150], [x, GROUND]], { lw: 14, seed: 183 + x }); }
  function rain(ctx, t, a) { if (a <= 0) return; ctx.strokeStyle = `rgba(200,215,235,${a})`; ctx.lineWidth = 2.5; for (let i = 0; i < 200; i++) { const x = U.hash(i, 77) * (W + 200) - 100, y = ((U.hash(i, 78) * H + t * 1500 * (0.8 + 0.4 * U.hash(i, 79))) % (H + 120)) - 60; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 46); ctx.stroke(); } }
  function flowers(ctx, t, k) { for (let i = 0; i < 14; i++) { const g = clamp(k * 1.6 - U.hash(i, 5) * 0.6); if (g <= 0) continue; const x = 90 + U.hash(i, 6) * 900, y = GROUND + 10 + U.hash(i, 7) * 120, h = 60 * g; G.line(ctx, [[x, y], [x, y - h]], { lw: 4, color: '#4E7A3E', seed: 190 + i }); const c = ['#F2C14E', '#E87A9A', '#F4EEDC', '#C88AE0'][i % 4]; for (let p = 0; p < 5; p++) G.ellipse(ctx, x + Math.cos(p * 1.26) * 12 * g, y - h + Math.sin(p * 1.26) * 12 * g, 9 * g, 9 * g, { fill: c, seed: 200 + i * 5 + p, lw: 2 }); G.ellipse(ctx, x, y - h, 6 * g, 6 * g, { fill: '#F2A93E', seed: 260 + i, lw: 2 }); } }
  function scene3(ctx, t) { // lluvia en el parque; en la banca, su recuerdo aparece y se desvanece
    const lt = t - SEG[2][0];
    park(ctx, t, 0); bench(ctx);
    const ghost = Math.max(0, Math.sin(Math.PI * clamp(lt / (SEG[2][1] - SEG[2][0]))));
    ctx.save(); ctx.globalAlpha = 0.45 * ghost; glow(ctx, 600, BENCH - 200, 260, '255,236,210', 0.4); Ch.person(ctx, { x: 620, y: BENCH + 10, s: 1.2, pose: 'sit', style: WIFE, eyes: 'happy', mouth: 'smile', look: -1 }); ctx.restore();
    Ch.person(ctx, { x: 380, y: BENCH + 10, s: 1.3, pose: 'sit', style: MAN, eyes: 'normal', brows: 'worried', mouth: 'flat', look: 1 });
    rain(ctx, t, 0.5);
  }
  function scene4(ctx, t) { // deja de llover; Jesús se sienta a su lado y lo abraza
    const lt = t - SEG[3][0], light = sm(lt, 0.2, 1.8), sit = sm(lt, 0.6, 1.6), hug = sm(lt, 1.6, 2.4);
    park(ctx, t, 0.55 * light); glow(ctx, 700, 300, 500, '255,230,180', 0.4 * light); bench(ctx);
    Ch.person(ctx, { x: 380, y: BENCH + 10, s: 1.3, pose: 'sit', style: MAN, eyes: 'closed', brows: 'worried', mouth: 'wavy', gesture: hug > 0.5 ? 'facepalm' : undefined });
    const k = (t * 0.6) % 1; if (hug > 0.5) spark(ctx, 430, BENCH - 260 + k * 70, 3, 1 - k);
    jesus(ctx, sit < 1 ? { x: lerp(880, 640, sit), y: GROUND, pose: 'walk', walk: lt * 1.5, s: 1.3, facing: -1 } : { x: 640, y: BENCH + 10, pose: 'sit', s: 1.3, facing: -1, look: -1, eyes: 'closed', mouth: 'flat', handL: hug > 0 ? [lerp(-62, -170, hug), lerp(-6, -150, hug)] : undefined }, light);
    rain(ctx, t, 0.5 * (1 - light));
  }
  function scene5(ctx, t) { // versículo: atardecer dorado, brotan flores alrededor de la banca
    const lt = t - SEG[4][0];
    park(ctx, t, 1); bench(ctx); flowers(ctx, t, sm(lt, 0.5, 6));
    Ch.person(ctx, { x: 380, y: BENCH + 10, s: 1.3, pose: 'sit', style: MAN, eyes: 'normal', brows: 'up', mouth: 'smile', look: 0.8 });
    jesus(ctx, { x: 640, y: BENCH + 10, pose: 'sit', s: 1.3, facing: -1, look: -0.8, handL: [-170, -150] });
    for (let i = 0; i < 18; i++) spark(ctx, U.hash(i, 9) * W, 400 + U.hash(i, 10) * 900 - (t * 18 % 200), 2 + U.hash(i, 11) * 2, 0.7 * Math.max(0, Math.sin(t * 1.5 + i)));
  }
  function scene6(ctx, t) { // de noche mira las estrellas; Jesús a su lado
    const lt = t - SEG[5][0];
    zoomAt(ctx, W / 2, 1300, lerp(1.06, 1.0, sm(lt, 0, 6)), () => {
      park(ctx, t, 2); const sx = 700, sy = 420; glow(ctx, sx, sy, 160, '255,240,210', 0.6 + 0.2 * Math.sin(t * 2)); spark(ctx, sx, sy, 7, 1);
      Ch.person(ctx, { x: 420, y: GROUND, s: 1.3, pose: 'stand', style: MAN, eyes: 'normal', brows: 'up', mouth: 'smile', lookY: -1, look: 0.4 });
      jesus(ctx, { x: 640, y: GROUND, s: 1.35, facing: -1, look: -0.5, lookY: -0.6, handL: [-150, -300] });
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
