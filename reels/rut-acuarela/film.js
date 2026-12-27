// "Rut" — estilo ACUARELA SOBRE PERGAMINO: página antigua pintada a mano.
// Trazos de tinta que se dibujan solos, manchas de acuarela que florecen (multiply sobre el papel),
// detalles en oro que brillan, personajes de tinta y acuarela que respiran, caminan, abrazan y lloran.
// Letras: Lora (subtítulos), Dancing Script (palabras clave y versículos), Cinzel Decorative (rúbricas).
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { SEG } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const COVER = 0.32, FLOOR = 1430, TAU = Math.PI * 2;
  const INK = '#2B1D14', RED = '#9E2B1E', GOLD = [212, 162, 58];
  const sm = (t, a, b) => ease.inOutQuad(clamp((t - a) / (b - a)));
  const pop = (t, a, d = 0.5) => ease.outCubic(clamp((t - a) / d));
  const N = (x) => Math.sin(x) * 0.6 + Math.sin(x * 2.31 + 1.3) * 0.3 + Math.sin(x * 4.7 + 0.4) * 0.1;
  const rgb = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
  const dk = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const zoomAt = (ctx, cx, cy, z, fn) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore(); };

  // ---------- papel ----------
  const STAINS = []; for (let i = 0; i < 16; i++) STAINS.push([U.hash(i, 1) * W, U.hash(i, 2) * H, 80 + U.hash(i, 3) * 260, 0.03 + U.hash(i, 4) * 0.05]);
  function paper(ctx) {
    ctx.fillStyle = '#F3E7CD'; ctx.fillRect(-300, -300, W + 600, H + 600);
    STAINS.forEach(([x, y, r, a]) => { const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r); g.addColorStop(0, `rgba(150,110,60,${a})`); g.addColorStop(0.8, `rgba(150,110,60,${a * 0.5})`); g.addColorStop(1, 'rgba(150,110,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); });
    const v = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(120,80,40,0)'); v.addColorStop(1, 'rgba(120,80,40,0.28)'); ctx.fillStyle = v; ctx.fillRect(-300, -300, W + 600, H + 600);
  }
  // mancha de acuarela: borde irregular, capas translúcidas y borde de pigmento más oscuro
  function blobPath(ctx, cx, cy, rx, ry, seed, t = 0, n = 26) {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) { const a = (i % n) / n * TAU, r = 1 + 0.1 * Math.sin(a * 3 + seed) + 0.06 * Math.sin(a * 7 + seed * 2.3) + 0.015 * Math.sin(t * 1.2 + a * 2 + seed);
      const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.closePath();
  }
  function wash(ctx, path, col, a = 1, o = {}) {
    if (a <= 0) return; ctx.save();
    const k = o.bloom == null ? 1 : o.bloom, sc = 0.82 + 0.18 * ease.outCubic(clamp(k));
    if (o.cx != null) { ctx.translate(o.cx, o.cy); ctx.scale(sc, sc); ctx.translate(-o.cx, -o.cy); }
    if (o.base) { path(); ctx.fillStyle = `rgba(248,240,222,${clamp(o.base)})`; ctx.fill(); }
    ctx.globalCompositeOperation = 'multiply';
    const aa = a * clamp(k * 1.5);
    [[0, 0, 0.45], [2.5, -1.5, 0.3], [-2, 2, 0.3]].forEach(([dx, dy, al]) => { ctx.save(); ctx.translate(dx, dy); path(); ctx.fillStyle = rgb(col, al * aa); ctx.fill(); ctx.restore(); });
    path(); ctx.strokeStyle = rgb(dk(col, 0.72), 0.35 * aa); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }
  function ink(ctx, path, k = 1, w = 3.5, col = INK) {
    if (k <= 0) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (k < 1) ctx.setLineDash([2600 * k, 2600]);
    path(); ctx.strokeStyle = col; ctx.globalAlpha = 0.9; ctx.lineWidth = w; ctx.stroke();
    ctx.translate(0.9, 0.7); path(); ctx.globalAlpha = 0.3; ctx.lineWidth = w * 0.6; ctx.stroke();
    ctx.restore();
  }
  function goldDust(ctx, t, n = 26, area = [0, 300, W, 1300], k = 1) {
    for (let i = 0; i < n; i++) { const p = (t * 0.05 + U.hash(i, 91)) % 1, x = area[0] + U.hash(i, 92) * area[2] + 20 * Math.sin(t + i), y = area[1] + area[3] * (1 - p), f = 0.5 + 0.5 * Math.sin(t * 4 + i * 1.7), r = 3 + U.hash(i, 93) * 4;
      ctx.save(); ctx.globalAlpha = k * Math.sin(p * Math.PI) * (0.4 + 0.6 * f); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = rgb(GOLD); ctx.fillRect(-r / 2, -r / 2, r, r); ctx.fillStyle = 'rgba(255,246,200,0.9)'; ctx.fillRect(-r / 5, -r / 5, r / 2.5, r / 2.5); ctx.restore(); }
  }

  // ---------- paisaje ----------
  const MOODS = {
    tarde: { sky: [236, 160, 140], hor: [248, 200, 130], sun: [244, 140, 90], hills: [[200, 170, 120], [150, 160, 100], [110, 130, 80]] },
    gris: { sky: [150, 170, 196], hor: [210, 206, 200], sun: [220, 214, 200], hills: [[170, 176, 170], [130, 146, 140], [100, 116, 112]] },
    oro: { sky: [190, 210, 226], hor: [250, 216, 140], sun: [246, 186, 70], hills: [[226, 196, 110], [200, 170, 80], [160, 140, 70]] },
    alba: { sky: [200, 190, 220], hor: [252, 214, 170], sun: [246, 170, 110], hills: [[190, 196, 150], [140, 170, 120], [100, 140, 100]] },
  };
  function scenery(ctx, t, mood, o = {}) {
    const M = MOODS[mood], k = o.k == null ? 1 : o.k;
    wash(ctx, () => blobPath(ctx, 540, 520, 760, 520, 1, t), M.sky, 0.42 * k);
    wash(ctx, () => blobPath(ctx, 540, 1060, 820, 260, 2, t), M.hor, 0.45 * k);
    const sun = o.sun || { x: 700, y: 900, r: 110 };
    if (sun.r) wash(ctx, () => blobPath(ctx, sun.x, sun.y, sun.r, sun.r, 3, t), M.sun, 0.42 * k, { bloom: o.sunK == null ? 1 : o.sunK, cx: sun.x, cy: sun.y });
    M.hills.forEach((c, i) => { const y = 1120 + i * 110 + (o.lift || 0), amp = 60 - i * 12, f = 0.004 + i * 0.002, sd = i * 2.7 + (o.seed || 0);
      const path = () => { ctx.beginPath(); ctx.moveTo(-200, H + 200); for (let x = -200; x <= W + 200; x += 24) ctx.lineTo(x, y + amp * N(x * f + sd)); ctx.lineTo(W + 200, H + 200); ctx.closePath(); };
      wash(ctx, path, c, 0.5 * k);
      if (i === 2) ink(ctx, () => { ctx.beginPath(); for (let x = -200; x <= W + 200; x += 24) { const yy = y + amp * N(x * f + sd); x === -200 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } }, o.inkK == null ? 1 : o.inkK, 3);
    });
    if (!o.noTufts) for (let i = 0; i < 26; i++) { const x = U.hash(i, 71) * W, y = 1640 + U.hash(i, 72) * 240, b = 8 * N(t * 1.3 + i), hh = 26 + U.hash(i, 73) * 30;
      ink(ctx, () => { ctx.beginPath(); for (let j = -2; j <= 2; j++) { ctx.moveTo(x + j * 6, y); ctx.quadraticCurveTo(x + j * 9 + b * 0.5, y - hh * 0.6, x + j * 13 + b, y - hh * (1 - Math.abs(j) * 0.18)); } }, o.inkK == null ? 1 : o.inkK, 2.2, '#4E5A2A');
      if (i % 3 === 0) wash(ctx, () => blobPath(ctx, x + b + 4, y - hh - 4, 7, 6, i, t), [[214, 110, 140], [236, 190, 80], [190, 130, 200]][i % 9 / 3 | 0], 0.85); }
  }
  function birds(ctx, t, n = 4, y0 = 520, sd = 0) {
    for (let i = 0; i < n; i++) { const h = U.hash(i, 41 + sd), x = ((h * 1300 + t * (40 + h * 40)) % 1500) - 200, y = y0 + U.hash(i, 42 + sd) * 300 + 12 * Math.sin(t + i), s = 0.8 + h * 0.6, w = Math.sin(t * 8 + i * 1.7) * 0.6;
      ink(ctx, () => { ctx.beginPath(); ctx.moveTo(x - 20 * s, y - 12 * s * w - 4 * s); ctx.quadraticCurveTo(x - 7 * s, y - 9 * s * w, x, y); ctx.quadraticCurveTo(x + 7 * s, y - 9 * s * w, x + 20 * s, y - 12 * s * w - 4 * s); }, 1, 3); }
  }
  function tree(ctx, x, y, s, t, ph = 0, col = [110, 150, 90]) {
    const sw = 6 * N(t * 0.9 + ph);
    ink(ctx, () => { ctx.beginPath(); ctx.moveTo(x - 14 * s, y); ctx.quadraticCurveTo(x - 6 * s, y - 120 * s, x + sw * 0.3 - 10 * s, y - 230 * s); ctx.moveTo(x + 14 * s, y); ctx.quadraticCurveTo(x + 10 * s, y - 120 * s, x + sw * 0.3 + 8 * s, y - 230 * s); ctx.moveTo(x, y - 150 * s); ctx.lineTo(x + 60 * s + sw * 0.5, y - 220 * s); }, 1, 3);
    [[0, -300, 120, 90], [-80, -250, 90, 70], [80, -260, 95, 72], [10, -380, 90, 70]].forEach(([dx, dy, rx, ry], i) => wash(ctx, () => blobPath(ctx, x + (dx + sw * (1 + i * 0.3)) * s, y + dy * s, rx * s, ry * s, i + ph * 3, t), i % 2 ? col : dk(col, 0.85), 0.7));
  }
  function wheat(ctx, x0, x1, y, t, s = 1, k = 1) {
    for (let x = x0; x < x1; x += 16 * s) { const h = (90 + U.hash(Math.round(x), 7) * 70) * s, b = 14 * s * N(t * 1.3 + x * 0.01) + 6 * s;
      ink(ctx, () => { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + b * 0.4, y - h * 0.6, x + b, y - h); }, k, 2.2, '#6B4A22');
      wash(ctx, () => { ctx.beginPath(); ctx.ellipse(x + b, y - h - 12 * s, 6 * s, 16 * s, b * 0.02, 0, TAU); }, [224, 172, 70], 0.9 * k); }
  }
  function road(ctx, t, k = 1) {
    const path = () => { ctx.beginPath(); ctx.moveTo(240, H + 50); ctx.quadraticCurveTo(480, 1500, 520, 1300); ctx.quadraticCurveTo(560, 1160, 640, 1110); ctx.lineTo(670, 1112); ctx.quadraticCurveTo(620, 1180, 640, 1300); ctx.quadraticCurveTo(680, 1500, 960, H + 50); ctx.closePath(); };
    wash(ctx, path, [214, 180, 130], 0.55 * k);
  }
  function stones(ctx, t, x, y, k = 1) {
    [[-110, 0.9], [0, 1.05], [110, 0.85]].forEach(([dx, s], i) => { const cx = x + dx, path = () => { ctx.beginPath(); ctx.moveTo(cx - 44 * s, y); ctx.lineTo(cx - 44 * s, y - 70 * s); ctx.quadraticCurveTo(cx - 44 * s, y - 120 * s, cx, y - 122 * s); ctx.quadraticCurveTo(cx + 44 * s, y - 120 * s, cx + 44 * s, y - 70 * s); ctx.lineTo(cx + 44 * s, y); ctx.closePath(); };
      wash(ctx, path, [160, 160, 166], 0.8 * k, { base: k }); ink(ctx, path, k, 3);
      [[-20, 8], [16, 6]].forEach(([fx, r], j) => wash(ctx, () => blobPath(ctx, cx + fx, y - 4, r, r, i * 3 + j, t), j ? [236, 196, 90] : [214, 120, 140], 0.9 * k)); });
  }
  function house(ctx, x, y, s, t, glow = 0) {
    const body = () => { ctx.beginPath(); ctx.rect(x - 150 * s, y - 220 * s, 300 * s, 220 * s); }, roof = () => { ctx.beginPath(); ctx.rect(x - 166 * s, y - 238 * s, 332 * s, 20 * s); }, door = () => { ctx.beginPath(); ctx.moveTo(x - 36 * s, y); ctx.lineTo(x - 36 * s, y - 90 * s); ctx.arc(x, y - 90 * s, 36 * s, Math.PI, 0); ctx.lineTo(x + 36 * s, y); };
    wash(ctx, body, [222, 196, 156], 0.85, { base: 1 }); wash(ctx, roof, [170, 120, 80], 0.8, { base: 1 }); wash(ctx, door, glow > 0 ? [250, 196, 100] : [120, 86, 60], 0.9);
    [[-100, -160], [70, -160]].forEach(([dx, dy]) => wash(ctx, () => { ctx.beginPath(); ctx.rect(x + dx * s, y + dy * s, 34 * s, 34 * s); }, [250, 200, 110], 0.6 + 0.4 * glow));
    ink(ctx, body, 1, 3); ink(ctx, roof, 1, 3); ink(ctx, door, 1, 3);
    if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(x, y - 60 * s, 0, x, y - 60 * s, 260 * s); g.addColorStop(0, `rgba(255,220,150,${0.45 * glow})`); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(x - 300 * s, y - 330 * s, 600 * s, 400 * s); ctx.restore(); }
  }
  function flowers(ctx, t, list, k) { list.forEach(([x, y, c], i) => { const b = clamp(k * 1.6 - i * 0.06); if (b <= 0) return; for (let p = 0; p < 5; p++) { const a = p / 5 * TAU + 0.2 * Math.sin(t + i); wash(ctx, () => blobPath(ctx, x + Math.cos(a) * 12 * b, y + Math.sin(a) * 12 * b, 10 * b, 8 * b, i + p, t), c, 0.9); } wash(ctx, () => blobPath(ctx, x, y, 6 * b, 6 * b, i, t), [236, 190, 70], 1); }); }

  // ---------- personajes de tinta y acuarela ----------
  const RUT = { veil: [182, 72, 58], robe: [74, 112, 156], skin: [238, 198, 162], hair: [92, 58, 38] };
  const NOEMI = { veil: [124, 112, 146], robe: [150, 122, 92], skin: [228, 186, 152], hair: [196, 188, 178], old: 1 };
  const ORFA = { veil: [196, 152, 72], robe: [122, 144, 96], skin: [232, 190, 152], hair: [70, 46, 30] };
  const BOOZ = { turban: [224, 206, 168], robe: [116, 74, 52], skin: [222, 176, 136], hair: [80, 54, 36], beard: 1 };
  function person(ctx, o) {
    const s = o.s || 1, d = o.dir || 1, t = o.t || 0, ph = o.ph || 0, k = o.k == null ? 1 : o.k;
    const wk = o.walk ? Math.sin(t * 6 * (o.spd || 1) + ph) : 0, bob = o.walk ? -Math.abs(wk) * 5 : 0, br = Math.sin(t * 1.8 + ph);
    ctx.save(); ctx.translate(o.x, o.y + bob); ctx.scale(s, s); ctx.rotate((o.lean || 0) * d);
    const fx = 10 * d * (o.face == null ? 1 : o.face), hy = -300 + br * 1.5 + (o.bow || 0) * 24, hx = (o.bow || 0) * 20 * d;
    const sw = 8 * wk + 4 * N(t * 1.2 + ph), vf = 10 * N(t * 1.6 + ph);
    // capa/velo detrás
    if (o.veil) { const p = () => { ctx.beginPath(); ctx.moveTo(hx - 44, hy - 6); ctx.quadraticCurveTo(hx - 50, hy - 60, hx, hy - 62); ctx.quadraticCurveTo(hx + 50, hy - 60, hx + 46, hy - 6); ctx.quadraticCurveTo(68 + vf * 0.5, -150, 74 - d * vf, -40); ctx.quadraticCurveTo(0, -30, -74 - d * vf, -40); ctx.quadraticCurveTo(-68 + vf * 0.5, -150, hx - 44, hy - 6); ctx.closePath(); }; wash(ctx, p, o.veil, 0.85 * k, { base: k }); ink(ctx, p, k, 3); }
    // túnica
    const robe = () => { ctx.beginPath(); ctx.moveTo(-34, -246); ctx.quadraticCurveTo(0, -258, 34, -246); ctx.quadraticCurveTo(52, -130, 60 + sw, -14); ctx.quadraticCurveTo(30, -4 + 3 * Math.sin(t * 3 + ph), sw, -10); ctx.quadraticCurveTo(-30, -4, -60 + sw, -14); ctx.quadraticCurveTo(-52, -130, -34, -246); ctx.closePath(); };
    wash(ctx, robe, o.robe, 0.9 * k, { base: k }); ink(ctx, robe, k, 3.2);
    ink(ctx, () => { ctx.beginPath(); ctx.moveTo(-36, -150); ctx.quadraticCurveTo(0, -140, 38, -150); ctx.moveTo(-10, -200); ctx.quadraticCurveTo(-14 + sw * 0.3, -110, -20 + sw * 0.6, -20); }, k * 0.9, 2);
    // pies
    [-1, 1].forEach((f) => { const px = f * 18 + f * wk * 18, ly = Math.max(0, f * wk) * 8; wash(ctx, () => { ctx.beginPath(); ctx.ellipse(px + d * 8, -6 - ly, 16, 7, 0, 0, TAU); }, [120, 84, 56], 0.9 * k, { base: k }); });
    // brazos
    const arms = o.arms || [0.15 - 0.3 * wk, 0.15 + 0.3 * wk], bend = o.bend || [0.25, 0.25];
    arms.forEach((a, i) => { const side = i === 0 ? -1 : 1, sx = side * 26, sy = -228, ang = a * d * (i === 0 ? 1 : 1), ex = sx + 70 * Math.sin(ang) + side * 8, ey = sy + 70 * Math.cos(a), a2 = ang + bend[i] * d, hx2 = ex + 62 * Math.sin(a2), hy2 = ey + 62 * Math.cos(a + bend[i]);
      const sl = () => { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx2, hy2); };
      ctx.save(); sl(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(248,240,222,${k})`; ctx.lineWidth = 30; ctx.stroke(); ctx.globalCompositeOperation = 'multiply'; ctx.strokeStyle = rgb(o.robe, 0.85 * k); ctx.lineWidth = 26; ctx.stroke(); ctx.restore();
      ink(ctx, () => { ctx.beginPath(); ctx.moveTo(sx - 12, sy); ctx.lineTo(ex - 10, ey); ctx.lineTo(hx2 - 8, hy2); }, k, 2); ink(ctx, () => { ctx.beginPath(); ctx.moveTo(sx + 12, sy); ctx.lineTo(ex + 10, ey); ctx.lineTo(hx2 + 8, hy2); }, k, 2);
      wash(ctx, () => { ctx.beginPath(); ctx.arc(hx2, hy2, 12, 0, TAU); }, o.skin, 0.95 * k, { base: k }); ink(ctx, () => { ctx.beginPath(); ctx.arc(hx2, hy2, 12, 0, TAU); }, k, 2); });
    if (o.baby) { const bx = 0, by = -190, p = () => blobPath(ctx, bx + d * 20, by, 52, 30, 5, t); wash(ctx, p, [240, 230, 210], 0.95, { base: 1 }); ink(ctx, p, 1, 2.5); wash(ctx, () => { ctx.beginPath(); ctx.arc(bx + d * 52, by - 8, 16, 0, TAU); }, o.skin, 1); ink(ctx, () => { ctx.beginPath(); ctx.arc(bx + d * 52, by - 8, 16, 0, TAU); }, 1, 2); }
    if (o.sheaf) { const p = () => { ctx.beginPath(); ctx.moveTo(d * 30, -180); ctx.lineTo(d * 90, -300); ctx.lineTo(d * 120, -290); ctx.lineTo(d * 50, -170); ctx.closePath(); }; wash(ctx, p, [226, 176, 76], 0.95, { base: 1 }); ink(ctx, p, 1, 2.5); }
    // cabeza
    const head = () => { ctx.beginPath(); ctx.arc(hx, hy, 34, 0, TAU); };
    wash(ctx, head, o.skin, 0.95 * k, { base: k }); ink(ctx, head, k, 3);
    if (!o.veil) { const hr = () => { ctx.beginPath(); ctx.arc(hx, hy - 4, 35, Math.PI * 1.05, Math.PI * 1.95); ctx.quadraticCurveTo(hx + 10, hy - 26, hx - 33, hy - 10); }; wash(ctx, hr, o.hair, 0.95 * k); }
    if (o.turban) { const tb = () => { ctx.beginPath(); ctx.ellipse(hx, hy - 24, 40, 20, 0, Math.PI, TAU); ctx.lineTo(hx + 40, hy - 16); ctx.quadraticCurveTo(hx, hy - 6, hx - 40, hy - 16); ctx.closePath(); }; wash(ctx, tb, o.turban, 0.95, { base: 1 }); ink(ctx, tb, k, 2.5); }
    if (o.veil) { const fr = () => { ctx.beginPath(); ctx.arc(hx, hy - 2, 37, Math.PI * 1.08, Math.PI * 1.92); }; ink(ctx, fr, k, 3); wash(ctx, () => { ctx.beginPath(); ctx.arc(hx, hy - 6, 36, Math.PI * 1.1, Math.PI * 1.9); ctx.quadraticCurveTo(hx, hy - 22, hx - 34, hy - 18); ctx.closePath(); }, o.hair, 0.8 * k); }
    if (o.beard) { const bd = () => { ctx.beginPath(); ctx.moveTo(hx - 28, hy + 6); ctx.quadraticCurveTo(hx + fx * 0.4, hy + 58, hx + 28, hy + 6); ctx.quadraticCurveTo(hx + fx * 0.4, hy + 26, hx - 28, hy + 6); ctx.closePath(); }; wash(ctx, bd, o.hair, 0.9); ink(ctx, bd, k, 2); }
    // cara
    const mood = o.mood || 'calm', ex = hx + fx, ey = hy + 2, blink = ((t * 0.3 + ph * 0.17) % 1) < 0.04;
    wash(ctx, () => { ctx.beginPath(); ctx.ellipse(ex - 17, ey + 14, 7, 4, 0, 0, TAU); ctx.ellipse(ex + 17, ey + 14, 7, 4, 0, 0, TAU); }, [226, 120, 110], 0.5 * k);
    ink(ctx, () => { ctx.beginPath();
      if (mood === 'sad' || o.eyes === 'closed' || blink) { ctx.moveTo(ex - 18, ey); ctx.quadraticCurveTo(ex - 12, ey + 5, ex - 6, ey); ctx.moveTo(ex + 6, ey); ctx.quadraticCurveTo(ex + 12, ey + 5, ex + 18, ey); }
      else { ctx.moveTo(ex - 12, ey - 3); ctx.arc(ex - 12, ey, 3.2, 0, TAU); ctx.moveTo(ex + 15, ey - 3); ctx.arc(ex + 12, ey, 3.2, 0, TAU); }
      if (mood === 'sad') { ctx.moveTo(ex - 20, ey - 12); ctx.lineTo(ex - 7, ey - 16); ctx.moveTo(ex + 7, ey - 16); ctx.lineTo(ex + 20, ey - 12); ctx.moveTo(ex - 7, ey + 21); ctx.quadraticCurveTo(ex, ey + 16, ex + 7, ey + 21); }
      else if (mood === 'joy') { ctx.moveTo(ex - 9, ey + 15); ctx.quadraticCurveTo(ex, ey + 25, ex + 9, ey + 15); }
      else { ctx.moveTo(ex - 6, ey + 18); ctx.quadraticCurveTo(ex, ey + 21, ex + 6, ey + 18); }
      if (o.old) { ctx.moveTo(ex - 24, ey + 4); ctx.lineTo(ex - 28, ey + 8); ctx.moveTo(ex + 24, ey + 4); ctx.lineTo(ex + 28, ey + 8); } }, k, 2.2);
    if (o.tears) for (let i = 0; i < 2; i++) { const p = ((t * 0.7 + i * 0.5 + ph) % 1); wash(ctx, () => { ctx.beginPath(); ctx.ellipse(ex + (i ? 12 : -12), ey + 8 + p * 40, 3, 5, 0, 0, TAU); }, [110, 150, 200], o.tears * (1 - p)); }
    ctx.restore();
  }

  // ---------- letras ----------
  function rubric(ctx, txt, x, y, k, o = {}) { if (k <= 0) return; const size = o.size || 44, e = ease.outCubic(clamp(k));
    ctx.save(); ctx.font = `700 ${size}px CinzelD, Cinzel, serif`; ctx.letterSpacing = `${Math.round(size * 0.06)}px`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(txt).width;
    wash(ctx, () => blobPath(ctx, x, y, w / 2 + 70, size * 0.95, 9, 0, 30), [250, 238, 210], 0.9, { bloom: k, cx: x, cy: y });
    ink(ctx, () => { ctx.beginPath(); ctx.moveTo(x - w / 2 - 40, y + size * 0.72); ctx.quadraticCurveTo(x, y + size * 0.5, x + w / 2 + 40, y + size * 0.72); ctx.moveTo(x - w / 2 - 40, y + size * 0.72); ctx.quadraticCurveTo(x - w / 2 - 58, y + size * 0.4, x - w / 2 - 30, y + size * 0.36); }, e, 2.5, RED);
    [-1, 1].forEach((sd) => { ctx.save(); ctx.globalAlpha = e; ctx.translate(x + sd * (w / 2 + 34), y); ctx.rotate(Math.PI / 4); ctx.fillStyle = rgb(GOLD); ctx.fillRect(-7, -7, 14, 14); ctx.fillStyle = 'rgba(255,248,210,0.9)'; ctx.fillRect(-2, -2, 5, 5); ctx.restore(); });
    ctx.globalAlpha = clamp(k * 1.5); ctx.fillStyle = o.col || '#7A2418'; ctx.fillText(txt, x, y + (1 - e) * 10); ctx.restore(); }
  function script(ctx, txt, x, y, size, a, col = INK, font = 'Dancing', weight = 700) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a * 1.4); ctx.font = `${weight} ${size}px ${font}, serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.save(); ctx.beginPath(); ctx.rect(x - 600, y - size * 1.4, 1200 * clamp(a), size * 2); ctx.clip();
    ctx.strokeStyle = 'rgba(248,238,214,0.95)'; ctx.lineWidth = 12; ctx.strokeText(txt, x, y); ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.restore(); ctx.restore(); }
  function card(ctx, x, y, w, h, a) { if (a <= 0) return; wash(ctx, () => blobPath(ctx, x, y, w / 2, h / 2, 13, 0, 34), [252, 242, 220], 0.95 * a); ink(ctx, () => { ctx.beginPath(); ctx.roundRect(x - w / 2 + 26, y - h / 2 + 20, w - 52, h - 40, 16); }, a, 2, '#8A5A2A'); }
  function shots(ctx, t, lt, D, list) {
    let k = 0; for (let i = 0; i < list.length; i++) if (lt >= list[i][0] * D) k = i;
    const s0 = list[k][0] * D, s1 = k + 1 < list.length ? list[k + 1][0] * D : D, st = lt - s0;
    list[k][1](ctx, t, st, s1 - s0);
    const f = Math.max(k > 0 ? 1 - clamp(st / 0.18) : 0, k + 1 < list.length ? 1 - clamp((s1 - lt) / 0.18) : 0);
    if (f > 0) { ctx.fillStyle = `rgba(243,231,205,${f})`; ctx.fillRect(-100, -100, W + 200, H + 200); }
  }

  // ---------- escenas ----------
  // 1 — Lo perdió todo y aun así no soltó la mano de su suegra.
  function scene1(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1250, lerp(1.0, 1.15, ease.inOutQuad(clamp(lt / D))), () => {
      scenery(ctx, t, 'tarde', { sun: { x: 760, y: 980, r: 120 }, sunK: sm(lt, 0, 1.2), inkK: sm(lt, 0, 1.5) }); road(ctx, t); birds(ctx, t, 4, 520);
      tree(ctx, 170, 1320, 1.0, t, 0);
      person(ctx, Object.assign({}, ORFA, { x: lerp(700, 760, lt / D), y: 1150, s: 0.42, t, walk: 1, dir: 1, ph: 2 }));
      person(ctx, Object.assign({}, NOEMI, { x: 610, y: 1560, s: 1.15, t, dir: -1, mood: 'sad', arms: [0.2, 0.75], bend: [0.2, 0.2] }));
      person(ctx, Object.assign({}, RUT, { x: 440, y: 1560, s: 1.15, t, dir: 1, mood: 'calm', arms: [0.2, 0.75], bend: [0.2, 0.2], face: 1 }));
    });
    rubric(ctx, 'No la soltó', 540, 760, pop(lt, D * 0.5));
  }
  // 2 — Su esposo había muerto; Noemí se había quedado sola.
  function scene2(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1300, lerp(1.08, 1.0, lt / D), () => {
      scenery(ctx, t, 'gris', { sun: { x: 300, y: 860, r: 80 } }); birds(ctx, t, 2, 560, 4);
      tree(ctx, 860, 1360, 1.1, t, 1, [120, 140, 120]);
      stones(ctx, t, 560, 1330, sm(lt, 0.1, 1.2));
      person(ctx, Object.assign({}, NOEMI, { x: 330, y: 1580, s: 1.1, t, dir: 1, mood: 'sad', tears: 1, bow: 0.6, arms: [0.9, 1.6], bend: [1.2, 1.1] }));
      person(ctx, Object.assign({}, RUT, { x: 760, y: 1600, s: 1.12, t, dir: -1, mood: 'sad', tears: 0.6, bow: 0.3, arms: [0.3, 0.4] }));
      goldDust(ctx, t, 10, [0, 700, W, 700], 0.6);
    });
    rubric(ctx, 'Lo perdió todo', 540, 760, pop(lt, 0.4), { col: '#3E4C66' });
  }
  // 3 — «Vuelve a tu casa»; Rut la abrazó y no se fue.
  function scene3(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => zoomAt(ctx, 540, 1300, 1.05, () => { scenery(ctx, t, 'tarde', { sun: { x: 800, y: 940, r: 100 } }); road(ctx, t);
        person(ctx, Object.assign({}, ORFA, { x: lerp(560, 860, sm(st, d * 0.2, d)), y: lerp(1500, 1260, sm(st, d * 0.2, d)), s: lerp(1.0, 0.6, sm(st, d * 0.2, d)), t, walk: st > d * 0.2 ? 1 : 0, dir: 1, ph: 2 }));
        person(ctx, Object.assign({}, NOEMI, { x: 320, y: 1580, s: 1.1, t, dir: 1, mood: 'sad', arms: [0.2, lerp(0.3, 1.7, sm(st, 0.1, 0.6))], bend: [0.2, 0.1] }));
        person(ctx, Object.assign({}, RUT, { x: 520, y: 1600, s: 1.1, t, dir: -1, mood: 'calm' })); })],
      [0.45, (ctx, t, st, d) => { const hug = sm(st, 0, d * 0.5);
        zoomAt(ctx, 520, 1250, lerp(1.25, 1.4, st / d), () => { scenery(ctx, t, 'tarde', { sun: { x: 540, y: 1000, r: 160 } });
          person(ctx, Object.assign({}, NOEMI, { x: 430, y: 1600, s: 1.1, t, dir: 1, mood: 'sad', eyes: 'closed', tears: 0.7, arms: [lerp(0.2, 1.4, hug), lerp(0.2, 1.6, hug)], bend: [lerp(0.2, 1.1, hug), lerp(0.2, 1.1, hug)] }));
          person(ctx, Object.assign({}, RUT, { x: lerp(720, 600, hug), y: 1600, s: 1.1, t, dir: -1, mood: 'calm', eyes: 'closed', lean: 0.06 * hug, arms: [lerp(0.2, 1.5, hug), lerp(0.2, 1.7, hug)], bend: [lerp(0.2, 1.2, hug), lerp(0.2, 1.2, hug)] }));
          goldDust(ctx, t, 18, [200, 800, 700, 700], hug); });
        rubric(ctx, 'No se fue', 540, 760, pop(st, 0.4)); }],
    ]);
  }
  // 4 — «A dondequiera que tú fueres, iré yo…»
  function scene4(ctx, t, lt, D) {
    zoomAt(ctx, 540, 1300, lerp(1.0, 1.08, lt / D), () => {
      scenery(ctx, t, 'alba', { sun: { x: 540, y: 1100, r: 140 } }); road(ctx, t); birds(ctx, t, 5, 640, 7);
      person(ctx, Object.assign({}, NOEMI, { x: lerp(470, 540, lt / D), y: lerp(1640, 1560, lt / D), s: 0.95, t, walk: 1, spd: 0.6, dir: 1, mood: 'calm', arms: [0.2, 0.6] }));
      person(ctx, Object.assign({}, RUT, { x: lerp(620, 690, lt / D), y: lerp(1650, 1570, lt / D), s: 0.97, t, walk: 1, spd: 0.6, ph: 1.5, dir: 1, mood: 'joy', arms: [0.6, 0.2] }));
    });
    card(ctx, 540, 820, 900, 360, sm(lt, D * 0.1, D * 0.3));
    script(ctx, 'A dondequiera que tú fueres,', 540, 760, 60, sm(lt, D * 0.15, D * 0.4));
    script(ctx, 'iré yo…', 540, 840, 64, sm(lt, D * 0.35, D * 0.5), RED);
    script(ctx, 'y tu Dios, mi Dios', 540, 925, 60, sm(lt, D * 0.6, D * 0.8));
  }
  // 5 — Llegaron a Belén sin nada; Rut salió a recoger espigas.
  function scene5(ctx, t, lt, D) {
    shots(ctx, t, lt, D, [
      [0, (ctx, t, st, d) => zoomAt(ctx, 540, 1250, lerp(1.0, 1.06, st / d), () => { scenery(ctx, t, 'oro', { sun: { x: 820, y: 860, r: 100 }, seed: 3 });
        house(ctx, 380, 1230, 0.7, t); house(ctx, 640, 1210, 0.6, t); house(ctx, 860, 1240, 0.55, t);
        person(ctx, Object.assign({}, NOEMI, { x: lerp(120, 360, st / d), y: 1560, s: 0.95, t, walk: 1, dir: 1, ph: 0.5 }));
        person(ctx, Object.assign({}, RUT, { x: lerp(260, 520, st / d), y: 1580, s: 0.97, t, walk: 1, dir: 1 }));
        rubric(ctx, 'Belén', 540, 760, pop(st, 0.3)); })],
      [0.42, (ctx, t, st, d) => { const pick = Math.sin(st * 3.2);
        zoomAt(ctx, 540, 1300, lerp(1.05, 1.15, st / d), () => { scenery(ctx, t, 'oro', { sun: { x: 300, y: 820, r: 110 }, seed: 5 });
          wheat(ctx, -20, 1100, 1380, t, 1.0); person(ctx, Object.assign({}, RUT, { x: 540, y: 1590, s: 1.05, t, dir: -1, mood: 'calm', lean: 0.12 + 0.12 * pick, bow: 0.3 + 0.3 * pick, arms: [0.4 + 0.5 * pick, 0.6 + 0.6 * pick], bend: [0.3, 0.2], sheaf: st > d * 0.4 }));
          wheat(ctx, -20, 1100, 1700, t, 1.25); goldDust(ctx, t, 22, [0, 900, W, 700], 1); });
        rubric(ctx, 'Espigas', 540, 760, pop(st, 0.3)); }],
    ]);
  }
  // 6 — Dios la vio: un esposo, una familia y una nueva historia.
  function scene6(ctx, t, lt, D) {
    const b = sm(lt, D * 0.2, D * 0.85);
    zoomAt(ctx, 540, 1300, lerp(1.06, 1.0, lt / D), () => {
      scenery(ctx, t, 'alba', { sun: { x: 540, y: 980, r: 130 } }); birds(ctx, t, 4, 560, 9);
      house(ctx, 820, 1300, 0.8, t, b); tree(ctx, 150, 1350, 0.95, t, 2);
      person(ctx, Object.assign({}, BOOZ, { x: 330, y: 1590, s: 1.05, t, dir: 1, mood: 'joy', arms: [0.2, 0.9], bend: [0.2, 0.6] }));
      person(ctx, Object.assign({}, RUT, { x: 520, y: 1600, s: 1.02, t, dir: -1, mood: 'joy', baby: 1, arms: [1.1, 1.3], bend: [1.2, 1.2] }));
      person(ctx, Object.assign({}, NOEMI, { x: 720, y: 1610, s: 0.98, t, dir: -1, mood: 'joy', arms: [0.3, lerp(0.3, 1.2, b)] }));
      flowers(ctx, t, [[90, 1650, [214, 110, 140]], [210, 1700, [236, 190, 80]], [420, 1680, [190, 120, 190]], [640, 1700, [214, 110, 140]], [880, 1670, [236, 190, 80]], [990, 1720, [190, 120, 190]], [300, 1740, [236, 150, 110]], [770, 1750, [190, 120, 190]]], b);
      goldDust(ctx, t, 26, [0, 700, W, 900], b);
    });
    rubric(ctx, 'Una nueva historia', 540, 760, pop(lt, D * 0.4), { size: 40 });
  }
  // 7 — Romanos 8:28.
  function scene7(ctx, t, lt, D) {
    const open = sm(lt, 0.1, 1.0), turn = clamp((lt - 1.0) / 0.8);
    const L = () => { ctx.beginPath(); ctx.moveTo(540, 1180); ctx.quadraticCurveTo(380, 1140, 150, 1190); ctx.lineTo(150, 1480); ctx.quadraticCurveTo(380, 1430, 540, 1470); ctx.closePath(); };
    const R = () => { ctx.beginPath(); ctx.moveTo(540, 1180); ctx.quadraticCurveTo(700, 1140, 930, 1190); ctx.lineTo(930, 1480); ctx.quadraticCurveTo(700, 1430, 540, 1470); ctx.closePath(); };
    wash(ctx, () => blobPath(ctx, 540, 1330, 470, 230, 21, t), [214, 180, 120], 0.35);
    wash(ctx, L, [250, 240, 216], 0.6, { base: 1 }); wash(ctx, R, [250, 240, 216], 0.6, { base: 1 }); ink(ctx, L, open, 3); ink(ctx, R, open, 3);
    for (let i = 0; i < 6; i++) { ink(ctx, () => { ctx.beginPath(); ctx.moveTo(200, 1240 + i * 36); ctx.quadraticCurveTo(360, 1220 + i * 34, 500, 1236 + i * 36); ctx.moveTo(580, 1236 + i * 36); ctx.quadraticCurveTo(720, 1220 + i * 34, 880, 1240 + i * 36); }, clamp(open * 1.4 - i * 0.12), 1.6, '#8A6A4A'); }
    if (turn > 0 && turn < 1) { const sx = Math.cos(turn * Math.PI); wash(ctx, () => { ctx.beginPath(); ctx.moveTo(540, 1180); ctx.quadraticCurveTo(540 + 200 * sx, 1120 - 60 * Math.sin(turn * Math.PI), 540 + 390 * sx, 1190 - 80 * Math.sin(turn * Math.PI)); ctx.lineTo(540 + 390 * sx, 1480 - 80 * Math.sin(turn * Math.PI)); ctx.quadraticCurveTo(540 + 200 * sx, 1420, 540, 1470); ctx.closePath(); }, [246, 232, 204], 0.6, { base: 1 }); }
    goldDust(ctx, t, 30, [150, 700, 780, 800], 1);
    rubric(ctx, 'Romanos 8:28', 540, 600, pop(lt, 0.2), { size: 42 });
    card(ctx, 540, 860, 920, 300, sm(lt, D * 0.15, D * 0.3));
    script(ctx, 'A los que aman a Dios,', 540, 820, 62, sm(lt, D * 0.2, D * 0.45));
    script(ctx, 'todas las cosas les ayudan a bien', 540, 905, 54, sm(lt, D * 0.45, D * 0.75), RED);
  }
  // 8 — Tu pérdida no es el final; Dios todavía está escribiendo.
  function scene8(ctx, t, lt, D) {
    const w = sm(lt, 0.1, D * 0.8);
    zoomAt(ctx, 540, 1250, lerp(1.0, 1.1, ease.inOutQuad(clamp(lt / D))), () => {
      scenery(ctx, t, 'alba', { sun: { x: 540, y: 1060, r: 150 }, sunK: sm(lt, 0, 1), k: 0.9 });
      const path = () => { ctx.beginPath(); ctx.moveTo(160, 1700); ctx.bezierCurveTo(420, 1600, 700, 1560, 560, 1420); ctx.bezierCurveTo(470, 1330, 560, 1240, 600, 1160); };
      ink(ctx, path, w, 5, '#4A2E1A');
      const px = lerp(160, 600, w), py = lerp(1700, 1160, w);
      person(ctx, Object.assign({}, NOEMI, { x: 520, y: 1330, s: 0.5, t, walk: 1, spd: 0.6, dir: 1, k: sm(lt, D * 0.3, D * 0.5) }));
      person(ctx, Object.assign({}, RUT, { x: 580, y: 1335, s: 0.5, t, walk: 1, spd: 0.6, ph: 1.4, dir: 1, k: sm(lt, D * 0.3, D * 0.5) }));
      // pluma escribiendo
      ctx.save(); ctx.translate(px + 10, py - 10); ctx.rotate(-0.7 + 0.05 * Math.sin(t * 6));
      const q = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -120, 20, -260); ctx.quadraticCurveTo(-40, -150, 0, 0); ctx.closePath(); };
      wash(ctx, q, [236, 228, 214], 0.8, { base: 1 }); ink(ctx, q, 1, 2.5); ink(ctx, () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -130, 20, -260); }, 1, 1.6); ctx.restore();
      goldDust(ctx, t, 30, [0, 600, W, 1100], 1);
    });
    rubric(ctx, 'Dios sigue escribiendo', 540, 760, pop(lt, D * 0.4), { size: 38 });
  }

  // ---------- portada ----------
  function cover(ctx) {
    const t = 0.8; paper(ctx);
    scenery(ctx, t, 'tarde', { sun: { x: 540, y: 1040, r: 150 } }); road(ctx, t); birds(ctx, t, 4, 820);
    person(ctx, Object.assign({}, NOEMI, { x: 430, y: 1600, s: 1.15, t, dir: 1, mood: 'sad', eyes: 'closed', arms: [1.4, 1.6], bend: [1.1, 1.1] }));
    person(ctx, Object.assign({}, RUT, { x: 610, y: 1600, s: 1.15, t, dir: -1, eyes: 'closed', lean: 0.06, arms: [1.5, 1.7], bend: [1.2, 1.2] }));
    goldDust(ctx, t, 20, [150, 800, 780, 700], 1);
    rubric(ctx, 'Rut 1', 540, 340, 1, { size: 40 });
    script(ctx, 'Lo perdió todo', 540, 520, 96, 1, INK, 'Lora', 700);
    script(ctx, 'y Dios no la soltó', 540, 660, 104, 1, RED);
  }

  // ---------- subtítulo arriba ----------
  function captions(ctx, t) {
    const line = S.subtitles.find((l) => t >= l.t - 0.05 && t < l.end); if (!line) return;
    const y = 390, sp = 14;
    ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    const fontOf = (w) => w.key ? '700 66px Dancing, serif' : '700 48px Lora, serif';
    const ws = line.words.map((w) => { ctx.font = fontOf(w); return ctx.measureText(w.w).width; });
    const total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    let x = (W - total) / 2;
    line.words.forEach((w, i) => { const k = clamp((t - w.t + 0.05) / 0.3); if (k > 0) { const e = ease.outBack(k); ctx.globalAlpha = clamp(k * 2); ctx.font = fontOf(w); const yy = y + (1 - e) * 22;
      ctx.strokeStyle = 'rgba(250,242,222,0.95)'; ctx.lineWidth = 12; ctx.strokeText(w.w, x, yy); ctx.fillStyle = w.key ? RED : INK; ctx.fillText(w.w, x, yy); } x += ws[i] + sp; });
    ctx.restore();
  }

  const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
  Studio.film({
    draw(ctx, t) {
      ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.setLineDash([]);
      frame(ctx, t); ctx.restore();
    },
    post: { paper: 0.5, vignette: 0.25, grain: 0.04 },
  });
  function frame(ctx, t) {
    if (t < COVER) { cover(ctx); return; }
    const i = SEG.findIndex((s, k) => t < s[1] || k === SEG.length - 1);
    const into = t - SEG[i][0], out = SEG[i][1] - t;
    paper(ctx);
    const z = 1.02 + 0.03 * (1 - ease.outCubic(clamp(into / 0.5))) * (i > 0 ? 1 : 0);
    ctx.save(); ctx.translate(540 + 6 * N(t * 0.4), 960 + 5 * N(t * 0.33 + 2)); ctx.rotate(0.003 * N(t * 0.3 + 5)); ctx.scale(z, z); ctx.translate(-540, -960);
    ctx.save(); SCENES[i](ctx, t, into, SEG[i][1] - SEG[i][0]); ctx.restore();
    ctx.restore();
    const f = Math.max(i > 0 ? 1 - clamp(into / 0.2) : 0, i < SEG.length - 1 ? 1 - clamp(out / 0.2) : 0);
    if (f > 0) { ctx.fillStyle = `rgba(243,231,205,${f})`; ctx.fillRect(0, 0, W, H); }
    if (t < COVER + 0.22) { ctx.save(); ctx.globalAlpha = 1 - (t - COVER) / 0.22; cover(ctx); ctx.restore(); }
    captions(ctx, t);
  }
})();
