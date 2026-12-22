// "Ana: la oración en lágrimas" — estilo LUZ MINIMALISTA v2 (base: manto-luz): más movimiento (figuras que respiran, caminan y giran;
// llamas vivas, árboles con viento, cámara en mano), personajes coherentes (ella con velo, Jesús dorado con manto)
// y tipografía nueva: Montserrat + Playfair Display itálica. Todo se dibuja en código; función pura de t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const COVER = 0.32;
  const FLOOR = 1450;
  const GOLD = '#F2C14E', GOLDRGB = '242,193,78';
  const TAU = Math.PI * 2;
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));
  const spring = (t, a, d = 0.45) => { const k = clamp((t - a) / d); return k <= 0 ? 0 : 1 + Math.exp(-6 * k) * Math.cos(k * 11) * -1 * (1 - k * 0.2) + (k >= 1 ? 0 : 0); };
  const pop = (t, a, d = 0.4) => ease.outBack(clamp((t - a) / d));
  const N = (x) => Math.sin(x) * 0.6 + Math.sin(x * 2.31 + 1.3) * 0.3 + Math.sin(x * 4.7 + 0.4) * 0.1; // ruido suave

  // ---------- fondo con partículas y rayos ----------
  function bg(ctx, t, o = {}) {
    ctx.fillStyle = '#040405'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(540, 900, 50, 540, 900, 1150); g.addColorStop(0, o.warm ? 'rgba(66,48,20,0.6)' : 'rgba(32,32,38,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (o.rays) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const an = -0.5 + i * 0.25 + 0.05 * Math.sin(t * 0.6 + i); const a = 0.05 * o.rays * (0.6 + 0.4 * Math.sin(t * 1.1 + i * 2));
      ctx.save(); ctx.translate(540, -100); ctx.rotate(an); const rg = ctx.createLinearGradient(0, 0, 0, 1700); rg.addColorStop(0, `rgba(${o.warm ? GOLDRGB : '255,255,255'},${a})`); rg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(120, 1700); ctx.lineTo(-120, 1700); ctx.fill(); ctx.restore(); } ctx.restore(); }
    if (o.floor !== false) { const f = ctx.createLinearGradient(0, FLOOR - 4, 0, H); f.addColorStop(0, 'rgba(28,27,28,1)'); f.addColorStop(1, 'rgba(8,8,9,1)'); ctx.fillStyle = f; ctx.fillRect(0, FLOOR, W, H - FLOOR);
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(0, FLOOR, W, 2); }
    for (let i = 0; i < 70; i++) { const depth = 0.4 + U.hash(i, 9); const x = (U.hash(i, 3) * W + N(t * 0.3 + i) * 40 * depth + W) % W, y = (U.hash(i, 5) * H - t * 22 * depth + H * 4) % H;
      const a = (0.1 + 0.32 * U.hash(i, 7)) * (0.55 + 0.45 * Math.sin(t * 1.7 + i)); ctx.fillStyle = o.warm && i % 3 === 0 ? `rgba(${GOLDRGB},${a})` : `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(x, y, (0.8 + 1.6 * U.hash(i, 8)) * depth, 0, TAU); ctx.fill(); }
  }
  function spot(ctx, x, a = 1, col = '255,255,255', w = 170, top = FLOOR - 820, t = 0) {
    if (a <= 0) return; a *= 0.9 + 0.1 * Math.sin(t * 2.3);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, top, 0, FLOOR); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${0.2 * a})`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 26, top); ctx.lineTo(x + 26, top); ctx.lineTo(x + w, FLOOR); ctx.lineTo(x - w, FLOOR); ctx.closePath(); ctx.fill();
    const p = ctx.createRadialGradient(x, FLOOR, 0, x, FLOOR, w * 1.3); p.addColorStop(0, `rgba(${col},${0.35 * a})`); p.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = p; ctx.beginPath(); ctx.ellipse(x, FLOOR, w * 1.3, 34, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function glow(ctx, x, y, r, col, a) { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.4, `rgba(${col},${a * 0.3})`); g.addColorStop(1, `rgba(${col},0)`); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
  function ink(ctx, a = 1, col = '255,255,255', lw = 6) { ctx.strokeStyle = `rgba(${col},${a})`; ctx.fillStyle = `rgba(${col},${a})`; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = `rgba(${col},${0.6 * a})`; ctx.shadowBlur = 16; }

  // ---------- personaje: figurita luminosa viva ----------
  // o: x,y,s,t,ph, gold, dim, alpha, veil, cloak, walk(0..1), dir(±1), arms[ang izq, ang der] (0 = arriba, π = abajo), look(-1..1), bow(0..1), sack(0..1)
  function fig(ctx, o) {
    const s = o.s || 1, a = o.alpha == null ? 1 : o.alpha, gold = o.gold || 0, dim = o.dim || 0, t = o.t || 0, ph = o.ph || 0, walk = o.walk || 0, dir = o.dir || 1, bow = o.bow || 0;
    if (a <= 0) return;
    const breathe = 1 + 0.016 * Math.sin(t * 2.1 + ph);
    const step = t * 7.5 + ph;
    const bob = -Math.abs(Math.sin(step)) * 9 * walk;
    const rot = 0.02 * N(t * 0.9 + ph) + walk * (0.07 * dir + 0.035 * Math.sin(step)) + bow * 0.1 * dir;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(o.x, o.y);
    const base = gold ? [255, 238, 190] : [248, 248, 244], mid = gold ? [242, 193, 78] : [214, 214, 210], dark = gold ? [150, 104, 30] : [120, 120, 118];
    const mix = (c, k = 1) => `rgb(${c.map((v) => Math.round(v * k * (1 - dim * 0.62))).join(',')})`;
    // sombra/luz en el piso
    const fl = ctx.createRadialGradient(0, 0, 0, 0, 0, 90 * s); fl.addColorStop(0, gold ? `rgba(${GOLDRGB},${0.45 * (1 - dim)})` : `rgba(255,255,255,${0.3 * (1 - dim)})`); fl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fl; ctx.beginPath(); ctx.ellipse(0, 0, 90 * s, 17 * s, 0, 0, TAU); ctx.fill();
    ctx.translate(0, bob * s); ctx.rotate(rot); ctx.scale(s, s * breathe);
    ctx.shadowColor = gold ? `rgba(${GOLDRGB},${0.9 * (1 - dim)})` : `rgba(255,255,255,${0.75 * (1 - dim)})`; ctx.shadowBlur = (o.glow == null ? 38 : o.glow) * (1 - dim * 0.8);
    const gr = ctx.createLinearGradient(-40, -110, 40, 0); gr.addColorStop(0, mix(base)); gr.addColorStop(0.55, mix(mid)); gr.addColorStop(1, mix(dark));
    const bh = 1 - 0.3 * (o.kneel || 0), bw = 1 + 0.15 * (o.kneel || 0);
    const hx = (o.look || 0) * 7 + bow * 12 * dir, hy = -128 * bh + bow * 12;
    // manto (Jesús): capa que flamea por detrás
    if (o.cloak) { const fw = 6 * Math.sin(t * 3 + ph) + walk * 8 * Math.sin(step);
      ctx.fillStyle = mix(dark, 1.25); ctx.beginPath(); ctx.moveTo(-30, -96); ctx.quadraticCurveTo(-62 - fw, -40, -58 - fw * 1.4, 4); ctx.quadraticCurveTo(0, 14 + fw * 0.4, 58 + fw, 4); ctx.quadraticCurveTo(62 + fw, -40, 30, -96); ctx.closePath(); ctx.fill(); }
    // velo (ella): cae por detrás de los hombros
    if (o.veil) { const vw = 3 * Math.sin(t * 2.4 + ph) + walk * 5 * Math.sin(step);
      const vg = ctx.createLinearGradient(0, hy - 40, 0, -30); vg.addColorStop(0, mix([196, 200, 214])); vg.addColorStop(1, mix([120, 124, 140]));
      ctx.fillStyle = vg; ctx.beginPath(); ctx.moveTo(hx - 33, hy + 6); ctx.arc(hx, hy, 34, Math.PI, 0); ctx.quadraticCurveTo(hx + 40 + vw, hy + 44, 40 + vw, -52 * bh); ctx.lineTo(-40 + vw, -52 * bh); ctx.quadraticCurveTo(hx - 40 + vw, hy + 44, hx - 33, hy + 6); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.shadowBlur = 0; ctx.strokeStyle = mix([235, 238, 245]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hx, hy, 34, Math.PI * 1.02, -0.02); ctx.stroke(); ctx.restore(); }
    // brazos con codo
    ctx.strokeStyle = gr; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (o.arms) o.arms.forEach((ang, i) => { const side = i ? 1 : -1, sx = side * 22, sy = -82 * bh; ctx.lineWidth = 14;
      const ex = sx + side * Math.sin(ang) * 28, ey = sy - Math.cos(ang) * 28, a2 = ang - side * 0.35 * Math.sin(t * 2 + i), hx2 = ex + side * Math.sin(a2) * 28, hy2 = ey - Math.cos(a2) * 28;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx2, hy2); ctx.stroke(); });
    // cuerpo con ruedo que se mueve
    const hem = walk * 5 * Math.sin(step * 2) + 1.5 * Math.sin(t * 2 + ph);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-38 * bw, 0); ctx.quadraticCurveTo(-41 * bw, -58 * bh, -26, -88 * bh); ctx.quadraticCurveTo(0, -104 * bh, 26, -88 * bh); ctx.quadraticCurveTo(41 * bw, -58 * bh, 38 * bw, 0); ctx.quadraticCurveTo(0, 6 + hem, -38, 0); ctx.closePath(); ctx.fill();
    if (o.cloak) { ctx.shadowBlur = 0; ctx.strokeStyle = mix(dark, 1.1); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-26, -86); ctx.quadraticCurveTo(0, -50, 30, -10); ctx.stroke(); ctx.shadowBlur = 38 * (1 - dim * 0.8); }
    // carga en la espalda
    if (o.sack) { ctx.save(); ctx.globalAlpha = a * o.sack; ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(128,124,118,1)'; ctx.strokeStyle = 'rgba(220,220,214,0.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(-dir * 44, -80, 46, 52, -0.2 * dir, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-dir * 20, -120); ctx.lineTo(dir * 16, -70); ctx.stroke(); ctx.restore(); }
    // cabeza
    const hg = ctx.createRadialGradient(hx - 9, hy - 12, 3, hx, hy, 30); hg.addColorStop(0, mix(base)); hg.addColorStop(1, mix(mid));
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(hx, hy + (o.veil ? 4 : 0), o.veil ? 22 : 27, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ---------- elementos vivos ----------
  function flame(ctx, x, y, s, t, a = 1, col = GOLDRGB) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 0, -30, 120, col, 0.35 + 0.1 * N(t * 6));
    [[1, 0.9, `rgba(${col},0.75)`], [0.68, 1.4, 'rgba(255,236,190,0.9)'], [0.38, 2.1, 'rgba(255,255,245,1)']].forEach(([k, sp, c], i) => {
      const h = 90 * k * (1 + 0.18 * N(t * 9 * sp + i)), w = 34 * k, lean = 14 * N(t * 5 + i * 2) * k;
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-w, 0); ctx.bezierCurveTo(-w * 1.1, -h * 0.45, lean - w * 0.3, -h * 0.7, lean, -h); ctx.bezierCurveTo(lean + w * 0.3, -h * 0.7, w * 1.1, -h * 0.45, w, 0); ctx.quadraticCurveTo(0, w * 0.6, -w, 0); ctx.fill(); });
    for (let i = 0; i < 7; i++) { const k = (t * 0.8 + U.hash(i, 21)) % 1; ctx.fillStyle = `rgba(${col},${(1 - k) * 0.9})`; ctx.beginPath(); ctx.arc(N(t * 2 + i) * 30 + (U.hash(i, 22) - 0.5) * 30, -40 - k * 170, 3 * (1 - k) + 1, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function lamp(ctx, x, y, s, t, a = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, 0.8 * a, '255,255,255', 5); ctx.beginPath(); ctx.moveTo(-60, -10); ctx.quadraticCurveTo(-50, 26, 0, 28); ctx.quadraticCurveTo(50, 26, 70, -4); ctx.lineTo(96, -24); ctx.lineTo(64, -16); ctx.quadraticCurveTo(0, -30, -60, -10); ctx.stroke(); ctx.restore(); flame(ctx, x + 88 * s, y - 24 * s, 0.42 * s, t, a); }
  function tree(ctx, x, y, s, t, ph = 0, a = 1, col = '255,255,255') {
    const sw = 0.035 * N(t * 1.1 + ph) + 0.012 * Math.sin(t * 3.1 + ph);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, a, col, 6);
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.bezierCurveTo(-14, -60, 10, -110, Math.sin(sw) * 230, -Math.cos(sw) * 230); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -120); ctx.quadraticCurveTo(-30, -150, -70 + sw * 300, -190); ctx.stroke(); ctx.beginPath(); ctx.moveTo(2, -150); ctx.quadraticCurveTo(40, -170, 74 + sw * 320, -215); ctx.stroke();
    const tops = [[-70, -215, 52], [0, -265, 64], [74, -240, 54], [-30, -300, 44], [44, -310, 42]];
    ctx.shadowBlur = 10; tops.forEach(([cx, cy, r], i) => { const j = sw * (420 + i * 60) + 3 * Math.sin(t * 4 + i + ph); ctx.fillStyle = `rgba(${col},${0.1 * a})`; ctx.beginPath(); ctx.ellipse(cx + j, cy, r * 1.15, r, 0.2 * Math.sin(t + i), 0, TAU); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 3; for (let l = 0; l < 1; l++) { const la = i * 2 + l + t * 0.6 * (l % 2 ? 1 : -1); ctx.beginPath(); ctx.ellipse(cx + j + Math.cos(la) * r * 0.5, cy + Math.sin(la) * r * 0.45, 10, 5, la, 0, TAU); ctx.stroke(); } ctx.lineWidth = 6; });
    for (let i = 0; i < 2; i++) { const k = ((t * 0.25 + U.hash(i, ph * 7 + 3)) % 1); ctx.save(); ctx.globalAlpha = a * Math.sin(k * Math.PI) * 0.8; ctx.translate(-40 + i * 80 + Math.sin(k * 9 + i) * 40 + k * 60, -220 + k * 230); ctx.rotate(k * 8); ctx.beginPath(); ctx.ellipse(0, 0, 9, 4, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  function dove(ctx, x, y, s, t, a = 1, col = '255,255,255') {
    const f = Math.sin(t * 9); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, a, col, 5);
    ctx.beginPath(); ctx.ellipse(0, 0, 46, 16, -0.1, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(46, -10, 12, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(57, -10); ctx.lineTo(70, -6); ctx.lineTo(57, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(-74, -14); ctx.lineTo(-70, 10); ctx.closePath(); ctx.stroke();
    [1, -1].forEach((sd) => { ctx.beginPath(); ctx.moveTo(-10, -6); ctx.quadraticCurveTo(-30, -60 * f * sd - 10, -70, -90 * f * sd - 6); ctx.quadraticCurveTo(-20, -30 * f * sd - 6, 20, -6); ctx.stroke(); });
    ctx.restore();
  }
  function coin(ctx, x, y, r, rot, a) { ctx.save(); ctx.globalAlpha = a; ink(ctx, 1, '255,255,255', 4); ctx.beginPath(); ctx.ellipse(x, y, r * Math.abs(Math.cos(rot)) + 2, r, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
  function hem(ctx, t, a = 1, touch = 0) { // ruedo del manto en primer plano, con flecos que se mecen
    ctx.save(); ctx.globalAlpha = a;
    const yAt = (x) => 1040 + 30 * Math.sin(x * 0.012 + t * 2.2) + 12 * Math.sin(x * 0.03 - t * 3.1);
    const gr = ctx.createLinearGradient(0, 700, 0, 1100); gr.addColorStop(0, 'rgba(120,84,24,0.95)'); gr.addColorStop(1, 'rgba(242,193,78,1)');
    ctx.fillStyle = gr; ctx.shadowColor = `rgba(${GOLDRGB},0.7)`; ctx.shadowBlur = 40; ctx.beginPath(); ctx.moveTo(260, 640); ctx.lineTo(1100, 640); ctx.lineTo(1100, yAt(1100));
    for (let x = 1100; x >= 260; x -= 20) ctx.lineTo(x, yAt(x)); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = 260; x <= 1100; x += 20) ctx[x === 260 ? 'moveTo' : 'lineTo'](x, yAt(x) - 22); ctx.stroke();
    ctx.lineWidth = 3; for (let x = 290; x <= 1080; x += 34) { const y0 = yAt(x), sw = 10 * Math.sin(t * 3 + x * 0.05) + touch * 14 * Math.sin(t * 20 + x); ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + sw * 0.5, y0 + 26, x + sw, y0 + 48); ctx.stroke(); }
    ctx.restore();
  }
  function hand(ctx, x, y, s, a = 1, t = 0, reach = 0) { // brazo con manga y mano que se estira hacia el manto
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(-0.72 + 0.03 * Math.sin(t * 5)); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(255,255,255,0.7)'; ctx.shadowBlur = 30; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const sg = ctx.createLinearGradient(0, -40, 0, 40); sg.addColorStop(0, '#C9CCD8'); sg.addColorStop(1, '#7E8296');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(-520, -48); ctx.quadraticCurveTo(-300, -52, -96, -34); ctx.lineTo(-90, 34); ctx.quadraticCurveTo(-300, 52, -520, 60); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(235,238,245,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-96, -34); ctx.lineTo(-90, 34); ctx.stroke();
    const hg = ctx.createLinearGradient(-90, -30, 60, 30); hg.addColorStop(0, '#F6F6F2'); hg.addColorStop(1, '#D8D8D2');
    ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 26; ctx.fillStyle = hg; ctx.strokeStyle = hg;
    ctx.beginPath(); ctx.moveTo(-96, -24); ctx.lineTo(-30, -26); ctx.quadraticCurveTo(-6, -24, -4, 0); ctx.quadraticCurveTo(-6, 26, -30, 24); ctx.lineTo(-96, 22); ctx.closePath(); ctx.fill();
    const curl = 0.12 * Math.sin(t * 3) - reach * 0.15;
    [[-22, 0.22, 52], [-8, 0.06, 62], [6, -0.06, 58], [18, -0.2, 46]].forEach(([fy, an, L], i) => { ctx.lineWidth = 15 - i; ctx.beginPath(); ctx.moveTo(-14, fy); ctx.lineTo(-14 + Math.cos(an + curl) * L, fy + Math.sin(an + curl) * L * 0.6); ctx.stroke(); });
    ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(-56, -22); ctx.quadraticCurveTo(-36, -52, -10, -50); ctx.stroke();
    ctx.restore();
  }

  // ---------- tipografía ----------
  function pill(ctx, txt, x, y, k = 1, gold = false, size = 28, t = 0) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y + (1 - clamp(k)) * 24); ctx.scale(Math.max(0.01, k), Math.max(0.01, k)); ctx.globalAlpha = clamp(k * 1.6);
    ctx.font = `800 ${size}px Mont, Inter, Arial`; const sp = size * 0.16; const w = [...txt].reduce((s, ch) => s + ctx.measureText(ch).width + sp, 0) + size * 1.5, h = size * 1.95;
    ctx.shadowColor = gold ? `rgba(${GOLDRGB},0.75)` : 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 22; ctx.fillStyle = gold ? GOLD : '#F5F5F2';
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.shadowBlur = 0;
    ctx.save(); ctx.clip(); const sx = -w / 2 + ((t * 0.5) % 1.6) * w * 1.2 - w * 0.3; const sg = ctx.createLinearGradient(sx - 60, 0, sx + 60, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = sg; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore();
    ctx.fillStyle = '#0B0B0B'; ctx.textBaseline = 'middle'; let cx = -w / 2 + size * 0.75; [...txt].forEach((ch) => { ctx.fillText(ch, cx, 2); cx += ctx.measureText(ch).width + sp; });
    ctx.restore();
  }
  function small(ctx, txt, x, y, a = 1, col = 'rgba(255,255,255,0.65)', size = 24) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = `700 ${size}px Mont, Inter, Arial`; ctx.fillStyle = col; const sp = size * 0.22; const w = [...txt].reduce((s, ch) => s + ctx.measureText(ch).width + sp, 0) - sp; let cx = x - w / 2; const dy = (1 - clamp(a)) * 12; [...txt].forEach((ch) => { ctx.fillText(ch, cx, y + dy); cx += ctx.measureText(ch).width + sp; }); ctx.restore(); }
  function big(ctx, txt, x, y, size, a = 1, col = '#FFFFFF', font = 'Mont', weight = 800) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = `${weight} ${size}px ${font}, Arial`; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.shadowColor = col === GOLD ? `rgba(${GOLDRGB},0.6)` : 'rgba(255,255,255,0.35)'; ctx.shadowBlur = 26; ctx.fillText(txt, x, y + (1 - clamp(a)) * 18); ctx.restore(); }
  function panel(ctx, x, y, w, h, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = 'rgba(14,14,16,0.92)'; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.shadowColor = 'rgba(255,255,255,0.35)'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.roundRect(x, y, w, h, 22); ctx.fill(); ctx.stroke(); ctx.restore(); }
  const zoomAt = (ctx, cx, cy, z, fn) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore(); };

  // tomas cortas dentro de un segmento: entra con un pequeño empuje de cámara
  function shots(ctx, t, lt, D, list) {
    let k = 0; for (let i = 0; i < list.length; i++) if (lt >= list[i][0] * D) k = i;
    const s0 = list[k][0] * D, s1 = k + 1 < list.length ? list[k + 1][0] * D : D, st = lt - s0;
    zoomAt(ctx, 540, 1100, 1 + 0.05 * (1 - ease.outCubic(clamp(st / 0.6))) * (k > 0 ? 1 : 0), () => list[k][1](ctx, t, st, s1 - s0));
    const f = Math.max(k > 0 ? 1 - clamp(st / 0.12) : 0, k + 1 < list.length ? 1 - clamp((s1 - lt) / 0.12) : 0);
    if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
  }
  // multitud que camina, cada uno con su fase
  function crowd(ctx, t, n, o = {}) {
    for (let i = 0; i < n; i++) { const dpt = U.hash(i, 31), s = (o.s || 0.8) * (0.75 + 0.3 * dpt), dir = U.hash(i, 33) > 0.5 ? 1 : -1, sp = (o.speed == null ? 40 : o.speed) * (0.6 + 0.6 * U.hash(i, 34));
      let x = (U.hash(i, 32) * 1300 - 110 + dir * sp * t) % 1300; if (x < -110) x += 1300; x = x - 110 + (o.part ? Math.sign(x - 540) * o.part * Math.max(0, 260 - Math.abs(x - 540)) : 0);
      fig(ctx, { x, y: (o.y || FLOOR) - 50 + dpt * 70, s, t, ph: i * 1.7, dir, walk: o.speed === 0 ? 0 : 1, dim: o.dim == null ? 0.45 : o.dim, glow: 16 }); }
  }

  // ---------- elementos de esta historia ----------
  function column(ctx, x, top, a, t) { ink(ctx, 0.75 * a, '255,255,255', 5); ctx.beginPath(); ctx.moveTo(x - 34, top); ctx.lineTo(x + 34, top); ctx.moveTo(x - 26, top + 22); ctx.lineTo(x + 26, top + 22); ctx.moveTo(x - 24, top + 22); ctx.lineTo(x - 24, FLOOR - 20); ctx.moveTo(x + 24, top + 22); ctx.lineTo(x + 24, FLOOR - 20); ctx.moveTo(x - 36, FLOOR); ctx.lineTo(x + 36, FLOOR); ctx.moveTo(x - 30, FLOOR - 20); ctx.lineTo(x + 30, FLOOR - 20); ctx.stroke();
    ctx.lineWidth = 2; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + k * 10, top + 34); ctx.lineTo(x + k * 10, FLOOR - 32); ctx.stroke(); } ctx.shadowBlur = 0; }
  function temple(ctx, t, a = 1) {
    column(ctx, 150, 560, a, t); column(ctx, 930, 560, a, t);
    ink(ctx, 0.6 * a, '255,255,255', 5); ctx.beginPath(); ctx.moveTo(90, 540); ctx.lineTo(990, 540); ctx.moveTo(110, 520); ctx.lineTo(540, 430); ctx.lineTo(970, 520); ctx.stroke(); ctx.shadowBlur = 0;
    [[290, 1150], [790, 1150]].forEach(([x, y], i) => { ink(ctx, 0.55 * a, '255,255,255', 4); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, FLOOR); ctx.moveTo(x - 30, FLOOR); ctx.lineTo(x + 30, FLOOR); ctx.moveTo(x - 36, y); ctx.lineTo(x + 36, y); ctx.stroke(); ctx.shadowBlur = 0; flame(ctx, x, y - 4, 0.45, t + i * 3, a); });
  }
  function cradle(ctx, x, y, s, t, a = 1, baby = 0, dashed = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.09 * Math.sin(t * 2.2)); ctx.scale(s, s); ink(ctx, a, '255,255,255', 5); if (dashed) ctx.setLineDash([12, 12]);
    ctx.beginPath(); ctx.moveTo(-110, -70); ctx.quadraticCurveTo(-110, 10, 0, 12); ctx.quadraticCurveTo(110, 10, 110, -70); ctx.closePath(); ctx.stroke();
    ctx.setLineDash([]); ctx.beginPath(); ctx.arc(0, -130, 150, 0.35 * Math.PI, 0.65 * Math.PI); ctx.stroke(); // balancín
    ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 40, -66); ctx.quadraticCurveTo(k * 38, -20, k * 30, 6); ctx.stroke(); }
    if (baby > 0) { ctx.shadowBlur = 0; glow(ctx, 0, -80, 170, GOLDRGB, 0.6 * baby); ctx.globalAlpha = baby; ctx.fillStyle = '#FFE7B0'; ctx.shadowColor = `rgba(${GOLDRGB},0.9)`; ctx.shadowBlur = 30; ctx.beginPath(); ctx.ellipse(10, -80, 70, 26, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(-62, -86 + 2 * Math.sin(t * 2), 22, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function heart(ctx, x, y, s, t, a = 1, open = 0) {
    if (a <= 0) return; const p = 1 + 0.06 * Math.sin(t * 5) * (1 - open * 0.5);
    glow(ctx, x, y, 260 * s, GOLDRGB, 0.55 * a * (0.4 + open));
    [-1, 1].forEach((sd) => { ctx.save(); ctx.translate(x + sd * open * 26 * s, y); ctx.rotate(sd * open * 0.12); ctx.scale(s * p, s * p); ink(ctx, a, GOLDRGB, 7);
      ctx.beginPath(); ctx.moveTo(0, 70); ctx.bezierCurveTo(sd * -10, 50, sd * 110, 0, sd * 100, -40); ctx.bezierCurveTo(sd * 90, -90, sd * 20, -90, 0, -40); ctx.stroke(); ctx.restore(); });
    if (open > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = open * a; for (let i = 0; i < 12; i++) { const k = (t * 0.7 + i / 12) % 1; ctx.fillStyle = `rgba(${GOLDRGB},${1 - k})`; ctx.beginPath(); ctx.arc(x + N(i * 3 + t) * 40, y - k * 320 * s, 4 * (1 - k) + 1.5, 0, TAU); ctx.fill(); } ctx.restore(); }
  }
  function stars(ctx, t, a = 1) { for (let i = 0; i < 45; i++) { const x = U.hash(i, 61) * W, y = 470 + U.hash(i, 62) * 650, tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + U.hash(i, 63) * 2) + i)); ctx.fillStyle = `rgba(255,255,255,${a * tw * 0.8})`; ctx.beginPath(); ctx.arc(x, y, 1.2 + 1.8 * U.hash(i, 64), 0, TAU); ctx.fill(); if (i % 9 === 0) { ink(ctx, a * tw * 0.6, '255,255,255', 1.5); ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.moveTo(x, y - 9); ctx.lineTo(x, y + 9); ctx.stroke(); ctx.shadowBlur = 0; } } }
  function tears(ctx, x, y, t, a, gold = 0) { for (let i = 0; i < 3; i++) { const k = ((t * 0.8 + i / 3) % 1); ctx.save(); ctx.globalAlpha = a * (1 - k); const col = gold ? GOLDRGB : '210,225,255'; ink(ctx, 1, col, 2);
      const xx = x + (i - 1) * 13, yy = gold ? y - k * 260 : y + k * 70; ctx.beginPath(); ctx.moveTo(xx, yy - 9); ctx.quadraticCurveTo(xx + 6, yy, xx, yy + 6); ctx.quadraticCurveTo(xx - 6, yy, xx, yy - 9); ctx.fill(); ctx.restore(); } }

  // ---------- escenas ----------
  // 1 — Oró con tanto dolor que el sacerdote pensó que estaba borracha.
  function scene1(ctx, t, lt, D) {
    const draw = (ctx, t, st) => { bg(ctx, t, { warm: true }); temple(ctx, t, 0.9); spot(ctx, 620, 0.7, undefined, 170, undefined, t);
      fig(ctx, { x: 620, y: FLOOR, s: 1.2, t: t * 1.6, ph: 1, veil: 1, kneel: 1, bow: 0.7, dir: -1, dim: 0.15, arms: [Math.PI - 0.9, Math.PI - 0.9] });
      tears(ctx, 600, FLOOR - 140, t, 0.9);
      fig(ctx, { x: 300, y: FLOOR, s: 1.25, t, ph: 3, dim: 0.35, look: 1, glow: 20 }); };
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => zoomAt(ctx, 540, 1250, lerp(1, 1.06, st / d), () => draw(ctx, t, st))],
      [0.55, (ctx, t, st, d) => { zoomAt(ctx, 330, 1250, lerp(1.35, 1.45, st / d), () => draw(ctx, t, st)); pill(ctx, '¿ESTÁ BORRACHA?', 540, 820, pop(st, 0.15), false, 30, t); }],
    ]);
  }
  // 2 — Se llamaba Ana. Años esperando un hijo.
  function scene2(ctx, t, lt, D) {
    bg(ctx, t); spot(ctx, 600, 0.55, undefined, 220, undefined, t);
    pill(ctx, 'ANA', 540, 700, pop(lt, 0.1), false, 30, t);
    const n = Math.max(1, Math.round(lerp(1, 10, sm(lt, 0.8, D - 0.3))));
    big(ctx, 'año ' + n, 540, 900, 110, sm(lt, 0.7, 1.0), '#FFFFFF', 'PlayfairI', 500);
    cradle(ctx, 640, FLOOR - 30, 1.25, t, 0.7, 0, true);
    fig(ctx, { x: 330, y: FLOOR, s: 1.15, t, veil: 1, bow: 0.3, look: 1, dim: 0.2, arms: [Math.PI - 0.3, Math.PI - 0.7] });
  }
  // 3 — Otra mujer se burlaba de ella, hasta hacerla llorar y no comer.
  function scene3(ctx, t, lt, D) {
    bg(ctx, t); spot(ctx, 720, 0.7, undefined, 200, undefined, t); spot(ctx, 290, 0.3, undefined, 150, undefined, t);
    const laugh = Math.sin(t * 14) * 0.5 + 0.5;
    [[600, 0], [840, 2], [900, 4]].forEach(([x, ph], i) => fig(ctx, { x, y: FLOOR + 6, s: 0.55, t, ph, walk: 0.8, dir: i ? 1 : -1, glow: 18 }));
    fig(ctx, { x: 720, y: FLOOR - 4 * laugh, s: 1.2, t, ph: 2, veil: 1, look: -1, arms: [0.6 + 0.3 * laugh, 2.4] });
    ['JA', 'JA', 'JA'].forEach((w, i) => { const k = ((lt * 0.9 + i / 3) % 1); small(ctx, w, 760 + i * 50 + 10 * Math.sin(k * 6), 1120 - k * 160, Math.sin(k * Math.PI) * 0.8, 'rgba(255,255,255,0.8)', 30); });
    fig(ctx, { x: 290, y: FLOOR, s: 1.05, t, veil: 1, kneel: 1, bow: 0.8, dim: 0.45, arms: [Math.PI - 0.8, Math.PI - 0.8] }); tears(ctx, 300, FLOOR - 120, t, 0.9);
    ink(ctx, 0.6, '255,255,255', 4); ctx.beginPath(); ctx.ellipse(420, FLOOR - 14, 44, 12, 0, 0, TAU); ctx.stroke(); ctx.shadowBlur = 0;
    pill(ctx, 'SE BURLABA', 720, 860, pop(lt, 0.3), false, 28, t);
  }
  // 4 — No se quedó con la burla: se fue al templo y le abrió el corazón a Dios.
  function scene4(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { bg(ctx, t, { warm: true }); temple(ctx, t, 0.45 + 0.3 * sm(st, 0, d));
        crowd(ctx, t, 6, { s: 0.85, speed: 30, dim: 0.6 });
        fig(ctx, { x: lerp(860, 560, sm(st, 0, d)), y: FLOOR + 10, s: 1.1, t, veil: 1, walk: 1, dir: -1, dim: 0.15 }); }],
      [0.42, (ctx, t, st, d) => { bg(ctx, t, { warm: true, rays: 1 }); temple(ctx, t, 0.85); spot(ctx, 540, 0.9, GOLDRGB, 200, undefined, t);
        fig(ctx, { x: 540, y: FLOOR, s: 1.2, t, veil: 1, kneel: 1, bow: lerp(0.5, 0.1, sm(st, 0.3, d)), arms: [lerp(Math.PI - 0.6, 0.35, sm(st, 0.2, 1.2)), lerp(Math.PI - 0.6, 0.35, sm(st, 0.2, 1.2))] });
        heart(ctx, 540, 930, 0.9, t, sm(st, 0.2, 0.6), sm(st, 0.8, d * 0.9));
        small(ctx, 'LE ABRIÓ EL CORAZÓN', 540, 1120, sm(st, 0.6, 1.0), `rgba(${GOLDRGB},0.95)`, 24); }],
    ]);
  }
  // 5 — Salió de ahí en paz, aunque todavía no veía nada.
  function scene5(ctx, t, lt, D) {
    bg(ctx, t); stars(ctx, t, 1);
    const k = sm(lt, 0, D); const x = lerp(300, 720, k);
    glow(ctx, x, FLOOR - 120, 240, GOLDRGB, 0.25);
    fig(ctx, { x, y: FLOOR, s: 1.1, t, veil: 1, walk: 0.7, dir: 1, look: 0.3 });
    ink(ctx, 0.35, '255,255,255', 3); ctx.setLineDash([12, 16]); ctx.beginPath(); ctx.moveTo(120, FLOOR + 30); ctx.lineTo(960, FLOOR + 30); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0;
    pill(ctx, 'EN PAZ', 540, 1000, pop(lt, 0.5), true, 30, t);
  }
  // 6 — Al tiempo nació Samuel, uno de los profetas más grandes de Israel.
  function scene6(ctx, t, lt, D) {
    bg(ctx, t, { warm: true, rays: 0.8 }); stars(ctx, t, 0.5);
    cradle(ctx, 640, FLOOR - 30, 1.3, t, 1, sm(lt, 0.2, 0.9));
    fig(ctx, { x: 360, y: FLOOR, s: 1.15, t, veil: 1, kneel: 1, look: 1, arms: [Math.PI - 0.5, 1.5 + 0.15 * Math.sin(t * 2)] });
    pill(ctx, 'SAMUEL', 540, 800, pop(lt, 0.5), true, 34, t);
    small(ctx, 'PROFETA DE ISRAEL', 540, 890, sm(lt, 1.2, 1.6), `rgba(${GOLDRGB},0.95)`, 24);
  }
  // 7 — 1 Samuel 1:27: Por este niño oraba, y Jehová me dio lo que le pedí.
  function scene7(ctx, t, lt, D) {
    bg(ctx, t, { warm: true, rays: 1 });
    pill(ctx, '1 SAMUEL 1:27', 540, 640, pop(lt, 0.2), false, 28, t);
    big(ctx, 'Por este niño oraba,', 540, 860, 68, sm(lt, D * 0.3, D * 0.42), '#FFFFFF', 'PlayfairI', 500);
    big(ctx, 'y Jehová me dio', 540, 960, 74, sm(lt, D * 0.55, D * 0.65), GOLD, 'PlayfairI', 500);
    big(ctx, 'lo que le pedí', 540, 1050, 74, sm(lt, D * 0.7, D * 0.8), GOLD, 'PlayfairI', 500);
    cradle(ctx, 540, FLOOR - 30, 0.95, t, 0.9, 1);
    dove(ctx, lerp(140, 940, lt / D), 1190 + 30 * Math.sin(lt * 2), 0.75, t, 0.75);
  }
  // 8 — Dios también escucha la oración que solo sale en lágrimas.
  function scene8(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1250, lerp(1.0, 1.07, lt / D), () => {
      bg(ctx, t, { warm: true, rays: 1 }); spot(ctx, 540, 0.9, GOLDRGB, 200, undefined, t);
      fig(ctx, { x: 540, y: FLOOR, s: 1.25, t, veil: 1, kneel: 1, bow: 0.5, arms: [Math.PI - 0.9, Math.PI - 0.9] });
      tears(ctx, 520, FLOOR - 150, t, 0.9); tears(ctx, 545, FLOOR - 170, t * 1.3 + 0.4, 1, 1); tears(ctx, 560, FLOOR - 160, t * 0.9 + 0.7, 1, 1);
      heart(ctx, 540, 1060, 0.6, t, sm(lt, 0.8, 1.5) * 0.7, 0);
      pill(ctx, 'DIOS TE ESCUCHA', 540, 860, pop(lt, D * 0.35), true, 32, t);
    });
  }

  // ---------- portada ----------
  function cover(ctx) {
    const t = 0.7; bg(ctx, t, { warm: true }); zoomAt(ctx, 540, FLOOR, 0.72, () => temple(ctx, t, 0.9)); spot(ctx, 540, 0.8, undefined, 170, undefined, t);
    fig(ctx, { x: 540, y: FLOOR, s: 1.25, t, veil: 1, kneel: 1, bow: 0.6, arms: [Math.PI - 0.9, Math.PI - 0.9] }); tears(ctx, 525, FLOOR - 140, t, 0.9);
    pill(ctx, 'ANA', 540, 300, 1, false, 30, 0.2);
    big(ctx, 'La creyeron borracha', 540, 470, 82, 1, '#FFFFFF', 'Mont', 800);
    big(ctx, 'y estaba orando', 540, 610, 112, 1, GOLD, 'PlayfairI', 500);
  }

  // ---------- subtítulo arriba: palabras que suben con resorte ----------
  function captions(ctx, t) {
    const line = S.subtitles.find((l) => t >= l.t - 0.05 && t < l.end); if (!line) return;
    const y = 390, sp = 15;
    ctx.save(); ctx.textBaseline = 'alphabetic';
    const fontOf = (w) => w.key ? '500 64px PlayfairI, serif' : '700 50px Mont, Inter, Arial';
    const ws = line.words.map((w) => { ctx.font = fontOf(w); return ctx.measureText(w.w).width; });
    const total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    let x = (W - total) / 2;
    line.words.forEach((w, i) => { const k = clamp((t - w.t + 0.05) / 0.28); if (k > 0) { const e = ease.outBack(k); ctx.globalAlpha = clamp(k * 2); ctx.font = fontOf(w); ctx.fillStyle = w.key ? '#FFE7B0' : '#FFFFFF'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 14; ctx.fillText(w.w, x, y + (1 - e) * 26); } x += ws[i] + sp; });
    ctx.restore();
  }

  const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
  Studio.film({
    draw(ctx, t) {
      ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.setLineDash([]);
      frame(ctx, t); ctx.restore();
    },
    post: { paper: 0, vignette: 0.55, grain: 0.035 },
  });
  function frame(ctx, t) {
    if (t < COVER) { cover(ctx); return; }
    const i = SEG.findIndex((s, k) => t < s[1] || k === SEG.length - 1);
    const into = t - SEG[i][0], out = SEG[i][1] - t;
    // cámara en mano + empuje entre escenas
    const z = 1.02 + 0.04 * (1 - ease.outCubic(clamp(into / 0.5))) * (i > 0 ? 1 : 0) + 0.05 * (1 - clamp(out / 0.3)) * (i < SEG.length - 1 ? 1 : 0);
    ctx.save(); ctx.translate(540 + 9 * N(t * 0.45), 960 + 7 * N(t * 0.37 + 2)); ctx.rotate(0.005 * N(t * 0.3 + 5)); ctx.scale(z, z); ctx.translate(-540, -960);
    ctx.save(); SCENES[i](ctx, t, into, SEG[i][1] - SEG[i][0]); ctx.restore();
    ctx.restore();
    const f = Math.max(i > 0 ? 1 - clamp(into / 0.15) : 0, i < SEG.length - 1 ? 1 - clamp(out / 0.15) : 0);
    if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
    if (t < COVER + 0.22) { ctx.save(); ctx.globalAlpha = 1 - (t - COVER) / 0.22; cover(ctx); ctx.restore(); }
    captions(ctx, t);
  }
})();
