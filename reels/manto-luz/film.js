// "Tocó su manto" — estilo LUZ MINIMALISTA v2: más movimiento (figuras que respiran, caminan y giran;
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
    const hx = (o.look || 0) * 7 + bow * 12 * dir, hy = -128 + bow * 12;
    // manto (Jesús): capa que flamea por detrás
    if (o.cloak) { const fw = 6 * Math.sin(t * 3 + ph) + walk * 8 * Math.sin(step);
      ctx.fillStyle = mix(dark, 1.25); ctx.beginPath(); ctx.moveTo(-30, -96); ctx.quadraticCurveTo(-62 - fw, -40, -58 - fw * 1.4, 4); ctx.quadraticCurveTo(0, 14 + fw * 0.4, 58 + fw, 4); ctx.quadraticCurveTo(62 + fw, -40, 30, -96); ctx.closePath(); ctx.fill(); }
    // velo (ella): cae por detrás de los hombros
    if (o.veil) { const vw = 3 * Math.sin(t * 2.4 + ph) + walk * 5 * Math.sin(step);
      const vg = ctx.createLinearGradient(0, hy - 40, 0, -30); vg.addColorStop(0, mix([196, 200, 214])); vg.addColorStop(1, mix([120, 124, 140]));
      ctx.fillStyle = vg; ctx.beginPath(); ctx.moveTo(hx - 33, hy + 6); ctx.arc(hx, hy, 34, Math.PI, 0); ctx.quadraticCurveTo(hx + 40 + vw, hy + 44, 40 + vw, -52); ctx.lineTo(-40 + vw, -52); ctx.quadraticCurveTo(hx - 40 + vw, hy + 44, hx - 33, hy + 6); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.shadowBlur = 0; ctx.strokeStyle = mix([235, 238, 245]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hx, hy, 34, Math.PI * 1.02, -0.02); ctx.stroke(); ctx.restore(); }
    // brazos con codo
    ctx.strokeStyle = gr; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (o.arms) o.arms.forEach((ang, i) => { const side = i ? 1 : -1, sx = side * 22, sy = -82; ctx.lineWidth = 14;
      const ex = sx + side * Math.sin(ang) * 28, ey = sy - Math.cos(ang) * 28, a2 = ang - side * 0.35 * Math.sin(t * 2 + i), hx2 = ex + side * Math.sin(a2) * 28, hy2 = ey - Math.cos(a2) * 28;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx2, hy2); ctx.stroke(); });
    // cuerpo con ruedo que se mueve
    const hem = walk * 5 * Math.sin(step * 2) + 1.5 * Math.sin(t * 2 + ph);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-38, 0); ctx.quadraticCurveTo(-41, -58, -26, -88); ctx.quadraticCurveTo(0, -104, 26, -88); ctx.quadraticCurveTo(41, -58, 38, 0); ctx.quadraticCurveTo(0, 6 + hem, -38, 0); ctx.closePath(); ctx.fill();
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

  // ---------- escenas ----------
  // 1 — 12 años enferma, gastó todo y solo empeoró.
  function scene1(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => zoomAt(ctx, 540, 1250, lerp(1, 1.07, st / d), () => { bg(ctx, t); spot(ctx, 540, 0.9, undefined, 170, undefined, t);
        fig(ctx, { x: 540, y: FLOOR, s: 1.25, t, veil: 1, bow: 0.35 + 0.1 * Math.sin(t), dim: 0.15, arms: [Math.PI - 0.4, Math.PI - 0.4] });
        const n = Math.round(lerp(1, 12, sm(st, 0.3, d * 0.85)));
        big(ctx, String(n), 540, 900, 210, sm(st, 0.1, 0.4), '#FFFFFF', 'Playfair', 700); small(ctx, n === 1 ? 'AÑO ENFERMA' : 'AÑOS ENFERMA', 540, 970, sm(st, 0.3, 0.6)); })],
      [0.5, (ctx, t, st, d) => { bg(ctx, t); spot(ctx, 330, 0.6, undefined, 160, undefined, t);
        fig(ctx, { x: 330, y: FLOOR, s: 1.05, t, veil: 1, dim: 0.35, bow: 0.4, arms: [Math.PI - 0.3, 2.0] });
        for (let i = 0; i < 9; i++) { const k = clamp((st - i * 0.22) / 0.8); if (k <= 0 || k >= 1) continue; coin(ctx, 380 + i * 6 + k * 40, lerp(1340, FLOOR - 14, ease.inOutQuad(k)) - Math.sin(k * Math.PI) * 60, 16, k * 14 + i, 1 - k * k); }
        // gráfica que baja
        const k = sm(st, 0.2, d * 0.8); panel(ctx, 520, 640, 420, 380, sm(st, 0, 0.25)); small(ctx, 'SALUD', 730, 690, sm(st, 0, 0.3), undefined, 20);
        ink(ctx, 0.9, '255,255,255', 6); ctx.beginPath(); const pts = 14; for (let i = 0; i <= pts * k; i++) { const u = i / pts; ctx[i ? 'lineTo' : 'moveTo'](560 + u * 340, 740 + u * 230 + 22 * Math.sin(u * 13)); } ctx.stroke(); ctx.shadowBlur = 0;
        pill(ctx, 'EMPEORÓ', 730, 1090, pop(st, d * 0.6), false, 26, t); }],
    ]);
  }
  // 2 — La gente la apartaba. Nadie quería tocarla.
  function scene2(ctx, t, lt, D) {
    bg(ctx, t); spot(ctx, 540, 0.45, undefined, 150, undefined, t);
    const part = sm(lt, 0.2, 1.4);
    crowd(ctx, t, 9, { s: 0.85, speed: 30, part, dim: 0.5 });
    fig(ctx, { x: 540, y: FLOOR + 6, s: 1.08, t, veil: 1, dim: 0.42, bow: 0.55, arms: [Math.PI - 0.2, Math.PI - 0.2] });
    lamp(ctx, 760, FLOOR - 22, 0.8, t, 0.95);
    pill(ctx, 'APARTADA', 540, 860, pop(lt, 0.5), false, 28, t);
  }
  // 3 — Un día escuchó que Jesús venía por el camino.
  function scene3(ctx, t, lt, D) {
    bg(ctx, t, { floor: false, warm: true, rays: 0.6 });
    const HZ = 1040; ink(ctx, 0.55, '255,255,255', 4); ctx.beginPath(); ctx.moveTo(470, HZ); ctx.lineTo(80, FLOOR + 200); ctx.moveTo(610, HZ); ctx.lineTo(1000, FLOOR + 200); ctx.stroke(); ctx.shadowBlur = 0;
    [[300, 1110, 0.5, 0], [790, 1110, 0.5, 1], [190, 1250, 0.75, 2], [900, 1260, 0.75, 3]].forEach(([x, y, s, ph]) => tree(ctx, x, y, s, t, ph, 0.75));
    const k = sm(lt, 0, D); const jy = lerp(1080, 1270, k), js = lerp(0.42, 0.7, k);
    glow(ctx, 540, jy - 80 * js, 260 * js + 60, GOLDRGB, 0.45);
    for (let i = 0; i < 4; i++) fig(ctx, { x: 540 + (i < 2 ? -1 : 1) * (70 + (i % 2) * 60) * js / 0.5, y: jy - 8 + (i % 2) * 14, s: js * 0.85, t, ph: i * 2, walk: 1, dim: 0.5, glow: 12 });
    fig(ctx, { x: 540, y: jy, s: js, t, gold: 1, cloak: 1, walk: 1, dir: 1, ph: 0.5 });
    fig(ctx, { x: 230, y: FLOOR + 40, s: 1.3, t, veil: 1, dim: 0.25, look: lerp(-1, 1, sm(lt, 0.4, 1.4)), bow: 0.15 });
    small(ctx, 'JESÚS VIENE', 540, 820, sm(lt, 0.6, 1.0), `rgba(${GOLDRGB},0.95)`, 26);
  }
  // 4 — Se abrió paso entre la multitud: «si tan solo toco su manto».
  function scene4(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { bg(ctx, t, { warm: true });
        const k = sm(st, 0, d); const wx = lerp(140, 640, k), wy = FLOOR + 10 + 18 * Math.sin(k * 9);
        ctx.save(); ctx.setLineDash([10, 14]); ink(ctx, 0.35, GOLDRGB, 3); ctx.beginPath(); for (let i = 0; i <= 20 * k; i++) { const u = i / 20; ctx[i ? 'lineTo' : 'moveTo'](lerp(140, 640, u), FLOOR + 20 + 18 * Math.sin(u * 9)); } ctx.stroke(); ctx.restore();
        crowd(ctx, t, 11, { s: 0.9, speed: 26, dim: 0.5 });
        fig(ctx, { x: 830 + st * 14, y: FLOOR, s: 1.05, t, gold: 1, cloak: 1, walk: 1, dir: 1 });
        fig(ctx, { x: wx, y: wy, s: 0.95, t, veil: 1, walk: 1, dir: 1, dim: 0.2, arms: [Math.PI - 0.3, 1.1 + 0.3 * k] }); }],
      [0.48, (ctx, t, st, d) => { bg(ctx, t, { floor: false, warm: true }); hem(ctx, t, 1);
        hand(ctx, lerp(160, 560, ease.outCubic(sm(st, 0.2, d * 0.95))), lerp(1500, 1180, ease.outCubic(sm(st, 0.2, d * 0.95))), 1, 1, t);
        big(ctx, '«si tan solo toco', 540, 1420, 62, sm(st, 0.2, 0.6), '#FFFFFF', 'PlayfairI', 500); big(ctx, 'su manto…»', 540, 1500, 62, sm(st, 0.5, 0.9), GOLD, 'PlayfairI', 500); }],
    ]);
  }
  // 5 — Lo tocó, y al instante quedó sana.
  function scene5(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => { bg(ctx, t, { floor: false, warm: true }); hem(ctx, t, 1, clamp(st / 0.3) * (1 - clamp(st / 1.5)));
        hand(ctx, 600, 1140, 1, 1, t, 1);
        for (let i = 0; i < 3; i++) { const k = clamp((st - i * 0.22) / 0.9); if (k <= 0 || k >= 1) continue; ctx.save(); ink(ctx, 1 - k, GOLDRGB, 6 * (1 - k) + 1); ctx.beginPath(); ctx.arc(640, 1090, 30 + k * 420, 0, TAU); ctx.stroke(); ctx.restore(); }
        glow(ctx, 640, 1090, 380, GOLDRGB, 0.8 * (1 - clamp(st / 1.2)));
        for (let i = 0; i < 26; i++) { const an = U.hash(i, 41) * TAU, k = clamp(st / 1.1), r = 40 + k * (200 + 300 * U.hash(i, 42)); ctx.fillStyle = `rgba(${GOLDRGB},${1 - k})`; ctx.beginPath(); ctx.arc(640 + Math.cos(an) * r, 1090 + Math.sin(an) * r, 4, 0, TAU); ctx.fill(); } }],
      [0.42, (ctx, t, st, d) => { bg(ctx, t, { warm: true, rays: 0.8 }); const k = sm(st, 0, 0.8);
        spot(ctx, 540, 1, GOLDRGB, 200, undefined, t); glow(ctx, 540, FLOOR - 120, 300, GOLDRGB, 0.4 * k);
        fig(ctx, { x: 540, y: FLOOR, s: 1.25, t, veil: 1, dim: lerp(0.4, 0, k), bow: lerp(0.4, 0, k), arms: [lerp(Math.PI - 0.3, 0.5, k), lerp(Math.PI - 0.3, 0.5, k)] });
        pill(ctx, 'SANA', 540, 920, pop(st, 0.3), true, 34, t); }],
    ]);
  }
  // 6 — Jesús se detuvo, la buscó con la mirada, y la llamó: hija.
  function scene6(ctx, t, lt, D) {
    bg(ctx, t, { warm: true });
    const beam = lerp(-0.62, -0.16, sm(lt, 0.4, D * 0.55)) + 0.04 * Math.sin(lt * 3) * (1 - sm(lt, D * 0.5, D * 0.6)); // el haz recorre la multitud y la encuentra
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(800, FLOOR - 150); ctx.rotate(Math.PI + beam); const bg2 = ctx.createLinearGradient(0, 0, 700, 0); bg2.addColorStop(0, `rgba(${GOLDRGB},0.35)`); bg2.addColorStop(1, `rgba(${GOLDRGB},0)`); ctx.fillStyle = bg2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(720, -90); ctx.lineTo(720, 90); ctx.fill(); ctx.restore();
    crowd(ctx, t, 7, { s: 0.85, speed: 0, dim: 0.55 });
    const found = sm(lt, D * 0.5, D * 0.62);
    fig(ctx, { x: 260, y: FLOOR + 10, s: 1.05, t, veil: 1, dim: lerp(0.3, 0, found), look: found });
    fig(ctx, { x: 800, y: FLOOR, s: 1.15, t, gold: 1, cloak: 1, look: lerp(1, -1, sm(lt, 0.3, D * 0.55)) });
    big(ctx, 'Hija', 540, 960, 170, sm(lt, D * 0.66, D * 0.8), GOLD, 'PlayfairI', 500);
  }
  // 7 — Marcos 5:34: Hija, tu fe te ha hecho salva; ve en paz.
  function scene7(ctx, t, lt, D) {
    bg(ctx, t, { warm: true, rays: 1 });
    pill(ctx, 'MARCOS 5:34', 540, 640, pop(lt, 0.2), false, 28, t);
    const k = (lt / D);
    dove(ctx, lerp(120, 960, k), 800 + 40 * Math.sin(lt * 2), 1.1, t, 0.9);
    big(ctx, 'Tu fe te ha', 540, 1000, 78, sm(lt, D * 0.35, D * 0.45), '#FFFFFF', 'PlayfairI', 500);
    big(ctx, 'hecho salva', 540, 1090, 78, sm(lt, D * 0.42, D * 0.52), '#FFFFFF', 'PlayfairI', 500);
    pill(ctx, 'VE EN PAZ', 540, 1220, pop(lt, D * 0.75), true, 30, t);
    fig(ctx, { x: lerp(380, 700, k), y: FLOOR, s: 0.75, t, veil: 1, walk: 1, dir: 1 });
  }
  // 8 — Lo que llevas años cargando no es el final de tu historia.
  function scene8(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1250, lerp(1.0, 1.07, lt / D), () => {
      bg(ctx, t, { warm: true, rays: 0.8 });
      const drop = sm(lt, D * 0.4, D * 0.6), k = sm(lt, 0, D);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const pg = ctx.createLinearGradient(0, FLOOR, 1080, FLOOR); pg.addColorStop(0, 'rgba(0,0,0,0)'); pg.addColorStop(1, `rgba(${GOLDRGB},0.45)`); ctx.fillStyle = pg; ctx.fillRect(0, FLOOR, 1080, 10); ctx.restore();
      const sx = lerp(330, 360, drop), sy = lerp(FLOOR - 90, FLOOR - 40, drop);
      if (drop > 0 && drop < 1) for (let i = 0; i < 16; i++) { const an = U.hash(i, 51) * TAU, r = drop * 140 * U.hash(i, 52); ctx.fillStyle = `rgba(${GOLDRGB},${(1 - drop)})`; ctx.beginPath(); ctx.arc(sx + Math.cos(an) * r, sy + Math.sin(an) * r - drop * 80, 3, 0, TAU); ctx.fill(); }
      fig(ctx, { x: lerp(420, 600, k), y: FLOOR, s: 1.15, t, veil: 1, walk: 0.8, dir: 1, sack: 1 - drop, bow: 0.45 * (1 - drop), dim: 0.3 * (1 - drop), gold: drop > 0.5 ? 1 : 0 });
      pill(ctx, 'NO ES EL FINAL', 540, 900, pop(lt, D * 0.55), true, 32, t);
    });
  }

  // ---------- portada ----------
  function cover(ctx) {
    const t = 0.6; bg(ctx, t, { floor: false, warm: true }); hem(ctx, t, 1); hand(ctx, 520, 1200, 1, 1, t); glow(ctx, 600, 1100, 260, GOLDRGB, 0.5);
    pill(ctx, 'MARCOS 5', 540, 300, 1, false, 30, 0.2);
    big(ctx, '12 años enferma', 540, 470, 96, 1, '#FFFFFF', 'Mont', 800);
    big(ctx, 'y un solo toque', 540, 610, 112, 1, GOLD, 'PlayfairI', 500);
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
