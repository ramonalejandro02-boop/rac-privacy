// "Para el que trabaja de sol a sol" — cuento animado. Cada cuadro es función pura de t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const GROUND = 1560;
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));

  const DAD = { skin: '#C98E64', hair: '#241812', hairStyle: 'short', facialHair: 'mustache', outfit: 'shirt', shirt: '#B8652E', collar: '#9A5224', bottoms: 'pants', shorts: '#2F3B52', build: 'broad', sleeves: 'long', headwear: 'cap', headwearColor: '#2E3A4A' };
  const DAD_HOME = { ...DAD, headwear: 'none' };
  const GIRL = { skin: '#D9A47A', hair: '#2B1D14', hairStyle: 'ponytail', outfit: 'tee', shirt: '#E07A9A', bottoms: 'skirt', shorts: '#7A5AA0', build: 'slim' };
  const BOY = { skin: '#D2996E', hair: '#1E140E', hairStyle: 'quiff', outfit: 'tee', shirt: '#4F8FCB', bottoms: 'shorts', shorts: '#2F4A6A', build: 'slim' };
  const JESUS = { skin: '#E0B089', hair: '#5A3A22', hairStyle: 'long', facialHair: 'beard', outfit: 'thobe', robe: '#F3EEE4', sleeves: 'long', build: 'regular' };
  globalThis.CAST = { papa: DAD, nina: GIRL, nino: BOY, jesus: JESUS };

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
  function lerpCol(a, b, k) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; }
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
  function scene1(ctx, t) { // madrugada: sale de casa a oscuras y camina al trabajo
    const lt = t - SEG[0][0];
    zoomAt(ctx, W / 2, GROUND, lerp(1.0, 1.05, sm(lt, 0, 6)), () => {
      sky(ctx, '#050B1E', '#14234A', '#2A3358'); stars(ctx, t, 1); street(ctx, '#2A2C34'); house(ctx, 1, 0); lamp(ctx, 930, 1);
      const p = Ch.walk(lt, { x0: 445, speed: 80, t0: 0.6, s: 1.35 });
      Ch.person(ctx, { ...(lt < 0.6 ? { x: 445, pose: 'stand' } : p), y: GROUND, s: 1.35, style: DAD, eyes: 'normal', brows: 'neutral', mouth: 'flat' });
    });
  }
  function scene2(ctx, t) { // bajo el sol: carga un costal, suda, sigue
    const lt = t - SEG[1][0];
    sky(ctx, '#E9905A', '#F4B870', '#F8D49A'); glow(ctx, 840, 420, 380, '255,240,190', 0.6); G.ellipse(ctx, 840, 420, 70, 70, { fill: '#FFF2C8', seed: 90, lw: 2 });
    for (let k = 0; k < 4; k++) G.rrect(ctx, 80 + k * 70, 1200 - k * 60, 60, GROUND - 1200 + k * 60, 2, { fill: '#9A6A4A', seed: 91 + k, hatch: { color: 'rgba(0,0,0,0.2)', gap: 8 } }); // ladrillos
    G.line(ctx, [[640, GROUND], [640, 820]], { lw: 10, seed: 95 }); G.line(ctx, [[900, GROUND], [900, 820]], { lw: 10, seed: 96 }); G.line(ctx, [[630, 1000], [910, 1000]], { lw: 10, seed: 97 }); G.line(ctx, [[630, 1200], [910, 1200]], { lw: 10, seed: 98 });
    street(ctx, '#C4A27A');
    const stop = 3.0, x = 300 + Math.min(lt, stop) * 75, walking = lt < stop, s = 1.35;
    sack(ctx, walking ? x - 95 * s : x - 160, walking ? GROUND - 330 * s : GROUND - 60, walking ? 0.95 : 1.0); // el costal va detrás, sobre el hombro
    Ch.person(ctx, { x, y: GROUND, s, ...(walking ? { pose: 'walk', walk: lt * 1.4 } : { pose: 'stand' }), style: DAD, sweat: 1, eyes: walking ? 'normal' : 'closed', brows: 'worried', mouth: 'wavy', handL: walking ? [-120, -330] : undefined, handR: walking ? [-40, -300] : undefined, gesture: walking ? undefined : 'facepalm', headRot: walking ? 0.08 : 0 });
  }
  function scene3(ctx, t) { // de noche: mira a sus hijos dormir desde la puerta
    const lt = t - SEG[2][0];
    zoomAt(ctx, 600, 1300, lerp(1.0, 1.08, sm(lt, 0, 5)), () => {
      interior(ctx, t, 0); G.rrect(ctx, 790, 760, 200, GROUND - 760, 6, { fill: '#3A2E2A', seed: 60 }); glow(ctx, 890, 1000, 320, '255,200,130', 0.3); // marco de la puerta con luz
      kidsBed(ctx, t);
      Ch.person(ctx, { x: 880, y: GROUND, s: 1.3, style: DAD_HOME, eyes: 'normal', brows: 'up', mouth: 'smile', look: -1, lookY: 0.5, headRot: 0.08 });
    });
  }
  function scene4(ctx, t) { // cocina: se lleva las manos a la cara; llega Jesús y le pone la mano en el hombro
    const lt = t - SEG[3][0], light = sm(lt, 0.4, 2.0), reach = sm(lt, 2.0, 2.8), looks = sm(lt, 2.6, 3.6);
    kitchen(ctx, t, light * 0.5); chair(ctx, 400);
    Ch.person(ctx, { x: 400, y: CHAIR_Y + 10, s: 1.3, pose: 'sit', style: DAD_HOME, gesture: looks < 0.4 ? 'facepalm' : undefined, eyes: looks > 0.3 ? 'normal' : 'closed', brows: looks > 0.5 ? 'up' : 'worried', mouth: looks > 0.6 ? 'smile' : 'flat', look: looks });
    sack(ctx, 230, GROUND - 60, 0.95);
    const jx = lerp(820, 690, sm(lt, 0.4, 1.8));
    jesus(ctx, { x: jx, y: GROUND, s: 1.4, facing: -1, look: -1, ...(lt > 0.4 && lt < 1.8 ? { pose: 'walk', walk: lt * 1.5 } : {}), handL: reach > 0 ? [lerp(-92, -140, reach), lerp(-90, -200, reach)] : undefined }, sm(lt, 0, 1.0));
  }
  function scene5(ctx, t) { // versículo: el costal se vuelve luz y sube; él descansa
    const lt = t - SEG[4][0], gone = sm(lt, 1.5, 4.5);
    kitchen(ctx, t, 0.55); chair(ctx, 400);
    Ch.person(ctx, { x: 400, y: CHAIR_Y + 10, s: 1.3, pose: 'sit', style: DAD_HOME, eyes: lt > 5 ? 'closed' : 'normal', brows: 'up', mouth: 'smile', look: 0.8, sy: 1 + 0.02 * gone });
    sack(ctx, 230, GROUND - 60, 0.95, 1 - gone);
    for (let j = 0; j < 22; j++) { const u = lt - 1.5 - j * 0.14; if (u > 0 && u < 4) spark(ctx, 230 + Math.sin(j * 2.1) * 70 + u * 20, GROUND - 60 - u * 300, 2.5 + (j % 3), Math.max(0, 1 - u / 4)); }
    jesus(ctx, { x: 690, y: GROUND, s: 1.4, facing: -1, look: -0.8, handL: [-140, -200] });
  }
  function scene6(ctx, t) { // amanece: los niños corren a abrazarlo; Jesús los mira en la luz
    const lt = t - SEG[5][0];
    sky(ctx, '#5A86BE', '#F6C996', '#FFE6BE'); glow(ctx, W / 2, 900, 600, '255,210,150', 0.5); street(ctx, '#B89C7A'); house(ctx, 0, 1);
    for (let i = 0; i < 18; i++) spark(ctx, U.hash(i, 9) * W, 300 + U.hash(i, 10) * 900 - (t * 18 % 200), 2 + U.hash(i, 11) * 2, 0.7 * Math.max(0, Math.sin(t * 1.5 + i)));
    const run = sm(lt, 0.3, 2.4), arrived = run >= 1;
    Ch.person(ctx, { x: 520, y: GROUND, s: 1.35, style: DAD_HOME, eyes: 'happy', mouth: 'grin', brows: 'up', ...(arrived ? { handL: [-150, -200], handR: [150, -200] } : { gesture: 'wave' }) });
    const gx = lerp(150, 370, run), bx = lerp(980, 680, run);
    Ch.person(ctx, { x: gx, y: GROUND, s: 0.85, style: GIRL, eyes: 'happy', mouth: 'open', ...(arrived ? { gesture: 'cheer' } : { pose: 'walk', walk: lt * 2.4 }) });
    Ch.person(ctx, { x: bx, y: GROUND, s: 0.85, style: BOY, eyes: 'happy', mouth: 'grin', ...(arrived ? { gesture: 'cheer' } : { pose: 'walk', walk: lt * 2.4 + 1 }) });
    jesus(ctx, { x: 840, y: GROUND - 40, s: 1.15, facing: -1, look: -1, gesture: lt > 3 ? 'adab' : undefined }, sm(lt, 2.5, 4.0) * 0.9);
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
