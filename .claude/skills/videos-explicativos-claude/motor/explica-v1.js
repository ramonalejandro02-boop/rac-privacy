// explica.js · motor de los vídeos explicativos (videos-explicativos-claude · Viegas Estudio)
// Cada vídeo es UNA página HTML con un mundo SVG de 1080×1920 que se dibuja para cualquier instante t (window.seek(t)).
// Todo va anclado a las palabras de la voz (timeline.js → window.TIMELINE), nunca a segundos fijos:
//   const t0 = X.en('sifón')          → segundo en que empieza esa palabra (o frase: X.en('tubería del lavabo'))
//   const t1 = X.fin('sube directo')   → segundo en que termina la frase
// Piezas:
//   X.anima(el, t, { entra, dur, sale, durSale, desde:{x,y,s,r,o,blur}, curva })  entrada y salida con curva y desenfoque
//   X.traza(el, t, t0, dur, curva)      un trazo SVG que se dibuja (path, line, polyline, circle, rect)
//   X.camara(el, t, claves)             cámara: [{ t, x, y, z }] → centra (x,y) con zoom z; entre claves curva suave, siempre se mueve un poco
//   X.particulas(padre, op)             partículas deterministas por una ruta (agua, gas, olor, chispas…)
//   X.subtitulos(t)                     subtítulos palabra a palabra con la palabra clave resaltada
//   X.sonido(t, tipo)                   apunta un efecto (whoosh, pop, click…) para la mezcla
//   X.listo(montar)                     espera fuentes, monta y avisa al render
(function () {
  const W = 1080, H = 1920;
  const X = (window.X = { W, H, avisos: [], eventos: [] });
  const TL = (X.TL = window.TIMELINE || { palabras: [], dur: 10 });
  X.dur = (TL.dur || 10) + 0.8;

  // ---------- tiempo y curvas ----------
  X.limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  X.seg = (t, a, b) => X.limita((t - a) / (b - a || 1e-6));
  X.lerp = (a, b, u) => a + (b - a) * u;
  function bez(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const fx = (u) => ((ax * u + bx) * u + cx) * u, fy = (u) => ((ay * u + by) * u + cy) * u, dx = (u) => (3 * ax * u + 2 * bx) * u + cx;
    return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let u = x; for (let i = 0; i < 8; i++) { const d = dx(u); if (Math.abs(d) < 1e-6) break; u -= (fx(u) - x) / d; } return fy(X.limita(u)); };
  }
  X.C = {
    out: bez(0.16, 1, 0.3, 1),          // entrada rápida con frenada suave (la curva de la marca)
    in: bez(0.7, 0, 0.84, 0),           // salida: arranca suave y se va rápido
    inOut: bez(0.65, 0, 0.35, 1),       // cámara y desplazamientos
    suave: bez(0.33, 0, 0.2, 1),
    muelle: (u) => (u >= 1 ? 1 : 1 - Math.exp(-6.5 * u) * Math.cos(9.5 * u)),   // un rebote natural (úsalo poco)
    lineal: (u) => u,
  };
  const curva = (c) => (typeof c === 'function' ? c : X.C[c] || X.C.out);

  // ---------- anclas a la voz ----------
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
  const P = TL.palabras.map((p) => ({ ...p, k: norm(p.w) }));
  function busca(frase, n, desde) {
    const ks = String(frase).split(/\s+/).map(norm).filter(Boolean); let c = 0;
    for (let i = 0; i < P.length; i++) {
      if (P[i].s < desde - 1e-3) continue;
      let ok = true;
      for (let j = 0; j < ks.length; j++) { const p = P[i + j]; if (!p || !(p.k === ks[j] || (ks[j].length >= 4 && p.k.startsWith(ks[j])))) { ok = false; break; } }
      if (ok && ++c === n) return [i, i + ks.length - 1];
    }
    return null;
  }
  X.en = (frase, n = 1, desde = 0) => { const r = busca(frase, n, desde); if (!r) { X.avisos.push(`No encuentro «${frase}» en la voz`); return null; } return P[r[0]].s; };
  X.fin = (frase, n = 1, desde = 0) => { const r = busca(frase, n, desde); if (!r) { X.avisos.push(`No encuentro «${frase}» en la voz`); return null; } return P[r[1]].e; };
  // ancla obligatoria: si falta la palabra, el render se para con el aviso (nunca se cae un gráfico en silencio)
  X.debe = (v, que) => { if (v == null) throw new Error(`Falta el ancla de «${que}»`); return v; };

  // ---------- piezas ----------
  const tf = (el, x, y, s, r) => `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
  const prep = (el) => { if (el.__prep) return; el.__prep = 1; if (el instanceof SVGElement) { el.style.transformBox = 'fill-box'; el.style.transformOrigin = el.dataset.origen || 'center'; } };
  // entrada (y salida opcional) de un elemento. Sin «entra», está siempre. desde = cómo empieza (se va igual, invertido)
  X.anima = (el, t, o) => {
    prep(el);
    const d = Object.assign({ x: 0, y: 40, s: 1, r: 0, o: 0, blur: 14 }, o.desde || {});
    const dur = o.dur ?? 0.6, durS = o.durSale ?? 0.4;
    let u = 1;
    if (o.entra != null) u = curva(o.curva || 'out')(X.seg(t, o.entra, o.entra + dur));
    let v = 0;
    if (o.sale != null) v = curva(o.curvaSale || 'in')(X.seg(t, o.sale, o.sale + durS));
    const k = Math.min(u, 1 - v); // 1 = en su sitio
    const vis = o.entra == null || t >= o.entra;
    const x = d.x * (1 - k), y = d.y * (1 - k) * (v > 0 ? -1 : 1), s = X.lerp(d.s, 1, k), r = d.r * (1 - k);
    const op = vis ? X.lerp(d.o, 1, k) : 0, b = d.blur * (1 - k);
    el.style.opacity = op >= 0.999 ? '' : op.toFixed(3);
    el.style.transform = k >= 0.9999 && !o.mueve ? '' : tf(el, x + (o.mueve?.x || 0), y + (o.mueve?.y || 0), s, r);
    el.style.filter = b > 0.05 ? `blur(${b.toFixed(2)}px)` : '';
    return k;
  };
  // trazo que se dibuja (y opcionalmente se borra)
  X.traza = (el, t, t0, dur = 0.8, c = 'inOut', t1 = null) => {
    if (!el.__L) { el.__L = el.getTotalLength ? el.getTotalLength() : 1000; el.style.strokeDasharray = el.__L; }
    let u = t0 == null ? 1 : curva(c)(X.seg(t, t0, t0 + dur));
    if (t1 != null) u *= 1 - X.C.inOut(X.seg(t, t1, t1 + 0.5));
    el.style.strokeDashoffset = (el.__L * (1 - u)).toFixed(2);
    el.style.opacity = u <= 0.001 ? '0' : '';
    return u;
  };
  // cámara: un grupo que contiene el mundo. claves en orden de t. zoom z (1 = mundo entero de 1080×1920)
  X.camara = (el, t, claves, { deriva = 6 } = {}) => {
    let a = claves[0], b = claves[0];
    for (let i = 0; i < claves.length; i++) { if (t >= claves[i].t) { a = claves[i]; b = claves[i + 1] || claves[i]; } }
    const dur = b.dur ?? Math.min(1.1, (b.t - a.t) || 1);
    const u = b === a ? 1 : X.C.inOut(X.seg(t, b.t - dur, b.t));
    const x = X.lerp(a.x, b.x, u), y = X.lerp(a.y, b.y, u), z = X.lerp(a.z, b.z, u);
    const dx = deriva * Math.sin(t * 0.7), dy = deriva * Math.cos(t * 0.53), dz = 1 + 0.004 * Math.sin(t * 0.41);   // nunca se para del todo
    el.setAttribute('transform', `translate(${W / 2},${H / 2}) scale(${(z * dz).toFixed(5)}) translate(${(-x + dx).toFixed(2)},${(-y + dy).toFixed(2)})`);
    return { x, y, z };
  };
  // números al azar con semilla (nunca Math.random: el render pide fotogramas en cualquier orden)
  X.azar = (semilla = 1) => { let s = semilla >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  // partículas por una ruta: ruta(u) → [x, y] con u de 0 a 1. Aparecen entre t0 y t1 (con fundido) y recorren la ruta en «vuelta» s
  X.particulas = (padre, { n = 20, ruta, vuelta = 2.5, tam = [8, 18], color = '#7BD88F', op = 0.8, semilla = 3, jitter = 18, clase = '' }) => {
    const r = X.azar(semilla), NS = 'http://www.w3.org/2000/svg';
    const ps = Array.from({ length: n }, () => {
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', X.lerp(tam[0], tam[1], r())); c.setAttribute('fill', color); if (clase) c.setAttribute('class', clase);
      padre.appendChild(c); return { c, f: r(), jx: (r() - 0.5) * 2 * jitter, jy: (r() - 0.5) * 2 * jitter, w: 0.6 + r() * 0.8 };
    });
    return { dibuja(t, t0, t1, { hasta = 1 } = {}) {
      const a = X.C.suave(X.seg(t, t0, t0 + 0.6)) * (t1 == null ? 1 : 1 - X.C.suave(X.seg(t, t1, t1 + 0.6)));
      ps.forEach((p) => {
        const u = ((t - t0) / vuelta * p.w + p.f) % 1;
        const uu = u * hasta, [x, y] = ruta(uu);
        const wob = Math.sin(t * 3 + p.f * 20);
        p.c.setAttribute('cx', (x + p.jx + wob * 5).toFixed(1)); p.c.setAttribute('cy', (y + p.jy).toFixed(1));
        const fade = Math.min(1, u * 6, (1 - u) * 4);
        p.c.setAttribute('opacity', t < t0 ? 0 : (a * op * fade).toFixed(3));
      });
    } };
  };

  // ---------- subtítulos palabra a palabra ----------
  // trozos de hasta «max» palabras; se corta en puntuación o en pausas de más de 0,35 s. La palabra clave (CLAVES) va en acento.
  X.subtitulos = (cont, { max = 3, claves = [], y = 1430 } = {}) => {
    const K = new Set(claves.map(norm));
    const trozos = []; let cur = [];
    P.forEach((p, i) => {
      cur.push(p);
      const sig = P[i + 1], fin = /[.,;:!?…]$/.test(p.w) || !sig || sig.s - p.e > 0.35 || cur.length >= max;
      if (fin) { trozos.push(cur); cur = []; }
    });
    cont.style.top = y + 'px';
    const caja = document.createElement('div'); caja.className = 'subs'; cont.appendChild(caja);
    let ult = -1;
    return { dibuja(t) {
      let i = trozos.findIndex((tr, j) => t >= tr[0].s - 0.05 && t < (trozos[j + 1] ? trozos[j + 1][0].s - 0.05 : tr[tr.length - 1].e + 0.6));
      if (i !== ult) {
        ult = i; caja.innerHTML = '';
        if (i >= 0) trozos[i].forEach((p) => { const s = document.createElement('span'); s.textContent = p.w.replace(/[.,;:…]$/, ''); s.dataset.s = p.s; if (K.has(p.k)) s.className = 'clave'; caja.appendChild(s); caja.appendChild(document.createTextNode(' ')); });
      }
      caja.querySelectorAll('span').forEach((s) => {
        const u = X.C.out(X.seg(t, +s.dataset.s - 0.04, +s.dataset.s + 0.16));
        s.style.opacity = (0.0 + u).toFixed(3); s.style.transform = u >= 0.999 ? '' : `translateY(${(14 * (1 - u)).toFixed(1)}px) scale(${(0.92 + 0.08 * u).toFixed(3)})`;
      });
    } };
  };

  // ---------- sonido ----------
  // tipos: whoosh · swoosh · pop · click · notificacion · teclado · feedback · dinero (carpetas de musica/sfx)
  X.sonido = (t, tipo = 'whoosh', ganancia = 1) => { if (t != null) X.eventos.push({ t: +t.toFixed(3), tipo, ganancia }); };

  // ---------- montaje ----------
  X.listo = async (montar) => {
    try { await document.fonts.ready; } catch {}
    await new Promise((r) => setTimeout(r, 300));
    const dibuja = await montar();
    window.seek = (t) => { dibuja(t); return true; };
    window.__dur = X.dur; window.__eventos = X.eventos; window.__avisos = X.avisos;
    window.seek(0);
    if (X.avisos.length) console.warn('[explica] ' + X.avisos.join(' · '));
    // vista previa en el navegador: ?ver reproduce en bucle con la voz
    if (location.search.includes('ver')) {
      const au = new Audio('voz/voz.wav'); const t0 = performance.now(); au.play().catch(() => {});
      const loop = () => { const t = (performance.now() - t0) / 1000 % X.dur; window.seek(t); requestAnimationFrame(loop); }; loop();
    }
    window.__listo = true;
  };
})();
