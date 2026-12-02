// LA CÁMARA APUNTA A SU CASA — cada cuadro es una función pura de t. Bocas sincronizadas con las voces reales.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, Subs = globalThis.Subs, Shots = globalThis.Shots, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { clamp, lerp, ease } = U;
  const { ev, at, wt } = S;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  let VO = null, SUBS = [], LOGO = null;


  // ---------- el elenco (nuevo para este video) ----------
  const CAST = {
    vilma: { outfit: 'dress', shirt: '#C8453B', skin: '#C98A62', hairStyle: 'long', hair: '#5A3A22', glasses: 'round', shoes: '#3A2A2A' },
    rigo: { outfit: 'hoodie', shirt: '#3D5A80', bottoms: 'pants', shorts: '#2A3550', skin: '#E6B48C', hairStyle: 'curlytop', hair: '#2B211E', facialHair: 'beard', build: 'slim', shoes: '#F4F1EA' },
    asesora: { outfit: 'shirt', shirt: '#1E9E57', bottoms: 'pants', shorts: '#203A5C', skin: '#A86E4B', hairStyle: 'ponytail', hair: '#1E1612', shoes: '#2A2A2A' },
  };
  const RED = '#E0503E', GREEN = '#3FBF7F';
  // ---------- utilería ----------
  function cone(ctx, x, y, ang, len, spread, col, a = 0.28) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang - spread) * len, y + Math.sin(ang - spread) * len); ctx.lineTo(x + Math.cos(ang + spread) * len, y + Math.sin(ang + spread) * len); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalAlpha = a * 2; ctx.setLineDash([14, 12]); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang - spread) * len, y + Math.sin(ang - spread) * len); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang + spread) * len, y + Math.sin(ang + spread) * len); ctx.stroke(); ctx.restore();
  }
  function camera(ctx, x, y, s, ang, t, { broken = 0, flip = 1 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
    G.rrect(ctx, -20, -40, 40, 80, 8, { fill: '#D8D4CC', lw: 5, seed: 1100 }); // soporte en la pared
    G.line(ctx, [[0, 0], [40, 10]], { color: '#5A5048', lw: 12, seed: 1101 });
    ctx.translate(40, 10); ctx.rotate(ang * flip);
    G.rrect(ctx, -10, -36, 150, 72, 18, { fill: '#F6F0E2', lw: 6, seed: 1102 });
    G.rrect(ctx, 120, -30, 30, 60, 10, { fill: '#2A2A30', lw: 5, seed: 1103 });
    G.ellipse(ctx, 140, 0, 20, 20, { fill: broken ? '#55585E' : '#4FA3D9', lw: 4, seed: 1104 });
    if (!broken && Math.sin(t * 6) > 0) G.ellipse(ctx, 20, -16, 8, 8, { fill: RED, lw: 0, seed: 1105 });
    if (broken) { G.line(ctx, [[60, -36], [80, -6], [64, 10], [90, 36]], { color: INK, lw: 5, seed: 1106 }); G.line(ctx, [[126, -20], [150, 14]], { color: INK, lw: 4, seed: 1107 }); }
    ctx.restore();
  }
  function rec(ctx, x, y, t) { if (Math.sin(t * 5) > -0.2) G.ellipse(ctx, x, y, 14, 14, { fill: RED, lw: 0, seed: 1110 }); G.text(ctx, 'REC', x + 26, y + 12, { size: 34, fam: 'Bungee', weight: 400, color: RED }); }
  function gate(ctx, x, y, w, h, seed) { G.rrect(ctx, x, y - h, w, h, 6, { fill: '#3E4A56', lw: 5, seed }); for (let k = 1; k < 6; k++) G.line(ctx, [[x + k * w / 6, y - h + 6], [x + k * w / 6, y - 6]], { color: '#8A96A2', lw: 5, seed: seed + k }); }
  function streetScene(ctx, t, o = {}) { // casa de doña Vilma (izquierda) y de don Rigo (derecha)
    sky(ctx, o.top ?? '#8FC1E8', o.bot ?? '#E6F2FA');
    houseFront(ctx, -40, 660, 560, 460, '#E9D8A6', 10);
    houseFront(ctx, 600, 700, 520, 420, '#A9C7E0', 50);
    ground(ctx, 1120, '#BDB09A');
    gate(ctx, 640, 1120, 300, 150, 1120);
  }
  function screen(ctx, x, y, w, h, t, p) { // monitor de la cámara mostrando la casa de don Rigo
    if (p <= 0) return; const k = ease.outBack(clamp(p), 2);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    G.rrect(ctx, -w / 2 - 20, -h / 2 - 20, w + 40, h + 40, 26, { fill: '#2A2A30', lw: 6, seed: 1130 });
    ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
    ctx.fillStyle = '#5E7A6A'; ctx.fillRect(-w / 2, -h / 2, w, h);
    G.rrect(ctx, -w / 2 + 40, -h / 2 + 40, w * 0.62, h * 0.6, 6, { fill: '#7E9BB2', lw: 4, seed: 1131 }); // casa
    G.rrect(ctx, -w / 2 + 90, -h / 2 + 120, 90, 120, 4, { fill: '#55606A', lw: 4, seed: 1132 });
    gate(ctx, w * 0.02, h / 2 - 50, w * 0.4, h * 0.34, 1133);
    const px = -w / 2 + ((t * 120) % (w + 100)) - 50; // alguien que pasa
    G.ellipse(ctx, px, h / 2 - 130, 18, 18, { fill: '#2A2A30', lw: 0, seed: 1134 }); G.rrect(ctx, px - 20, h / 2 - 112, 40, 70, 12, { fill: '#2A2A30', lw: 0, seed: 1135 });
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let yy = -h / 2; yy < h / 2; yy += 8) ctx.fillRect(-w / 2, yy, w, 3);
    ctx.restore();
    rec(ctx, -w / 2 + 30, -h / 2 + 34, t);
    G.text(ctx, '02:14:37', w / 2 - 30, -h / 2 + 46, { size: 30, align: 'right', fam: 'Bungee', weight: 400, color: '#F6F0E2' });
    ctx.restore();
  }
  function stone(ctx, x, y, r = 24) { G.poly(ctx, [[x - r, y], [x - r * 0.4, y - r], [x + r * 0.7, y - r * 0.8], [x + r, y + r * 0.2], [x + r * 0.2, y + r]], { fill: '#8E8A84', lw: 4, seed: 1140, step: 10 }); }
  function moon(ctx, x, y) { G.ellipse(ctx, x, y, 60, 60, { fill: '#F6F0E2', lw: 4, seed: 1150 }); G.ellipse(ctx, x + 28, y - 14, 50, 50, { fill: '#1A1F3A', lw: 0, seed: 1151 }); }
  function shield(ctx, x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); G.poly(ctx, [[0, -90], [80, -60], [70, 30], [0, 90], [-70, 30], [-80, -60]], { fill: col, lw: 6, seed: 1160, step: 20 }); G.line(ctx, [[-30, 0], [-6, 26], [36, -26]], { color: '#FFF', lw: 12, seed: 1161 }); ctx.restore(); }
  function curtainWin(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); G.rrect(ctx, -80, -80, 160, 160, 8, { fill: '#5A7C8C', lw: 6, seed: 1170 }); G.poly(ctx, [[-80, -80], [-10, -80], [-40, 80], [-80, 80]], { fill: '#E8A9B8', lw: 4, seed: 1171, step: 20 }); G.poly(ctx, [[80, -80], [10, -80], [40, 80], [80, 80]], { fill: '#E8A9B8', lw: 4, seed: 1172, step: 20 }); ctx.restore(); }

  // ---------- tomas ----------
  function hook(ctx, t) {
    streetScene(ctx, t);
    const L = at('hook'), ca = wt(L, 'camara'), ap = wt(L, 'apunta'), su = wt(L, 'casa');
    const cp = clamp((t - ca + 0.2) / 0.4);
    if (t > ap - 0.2) cone(ctx, 560, 770, 0.55, 620, 0.32, RED, 0.3 * clamp((t - ap + 0.2) / 0.5));
    if (cp > 0) camera(ctx, 500, 760, 0.9 * ease.outBack(cp, 2), 0.55, t);
    Ch.person(ctx, { x: 260, y: 1300, s: 0.78, pose: 'stand', style: CAST.vilma, gesture: t > ca ? 'pointUp' : null, mouth: 'grin', eyes: 'happy', seed: 300 });
    if (t > ap) Ch.person(ctx, { x: 800, y: 1300, s: 0.74, sx: -1, pose: 'stand', style: CAST.rigo, gesture: 'point', handR: undefined, mouth: 'o', brows: 'worried', eyes: 'wide', look: -0.6, seed: 330 });
    title(ctx, 'LA CÁMARA', 430, clamp((t - ca + 0.1) / 0.4));
    title(ctx, 'APUNTA A\nSU CASA', 545, clamp((t - su + 0.4) / 0.4), { color: RED, size: 100, rot: 0.03 });
  }
  function problemas(ctx, t) {
    sky(ctx, '#2A3550', '#1A2238');
    const L = at('problemas'), po = wt(L, 'porton'), pa = wt(L, 'patio'), en = wt(L, 'entra');
    screen(ctx, 540, 720, 760, 460, t, clamp((t - ev.problemas) / 0.4));
    tag(ctx, 'SU PORTÓN', 330, 1060, clamp((t - po + 0.1) / 0.3), { bg: '#F2B84B', size: 44, rot: -0.05 });
    tag(ctx, 'SU PATIO', 750, 1060, clamp((t - pa + 0.1) / 0.3), { bg: '#F2B84B', size: 44, rot: 0.05 });
    tag(ctx, 'QUIÉN ENTRA Y QUIÉN SALE', 540, 1200, clamp((t - en + 0.2) / 0.3), { bg: RED, fg: '#FFF', size: 40 });
  }
  function pleito(ctx, t) {
    const vT = t >= ev.vilma - 0.15;
    sky(ctx, vT ? '#C8453B' : '#3D5A80', vT ? '#7A2A24' : '#22344F');
    ground(ctx, 1180, vT ? '#D8C9B0' : '#BDB09A');
    cone(ctx, 600, 640, 1.2, 600, 0.25, '#FFF', 0.12); camera(ctx, 560, 630, 0.6, 1.2, t);
    Ch.person(ctx, { x: 270, y: 1300, s: 1.12, pose: 'stand', style: CAST.rigo, gesture: !vT ? 'point' : 'akimbo', mouth: mouthOf('rigo', t) || (vT ? 'flat' : 'open'), brows: 'determined', eyes: 'normal', look: 0.6, seed: 330 });
    Ch.person(ctx, { x: 810, y: 1300, s: 1.12, sx: -1, pose: 'stand', style: CAST.vilma, gesture: vT ? 'shrug' : null, crossArms: !vT, mouth: mouthOf('vilma', t) || (vT ? 'flat' : 'smirk'), brows: vT ? 'worried' : 'neutral', eyes: 'normal', look: -0.6, seed: 300 });
    tag(ctx, vT ? 'DOÑA VILMA · LA DE LA CÁMARA' : 'DON RIGO · VECINO', 540, 420, 1, { size: vT ? 34 : 40 });
  }
  function tension(ctx, t) {
    const L = at('tension'), se = wt(L, 'seguridad'), pr = wt(L, 'privacidad'), ce = wt(L, 'ceder');
    const sp = ease.outCubic(clamp((t - ev.tension) / 0.5)), mx = lerp(1080, 540, sp);
    ctx.fillStyle = '#C8453B'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#3D5A80'; ctx.fillRect(mx, 0, W, H);
    G.line(ctx, [[mx, 0], [mx, H]], { color: INK, lw: 10, seed: 700 });
    shield(ctx, 270, 760, 0.9 * ease.outBack(clamp((t - se + 0.2) / 0.4), 2), GREEN);
    if (t > pr - 0.3) curtainWin(ctx, 810, 760, 0.9 * ease.outBack(clamp((t - pr + 0.3) / 0.4), 2));
    Ch.person(ctx, { x: 270, y: 1230, s: 0.62, pose: 'stand', style: CAST.vilma, gesture: 'akimbo', mouth: 'flat', eyes: 'normal', seed: 300 });
    Ch.person(ctx, { x: 810, y: 1230, s: 0.62, pose: 'stand', style: CAST.rigo, crossArms: true, mouth: 'flat', eyes: 'normal', seed: 330 });
    tag(ctx, 'SEGURIDAD', 270, 560, clamp((t - se + 0.2) / 0.3), { size: 44, rot: -0.05 });
    tag(ctx, 'PRIVACIDAD', 810, 560, clamp((t - pr + 0.2) / 0.3), { size: 44, rot: 0.05 });
    tag(ctx, 'NINGUNO QUIERE CEDER', 540, 1080, clamp((t - ce + 0.4) / 0.3), { bg: '#F2B84B', size: 38 });
  }
  function saber(ctx, t) {
    sky(ctx, '#2F7D6D', '#1E5248');
    const L = at('saber'), va = wt(L, 'valido'), en = wt(L, 'entrada'), ve = wt(L, 'vecino'), pu = wt(L, 'publican');
    tag(ctx, 'CÁMARAS EN CASA: VÁLIDO', 540, 420, clamp((t - va + 0.2) / 0.3), { bg: '#F6F0E2', size: 36 });
    // diagrama: la cámara gira de la casa del vecino a su propia entrada
    const turn = ease.inOutCubic(clamp((t - en + 0.6) / 0.8));
    G.rrect(ctx, 110, 700, 330, 300, 10, { fill: '#E9D8A6', lw: 5, seed: 1180 }); G.text(ctx, 'SU CASA', 275, 760, { size: 36, align: 'center', fam: 'Bungee', weight: 400, color: INK });
    G.rrect(ctx, 640, 700, 330, 300, 10, { fill: '#A9C7E0', lw: 5, seed: 1181 }); G.text(ctx, 'VECINO', 805, 760, { size: 36, align: 'center', fam: 'Bungee', weight: 400, color: INK });
    G.rrect(ctx, 210, 880, 130, 120, 6, { fill: '#8E6444', lw: 5, seed: 1182 });
    const ang = lerp(-0.15, 2.0, turn);
    cone(ctx, 470, 720, ang, 330, 0.3, turn > 0.5 ? GREEN : RED, 0.35);
    camera(ctx, 440, 712, 0.55, ang, t);
    if (turn < 0.5 && t > ve - 0.5) bigX(ctx, clamp((t - ve + 0.5) / 0.3), 680, 800, 940, 980);
    title(ctx, 'ENFOQUE SU\nPROPIA ENTRADA', 520, clamp((t - en + 0.2) / 0.4), { color: '#7FD3A0', size: 80 });
    tag(ctx, 'NO SE PUBLICA PARA BURLARSE', 540, 1120, clamp((t - pu + 0.2) / 0.3), { bg: RED, fg: '#FFF', size: 34 });
  }
  function mito(ctx, t) {
    sky(ctx, '#1A1F3A', '#0E1226');
    const L = at('mito'), pe = wt(L, 'pedradas'), no = wt(L, 'noche'), de = wt(L, 'delito');
    moon(ctx, 820, 470);
    const fly = clamp((t - pe + 0.6) / 0.6), hit = fly >= 1;
    camera(ctx, 380, 780, 1.1, 0.35, t, { broken: hit ? 1 : 0 });
    if (fly > 0 && !hit) stone(ctx, lerp(900, 560, fly), lerp(1150, 850, fly) - Math.sin(Math.PI * fly) * 120);
    if (hit) for (let k = 0; k < 6; k++) { const q = clamp((t - pe) / 0.8); G.rrect(ctx, 560 + Math.cos(k) * 160 * q, 830 + Math.sin(k * 1.7) * 90 * q + 200 * q * q, 18, 12, 3, { fill: '#BFE0F0', lw: 2, seed: 1190 + k }); }
    tag(ctx, 'A PEDRADAS', 330, 1000, clamp((t - pe + 0.1) / 0.3), { size: 48, rot: -0.05 });
    tag(ctx, 'DE NOCHE', 760, 1000, clamp((t - no + 0.1) / 0.3), { bg: '#5FA8D3', size: 48, rot: 0.05 });
    title(ctx, 'EL PLEITO SE\nVUELVE DELITO', 1150, clamp((t - de + 0.4) / 0.4), { color: '#FF7A5C', size: 84 });
  }
  function pasos(ctx, t) {
    const act = t >= ev.p3 - 0.2 ? 2 : t >= ev.p2 - 0.2 ? 1 : 0;
    sky(ctx, ['#F29C8F', '#8FB3F2', '#7FD3A0'][act], '#203A5C');
    card(ctx, 470, 1, 'CONVERSAR', 'Ajustar el ángulo juntos', '#E07A5F', act === 0, clamp((t - ev.pasos) / 0.4));
    card(ctx, 660, 2, 'PATRONATO', 'Seguridad de toda la calle', '#5FA8D3', act === 1, clamp((t - ev.p2 + 0.2) / 0.4));
    card(ctx, 850, 3, 'ORIENTACIÓN', 'en CONAFEPH', '#1E9E57', act === 2, clamp((t - ev.p3 + 0.2) / 0.4), true);
    Ch.person(ctx, { x: 250, y: 1300, s: 0.62, pose: 'stand', style: CAST.asesora, gesture: act === 2 ? 'thumbsUp' : 'pointUp', mouth: 'smile', eyes: 'happy', seed: 360 });
    tag(ctx, 'ASESORA CONAFEPH', 620, 1150, clamp((t - ev.pasos - 0.3) / 0.3), { bg: '#1E9E57', fg: '#FFF', size: 40 });
  }
  function final(ctx, t) {
    streetScene(ctx, t, { top: '#FFD27A', bot: '#FFF1D6' });
    cone(ctx, 470, 700, 1.75, 420, 0.28, GREEN, 0.3); camera(ctx, 440, 690, 0.8, 1.75, t);
    Ch.person(ctx, { x: 300, y: 1300, s: 0.74, pose: 'stand', style: CAST.vilma, gesture: 'wave', mouth: 'grin', eyes: 'happy', seed: 300 });
    Ch.person(ctx, { x: 760, y: 1300, s: 0.72, sx: -1, pose: 'stand', style: CAST.rigo, gesture: 'thumbsUp', mouth: 'grin', eyes: 'happy', seed: 330 });
    title(ctx, 'SEGURIDAD SÍ,\nCON RESPETO', 430, clamp((t - ev.final) / 0.4), { color: '#7FD3A0', size: 90 });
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
