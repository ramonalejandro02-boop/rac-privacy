// "Para la madre que ora por sus hijos" — cuento animado. Cada cuadro es función pura de t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const GROUND = 1560;
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));

  const MOM = { skin: '#D4A07A', hair: '#4A3428', hairStyle: 'bun', outfit: 'dress', shirt: '#7A4E6E', trim: '#5A3550', build: 'regular', sleeves: 'long' };
  const SON = { skin: '#CF986E', hair: '#1E140E', hairStyle: 'short', facialHair: 'stubble', outfit: 'hoodie', shirt: '#4A4F58', bottoms: 'pants', shorts: '#2A3040', build: 'regular' };
  const KID = { skin: '#D6A07A', hair: '#1E140E', hairStyle: 'quiff', outfit: 'tee', shirt: '#4F8FCB', bottoms: 'shorts', shorts: '#2F4A6A', build: 'slim' };
  const JESUS = { skin: '#E0B089', hair: '#5A3A22', hairStyle: 'long', facialHair: 'beard', outfit: 'thobe', robe: '#F3EEE4', sleeves: 'long', build: 'regular' };
  globalThis.CAST = { mama: MOM, hijo: SON, nino: KID, jesus: JESUS };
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

  // ---------- sala de noche ----------
  function livingRoom(ctx, t, warm, rainA) {
    interior(ctx, t, warm);
    if (rainA > 0) { ctx.save(); ctx.beginPath(); ctx.rect(620, 300, 320, 420); ctx.clip(); ctx.strokeStyle = `rgba(200,215,235,${rainA})`; ctx.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = 620 + U.hash(i, 3) * 340, y = 300 + ((U.hash(i, 4) * 420 + t * 900) % 440); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 30); ctx.stroke(); } ctx.restore(); }
    // puerta, reloj de pared, foto del hijo
    G.rrect(ctx, 90, 760, 230, GROUND - 760, 6, { fill: '#4A3426', seed: 100, hatch: { color: 'rgba(0,0,0,0.2)', gap: 10 } }); G.ellipse(ctx, 290, 1180, 10, 10, { fill: '#D8B060', seed: 101, lw: 2 });
    G.ellipse(ctx, 470, 400, 70, 70, { fill: '#F2EEE6', seed: 102 }); G.line(ctx, [[470, 400], [470, 350]], { lw: 5, seed: 103 }); G.line(ctx, [[470, 400], [510, 420]], { lw: 5, seed: 104 });
    G.rrect(ctx, 820, 1040, 150, 26, 4, { fill: '#6A4A34', seed: 105 }); G.line(ctx, [[840, 1066], [840, GROUND]], { lw: 8, seed: 106 }); G.line(ctx, [[950, 1066], [950, GROUND]], { lw: 8, seed: 107 });
    G.rrect(ctx, 850, 930, 90, 110, 6, { fill: '#C9B48A', seed: 108 }); G.rrect(ctx, 862, 944, 66, 82, 4, { fill: '#7A9AB8', seed: 109 }); G.ellipse(ctx, 895, 975, 14, 16, { fill: '#CF986E', seed: 110, lw: 2 });
    glow(ctx, 900, 900, 260, '255,205,140', 0.3 + 0.3 * warm);
  }
  function sofa(ctx) { G.rrect(ctx, 330, 1280, 470, 150, 30, { fill: '#5E6A80', seed: 120, hatch: { color: 'rgba(0,0,0,0.15)', gap: 9 } }); G.rrect(ctx, 330, 1180, 470, 130, 30, { fill: '#56627A', seed: 121 }); G.rrect(ctx, 300, 1230, 70, 200, 26, { fill: '#4E5A70', seed: 122 }); G.rrect(ctx, 770, 1230, 70, 200, 26, { fill: '#4E5A70', seed: 123 }); }
  function memoryBubble(ctx, t, a) { // recuerdo: el hijo se aleja por la calle
    if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
    for (let k = 0; k < 3; k++) G.ellipse(ctx, 380 + k * 40, 1000 - k * 60, 14 + k * 8, 12 + k * 7, { fill: '#F2EEE6', seed: 130 + k, lw: 3 });
    G.ellipse(ctx, 560, 720, 280, 190, { fill: '#2A3550', seed: 134, lw: 5 });
    ctx.save(); G.path && 0; ctx.beginPath(); ctx.ellipse(560, 720, 270, 180, 0, 0, 7); ctx.clip();
    const g = ctx.createLinearGradient(0, 540, 0, 900); g.addColorStop(0, '#3A4A70'); g.addColorStop(1, '#7A6A80'); ctx.fillStyle = g; ctx.fillRect(280, 530, 560, 380);
    ctx.fillStyle = '#3A3A40'; ctx.fillRect(280, 820, 560, 100);
    const u = clamp((t % 6) / 6), x = lerp(480, 700, u);
    Ch.person(ctx, { x, y: 860, s: 0.55, pose: 'walk', walk: t * 1.6, style: SON, eyes: 'normal' });
    ctx.restore(); ctx.restore();
  }
  function scene1(ctx, t) { // la mamá espera despierta en el sillón, mirando la puerta
    const lt = t - SEG[0][0];
    zoomAt(ctx, 560, 1300, lerp(1.0, 1.08, sm(lt, 0, 6)), () => {
      livingRoom(ctx, t, 0, 0); sofa(ctx);
      Ch.person(ctx, { x: 560, y: 1290, s: 1.3, pose: 'sit', style: MOM, eyes: 'normal', brows: 'worried', mouth: 'flat', look: -1 + 0.3 * Math.sin(t * 0.6), crossArms: lt > 2.5 });
    });
  }
  function scene2(ctx, t) { // de rodillas ora junto al sillón; recuerda al hijo que se fue
    const lt = t - SEG[1][0];
    livingRoom(ctx, t, 0, 0.3); sofa(ctx);
    Ch.person(ctx, { x: 560, y: GROUND - 10, s: 1.35, pose: 'floor', gesture: 'dua', style: MOM, eyes: 'closed', brows: 'worried', mouth: 'flat' });
    memoryBubble(ctx, t, sm(lt, 0.8, 1.6));
  }
  function scene3(ctx, t) { // llora en silencio
    const lt = t - SEG[2][0];
    zoomAt(ctx, 560, 1200, lerp(1.05, 1.18, sm(lt, 0, 4.5)), () => {
      livingRoom(ctx, t, 0, 0.5); sofa(ctx);
      Ch.person(ctx, { x: 560, y: GROUND - 10, s: 1.35, pose: 'floor', gesture: 'facepalm', style: MOM, eyes: 'closed', brows: 'worried', mouth: 'wavy' });
      const k = (t * 0.7) % 1; spark(ctx, 600, 1060 + k * 90, 3, 1 - k);
    });
  }
  function scene4(ctx, t) { // llega Jesús; sus oraciones suben como luz y Él las guarda
    const lt = t - SEG[3][0], light = sm(lt, 0, 1.4), reach = sm(lt, 1.6, 2.4);
    livingRoom(ctx, t, light * 0.55, 0.3 * (1 - light)); glow(ctx, 760, 520, 650, '255,214,160', 0.45 * light); sofa(ctx);
    Ch.person(ctx, { x: 520, y: GROUND - 10, s: 1.35, pose: 'floor', gesture: 'dua', style: MOM, eyes: lt > 2.6 ? 'normal' : 'closed', brows: 'up', mouth: lt > 2.6 ? 'smile' : 'flat', look: lt > 2.6 ? 0.8 : 0 });
    jesus(ctx, { x: 790, y: GROUND, s: 1.4, facing: -1, look: -1, handL: reach > 0 ? [lerp(-92, -150, reach), lerp(-90, -170, reach)] : undefined }, light);
    for (let j = 0; j < 26; j++) { const u = lt - 0.6 - j * 0.12; if (u > 0) { const k = clamp(u / 2.5); spark(ctx, lerp(520 + Math.sin(j * 1.7) * 60, 830, k), lerp(1300, 980, k) - Math.sin(k * 3.14) * 120, 2.5 + (j % 3), k < 1 ? 1 : 0.5); } }
    glow(ctx, 830, 980, 140, '255,230,170', 0.5 * sm(lt, 2.0, 3.0));
  }
  function scene5(ctx, t) { // versículo: recuerdo cálido, le enseña a orar a su hijo de niño
    const lt = t - SEG[4][0];
    interior(ctx, t, 1); glow(ctx, 760, 500, 700, '255,214,160', 0.55);
    G.rrect(ctx, 150, 1280, 640, 120, 22, { fill: '#E2DCD2', seed: 140 }); G.rrect(ctx, 150, 1380, 640, 180, 10, { fill: '#8A6A50', seed: 141 });
    Ch.person(ctx, { x: 360, y: GROUND - 10, s: 1.25, pose: 'floor', gesture: 'dua', style: { ...MOM, hair: '#3A2A20' }, eyes: 'closed', brows: 'neutral', mouth: 'smile' });
    Ch.person(ctx, { x: 640, y: GROUND - 10, s: 0.85, pose: 'floor', gesture: 'dua', style: KID, eyes: lt % 4 < 2 ? 'closed' : 'normal', brows: 'neutral', mouth: 'smile', look: -0.6 });
    ctx.fillStyle = `rgba(255,236,200,${0.12})`; ctx.fillRect(0, 0, W, H); // tono de recuerdo
    for (let i = 0; i < 14; i++) spark(ctx, 200 + U.hash(i, 8) * 700, 600 + U.hash(i, 9) * 700 - (t * 15 % 150), 2 + U.hash(i, 10) * 2, 0.6 * Math.max(0, Math.sin(t * 1.5 + i)));
  }
  function scene6(ctx, t) { // amanece: ella sigue orando con paz, la luz entra; Jesús junto a la ventana
    const lt = t - SEG[5][0];
    zoomAt(ctx, 560, 1300, lerp(1.08, 1.0, sm(lt, 0, 6)), () => {
      interior(ctx, t, 0.85); glow(ctx, 780, 500, 700, '255,214,160', 0.6); sofa(ctx);
      Ch.person(ctx, { x: 560, y: 1290, s: 1.3, pose: 'sit', style: MOM, eyes: 'normal', brows: 'up', mouth: 'smile', gesture: 'dua', look: 0.5 });
      jesus(ctx, { x: 900, y: GROUND, s: 1.3, facing: -1, look: -1, mouth: 'smile' });
      for (let i = 0; i < 18; i++) spark(ctx, 300 + U.hash(i, 11) * 700, 300 + U.hash(i, 12) * 900 - (t * 18 % 200), 2 + U.hash(i, 13) * 2, 0.7 * Math.max(0, Math.sin(t * 1.5 + i)));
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
