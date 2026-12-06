// gta.js · kit visual «estilo GTA 6» sobre el motor de videos-explicativos-claude (X). 19-11-2026.
// Estilo PROPIO (atardecer de ciudad costera, neón, minimapa, misiones): nada de logos, mapas oficiales ni tipografías de Rockstar.
// Todo es determinista (se pinta para cualquier t: el render pide los fotogramas en cualquier orden) y va anclado a la voz con X.en().
//
//   G.cielo(svg)                          → atardecer animado: degradado, sol con franjas, mar con reflejos y palmeras con parallax
//   G.minimapa(padre, {cx, cy, r, ruta})  → minimapa circular: calles, ruta que se dibuja, marcador que late y flecha del jugador
//   G.mapa(padre, {x, y, w, h, pin})      → mapa grande genérico (costa, calles, barrios) con zoom al pin
//   G.mision(cont, {etiqueta, titulo, sub}) → tarjeta de misión (HTML)          · dibujar con X.anima
//   G.pasos(cont, [{txt, t}])             → lista de pasos que entran en su palabra y se marcan hechos
//   G.ficha(cont, {titulo, datos:[[k,v]], imagen}) → ficha de coche/arma/lugar
//   G.estrellas(cont, {n, y})             → nivel de búsqueda (estrellas que se encienden)
//   G.sello(cont, texto)                  → «¡CONSEGUIDO!» que golpea y tiembla
//   G.captura(cont, {src, y, pie})        → captura del juego (b-roll) con zoom lento (Ken Burns)
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, at = {}, padre) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (padre) padre.appendChild(e); return e; };
  const div = (cls, html, padre) => { const d = document.createElement('div'); d.className = cls; if (html != null) d.innerHTML = html; if (padre) padre.appendChild(d); return d; };
  const G = {};

  // ---------------------------------------------------------------- fondo: atardecer de costa
  G.cielo = (svg, { semilla = 7 } = {}) => {
    const defs = el('defs', {}, svg);
    const lg = el('linearGradient', { id: 'g-cielo', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [['0', '#1A0B2E'], ['.38', '#6B2FB3'], ['.62', '#FF3D8B'], ['.8', '#FF8A3D'], ['1', '#FFC14D']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, lg));
    const sg = el('linearGradient', { id: 'g-sol', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [['0', '#FFE27A'], ['1', '#FF5A8A']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, sg));
    const mg = el('linearGradient', { id: 'g-mar', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [['0', '#3A1466'], ['1', '#0B0420']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, mg));
    // franjas del sol (máscara)
    const m = el('mask', { id: 'g-franjas' }, defs); el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#fff' }, m);
    const franjas = []; for (let i = 0; i < 7; i++) franjas.push(el('rect', { x: 0, width: 1080, height: 6 + i * 3, fill: '#000' }, m));
    const g = el('g', { id: 'g-fondo' }, svg);   // svg = un <svg> propio DETRÁS de todo (en la plantilla, #fondo-svg)
    el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: 'url(#g-cielo)' }, g);
    const sol = el('circle', { cx: 540, cy: 930, r: 300, fill: 'url(#g-sol)', mask: 'url(#g-franjas)' }, g);
    const halo = el('circle', { cx: 540, cy: 930, r: 420, fill: '#FF8A3D', opacity: 0.18 }, g);
    const mar = el('rect', { x: -200, y: 1080, width: 1480, height: 1100, fill: 'url(#g-mar)' }, g);
    const reflejos = []; const az = X.azar(semilla);
    for (let i = 0; i < 26; i++) reflejos.push({ e: el('rect', { height: 4, rx: 2, fill: i % 3 ? '#FF8AB8' : '#FFC14D', opacity: 0.5 }, g), y: 1100 + i * 30 + az() * 12, w: 80 + az() * 260, f: az() * 6 });
    // palmeras (siluetas propias), dos capas con parallax
    const palma = (x, y, s, padre) => { const p = el('g', { transform: `translate(${x} ${y}) scale(${s})`, fill: '#14061F' }, padre);
      el('path', { d: 'M-8 0 C-4 -180 6 -320 26 -470 L40 -468 C20 -320 12 -180 10 0 Z' }, p);
      [[-30, -470, -200, -430], [40, -470, 220, -420], [30, -480, 120, -600], [20, -476, -110, -590], [36, -472, 240, -520], [26, -474, -230, -520]].forEach(([x1, y1, x2, y2]) =>
        el('path', { d: `M${x1 + 6} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 60} ${x2} ${y2} Q${(x1 + x2) / 2 + 10} ${Math.min(y1, y2) - 30} ${x1 + 14} ${y1 + 8} Z` }, p));
      return p; };
    const lejos = el('g', { opacity: 0.75 }, g), cerca = el('g', {}, g);
    palma(140, 1110, 0.8, lejos); palma(960, 1120, 0.7, lejos); palma(70, 1300, 1.35, cerca); palma(1030, 1350, 1.5, cerca);
    // horizonte de ciudad (bloques genéricos)
    const ciudad = el('g', { fill: '#2A0E45', opacity: 0.9 }, g);
    for (let i = 0, x = 180; x < 900; i++) { const w = 30 + az() * 50, h = 60 + az() * 210; el('rect', { x, y: 1082 - h, width: w, height: h }, ciudad); x += w + 6 + az() * 10; }
    return { dibuja(t) {
      const sube = 6 * Math.sin(t * 0.35);
      sol.setAttribute('cy', (930 + sube).toFixed(1)); halo.setAttribute('cy', (930 + sube).toFixed(1)); halo.setAttribute('opacity', (0.16 + 0.05 * Math.sin(t * 1.3)).toFixed(3));
      franjas.forEach((r, i) => r.setAttribute('y', (940 + i * 34 + ((t * 18) % 34)).toFixed(1)));
      reflejos.forEach((r) => { const w = r.w * (0.75 + 0.25 * Math.sin(t * 1.6 + r.f)); r.e.setAttribute('x', (540 - w / 2 + 40 * Math.sin(t * 0.7 + r.f)).toFixed(1)); r.e.setAttribute('y', r.y.toFixed(1)); r.e.setAttribute('width', w.toFixed(1)); });
      lejos.setAttribute('transform', `translate(${(6 * Math.sin(t * 0.3)).toFixed(2)} 0)`); cerca.setAttribute('transform', `translate(${(14 * Math.sin(t * 0.3)).toFixed(2)} 0)`);
      g.setAttribute('transform', `translate(0 ${(-4 * Math.sin(t * 0.25)).toFixed(2)})`);
    } };
  };

  // ---------------------------------------------------------------- calles genéricas (rejilla torcida + avenidas + costa)
  const calles = (g, { w, h, semilla = 3 }) => {
    const az = X.azar(semilla);
    el('rect', { x: 0, y: 0, width: w, height: h, fill: '#1E0F33' }, g);
    el('path', { d: `M${w * 0.62} 0 C${w * 0.7} ${h * 0.3} ${w * 0.58} ${h * 0.6} ${w * 0.75} ${h} L${w} ${h} L${w} 0 Z`, fill: '#123A5E' }, g); // mar
    for (let i = 0; i < 14; i++) { const x = (i / 14) * w * 0.7 + az() * 14; el('path', { d: `M${x} 0 L${x + 30 * (az() - 0.5)} ${h}`, stroke: '#3B2258', 'stroke-width': 6, fill: 'none' }, g); }
    for (let i = 0; i < 18; i++) { const y = (i / 18) * h + az() * 12; el('path', { d: `M0 ${y} L${w * 0.66} ${y + 26 * (az() - 0.5)}`, stroke: '#3B2258', 'stroke-width': 6, fill: 'none' }, g); }
    el('path', { d: `M0 ${h * 0.55} C${w * 0.25} ${h * 0.5} ${w * 0.4} ${h * 0.62} ${w * 0.66} ${h * 0.4}`, stroke: '#7A4BB0', 'stroke-width': 12, fill: 'none' }, g); // autopista
    for (let i = 0; i < 9; i++) el('rect', { x: az() * w * 0.6, y: az() * h, width: 40 + az() * 80, height: 30 + az() * 60, rx: 6, fill: '#2C1648' }, g); // manzanas
    for (let i = 0; i < 5; i++) el('circle', { cx: az() * w * 0.6, cy: az() * h, r: 18 + az() * 30, fill: '#1F4D2E', opacity: 0.8 }, g); // parques
  };

  // ---------------------------------------------------------------- minimapa circular con ruta
  G.minimapa = (padre, { cx = 540, cy = 1050, r = 300, ruta = [[0.2, 0.8], [0.35, 0.55], [0.5, 0.5], [0.62, 0.3]], semilla = 3 } = {}) => {
    const g = el('g', {}, padre);
    const id = 'g-mm' + Math.round(cx + cy + r);
    const cp = el('clipPath', { id }, g); el('circle', { cx, cy, r }, cp);
    const W = r * 2.6, H = r * 2.6;
    const mundo = el('g', { 'clip-path': `url(#${id})` }, g);
    const plano = el('g', {}, mundo); calles(plano, { w: W, h: H, semilla });
    const pts = ruta.map(([u, v]) => [u * W, v * H]);
    const d = 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L');
    el('path', { d, stroke: '#0B0420', 'stroke-width': 26, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.6 }, plano);
    const linea = el('path', { d, stroke: '#FFC14D', 'stroke-width': 16, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, plano);
    const meta = pts[pts.length - 1];
    const pulso = el('circle', { cx: meta[0], cy: meta[1], r: 30, fill: 'none', stroke: '#FF3D8B', 'stroke-width': 6 }, plano);
    el('circle', { cx: meta[0], cy: meta[1], r: 22, fill: '#FF3D8B', stroke: '#fff', 'stroke-width': 5 }, plano);
    const flecha = el('path', { d: 'M0 -26 L18 18 L0 8 L-18 18 Z', fill: '#fff', stroke: '#0B0420', 'stroke-width': 4 }, mundo);
    el('circle', { cx, cy, r, fill: 'none', stroke: '#fff', 'stroke-width': 10, opacity: 0.9 }, g);
    el('circle', { cx, cy, r: r + 14, fill: 'none', stroke: '#FF3D8B', 'stroke-width': 4, opacity: 0.6 }, g);
    const L = linea.getTotalLength(); linea.style.strokeDasharray = L;
    const enRuta = (u) => linea.getPointAtLength(L * X.limita(u));
    return { g, dibuja(t, t0 = 0, dur = 3) {
      const u = X.C.inOut(X.seg(t, t0, t0 + dur));
      linea.style.strokeDashoffset = (L * (1 - u)).toFixed(1);
      const p = enRuta(u), q = enRuta(Math.min(1, u + 0.01));
      const ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + 90;
      // el mapa se mueve para que el jugador quede en el centro (como un minimapa de verdad)
      plano.setAttribute('transform', `translate(${(cx - p.x).toFixed(1)} ${(cy - p.y).toFixed(1)})`);
      flecha.setAttribute('transform', `translate(${cx} ${cy}) rotate(${ang.toFixed(1)})`);
      const k = (t * 1.6) % 1; pulso.setAttribute('r', (26 + 40 * k).toFixed(1)); pulso.setAttribute('opacity', (1 - k).toFixed(2));
    } };
  };

  // ---------------------------------------------------------------- mapa grande con zoom al pin
  G.mapa = (padre, { x = 60, y = 520, w = 960, h = 960, pin = [0.42, 0.46], etiqueta = 'AQUÍ', semilla = 5 } = {}) => {
    const g = el('g', {}, padre); const id = 'g-mp' + Math.round(x + y + w);
    const cp = el('clipPath', { id }, g); el('rect', { x, y, width: w, height: h, rx: 36 }, cp);
    const dentro = el('g', { 'clip-path': `url(#${id})` }, g);
    const plano = el('g', {}, dentro); calles(plano, { w, h, semilla });
    const px = pin[0] * w, py = pin[1] * h;
    const pinG = el('g', {}, plano);
    el('path', { d: 'M0 0 C-30 -40 -30 -80 0 -92 C30 -80 30 -40 0 0 Z', fill: '#FF3D8B', stroke: '#fff', 'stroke-width': 6 }, pinG);
    el('circle', { cx: 0, cy: -60, r: 12, fill: '#fff' }, pinG);
    const eti = el('text', { x: 0, y: -116, 'text-anchor': 'middle', 'font-family': 'Bebas', 'font-size': 52, fill: '#FFC14D', 'letter-spacing': 3 }, pinG); eti.textContent = etiqueta;
    el('rect', { x, y, width: w, height: h, rx: 36, fill: 'none', stroke: '#fff', 'stroke-width': 6, opacity: 0.85 }, g);
    return { g, dibuja(t, tZoom = 1, tPin = 1.2) {
      const z = 1 + 1.4 * X.C.inOut(X.seg(t, tZoom, tZoom + 1.4));
      plano.setAttribute('transform', `translate(${(x + w / 2 - px * z).toFixed(1)} ${(y + h / 2 - py * z).toFixed(1)}) scale(${z.toFixed(3)}) translate(0 0)`);
      const k = X.C.blando(X.seg(t, tPin, tPin + 0.6));
      pinG.setAttribute('transform', `translate(${px} ${py - 120 * (1 - k)}) scale(${(1 / z * (0.6 + 0.4 * k)).toFixed(3)})`); pinG.style.opacity = t < tPin ? 0 : 1;
    } };
  };

  // ---------------------------------------------------------------- tarjetas HTML
  G.mision = (cont, { etiqueta = 'NUEVA MISIÓN', titulo = '', sub = '', y = 260 } = {}) => {
    const d = div('g-mision', `<div class="et">${etiqueta}</div><div class="ti">${titulo}</div>${sub ? `<div class="su">${sub}</div>` : ''}`, cont);
    d.style.top = y + 'px'; return d;
  };
  G.pasos = (cont, items, { y = 560 } = {}) => {
    const caja = div('g-pasos', '', cont); caja.style.top = y + 'px';
    const filas = items.map((it, i) => ({ it, e: div('g-paso', `<div class="n">${it.num ?? i + 1}</div><div class="x">${it.txt}</div>`, caja) }));
    return { caja, dibuja(t, sale = null) {
      filas.forEach(({ it, e }, i) => {
        X.anima(e, t, { entra: it.t, dur: 0.55, sale, desde: { x: -80, y: 0, blur: 14, s: 0.96 } });
        const hecho = it.hecho != null ? t >= it.hecho : (filas[i + 1] ? t >= filas[i + 1].it.t : false);
        e.classList.toggle('hecho', hecho);
      });
    } };
  };
  G.ficha = (cont, { titulo, datos = [], imagen = '', y = 520 } = {}) => {
    const d = div('g-ficha', `<div class="ti">${titulo}</div><div class="fi">${datos.map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join('')}</div>${imagen ? `<img src="${imagen}">` : ''}`, cont);
    d.style.top = y + 'px'; return d;
  };
  G.estrellas = (cont, { n = 5, y = 150 } = {}) => {
    const c = div('g-estrellas', '', cont); c.style.top = y + 'px';
    const S = []; for (let i = 0; i < 5; i++) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '-12 -12 24 24'); c.appendChild(s);
      el('path', { d: 'M0 -10 L2.9 -3.1 L10 -3.1 L4.3 1.5 L6.5 8.6 L0 4.4 L-6.5 8.6 L-4.3 1.5 L-10 -3.1 L-2.9 -3.1 Z', fill: '#2A0E45', stroke: '#fff', 'stroke-width': 1.4 }, s); S.push(s); }
    return { c, dibuja(t, t0, cada = 0.25) {
      S.forEach((s, i) => { const on = i < n && t >= t0 + i * cada; const p = s.firstChild; p.setAttribute('fill', on ? '#FFC14D' : '#2A0E45');
        const k = on ? X.C.blando(X.seg(t, t0 + i * cada, t0 + i * cada + 0.4)) : 0; s.style.transform = on ? `scale(${(0.6 + 0.4 * k).toFixed(3)})` : ''; s.style.filter = on ? 'drop-shadow(0 0 10px rgba(255,193,77,.8))' : ''; });
    } };
  };
  G.sello = (cont, texto = '¡CONSEGUIDO!') => { const d = div('g-sello', texto, cont); d.style.opacity = 0; return { d, dibuja(t, t0, sale = null) {
    if (t < t0 || (sale != null && t > sale + 0.4)) { d.style.opacity = 0; return; }
    const k = X.C.firme(X.seg(t, t0, t0 + 0.35)), tiembla = t - t0 < 0.5 ? 10 * (1 - (t - t0) / 0.5) * Math.sin((t - t0) * 70) : 0;
    const v = sale != null ? X.C.in(X.seg(t, sale, sale + 0.4)) : 0;
    d.style.opacity = (Math.min(1, k * 2) * (1 - v)).toFixed(3);
    d.style.transform = `translate(calc(-50% + ${tiembla.toFixed(1)}px), -50%) rotate(-8deg) scale(${(2.2 - 1.2 * k).toFixed(3)})`;
  } }; };
  G.captura = (cont, { src, y = 560, pie = '', zoom = [1.0, 1.12] } = {}) => {
    const d = div('g-captura', `<img src="${src}">${pie ? `<div class="pie">${pie}</div>` : ''}`, cont); d.style.top = y + 'px';
    const im = d.querySelector('img');
    return { d, dibuja(t, t0, t1) { const u = X.seg(t, t0, t1 || t0 + 6); im.style.transform = `scale(${X.lerp(zoom[0], zoom[1], u).toFixed(4)}) translate(${(-12 * u).toFixed(2)}px, ${(-6 * u).toFixed(2)}px)`; } };
  };

  // ---------------------------------------------------------------- planos: imágenes realistas a pantalla completa (20-11-2026)
  // Cada plano entra en su palabra (t) y dura hasta el siguiente: zoom lento (Ken Burns) hacia su foco, entrada con
  // zoom y desenfoque de movimiento, y un pin opcional con etiqueta (mapas aéreos). Imágenes PROPIAS (Codex), nunca del juego.
  //   const pl = G.planos(div, [{ src, t, zoom: [1.04, 1.16], foco: [0.5, 0.5], pan: [0, -30], pin: [0.4, 0.55, 'VESPUCCI ISLAND'] }, …], { fin });
  //   await pl.listo;  …  pl.dibuja(t)      · { hasta: t } → el plano se funde y deja ver la animación de debajo
  G.planos = (cont, lista, { fin = null } = {}) => {
    const ps = lista.map((p, i) => {
      const esVideo = /\.(mp4|webm|mov)$/i.test(p.src);   // 20-11: clips de gameplay (src: «gameplay/x.mp4», desde: segundo del clip)
      const d = div('g-plano', `${esVideo ? `<video src="${p.src}" muted playsinline preload="auto"></video>` : `<img src="${p.src}" alt="">`}${p.pin ? `<div class="g-pin"><i></i><span>${p.pin[2] || ''}</span></div>` : ''}${p.credito ? `<div class="g-credito">${p.credito}</div>` : ''}`, cont);
      const im = d.querySelector('img,video'), pin = d.querySelector('.g-pin');
      if (p.tilt) d.classList.add('con-tilt');
      const f = p.foco || [0.5, 0.5]; im.style.transformOrigin = `${f[0] * 100}% ${f[1] * 100}%`;
      if (pin) { pin.style.left = p.pin[0] * 100 + '%'; pin.style.top = p.pin[1] * 100 + '%'; }
      d.style.zIndex = 1 + i;
      return { ...p, d, im, pin, esVideo };
    });
    cont.insertAdjacentHTML('beforeend', '<div class="g-velo"></div>');
    const listo = Promise.all(ps.map((p) => p.esVideo ? new Promise((ok) => { if (p.im.readyState >= 2) return ok(); p.im.addEventListener('loadeddata', ok, { once: true }); p.im.addEventListener('error', ok, { once: true }); setTimeout(ok, 10000); p.im.load(); }) : p.im.decode().catch(() => {})));
    return { listo, dibuja(t) {
      ps.forEach((p, i) => {
        // 21-11: «hasta» = el plano se va solo (fundido de 0,35 s) y deja ver lo dibujado debajo (mezcla animación + gameplay)
        const t0 = p.t, t1 = p.hasta != null ? p.hasta : (i + 1 < ps.length ? ps[i + 1].t : (fin ?? X.dur));
        // visible desde su entrada hasta que el siguiente ya ha tapado (0,4 s de solape)
        if (t < t0 - 0.01 || t > t1 + (p.hasta != null ? 0.36 : 0.45)) { p.d.style.visibility = 'hidden'; return; }
        p.d.style.visibility = 'visible';
        const k = i === 0 && t0 <= 0.05 ? 1 : X.C.suave(X.seg(t, t0, t0 + 0.38));
        const u = X.seg(t, t0, t1 + 0.4), z = p.zoom || [1.04, 1.16], pan = p.pan || [0, 0];
        const s = X.lerp(z[0], z[1], u) * (1 + 0.14 * (1 - k));
        const tilt = p.tilt ? `perspective(1600px) rotateX(${(p.tilt * X.C.suave(X.seg(t, t0 + 0.2, t0 + 1.6))).toFixed(2)}deg) ` : '';   // 2.5D: el mapa se inclina
        p.im.style.transform = `${tilt}translate(${(pan[0] * u).toFixed(1)}px, ${(pan[1] * u).toFixed(1)}px) scale(${s.toFixed(4)})`;
        if (p.esVideo) {   // el clip va a su segundo exacto y el render espera a que llegue
          const dur = p.im.duration || 0, obj = Math.max(0, Math.min(dur ? dur - 0.04 : 1e9, (p.desde || 0) + (t - t0) * (p.vel || 1)));
          if (Math.abs(p.im.currentTime - obj) > 0.002) { (window.__esperas ||= []).push(new Promise((ok) => { const fin = () => { p.im.removeEventListener('seeked', fin); requestAnimationFrame(() => ok()); }; p.im.addEventListener('seeked', fin); setTimeout(fin, 3000); })); p.im.currentTime = obj; }
        }
        p.d.style.opacity = (k * (p.hasta != null ? 1 - X.C.suave(X.seg(t, t1, t1 + 0.35)) : 1)).toFixed(3);
        p.d.style.filter = k < 1 ? `blur(${(16 * (1 - k)).toFixed(1)}px) brightness(${(1 + 0.5 * (1 - k)).toFixed(2)})` : '';
        if (p.pin) { const kp = X.C.blando(X.seg(t, t0 + 0.35, t0 + 0.85)); p.pin.style.opacity = Math.min(1, kp * 1.5).toFixed(3);
          p.pin.style.transform = `translate(-50%, -100%) scale(${(0.4 + 0.6 * kp).toFixed(3)})`;
          p.pin.querySelector('i').style.boxShadow = `0 0 0 ${(14 + 10 * Math.sin(t * 6)).toFixed(1)}px rgba(255,61,139,.28)`; }
      });
    } };
  };

  // ---------------------------------------------------------------- cierre: TU cuenta (logo + nombre) y, si quieres, «Comenta X»
  // La marca se pone con clips-de-directos/scripts/marca.py (queda en kit/marca/marca.json). Va en la última frase de la voz.
  G.cta = (cont, { nombre = '', logo = 'kit/marca/logo.png', y = 440, palabra = '', texto = '' } = {}) => {
    const d = div('g-cta', `<div class="velo"></div><div class="caja">${logo ? `<img src="${logo}" alt="">` : ''}<div class="nom">${nombre}</div>`
      + (palabra ? `<div class="comenta">COMENTA &quot;${palabra.toUpperCase()}&quot;</div>${texto ? `<div class="promete">${texto}</div>` : ''}` : '') + `</div>`, cont);
    const caja = d.querySelector('.caja'), im = d.querySelector('img') || { style: {} }; caja.style.top = y + 'px'; d.style.opacity = 0;
    return { d, dibuja(t, t0) {
      if (t < t0 - 0.3) { d.style.opacity = 0; return; }
      const kv = X.C.suave(X.seg(t, t0 - 0.3, t0 + 0.2)), k = X.C.blando(X.seg(t, t0 - 0.2, t0 + 0.7));
      d.style.opacity = kv.toFixed(3);
      caja.style.transform = `translateY(${(50 * (1 - k)).toFixed(1)}px) scale(${(0.7 + 0.3 * k).toFixed(4)})`;
      caja.style.filter = `blur(${(20 * (1 - Math.min(1, k * 1.4))).toFixed(1)}px)`;
      im.style.transform = `rotate(${(-10 * (1 - k) + 1.5 * Math.sin(t * 1.6)).toFixed(2)}deg)`;
    } };
  };

  window.G = G;
})();
