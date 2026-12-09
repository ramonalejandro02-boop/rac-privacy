// "Cuando nadie cree en ti" — cuento animado motivacional, todo en un mismo estilo. Función pura de t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const GROUND = 1560;
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));

  const ANA = { skin: '#C8906A', hair: '#2A1A12', hairStyle: 'curly', outfit: 'dress', shirt: '#E2A23E', build: 'slim', sleeves: 'short' };
  const P1 = { skin: '#D6A07A', hair: '#5A3A22', hairStyle: 'short', outfit: 'tee', shirt: '#6A7A8A', bottoms: 'pants', shorts: '#3A3A44', build: 'regular' };
  const P2 = { skin: '#B8825E', hair: '#1E140E', hairStyle: 'bun', outfit: 'shirt', shirt: '#8A5A7A', bottoms: 'pants', shorts: '#2E2E38', build: 'regular' };
  const JESUS = { skin: '#E0B089', hair: '#5A3A22', hairStyle: 'long', facialHair: 'beard', outfit: 'thobe', robe: '#F3EEE4', sleeves: 'long', build: 'regular' };
  globalThis.CAST = { ana: ANA, p1: P1, p2: P2, jesus: JESUS };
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
  function sketchbook(ctx, x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; G.rrect(ctx, x - 70 * s, y - 50 * s, 140 * s, 100 * s, 6, { fill: '#F6F2EA', seed: 600, lw: 3 });
    G.poly(ctx, [[x - 40 * s, y + 20 * s], [x - 40 * s, y - 10 * s], [x, y - 34 * s], [x + 40 * s, y - 10 * s], [x + 40 * s, y + 20 * s]], { fill: '#E8B48A', seed: 601, lw: 2 }); G.text(ctx, 'mi pan', x - 30 * s, y + 12 * s, { size: 22 * s, color: '#6A3A22', fam: 'Caveat' }); ctx.restore(); }
  function park(ctx, t) { sky(ctx, '#7AA8D8', '#CDE2F0', '#E8F0E8'); G.poly(ctx, [[-60, 1250], [400, 1190], [1140, 1240], [1140, H + 60], [-60, H + 60]], { fill: '#8AB06A', seed: 610, hatch: { color: 'rgba(0,0,0,0.1)', gap: 10 } });
    G.line(ctx, [[930, GROUND], [930, 860]], { lw: 20, seed: 611 }); for (let k = 0; k < 7; k++) G.ellipse(ctx, 930 + Math.cos(k) * 110, 820 + Math.sin(k * 1.7) * 70, 110, 80, { fill: '#6E9A56', seed: 612 + k, lw: 3 });
    G.poly(ctx, [[-60, GROUND], [1140, GROUND], [1140, H + 60], [-60, H + 60]], { fill: '#C8B48A', seed: 620, hatch: { color: 'rgba(0,0,0,0.1)', gap: 11 } });
    G.rrect(ctx, 140, 1350, 460, 24, 6, { fill: '#7A5236', seed: 621 }); G.rrect(ctx, 140, 1220, 460, 20, 6, { fill: '#7A5236', seed: 622 }); for (const x of [170, 570]) G.line(ctx, [[x, 1220], [x, GROUND]], { lw: 12, seed: 623 + x }); }
  function scene1(ctx, t) { // dibuja su sueño en la banca; dos personas se burlan
    const lt = t - SEG[0][0];
    park(ctx, t);
    Ch.person(ctx, { x: 330, y: 1360, s: 1.2, pose: 'sit', style: ANA, eyes: lt > 2.2 ? 'normal' : 'happy', brows: lt > 2.2 ? 'worried' : 'up', mouth: lt > 2.2 ? 'flat' : 'smile', look: lt > 2.2 ? 1 : 0.2, lookY: lt > 2.2 ? 0 : 0.6, handL: [-20, -110], handR: [60, -120] });
    sketchbook(ctx, 330 + 30, 1360 - 1.2 * 110, 1.0);
    const laugh = Math.abs(Math.sin(t * 8)) * 8;
    Ch.person(ctx, { x: 760, y: GROUND - laugh, s: 1.15, pose: 'stand', style: P1, eyes: 'happy', mouth: 'grin', look: -1, gesture: lt > 1 ? 'point' : undefined });
    Ch.person(ctx, { x: 930, y: GROUND - laugh * 0.8, s: 1.1, pose: 'stand', style: P2, eyes: 'happy', mouth: 'open', look: -1 });
    if (lt > 1.2) for (let k = 0; k < 3; k++) G.text(ctx, 'ja', 760 + k * 60, 820 - k * 40 - (t * 30 % 40), { size: 52, color: 'rgba(60,40,40,0.75)', fam: 'Caveat' });
    grade(ctx, '#7AA0C8', 0.1);
  }
  function scene2(ctx, t) { // las palabras la rodean y la hacen sentir pequeña
    const lt = t - SEG[1][0], shrink = sm(lt, 0.8, 4.0);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3A3E58'); g.addColorStop(1, '#585A70'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    G.poly(ctx, [[-60, GROUND], [1140, GROUND], [1140, H + 60], [-60, H + 60]], { fill: '#2E2E3A', seed: 630 });
    Ch.person(ctx, { x: 540, y: GROUND, s: lerp(1.35, 0.85, shrink), pose: 'stand', style: ANA, eyes: 'normal', brows: 'worried', mouth: 'wavy', lookY: 0.6, crossArms: shrink > 0.4 });
    const words = [['NO VAS A PODER', 120, 820, -0.1], ['ESO NO ES PARA TI', 520, 980, 0.08], ['MEJOR RÍNDETE', 160, 1180, 0.05], ['¿TÚ?', 760, 760, -0.12]];
    words.forEach(([w, x, y, r], i) => { const a = sm(lt, 0.3 + i * 0.6, 0.7 + i * 0.6); if (a <= 0) return; ctx.save(); ctx.translate(x + Math.sin(t * 2 + i) * 8, y); ctx.rotate(r); G.text(ctx, w, 0, 0, { size: 62 + 10 * shrink, color: `rgba(230,90,80,${a})`, fam: 'Caveat', weight: 700 }); ctx.restore(); });
    grade(ctx, '#3A3A6A', 0.3);
  }
  function mirror(ctx, x, y, w, h) { G.rrect(ctx, x - w / 2 - 22, y - h / 2 - 22, w + 44, h + 44, 30, { fill: '#8A6A4A', seed: 640 }); ctx.fillStyle = '#9AB0C4'; ctx.fillRect(x - w / 2, y - h / 2, w, h); }
  function reflection(ctx, x, y, w, h, fn) { ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.clip(); fn(); ctx.restore(); }
  function scene3(ctx, t) { // frente al espejo se ve pequeña y gris
    const lt = t - SEG[2][0];
    interior(ctx, t, 0.1); mirror(ctx, 720, 1030, 360, 640);
    reflection(ctx, 720, 1030, 360, 640, () => { ctx.save(); ctx.filter = 'grayscale(1) brightness(0.8)'; Ch.person(ctx, { x: 720, y: 1350, s: 0.75, pose: 'stand', style: ANA, eyes: 'closed', brows: 'worried', mouth: 'wavy', facing: -1 }); ctx.restore(); });
    Ch.person(ctx, { x: 330, y: GROUND, s: 1.3, pose: 'stand', style: ANA, eyes: 'normal', brows: 'worried', mouth: 'flat', look: 1, lookY: 0.4, headRot: 0.1 });
    grade(ctx, '#3A4A7A', 0.3);
  }
  function scene4(ctx, t) { // llega Jesús: en el espejo ahora se ve como Dios la ve: alta y llena de luz
    const lt = t - SEG[3][0], light = sm(lt, 0, 1.3), change = sm(lt, 1.4, 3.0);
    interior(ctx, t, light * 0.55); glow(ctx, 720, 900, 600, '255,214,160', 0.45 * light); mirror(ctx, 720, 1030, 360, 640);
    reflection(ctx, 720, 1030, 360, 640, () => {
      ctx.fillStyle = `rgba(255,236,190,${0.5 * change})`; ctx.fillRect(540, 710, 360, 640); glow(ctx, 720, 1100, 300, '255,226,160', 0.7 * change);
      ctx.save(); ctx.filter = `grayscale(${1 - change})`; Ch.person(ctx, { x: 720, y: 1350, s: lerp(0.75, 0.95, change), pose: 'stand', style: ANA, eyes: change > 0.5 ? 'happy' : 'closed', brows: 'up', mouth: change > 0.5 ? 'grin' : 'flat', gesture: change > 0.7 ? 'cheer' : undefined }); ctx.restore();
    });
    Ch.person(ctx, { x: 400, y: GROUND, s: 1.3, pose: 'stand', style: ANA, eyes: change > 0.4 ? 'wide' : 'normal', brows: 'up', mouth: change > 0.6 ? 'smile' : 'o', look: 1 });
    jesus(ctx, { x: 150, y: GROUND, s: 1.3, facing: 1, look: 1, handR: [150, -230] }, light);
    grade(ctx, '#F0A060', 0.14 * light);
  }
  function scene5(ctx, t) { // versículo: Jesús señala su corazón, que brilla
    const lt = t - SEG[4][0], beat = 1 + 0.08 * Math.max(0, Math.sin(t * 5));
    sky(ctx, '#5A86BE', '#F6C996', '#FFE6BE'); glow(ctx, 540, 1000, 650, '255,214,150', 0.5);
    G.poly(ctx, [[-60, GROUND], [1140, GROUND], [1140, H + 60], [-60, H + 60]], { fill: '#C8A47A', seed: 650, hatch: { color: 'rgba(0,0,0,0.1)', gap: 11 } });
    Ch.person(ctx, { x: 420, y: GROUND, s: 1.35, pose: 'stand', style: ANA, eyes: 'happy', brows: 'up', mouth: 'smile', look: 0.8, handR: [10, -250] });
    const hx = 420 + 10, hy = GROUND - 1.35 * 255, k = sm(lt, 0.8, 2.2);
    glow(ctx, hx, hy, 260 * k, '255,120,110', 0.6 * k); if (k > 0) { const r = 34 * k * beat; ctx.save(); ctx.fillStyle = '#E84A5A'; ctx.strokeStyle = '#2A1414'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(hx, hy + r); ctx.bezierCurveTo(hx - r * 2, hy - r * 0.2, hx - r * 0.9, hy - r * 1.6, hx, hy - r * 0.6); ctx.bezierCurveTo(hx + r * 0.9, hy - r * 1.6, hx + r * 2, hy - r * 0.2, hx, hy + r); ctx.fill(); ctx.stroke(); ctx.restore(); }
    jesus(ctx, { x: 720, y: GROUND, s: 1.35, facing: -1, look: -1, mouth: 'smile', handL: [-180, -240] });
    for (let i = 0; i < 18; i++) spark(ctx, U.hash(i, 12) * W, 600 + U.hash(i, 13) * 900 - (t * 18 % 200), 2 + U.hash(i, 14) * 2, 0.7 * Math.max(0, Math.sin(t * 1.5 + i)));
    grade(ctx, '#F0A060', 0.14);
  }
  function scene6(ctx, t) { // su panadería abre: letrero "ABIERTO", clientes, y ella celebra
    const lt = t - SEG[5][0], sign = sm(lt, 0.3, 1.0);
    sky(ctx, '#6A9AD0', '#F2D0A0', '#FFE6C0'); street(ctx, '#B8A48A');
    G.rrect(ctx, 80, 760, 920, GROUND - 760, 8, { fill: '#F2E2C8', seed: 660, hatch: { color: 'rgba(0,0,0,0.06)', gap: 12 } });
    G.poly(ctx, [[60, 760], [1020, 760], [980, 860], [100, 860]], { fill: '#C8503E', seed: 661 }); for (let k = 0; k < 8; k++) G.poly(ctx, [[100 + k * 110, 860], [155 + k * 110, 860], [128 + k * 110, 900]], { fill: k % 2 ? '#F2F2EA' : '#C8503E', seed: 662 + k, lw: 2 });
    G.text(ctx, 'Panadería de Ana', 220, 830, { size: 58, color: '#FFF4E0', fam: 'Caveat', weight: 700 });
    G.rrect(ctx, 140, 960, 360, 320, 10, { fill: '#BFD8EE', seed: 670 }); for (let k = 0; k < 4; k++) G.ellipse(ctx, 200 + k * 80, 1220, 34, 22, { fill: '#D8A060', seed: 671 + k, lw: 2 }); // pan en el aparador
    G.rrect(ctx, 600, 980, 220, GROUND - 980, 8, { fill: '#7A4A2E', seed: 680 });
    ctx.save(); ctx.translate(710, 940); ctx.rotate(Math.sin(t * 3) * 0.05 * sign); G.rrect(ctx, -115, -40 * sign, 230, 70 * sign, 8, { fill: '#2E6A3E', seed: 681 }); if (sign > 0.5) { ctx.fillStyle = '#F2F2EA'; ctx.font = '800 42px Inter, Arial'; ctx.textAlign = 'center'; ctx.fillText('ABIERTO', 0, 12); } ctx.restore();
    Ch.person(ctx, { x: 470, y: GROUND, s: 1.3, pose: 'stand', style: ANA, eyes: 'happy', brows: 'up', mouth: 'grin', gesture: lt > 1.0 ? 'cheer' : 'wave' });
    Ch.person(ctx, { x: lerp(1200, 880, sm(lt, 0.5, 2.5)), y: GROUND, s: 1.1, pose: lt < 2.5 ? 'walk' : 'stand', walk: t * 1.6, style: P2, eyes: 'happy', mouth: 'smile', look: -1 });
    jesus(ctx, { x: 170, y: GROUND - 40, s: 1.05, facing: 1, look: 1, mouth: 'smile' }, 0.7 * sm(lt, 2.0, 3.2));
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
