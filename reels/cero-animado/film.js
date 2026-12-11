// "Si te tocó empezar de cero" — cuento animado motivacional, todo en un mismo estilo. Función pura de t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const GROUND = 1560;
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));

  const CARP = { skin: '#C08A62', hair: '#3A2A20', hairStyle: 'short', facialHair: 'beard', outfit: 'shirt', shirt: '#7A5A3E', collar: '#5E4430', bottoms: 'pants', shorts: '#34405A', build: 'broad', sleeves: 'long' };
  const CLIENT = { skin: '#D8A884', hair: '#5A3A22', hairStyle: 'ponytail', outfit: 'tee', shirt: '#5AA0A8', bottoms: 'pants', shorts: '#3A3A50', build: 'slim' };
  const JESUS = { skin: '#E0B089', hair: '#5A3A22', hairStyle: 'long', facialHair: 'beard', outfit: 'thobe', robe: '#F3EEE4', sleeves: 'long', build: 'regular' };
  globalThis.CAST = { carpintero: CARP, clienta: CLIENT, jesus: JESUS };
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
  function box(ctx, x, y, s, seed) { G.rrect(ctx, x - 60 * s, y - 80 * s, 120 * s, 80 * s, 4, { fill: '#C8A06A', seed, lw: 3, hatch: { color: 'rgba(0,0,0,0.1)', gap: 8 } }); G.line(ctx, [[x - 60 * s, y - 60 * s], [x + 60 * s, y - 60 * s]], { lw: 3, seed: seed + 1 }); }
  function plank(ctx, x, y, len, ang, seed) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); G.rrect(ctx, -len / 2, -14, len, 28, 4, { fill: '#C89A5E', seed, lw: 3, hatch: { color: 'rgba(90,50,20,0.25)', gap: 7 } }); ctx.restore(); }
  function workshop(ctx, built, t, sign, lit) { // el taller: 0 = terreno vacío .. 1 = taller terminado
    const x0 = 140, x1 = 940, top = 820;
    const posts = [x0, 400, 680, x1]; posts.forEach((x, i) => { const k = clamp(built * 4 - i * 0.4); if (k > 0) G.rrect(ctx, x - 16, GROUND - (GROUND - top) * k, 32, (GROUND - top) * k, 4, { fill: '#9A6A3E', seed: 700 + i }); });
    const beam = clamp(built * 3 - 1.2); if (beam > 0) G.rrect(ctx, x0 - 30, top - 30, (x1 - x0 + 60) * beam, 34, 4, { fill: '#8A5A34', seed: 710 });
    const walls = clamp(built * 2 - 1); if (walls > 0) { ctx.save(); ctx.globalAlpha = walls; for (let r = 0; r < 10; r++) G.rrect(ctx, x0, top + r * 74, x1 - x0, 70, 2, { fill: r % 2 ? '#D8B07A' : '#CCA46E', seed: 720 + r, lw: 2 }); ctx.restore(); }
    const roof = clamp(built * 2 - 1.4); if (roof > 0) G.poly(ctx, [[x0 - 60, top - 20], [540, top - 20 - 180 * roof], [x1 + 60, top - 20]], { fill: '#7A3E2E', seed: 730 });
    if (walls > 0.9) { G.rrect(ctx, 420, 1180, 240, GROUND - 1180, 6, { fill: lit ? '#FFE8B0' : '#5A3A28', seed: 740 }); if (lit) glow(ctx, 540, 1350, 320, '255,214,150', 0.5); G.rrect(ctx, 200, 1000, 160, 130, 6, { fill: lit ? '#FFE8B0' : '#9AB8D0', seed: 741 }); G.rrect(ctx, 720, 1000, 160, 130, 6, { fill: lit ? '#FFE8B0' : '#9AB8D0', seed: 742 }); }
    if (sign > 0) { ctx.save(); ctx.globalAlpha = sign; G.rrect(ctx, 260, 880, 560, 90, 10, { fill: '#2E4A6A', seed: 750 }); ctx.fillStyle = '#F6EED8'; ctx.font = '700 50px Caveat, cursive'; ctx.textAlign = 'center'; ctx.fillText('Taller Nuevo Comienzo', 540, 942); ctx.restore(); }
  }
  function scene1(ctx, t) { // cierra su taller: letrero de CERRADO, saca su última caja bajo la lluvia
    const lt = t - SEG[0][0];
    sky(ctx, '#4A5468', '#6A7488', '#7A8496'); street(ctx, '#4A4A52');
    G.rrect(ctx, 100, 820, 880, GROUND - 820, 6, { fill: '#8A7A6A', seed: 760, hatch: { color: 'rgba(0,0,0,0.12)', gap: 12 } }); G.rrect(ctx, 400, 1150, 280, GROUND - 1150, 6, { fill: '#3A2E2A', seed: 761 });
    ctx.save(); ctx.translate(540, 1050); ctx.rotate(-0.08); G.rrect(ctx, -170, -50, 340, 100, 8, { fill: '#C83A3A', seed: 762 }); ctx.fillStyle = '#F6EED8'; ctx.font = '800 56px Inter, Arial'; ctx.textAlign = 'center'; ctx.fillText('CERRADO', 0, 20); ctx.restore();
    const x = lerp(540, 300, sm(lt, 0.3, 3.0));
    Ch.person(ctx, { x, y: GROUND, s: 1.3, pose: lt > 0.3 && lt < 3 ? 'walk' : 'stand', walk: lt * 1.3, style: CARP, eyes: 'normal', brows: 'worried', mouth: 'flat', lookY: 0.6, handL: [-60, -230], handR: [60, -230] });
    box(ctx, x, GROUND - 1.3 * 210, 1.3, 770);
    ctx.strokeStyle = 'rgba(200,215,235,0.4)'; ctx.lineWidth = 2.5; for (let i = 0; i < 180; i++) { const rx = U.hash(i, 77) * (W + 200) - 100, ry = ((U.hash(i, 78) * H + t * 1500 * (0.8 + 0.4 * U.hash(i, 79))) % (H + 120)) - 60; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 10, ry + 46); ctx.stroke(); }
    grade(ctx, '#3A4A7A', 0.28);
  }
  function scene2(ctx, t) { // en el terreno vacío recuerda lo que perdió: los íconos se desvanecen
    const lt = t - SEG[1][0];
    sky(ctx, '#6A7A98', '#B8B0A8', '#C8BCA8'); G.poly(ctx, [[-60, GROUND], [1140, GROUND], [1140, H + 60], [-60, H + 60]], { fill: '#9A8A6A', seed: 780, hatch: { color: 'rgba(0,0,0,0.12)', gap: 11 } });
    for (let i = 0; i < 5; i++) G.ellipse(ctx, 150 + i * 190, GROUND + 30, 50, 14, { fill: '#7A6A50', seed: 781 + i, lw: 2 });
    Ch.person(ctx, { x: 540, y: GROUND, s: 1.35, pose: 'stand', style: CARP, eyes: 'normal', brows: 'worried', mouth: 'flat', lookY: -0.4 });
    const icons = [['💼', 'trabajo', 230, 860], ['🏪', 'negocio', 540, 760], ['💔', 'esfuerzo', 850, 860]];
    icons.forEach(([e, w, x, y], i) => { const a = sm(lt, 0.3 + i * 0.9, 0.7 + i * 0.9) * (1 - sm(lt, 3.6 + i * 0.3, 4.4 + i * 0.3)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
      G.ellipse(ctx, x, y, 110, 90, { fill: '#F2EEE6', seed: 790 + i, lw: 3 }); ctx.font = '72px "Noto Color Emoji", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(e, x, y + 10); ctx.fillStyle = '#4A3A30'; ctx.font = '700 34px Inter, Arial'; ctx.fillText(w, x, y + 62); ctx.restore(); });
    grade(ctx, '#6A7AA0', 0.2);
  }
  function scene3(ctx, t) { // se arrodilla y levanta la primera tabla con sus manos
    const lt = t - SEG[2][0], lift = sm(lt, 1.2, 2.6);
    sky(ctx, '#7A94B8', '#E8C8A0', '#F2D8B0'); glow(ctx, 900, 950, 400, '255,210,150', 0.3);
    G.poly(ctx, [[-60, GROUND], [1140, GROUND], [1140, H + 60], [-60, H + 60]], { fill: '#A08A68', seed: 800, hatch: { color: 'rgba(0,0,0,0.12)', gap: 11 } });
    for (let i = 0; i < 4; i++) plank(ctx, 700 + i * 40, GROUND - 20 - i * 26, 300, 0.02 * i, 801 + i);
    if (lift < 0.5) { Ch.person(ctx, { x: 460, y: GROUND - 10, s: 1.35, pose: 'floor', style: CARP, eyes: 'normal', brows: 'determined', mouth: 'flat', look: 1, handL: [120, 10], handR: [180, 10] }); plank(ctx, 640, GROUND - 30, 280, 0.05, 810); }
    else { Ch.person(ctx, { x: 460, y: GROUND, s: 1.35, pose: 'stand', style: CARP, eyes: 'normal', brows: 'determined', mouth: 'smile', look: 1, handL: [40, -330], handR: [140, -330] }); plank(ctx, 460 + 120, GROUND - 1.35 * 330, 320, -0.05, 810); }
    grade(ctx, '#E0A070', 0.14);
  }
  function scene4(ctx, t) { // Jesús llega y le ayuda a levantar la viga; el taller empieza a levantarse
    const lt = t - SEG[3][0], app = sm(lt, 0, 1.2), b = sm(lt, 1.0, SEG[3][1] - SEG[3][0]);
    sky(ctx, '#5A86BE', '#F6C996', '#FFE6BE'); glow(ctx, 540, 900, 600, '255,214,150', 0.45);
    G.poly(ctx, [[-60, GROUND], [1140, GROUND], [1140, H + 60], [-60, H + 60]], { fill: '#A89070', seed: 820, hatch: { color: 'rgba(0,0,0,0.1)', gap: 11 } });
    workshop(ctx, 0.35 * b, t, 0, false);
    const by = GROUND - lerp(250, 360, b);
    Ch.person(ctx, { x: 330, y: GROUND, s: 1.3, pose: 'stand', style: CARP, eyes: 'normal', brows: 'up', mouth: 'smile', look: 1, handL: [60, -300 - 80 * b], handR: [140, -300 - 80 * b] });
    jesus(ctx, { x: 760, y: GROUND, s: 1.35, facing: -1, look: -1, mouth: 'smile', handL: [-140, -290 - 70 * b], handR: [-60, -290 - 70 * b] }, app);
    plank(ctx, 545, by - 140 * b, 520, 0, 830);
    grade(ctx, '#F0A060', 0.12);
  }
  function scene5(ctx, t) { // versículo: el taller se levanta completo al amanecer
    const lt = t - SEG[4][0], D = SEG[4][1] - SEG[4][0], b = lerp(0.35, 1, sm(lt, 0.2, D - 1.2));
    sky(ctx, '#5A7AB0', '#F4B470', '#FFD898'); glow(ctx, 540, 700, 700, '255,200,130', 0.55);
    G.poly(ctx, [[-60, GROUND], [1140, GROUND], [1140, H + 60], [-60, H + 60]], { fill: '#B09878', seed: 840, hatch: { color: 'rgba(0,0,0,0.1)', gap: 11 } });
    workshop(ctx, b, t, 0, false);
    for (let i = 0; i < 24; i++) spark(ctx, 140 + U.hash(i, 12) * 800, 700 + U.hash(i, 13) * 900 - (t * 22 % 200), 2 + U.hash(i, 14) * 2, 0.8 * Math.max(0, Math.sin(t * 1.6 + i)));
    grade(ctx, '#F0A060', 0.15);
  }
  function scene6(ctx, t) { // abre "Taller Nuevo Comienzo": llega una clienta, él sonríe; Jesús lo mira desde la luz
    const lt = t - SEG[5][0], sign = sm(lt, 0.3, 1.2);
    sky(ctx, '#6A9AD0', '#F2D0A0', '#FFE6C0'); G.poly(ctx, [[-60, GROUND], [1140, GROUND], [1140, H + 60], [-60, H + 60]], { fill: '#B8A48A', seed: 850, hatch: { color: 'rgba(0,0,0,0.1)', gap: 11 } });
    workshop(ctx, 1, t, sign, true);
    Ch.person(ctx, { x: 540, y: GROUND, s: 1.25, pose: 'stand', style: CARP, eyes: 'happy', brows: 'up', mouth: 'grin', gesture: lt > 1.2 && lt < 3 ? 'wave' : (lt >= 3 ? 'thumbsUp' : undefined) });
    Ch.person(ctx, { x: lerp(1200, 870, sm(lt, 0.6, 2.6)), y: GROUND, s: 1.1, pose: lt < 2.6 ? 'walk' : 'stand', walk: t * 1.6, style: CLIENT, eyes: 'happy', mouth: 'smile', look: -1 });
    jesus(ctx, { x: 170, y: GROUND - 30, s: 1.0, facing: 1, look: 1, mouth: 'smile' }, 0.75 * sm(lt, 1.5, 3.0));
    for (let i = 0; i < 20; i++) spark(ctx, U.hash(i, 15) * W, 500 + U.hash(i, 16) * 900 - (t * 22 % 200), 2 + U.hash(i, 17) * 2, 0.7 * Math.max(0, Math.sin(t * 1.6 + i)));
    grade(ctx, '#F0B070', 0.14);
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
