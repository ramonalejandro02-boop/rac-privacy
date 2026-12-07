// "Si has tocado muchas puertas" — cuento animado motivacional, todo en un mismo estilo. Función pura de t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const GROUND = 1560;
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));

  const HERO = { skin: '#C98E64', hair: '#1E140E', hairStyle: 'short', facialHair: 'stubble', outfit: 'shirt', shirt: '#E6E2DA', collar: '#C8C2B8', bottoms: 'pants', shorts: '#2E3A52', build: 'regular', sleeves: 'long' };
  const JESUS = { skin: '#E0B089', hair: '#5A3A22', hairStyle: 'long', facialHair: 'beard', outfit: 'thobe', robe: '#F3EEE4', sleeves: 'long', build: 'regular' };
  globalThis.CAST = { hombre: HERO, jesus: JESUS };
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
  function folder(ctx, x, y, s = 1) { G.rrect(ctx, x - 40 * s, y - 30 * s, 80 * s, 60 * s, 4, { fill: '#E8C070', seed: 300, lw: 3 }); G.rrect(ctx, x - 32 * s, y - 24 * s, 60 * s, 42 * s, 2, { fill: '#F6F2EA', seed: 301, lw: 2 }); }
  // ---------- pasillo de puertas que se cierran ----------
  function hallway(ctx, t, lt) {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, '#6A6E86'); g.addColorStop(1, '#8A8CA0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, GROUND);
    G.poly(ctx, [[-20, GROUND], [W + 20, GROUND], [W + 20, H + 20], [-20, H + 20]], { fill: '#5A4E48', seed: 310, hatch: { color: 'rgba(0,0,0,0.15)', gap: 12 } });
    const doors = [140, 420, 700, 980], openAt = [0.2, 1.4, 2.6, 3.8];
    doors.forEach((x, i) => {
      G.rrect(ctx, x - 110, 820, 220, GROUND - 820, 6, { fill: '#3A2E2A', seed: 311 + i }); // marco
      const o = sm(lt, openAt[i], openAt[i] + 0.3) * (1 - sm(lt, openAt[i] + 0.7, openAt[i] + 0.85)); // se abre un poco y se cierra
      ctx.fillStyle = '#FFE8B0'; ctx.fillRect(x - 96, 834, 192, GROUND - 834);
      G.rrect(ctx, x - 96, 834, 192 * (1 - o * 0.55), GROUND - 834, 4, { fill: ['#8A5A3A', '#6E7A8A', '#7A4A4A', '#5E7A5E'][i], seed: 320 + i, hatch: { color: 'rgba(0,0,0,0.12)', gap: 10 } });
      G.ellipse(ctx, x + 70 - 192 * o * 0.55, 1200, 10, 10, { fill: '#E8C060', seed: 330 + i, lw: 2 });
      if (lt > openAt[i] + 0.85 && lt < openAt[i] + 1.4) G.text(ctx, 'NO', x - 50, 760, { size: 90, color: '#C83A3A', fam: 'Caveat', alpha: 1 - (lt - openAt[i] - 0.85) / 0.55 });
    });
  }
  function scene1(ctx, t) { // toca puerta tras puerta y todas se cierran
    const lt = t - SEG[0][0];
    hallway(ctx, t, lt);
    const doors = [140, 420, 700, 980], k = Math.min(3, Math.floor(lt / 1.2)), x = lerp(doors[Math.max(0, k)], doors[Math.min(3, k + 1)], sm(lt % 1.2, 0.85, 1.2)) + 120;
    Ch.person(ctx, { x: Math.min(x, 960), y: GROUND, s: 1.25, pose: 'stand', style: HERO, eyes: 'normal', brows: 'worried', mouth: 'flat', look: -1, handR: [80, -200] });
    folder(ctx, Math.min(x, 960) + 1.25 * 80, GROUND - 1.25 * 200, 1.1);
    grade(ctx, '#5A6A9A', 0.2);
  }
  function scene2(ctx, t) { // de noche, bajo la lluvia, cae sentado; y se levanta otra vez
    const lt = t - SEG[1][0], up = sm(lt, 2.4, 3.4);
    sky(ctx, '#0A1020', '#1E2A40', '#24304A'); street(ctx, '#2A2C34');
    G.line(ctx, [[820, GROUND], [820, 980]], { lw: 10, seed: 340 }); G.rrect(ctx, 760, 960, 120, 70, 8, { fill: '#3A6AA8', seed: 341 }); G.text(ctx, 'BUS', 782, 1012, { size: 40, color: '#F2F2F2', fam: 'Inter' });
    glow(ctx, 920, 900, 300, '255,214,150', 0.35); G.line(ctx, [[960, GROUND], [960, 880]], { lw: 12, seed: 342 }); G.ellipse(ctx, 930, 890, 24, 14, { fill: '#FFE3A8', seed: 343, lw: 3 });
    if (up < 1) Ch.person(ctx, { x: 450, y: GROUND - 10, s: 1.3, pose: 'floor', style: HERO, gesture: up < 0.3 ? 'facepalm' : undefined, eyes: up > 0.3 ? 'normal' : 'closed', brows: up > 0.3 ? 'determined' : 'worried', mouth: 'flat' });
    else Ch.person(ctx, { x: 450, y: GROUND, s: 1.3, pose: 'stand', style: HERO, eyes: 'normal', brows: 'determined', mouth: 'flat', look: 1, handR: [80, -200] });
    folder(ctx, up < 1 ? 260 : 450 + 1.3 * 80, up < 1 ? GROUND - 30 : GROUND - 1.3 * 200, 1.1);
    ctx.strokeStyle = 'rgba(200,215,235,0.45)'; ctx.lineWidth = 2.5; for (let i = 0; i < 200; i++) { const x = U.hash(i, 77) * (W + 200) - 100, y = ((U.hash(i, 78) * H + t * 1500 * (0.8 + 0.4 * U.hash(i, 79))) % (H + 120)) - 60; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 46); ctx.stroke(); }
    grade(ctx, '#3A4A8A', 0.3);
  }
  function hill(ctx, warm) { G.poly(ctx, [[-60, GROUND + 60], [1140, 1050], [1140, H + 60], [-60, H + 60]], { fill: lerpCol('#5E7A4E', '#8AA05A', warm), seed: 350, hatch: { color: 'rgba(0,0,0,0.12)', gap: 10 } }); }
  function scene3(ctx, t) { // al amanecer sube la colina con paso firme
    const lt = t - SEG[2][0], u = clamp(lt / (SEG[2][1] - SEG[2][0]));
    sky(ctx, '#4A6AA0', '#F2B07A', '#FFD8A0'); glow(ctx, 900, 900, 600, '255,200,140', 0.55); G.ellipse(ctx, 900, 900, 70, 70, { fill: '#FFF2C8', seed: 351, lw: 2 });
    hill(ctx, 0.6);
    const x = lerp(160, 720, u), y = lerp(GROUND + 30, 1150, (x + 60) / 1200 * 0.9);
    Ch.person(ctx, { x, y: GROUND + 60 - (x + 60) / 1200 * (GROUND + 60 - 1050) + 28, s: 1.2, pose: 'walk', walk: lt * 1.8, style: HERO, eyes: 'normal', brows: 'determined', mouth: 'smile', look: 1, rot: -0.12 });
    grade(ctx, '#F0A060', 0.15);
  }
  function tree(ctx, x, y, g, t) { // de semilla a árbol
    if (g <= 0) return; const h = 520 * g, sway = Math.sin(t * 1.2) * 6 * g;
    G.limb(ctx, [[x, y], [x + sway * 0.5, y - h * 0.5], [x + sway, y - h]], { color: '#6A4A2E', lw: 14 + 30 * g, seed: 360 });
    const c = clamp((g - 0.3) / 0.7); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; if (c > 0) G.ellipse(ctx, x + sway + Math.cos(a) * 130 * c, y - h - 40 * c + Math.sin(a) * 90 * c, 110 * c, 90 * c, { fill: k % 2 ? '#5E9A4E' : '#6EAA5A', seed: 361 + k, lw: 3 }); }
    if (g > 0.85) for (let k = 0; k < 6; k++) G.ellipse(ctx, x + sway + Math.cos(k * 1.1) * 120, y - h - 20 + Math.sin(k * 1.7) * 70, 16, 16, { fill: '#E84A3A', seed: 371 + k, lw: 2 });
  }
  function scene4(ctx, t) { // siembra una semilla; Jesús a su lado; la semilla crece hasta ser un árbol
    const lt = t - SEG[3][0], D = SEG[3][1] - SEG[3][0], grow = sm(lt, 1.0, D - 0.3);
    sky(ctx, '#5A86BE', '#F6C996', '#FFE6BE'); glow(ctx, 540, 1000, 600, '255,214,150', 0.45);
    G.poly(ctx, [[-60, GROUND - 40], [1140, GROUND - 60], [1140, H + 60], [-60, H + 60]], { fill: '#8A6A4A', seed: 380, hatch: { color: 'rgba(0,0,0,0.15)', gap: 10 } });
    tree(ctx, 600, GROUND - 50, 0.05 + 0.95 * grow, t);
    if (grow < 0.2) G.ellipse(ctx, 600, GROUND - 55, 14, 10, { fill: '#5A3A22', seed: 381, lw: 2 });
    Ch.person(ctx, { x: 380, y: GROUND - 50, s: 1.2, pose: lt < 1.0 ? 'floor' : 'stand', style: HERO, eyes: 'normal', brows: 'up', mouth: grow > 0.4 ? 'smile' : 'flat', look: 1, lookY: grow > 0.4 ? -0.8 : 0.5, handR: lt < 1.0 ? [150, 10] : undefined });
    jesus(ctx, { x: 840, y: GROUND - 50, s: 1.3, facing: -1, look: -1, mouth: 'smile' });
    for (let i = 0; i < 12; i++) spark(ctx, 450 + U.hash(i, 9) * 300, 900 + U.hash(i, 10) * 500 - (t * 18 % 200), 2 + U.hash(i, 11) * 2, 0.7 * grow * Math.max(0, Math.sin(t * 1.5 + i)));
    grade(ctx, '#F0A060', 0.12);
  }
  function wheat(ctx, t, k) { for (let i = 0; i < 70; i++) { const x = U.hash(i, 1) * (W + 40) - 20, y = 1350 + U.hash(i, 2) * 300, h = (120 + U.hash(i, 3) * 80) * k, sw = Math.sin(t * 1.5 + i * 0.4) * 10 * k; G.line(ctx, [[x, y], [x + sw, y - h]], { lw: 4, color: '#C8A040', seed: 400 + i }); G.ellipse(ctx, x + sw, y - h - 14, 8, 22, { fill: '#E8C060', seed: 500 + i, lw: 2 }); } }
  function scene5(ctx, t) { // versículo: el campo dorado crece; es tiempo de cosecha
    const lt = t - SEG[4][0], D = SEG[4][1] - SEG[4][0];
    sky(ctx, '#5A7AB0', '#F4B470', '#FFD898'); glow(ctx, 540, 1100, 700, '255,200,130', 0.6); G.ellipse(ctx, 540, 1100, 90, 90, { fill: '#FFF2C8', seed: 410, lw: 2 });
    G.poly(ctx, [[-60, 1300], [1140, 1280], [1140, H + 60], [-60, H + 60]], { fill: '#C89A4A', seed: 411, hatch: { color: 'rgba(0,0,0,0.1)', gap: 10 } });
    wheat(ctx, t, 0.3 + 0.7 * sm(lt, 0, D * 0.6));
    Ch.person(ctx, { x: 360, y: GROUND, s: 1.25, pose: 'stand', style: HERO, eyes: 'happy', brows: 'up', mouth: 'smile', look: 0.6, lookY: -0.4 });
    jesus(ctx, { x: 640, y: GROUND, s: 1.3, facing: -1, look: -1, mouth: 'smile', handL: [-150, -200] });
    for (let i = 0; i < 18; i++) spark(ctx, U.hash(i, 12) * W, 600 + U.hash(i, 13) * 900 - (t * 18 % 200), 2 + U.hash(i, 14) * 2, 0.7 * Math.max(0, Math.sin(t * 1.5 + i)));
    grade(ctx, '#F0A060', 0.15);
  }
  function scene6(ctx, t) { // una puerta grande se abre llena de luz; él entra con los brazos en alto
    const lt = t - SEG[5][0], open = sm(lt, 0.3, 1.6), walk = sm(lt, 1.6, 3.6);
    hallway(ctx, t, -10); ctx.fillStyle = 'rgba(20,20,30,0.35)'; ctx.fillRect(0, 0, W, H);
    const dx = 540, dw = 360, top = 700;
    G.rrect(ctx, dx - dw / 2 - 20, top - 20, dw + 40, GROUND - top + 20, 8, { fill: '#3A2E2A', seed: 420 });
    ctx.fillStyle = '#FFF4D8'; ctx.fillRect(dx - dw / 2, top, dw, GROUND - top); glow(ctx, dx, 1100, 900 * open + 100, '255,236,190', 0.9 * open);
    G.rrect(ctx, dx - dw / 2, top, dw * (1 - open * 0.92), GROUND - top, 4, { fill: '#8A5A3A', seed: 421, hatch: { color: 'rgba(0,0,0,0.12)', gap: 10 } });
    const s = lerp(1.3, 0.95, walk), y = lerp(GROUND + 120, GROUND - 20, walk);
    Ch.person(ctx, { x: dx, y, s, pose: walk > 0 && walk < 1 ? 'walk' : 'stand', walk: lt * 1.6, rot: 0, style: HERO, eyes: 'happy', brows: 'up', mouth: 'grin', gesture: lt > 3.6 ? 'cheer' : undefined, facing: 1 });
    for (let i = 0; i < 26; i++) spark(ctx, dx - 300 + U.hash(i, 15) * 600, 600 + U.hash(i, 16) * 900 - (t * 25 % 200), 2 + U.hash(i, 17) * 3, open * Math.max(0, Math.sin(t * 1.8 + i)));
    grade(ctx, '#F0C080', 0.15);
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
