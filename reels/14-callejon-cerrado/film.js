// LE CERRÓ EL CALLEJÓN — cada cuadro es una función pura de t. Bocas sincronizadas con las voces reales.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, Subs = globalThis.Subs, Shots = globalThis.Shots, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { clamp, lerp, ease } = U;
  const { ev, at, wt } = S;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  let VO = null, SUBS = [], LOGO = null;



  // ---------- el elenco (nuevo para este video) ----------
  const CAST = {
    lucio: { outfit: 'shirt', shirt: '#2F6B4F', bottoms: 'pants', shorts: '#4A3A2A', skin: '#C98A62', hairStyle: 'bald', facialHair: 'trimmed', hair: '#3A2A20', build: 'broad', shoes: '#3A2A2A' },
    reina: { outfit: 'dress', shirt: '#6A4C93', skin: '#A86E4B', hairStyle: 'bun', hair: '#E8E4DA', shoes: '#3A2A2A' },
    nino: { outfit: 'tee', shirt: '#F28C38', bottoms: 'shorts', shorts: '#27305C', skin: '#8D5A3B', hairStyle: 'buzz', hair: '#1E1612' },
    nina: { outfit: 'dress', shirt: '#4FB0C6', skin: '#C98A62', hairStyle: 'ponytail', hair: '#2B211E' },
    asesor: { outfit: 'shirt', shirt: '#1E9E57', bottoms: 'pants', shorts: '#203A5C', skin: '#6B4430', hairStyle: 'buzz', hair: '#1E1612', shoes: '#2A2A2A' },
  };
  const RED = '#E0503E', GOLD = '#F2B84B';
  // ---------- utilería ----------
  function padlock(ctx, x, y, s, open = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.save(); ctx.translate(0, -open * 40); ctx.strokeStyle = '#7C8A96'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, -60, 48, Math.PI, 0); ctx.lineTo(48, -60 + open * 30); ctx.moveTo(-48, -60); ctx.lineTo(-48, -30); ctx.stroke(); ctx.restore();
    G.rrect(ctx, -80, -60, 160, 130, 20, { fill: GOLD, lw: 6, seed: 1200 });
    G.ellipse(ctx, 0, -6, 16, 16, { fill: INK, lw: 0, seed: 1201 }); G.rrect(ctx, -6, 0, 12, 34, 4, { fill: INK, lw: 0, seed: 1202 });
    ctx.restore();
  }
  function bars(ctx, x0, x1, yTop, yBot, open = 0) { // portón de barrotes; open 0..1 lo desliza a la derecha
    const dx = (x1 - x0) * open; ctx.save(); ctx.beginPath(); ctx.rect(x0 - 20, yTop - 30, x1 - x0 + 40, yBot - yTop + 60); ctx.clip(); ctx.translate(dx, 0);
    G.rrect(ctx, x0, yTop, x1 - x0, 20, 4, { fill: '#3E4A56', lw: 4, seed: 1210 }); G.rrect(ctx, x0, yBot - 20, x1 - x0, 20, 4, { fill: '#3E4A56', lw: 4, seed: 1211 });
    for (let x = x0 + 10; x <= x1 - 5; x += 36) G.rrect(ctx, x, yTop, 12, yBot - yTop, 4, { fill: '#4E5B68', lw: 3, seed: 1212 + x });
    ctx.restore();
  }
  function alley(ctx, t, o = {}) { // el callejón entre dos casas, con el portón
    sky(ctx, o.top ?? '#9CC9E8', o.bot ?? '#EAF4FB');
    // al fondo del callejón: la escuela
    G.rrect(ctx, 400, 760, 280, 220, 6, { fill: '#F6E3B4', lw: 5, seed: 1220 }); G.poly(ctx, [[380, 770], [540, 680], [700, 770]], { fill: '#C8453B', lw: 5, seed: 1221, step: 30 });
    G.text(ctx, 'ESCUELA', 540, 840, { size: 34, align: 'center', fam: 'Bungee', weight: 400, color: INK });
    G.poly(ctx, [[430, 1120], [650, 1120], [610, 980], [470, 980]], { fill: '#D6CBB5', lw: 4, seed: 1222, step: 40 }); // piso del callejón
    houseFront(ctx, -60, 620, 450, 500, '#E9C46A', 10);
    houseFront(ctx, 690, 600, 450, 520, '#9FC5A8', 50);
    ground(ctx, 1120, '#BDB09A');
  }
  function backpack(ctx, x, y, s, col = '#C8453B') { G.rrect(ctx, x - 34 * s, y - 50 * s, 68 * s, 90 * s, 16 * s, { fill: col, lw: 4, seed: 1230 }); }
  function cane(ctx, x, y, s) { G.line(ctx, [[x, y], [x + 10 * s, y - 200 * s], [x + 40 * s, y - 214 * s]], { color: '#8E6444', lw: 10 * s, seed: 1240 }); }
  function mapView(ctx, t, p, { blocked = 1, detour = 0, ok = 0 } = {}) { // vista desde arriba de la colonia
    if (p <= 0) return; ctx.save(); ctx.globalAlpha = clamp(p * 2);
    G.rrect(ctx, 100, 560, 880, 640, 30, { fill: '#E8E2D2', lw: 6, seed: 1250 });
    const blk = [[140, 600, 300, 230], [560, 600, 380, 230], [140, 930, 300, 230], [560, 930, 380, 230]];
    blk.forEach(([x, y, w, h], k) => G.rrect(ctx, x, y, w, h, 12, { fill: ['#E9C46A', '#9FC5A8', '#A9C7E0', '#E8A9B8'][k], lw: 4, seed: 1251 + k }));
    G.rrect(ctx, 470, 600, 60, 230, 6, { fill: '#D6CBB5', lw: 3, seed: 1256 }); // el callejón (entre las dos manzanas de arriba)
    G.rrect(ctx, 600, 640, 150, 120, 8, { fill: '#F6E3B4', lw: 4, seed: 1257 }); G.text(ctx, 'ESCUELA', 675, 712, { size: 26, align: 'center', fam: 'Bungee', weight: 400, color: INK });
    G.ellipse(ctx, 260, 880, 22, 22, { fill: '#F28C38', lw: 4, seed: 1258 }); G.text(ctx, 'CASA', 260, 925, { size: 22, align: 'center', fam: 'Bungee', weight: 400, color: INK });
    // ruta corta por el callejón
    ctx.save(); ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 60; ctx.strokeStyle = ok ? '#1E9E57' : '#5A5048'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(260, 880); ctx.lineTo(500, 880); ctx.lineTo(500, 700); ctx.lineTo(600, 700); ctx.stroke(); ctx.restore();
    if (blocked && !ok) { G.rrect(ctx, 462, 770, 76, 22, 6, { fill: RED, lw: 4, seed: 1259 }); padlock(ctx, 500, 760, 0.3); }
    if (detour > 0) { // la vuelta larga, dibujándose
      const pts = [[260, 880], [100 + 20, 880], [120, 580], [960, 580], [960, 700], [750, 700]];
      let len = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); len += d; }
      let rem = len * clamp(detour); ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]);
      for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); rem -= seg[i - 1]; }
      ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }

  // ---------- tomas ----------
  function hook(ctx, t) {
    alley(ctx, t);
    const L = at('hook'), po = wt(L, 'porton'), ca = wt(L, 'candado'), vu = wt(L, 'vuelta');
    const gp = clamp((t - po + 0.3) / 0.5);
    if (gp > 0) bars(ctx, 390, 690, lerp(1120, 760, ease.outCubic(gp)), 1120);
    if (t > ca - 0.2) padlock(ctx, 540, 960, 0.8 * ease.outBack(clamp((t - ca + 0.2) / 0.4), 2));
    Ch.person(ctx, { x: 830, y: 1300, s: 0.8, sx: -1, pose: 'stand', style: CAST.lucio, gesture: t > ca ? 'akimbo' : 'point', mouth: 'smirk', eyes: 'normal', seed: 300 });
    if (t > vu - 1) { Ch.person(ctx, { x: 230, y: 1300, s: 0.7, pose: 'stand', style: CAST.reina, gesture: 'facepalm', mouth: 'wavy', brows: 'worried', eyes: 'normal', seed: 330 }); cane(ctx, 300, 1300, 0.7); }
    title(ctx, 'LE CERRÓ', 430, clamp((t - po + 0.1) / 0.4));
    title(ctx, 'EL CALLEJÓN', 545, clamp((t - ca) / 0.4), { color: RED, size: 100, rot: 0.03 });
  }
  function problemas(ctx, t) {
    sky(ctx, '#2F4A6B', '#1C2E45');
    const L = at('problemas'), do2 = wt(L, 'doble'), es = wt(L, 'escuela'), ma = wt(L, 'mayores');
    mapView(ctx, t, clamp((t - ev.problemas) / 0.4), { detour: clamp((t - do2 + 0.4) / 1.6) });
    tag(ctx, '5 MIN', 330, 470, clamp((t - ev.problemas - 0.4) / 0.3), { bg: '#7FD3A0', size: 44, rot: -0.05 });
    tag(ctx, '20 MIN', 750, 470, clamp((t - do2) / 0.3), { bg: RED, fg: '#FFF', size: 44, rot: 0.05 });
    if (t > ma - 0.3) tag(ctx, 'LOS MAYORES, CASI NO PASAN', 540, 1270, clamp((t - ma + 0.3) / 0.3), { bg: GOLD, size: 34 });
  }
  function pleito(ctx, t) {
    const lT = t >= ev.lucio - 0.15;
    sky(ctx, lT ? '#2F6B4F' : '#6A4C93', lT ? '#1C4232' : '#3E2C5A');
    ground(ctx, 1180, lT ? '#BDB09A' : '#D8C9B0');
    bars(ctx, 420, 660, 860, 1180); padlock(ctx, 540, 1040, 0.45);
    Ch.person(ctx, { x: 250, y: 1300, s: 1.1, pose: 'stand', style: CAST.reina, gesture: !lT ? 'point' : null, mouth: mouthOf('reina', t) || (lT ? 'flat' : 'open'), brows: 'determined', eyes: 'normal', look: 0.6, seed: 330 }); cane(ctx, 330, 1300, 1.0);
    Ch.person(ctx, { x: 830, y: 1300, s: 1.1, sx: -1, pose: 'stand', style: CAST.lucio, gesture: lT ? 'shrug' : null, crossArms: !lT, mouth: mouthOf('lucio', t) || (lT ? 'flat' : 'smirk'), brows: lT ? 'neutral' : 'determined', eyes: 'normal', look: -0.6, seed: 300 });
    tag(ctx, lT ? 'DON LUCIO · DUEÑO DEL TERRENO' : 'DOÑA REINA · VECINA', 540, 420, 1, { size: lT ? 34 : 40 });
    if (lT) { const L = at('pleito', 1), es = wt(L, 'escritura'); if (t > es - 0.2) paper(ctx, 540, 640, clamp((t - es + 0.2) / 0.4)); }
  }
  function paper(ctx, x, y, p) { if (p <= 0) return; const k = ease.outBack(clamp(p), 2); ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06); ctx.scale(k, k); G.rrect(ctx, -110, -130, 220, 260, 10, { fill: '#F6F0E2', lw: 5, seed: 1260 }); G.text(ctx, 'ESCRITURA', 0, -80, { size: 30, align: 'center', fam: 'Bungee', weight: 400, color: INK }); for (let k2 = 0; k2 < 4; k2++) G.line(ctx, [[-80, -30 + k2 * 34], [80 - (k2 % 2) * 30, -30 + k2 * 34]], { color: '#B0A690', lw: 5, seed: 1261 + k2 }); G.ellipse(ctx, 60, 90, 26, 26, { fill: RED, lw: 3, seed: 1266 }); ctx.restore(); }
  function tension(ctx, t) {
    const L = at('tension'), te = wt(L, 'terreno'), se = wt(L, 'seguridad'), pa = wt(L, 'paso');
    const sp = ease.outCubic(clamp((t - ev.tension) / 0.5)), mx = lerp(1080, 540, sp);
    ctx.fillStyle = '#2F6B4F'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#6A4C93'; ctx.fillRect(mx, 0, W, H);
    G.line(ctx, [[mx, 0], [mx, H]], { color: INK, lw: 10, seed: 700 });
    Ch.person(ctx, { x: 270, y: 1260, s: 0.72, pose: 'stand', style: CAST.lucio, crossArms: true, mouth: 'flat', eyes: 'normal', seed: 300 });
    Ch.person(ctx, { x: 700, y: 1260, s: 0.66, pose: 'stand', style: CAST.reina, gesture: 'akimbo', mouth: 'flat', eyes: 'normal', seed: 330 });
    Ch.person(ctx, { x: 860, y: 1260, s: 0.46, pose: 'stand', style: CAST.nino, mouth: 'wavy', brows: 'worried', eyes: 'normal', seed: 380 }); backpack(ctx, 822, 1130, 0.7);
    tag(ctx, 'SU TERRENO', 270, 560, clamp((t - te + 0.2) / 0.3), { size: 40, rot: -0.05 });
    tag(ctx, 'SU SEGURIDAD', 270, 680, clamp((t - se + 0.2) / 0.3), { size: 38, rot: 0.03 });
    tag(ctx, 'EL PASO', 800, 560, clamp((t - pa + 0.2) / 0.3), { size: 46, rot: 0.05 });
    tag(ctx, 'DE TODOS LOS DÍAS', 800, 680, clamp((t - pa) / 0.3), { size: 30, rot: -0.03 });
  }
  function saber(ctx, t) {
    sky(ctx, '#2F7D6D', '#1E5248');
    const L = at('saber'), pu = wt(L, 'publico'), re = wt(L, 'reconocido'), ac = wt(L, 'acceso'), ce = wt(L, 'cerrar'), pl = wt(L, 'planos');
    tag(ctx, 'PASAR POR AÑOS ≠ PÚBLICO', 540, 430, clamp((t - pu + 0.3) / 0.3), { bg: '#F6F0E2', size: 36 });
    tag(ctx, 'PASO RECONOCIDO', 540, 600, clamp((t - re + 0.2) / 0.3), { bg: GOLD, size: 46, rot: -0.03 });
    tag(ctx, 'ÚNICO ACCESO', 540, 740, clamp((t - ac + 0.2) / 0.3), { bg: GOLD, size: 46, rot: 0.03 });
    title(ctx, 'NO SE CIERRA\nASÍ NOMÁS', 900, clamp((t - ce + 0.2) / 0.4), { color: '#7FD3A0', size: 86 });
    const pp = clamp((t - pl + 0.3) / 0.4);
    if (pp > 0) { // plano + escritura
      const k = ease.outBack(pp, 2); ctx.save(); ctx.translate(380, 1170); ctx.rotate(-0.05); ctx.scale(k, k);
      G.rrect(ctx, -130, -90, 260, 180, 8, { fill: '#5FA8D3', lw: 5, seed: 1270 }); for (let g = -100; g <= 100; g += 40) { G.line(ctx, [[g, -80], [g, 80]], { color: 'rgba(255,255,255,0.5)', lw: 2, seed: 1271 + g }); }
      G.text(ctx, 'PLANO', 0, 12, { size: 40, align: 'center', fam: 'Bungee', weight: 400, color: '#FFF' }); ctx.restore();
      paper(ctx, 700, 1170, pp);
    }
  }
  function mito(ctx, t) {
    sky(ctx, '#3A1230', '#1A0E2E');
    const L = at('mito'), ar = wt(L, 'arrancar'), in2 = wt(L, 'insultarlo'), em = wt(L, 'empeora');
    const yank = clamp((t - ar) / 0.6);
    bars(ctx, 340, 740, 540, 900); padlock(ctx, 540 + Math.sin(t * 40) * 8 * (yank > 0 && yank < 1 ? 1 : 0), 760 + yank * 60, 0.7, yank);
    tag(ctx, 'A LA FUERZA', 330, 1000, clamp((t - ar + 0.2) / 0.3), { size: 44, rot: -0.05 });
    tag(ctx, 'INSULTOS EN GRUPO', 620, 1080, clamp((t - in2 + 0.2) / 0.3), { bg: '#E8A9B8', size: 38, rot: 0.04 });
    bigX(ctx, clamp((t - em + 0.3) / 0.4), 200, 520, 880, 1130);
    title(ctx, 'SOLO EMPEORA\nEL PLEITO', 1200, clamp((t - em) / 0.4), { color: '#FF7A5C', size: 84 });
  }
  function pasos(ctx, t) {
    const act = t >= ev.p3 - 0.2 ? 2 : t >= ev.p2 - 0.2 ? 1 : 0;
    sky(ctx, ['#F29C8F', '#8FB3F2', '#7FD3A0'][act], '#203A5C');
    card(ctx, 470, 1, 'CONVERSAR', 'Horarios de paso o una llave', '#E07A5F', act === 0, clamp((t - ev.pasos) / 0.4));
    card(ctx, 660, 2, 'PATRONATO', 'Revisar los planos juntos', '#5FA8D3', act === 1, clamp((t - ev.p2 + 0.2) / 0.4));
    card(ctx, 850, 3, 'ORIENTACIÓN', 'en CONAFEPH', '#1E9E57', act === 2, clamp((t - ev.p3 + 0.2) / 0.4), true);
    Ch.person(ctx, { x: 250, y: 1300, s: 0.62, pose: 'stand', style: CAST.asesor, gesture: act === 2 ? 'thumbsUp' : 'pointUp', mouth: 'smile', eyes: 'happy', seed: 360 });
    tag(ctx, 'ASESOR CONAFEPH', 620, 1150, clamp((t - ev.pasos - 0.3) / 0.3), { bg: '#1E9E57', fg: '#FFF', size: 40 });
  }
  function final(ctx, t) {
    alley(ctx, t, { top: '#FFD27A', bot: '#FFF1D6' });
    const op = ease.inOutCubic(clamp((t - ev.final) / 1.2));
    bars(ctx, 390, 690, 760, 1120, op * 0.95);
    const wk = clamp((t - ev.final - 0.6) / 2.5);
    Ch.person(ctx, { x: lerp(470, 540, wk), y: lerp(1200, 1060, wk), s: lerp(0.42, 0.3, wk), pose: 'stand', style: CAST.nino, gesture: 'wave', mouth: 'open', eyes: 'happy', seed: 380 });
    Ch.person(ctx, { x: lerp(600, 560, wk), y: lerp(1210, 1070, wk), s: lerp(0.4, 0.29, wk), pose: 'stand', style: CAST.nina, gesture: 'cheer', mouth: 'open', eyes: 'happy', seed: 400 });
    Ch.person(ctx, { x: 830, y: 1300, s: 0.76, sx: -1, pose: 'stand', style: CAST.lucio, gesture: 'wave', mouth: 'grin', eyes: 'happy', seed: 300 });
    Ch.person(ctx, { x: 230, y: 1300, s: 0.7, pose: 'stand', style: CAST.reina, gesture: 'thumbsUp', mouth: 'grin', eyes: 'happy', seed: 330 }); cane(ctx, 300, 1300, 0.7);
    title(ctx, 'EL PASO SE ABRE\nCON DIÁLOGO', 430, clamp((t - ev.final) / 0.4), { color: '#7FD3A0', size: 86 });
  }
  function cierre(ctx, t) {
    sky(ctx, '#0E2A47', '#14335A');
    const p = clamp((t - ev.cierre) / 0.7), k = ease.outBack(p, 2);
    ctx.save(); ctx.translate(540, 760); ctx.scale(k, k); G.ellipse(ctx, 0, 0, 250, 250, { fill: '#FFF', lw: 6, seed: 400 }); if (LOGO) ctx.drawImage(LOGO, -220, -220, 440, 440); ctx.restore();
    title(ctx, 'CONAFEPH', 1130, clamp((t - ev.cierre - 0.5) / 0.4), { color: '#FFF', size: 110, rot: 0 });
    tag(ctx, 'ORIENTACIÓN PARA PATRONATOS', 540, 1270, clamp((t - ev.cierre - 1) / 0.3), { bg: '#F2B84B', size: 38 });
  }

  const mouthOf = (who, t) => { const m = Subs.mouth(VO, t, who); return m.talking ? m : null; };
  const INK = '#2A2320';
  const title = (ctx, txt, y, p, { size = 110, color = '#F2B84B', rot = -0.03 } = {}) => {
    if (p <= 0) return; const fit = Math.min(1, 920 / Math.max(...txt.split('\n').map((l) => G.measure(ctx, l, size, 'Bungee', 400) + 24))), k = ease.outBack(clamp(p), 2) * fit;
    ctx.save(); ctx.translate(540, y); ctx.rotate(rot); ctx.scale(k, k); ctx.globalAlpha = clamp(p * 2);
    txt.split('\n').forEach((l, i) => G.text(ctx, l, 0, i * size * 0.95, { size, align: 'center', fam: 'Bungee', weight: 400, color, stroke: INK, strokeW: 12 }));
    ctx.restore();
  };
  const tag = (ctx, txt, x, y, p, { bg = '#F6F0E2', fg = INK, size = 44, rot = 0 } = {}) => {
    if (p <= 0) return; const k = ease.outBack(clamp(p), 2), w = G.measure(ctx, txt, size, 'Bungee', 400) + 60;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    G.rrect(ctx, -w / 2, -size * 0.85, w, size * 1.7, size * 0.5, { fill: bg, lw: 5, seed: Math.round(x + y) });
    G.text(ctx, txt, 0, size * 0.36, { size, align: 'center', fam: 'Bungee', weight: 400, color: fg });
    ctx.restore();
  };
  // ---------- utilería ----------
  function sky(ctx, top, bot) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800); }
  function tank(ctx, x, y, s, t) { // el tanque de la junta de agua sobre el cerro
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const lx of [-90, 90]) G.line(ctx, [[lx, 0], [lx * 0.6, -260]], { color: '#5A5048', lw: 10, seed: 30 + lx });
    G.line(ctx, [[-80, -90], [80, -90]], { color: '#5A5048', lw: 8, seed: 33 });
    G.rrect(ctx, -140, -470, 280, 220, 30, { fill: '#5FA8D3', lw: 6, seed: 34, hatch: { color: 'rgba(255,255,255,0.15)', gap: 12 } });
    G.text(ctx, 'JUNTA DE AGUA', 0, -350, { size: 30, align: 'center', fam: 'Bungee', weight: 400, color: '#F6F0E2' });
    ctx.restore();
  }
  function pipe(ctx, y, t, { leak = 0 } = {}) { // la tubería que corre por la calle
    G.rrect(ctx, -40, y - 18, W + 80, 36, 18, { fill: '#7C8A96', lw: 5, seed: 40 });
    for (let x = 60; x < W; x += 220) G.rrect(ctx, x, y - 24, 30, 48, 6, { fill: '#5E6B76', lw: 4, seed: 41 + x });
    // agua corriendo dentro (rayitas que avanzan)
    ctx.save(); ctx.globalAlpha = 0.6; for (let k = 0; k < 8; k++) { const x = ((t * 260 + k * 160) % (W + 200)) - 100; G.line(ctx, [[x, y], [x + 50, y]], { color: '#DFF3FF', lw: 6, seed: 50 + k }); } ctx.restore();
  }
  function hose(ctx, x0, y0, x1, y1, t, flow = 1) {
    G.line(ctx, [[x0, y0], [x0 + 60, y0 + 80], [(x0 + x1) / 2, y1 + 40], [x1, y1]], { color: '#2E8B57', lw: 16, seed: 60 });
    if (flow > 0) for (let k = 0; k < 10; k++) { const p = (t * 1.6 + k / 10) % 1; G.ellipse(ctx, x1 + 30 + p * 140, y1 - 40 + p * p * 220, 10 * (1 - p) + 4, 14 * (1 - p) + 4, { fill: '#9ED8F5', lw: 2, seed: 61 + k }); }
  }
  function houseFront(ctx, x, y, w, h, col, seed, { faucet = null, t = 0 } = {}) {
    G.rrect(ctx, x, y, w, h, 6, { fill: col, lw: 5, seed, hatch: { color: 'rgba(80,40,20,0.10)', gap: 11 } });
    G.rrect(ctx, x - 10, y - 20, w + 20, 26, 4, { fill: Ch.shade(col, 0.72), lw: 4, seed: seed + 1 });
    G.rrect(ctx, x + w * 0.1, y + h - 230, 110, 230, 6, { fill: '#8E6444', lw: 5, seed: seed + 2 });
    G.rrect(ctx, x + w * 0.5, y + 70, 140, 120, 6, { fill: '#5A7C8C', lw: 5, seed: seed + 3 });
    for (let g = 1; g < 4; g++) G.line(ctx, [[x + w * 0.5 + g * 35, y + 74], [x + w * 0.5 + g * 35, y + 186]], { color: INK, lw: 3, seed: seed + 4 + g });
    if (faucet) { // la pila del frente con su chorro
      const fx = x + w * 0.62, fy = y + h - 70;
      G.rrect(ctx, fx - 10, fy - 40, 20, 50, 4, { fill: '#9AA6B2', lw: 4, seed: seed + 9 });
      G.rrect(ctx, fx - 10, fy - 44, 60, 16, 6, { fill: '#9AA6B2', lw: 4, seed: seed + 10 });
      const str = faucet.strength;
      if (str > 0.05) G.line(ctx, [[fx + 44, fy - 30], [fx + 44 + Math.sin(t * 20) * 2, fy - 30 + 120 * str]], { color: '#7EC8F0', lw: 4 + 12 * str, seed: seed + 11 });
      else { const p = (t * 1.3) % 1; G.ellipse(ctx, fx + 44, fy - 24 + p * 100, 7, 10, { fill: '#7EC8F0', lw: 2, seed: seed + 12 }); }
    }
  }
  const ground = (ctx, y, col = '#C9B79C') => G.rrect(ctx, -20, y, W + 40, H - y + 40, 0, { fill: col, lw: 4, seed: 800, hatch: { color: 'rgba(90,60,30,0.12)', gap: 12 } });
  function bucket(ctx, x, y, s, col = '#3D7AB8', full = 0.5) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); G.poly(ctx, [[-44, -90], [44, -90], [34, 0], [-34, 0]], { fill: col, lw: 5, seed: 70 + x }); G.ellipse(ctx, 0, -90, 44, 12, { fill: full > 0.5 ? '#9ED8F5' : '#2A3A4A', lw: 4, seed: 71 + x }); ctx.restore(); }
  function table(ctx, x, y) { G.rrect(ctx, x - 170, y - 20, 340, 30, 6, { fill: '#B98A5E', lw: 5, seed: 90 }); for (const lx of [-150, 140]) G.rrect(ctx, x + lx, y + 10, 16, 110, 4, { fill: '#8E6444', lw: 4, seed: 91 + lx }); G.rrect(ctx, x - 60, y - 60, 120, 44, 4, { fill: '#F6F0E2', lw: 4, seed: 92 }); }
  function wrench(ctx, hx, hy) { ctx.save(); ctx.translate(hx, hy); ctx.rotate(0.6); G.rrect(ctx, -10, -70, 20, 110, 6, { fill: '#9AA6B2', lw: 4, seed: 95 }); G.rrect(ctx, -26, -96, 52, 34, 8, { fill: '#9AA6B2', lw: 4, seed: 96 }); ctx.restore(); }
  function coin(ctx, x, y, r = 28) { G.ellipse(ctx, x, y, r, r, { fill: '#F2C230', lw: 4, seed: Math.round(x) }); G.text(ctx, 'L', x, y + r * 0.38, { size: r * 1.1, align: 'center', fam: 'Bungee', weight: 400, color: '#8A6414' }); }
  function bigX(ctx, p, x0, y0, x1, y1) { if (p <= 0) return; ctx.save(); ctx.globalAlpha = clamp(p * 2); G.line(ctx, [[x0, y0], [lerp(x0, x1, p), lerp(y0, y1, p)]], { color: '#E0503E', lw: 26, seed: 97 }); G.line(ctx, [[x1, y0], [lerp(x1, x0, p), lerp(y0, y1, p)]], { color: '#E0503E', lw: 26, seed: 98 }); ctx.restore(); }
  function gauge(ctx, x, y, v, t) { // manómetro de presión
    G.ellipse(ctx, x, y, 130, 130, { fill: '#F6F0E2', lw: 7, seed: 110 });
    [['#3FA89B', -2.2, -0.9], ['#F2B84B', -0.9, 0.2], ['#E0503E', 0.2, 1.1]].forEach(([c, a0, a1], k) => { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(x, y, 96, a0 - Math.PI / 2 + 0, a1 - Math.PI / 2 + 0); ctx.stroke(); ctx.restore(); });
    const a = lerp(1.0, -2.0, clamp(v)) + Math.sin(t * 18) * 0.03;
    G.line(ctx, [[x, y], [x + Math.sin(a) * 90, y - Math.cos(a) * 90]], { color: INK, lw: 9, seed: 111 });
    G.ellipse(ctx, x, y, 16, 16, { fill: INK, lw: 2, seed: 112 });
    G.text(ctx, 'PRESIÓN', x, y + 80, { size: 26, align: 'center', fam: 'Bungee', weight: 400, color: INK });
  }
  function card(ctx, y, n, t1, t2, col, on, p, logo = false) {
    if (p <= 0) return; const dx = (1 - ease.outCubic(clamp(p))) * (n % 2 ? 900 : -900);
    ctx.save(); ctx.translate(dx, 0); ctx.globalAlpha = on ? 1 : 0.7;
    G.rrect(ctx, 90, y - 80, 900, 160, 30, { fill: '#F6F0E2', lw: on ? 8 : 5, seed: 120 + n });
    G.ellipse(ctx, 180, y, 54, 54, { fill: col, lw: 5, seed: 125 + n });
    G.text(ctx, String(n), 180, y + 22, { size: 60, align: 'center', fam: 'Bungee', weight: 400, color: '#FFF' });
    G.text(ctx, t1, 260, y - 8, { size: 46, fam: 'Bungee', weight: 400, color: INK });
    G.text(ctx, t2, 262, y + 46, { size: 32, color: logo ? '#1E9E57' : '#5A5048', weight: 800 });
    if (logo && LOGO) ctx.drawImage(LOGO, 860, y - 56, 110, 110);
    ctx.restore();
  }


  const film = Shots.film([
    { at: 0, draw: hook, cam: Shots.push(1.0, 1.05) },
    { at: ev.problemas, draw: problemas, in: 'whip', cam: Shots.push(1, 1.07) },
    { at: ev.pleito, draw: pleito, in: 'cut', cam: Shots.push(1, 1.03) },
    { at: ev.tension, draw: tension, in: 'whip' },
    { at: ev.saber, draw: saber, in: 'cut', cam: Shots.push(1, 1.05) },
    { at: ev.mito, draw: mito, in: 'flash' },
    { at: ev.pasos, draw: pasos, in: 'whip' },
    { at: ev.final, draw: final, in: 'flash', cam: Shots.push(1.06, 1) },
    { at: ev.cierre, draw: cierre, in: 'cut' },
  ]);

  Studio.film({
    post: { vignette: 0.2, grain: 0.04, paper: 0.35 },
    fadeOut: 0.6,
    async init() {
      VO = await Studio.loadJSON('out/voice.json');
      LOGO = await Studio.loadImage('assets/conafeph-logo.png');
      SUBS = Subs.fromVoice({ lines: VO.lines.filter((l) => l.scene !== 'cierre') }, { maxWords: 5 });
    },
    draw(ctx, t) {
      film(ctx, t);
      if (t < ev.cierre) Subs.draw(ctx, t, SUBS, { style: 'pop', y: 1500, maxW: 700 });
      // marca arriba, dentro de la zona segura
      if (t < ev.cierre && LOGO) { G.rrect(ctx, 380, SAFE.y + 8, 320, 66, 33, { fill: '#F6F0E2', lw: 4, seed: 500 }); ctx.drawImage(LOGO, 388, SAFE.y + 12, 58, 58); G.text(ctx, 'CONAFEPH', 570, SAFE.y + 54, { size: 30, align: 'center', fam: 'Bungee', weight: 400, color: '#0E2A47' }); }
    },
  });
})();
