import React from 'react';
import {AbsoluteFill, Audio, staticFile, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

const C = {
  paper: '#F3EFE6', ink: '#0F1E35', blue: '#0A6FD6', cyan: '#33B9E6', sun: '#F0A830', mute: '#7A8494', line: '#D9D3C6',
};
const SERIF = 'Caladea, "Liberation Serif", serif';
const SANS = '"Inter Display", Inter, sans-serif';
const MONO = '"JetBrains Mono", monospace';
const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const fade = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

/* ---------- piezas comunes ---------- */
const Words: React.FC<{text: string; start: number; size: number; color?: string; gap?: number; font?: string; weight?: number; italicIdx?: number[]; hi?: number[]}> = ({text, start, size, color = C.ink, gap = 3, font = SERIF, weight = 700, hi = []}) => {
  const f = useCurrentFrame();
  return (
    <div style={{fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.08, color, display: 'flex', flexWrap: 'wrap', columnGap: size * 0.25}}>
      {text.split(' ').map((w, i) => {
        const p = fade(f, start + i * gap, start + i * gap + 12);
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.12}}>
            <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 110}%)`, color: hi.includes(i) ? C.blue : color}}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

const Source: React.FC<{text: string; delay?: number}> = ({text, delay = 20}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 90, right: 90, bottom: 150, fontFamily: MONO, fontSize: 24, color: C.mute, opacity: fade(f, delay, delay + 15)}}>{text}</div>;
};

const SceneOut: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 8, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  return <AbsoluteFill style={{transform: `translateY(${-o * 120}px)`, opacity: 1 - o}}>{children}</AbsoluteFill>;
};

const fmt = (n: number) => n.toLocaleString('en-US');

/* ---------- 1. gancho ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const bar = fade(f, 50, 75);
  return (
    <AbsoluteFill style={{padding: '0 90px', justifyContent: 'center'}}>
      <div style={{fontFamily: MONO, fontSize: 30, color: C.blue, letterSpacing: 4, marginBottom: 40, opacity: fade(f, 0, 10)}}>PREGUNTA DEL DÍA</div>
      <Words text="¿Cuánto dinero mandan los hondureños que viven afuera?" start={4} size={112} hi={[4]} />
      <div style={{height: 10, width: 300 * bar, background: C.sun, marginTop: 50}} />
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 48, color: C.mute, marginTop: 30, opacity: fade(f, 60, 75)}}>Adiviná antes de que salga el número.</div>
    </AbsoluteFill>
  );
};

/* ---------- 2. número grande ---------- */
const BigNumber: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = interpolate(f, [8, 70], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const n = Math.round(12212 * k);
  const pop = spring({frame: f - 72, fps, config: {damping: 12}});
  return (
    <AbsoluteFill style={{padding: '0 90px', justifyContent: 'center'}}>
      <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 46, color: C.mute, opacity: fade(f, 0, 10)}}>En 2025 entraron a Honduras</div>
      <div style={{position: 'relative', marginTop: 30}}>
        <div style={{height: 12, width: 900 * k, background: C.cyan, borderRadius: 6, marginBottom: 30}} />
        <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 250, color: C.ink, letterSpacing: -8, lineHeight: 1}}>
          <span style={{fontSize: 140, verticalAlign: 'top', color: C.blue}}>$</span>{fmt(n)}
        </div>
        <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 96, color: C.ink, marginTop: 10}}>millones de dólares</div>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 52, color: C.mute, marginTop: 14}}>en remesas</div>
      </div>
      <div style={{marginTop: 90, alignSelf: 'flex-start', transform: `scale(${pop})`, transformOrigin: 'left center', background: C.sun, color: C.ink, fontFamily: SANS, fontWeight: 900, fontSize: 64, padding: '18px 36px', borderRadius: 16}}>
        +25% que en 2024
      </div>
      <Source text="Fuente: Banco Central de Honduras (BCH), ene 2026. Cifra preliminar." delay={60} />
    </AbsoluteFill>
  );
};

/* ---------- 3. barras 2020–2025 ---------- */
const DATA = [[2020, 5.7], [2021, 7.4], [2022, 8.7], [2023, 9.2], [2024, 9.7], [2025, 12.2]] as const;
const Bars: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const maxH = 780, max = 12.2, bw = 110, gap = 34, x0 = 20, base = 1150;
  const pts = DATA.map(([, v], i) => [x0 + i * (bw + gap) + bw / 2, base - (v / max) * maxH] as const);
  const lineP = fade(f, 55, 105);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  return (
    <AbsoluteFill style={{padding: '0 90px'}}>
      <div style={{marginTop: 230}}><Words text="Más del doble en cinco años" start={0} size={104} hi={[2]} /></div>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, color: C.mute, marginTop: 10, opacity: fade(f, 12, 24)}}>Remesas por año, en miles de millones de US$</div>
      <svg width={900} height={1300} style={{position: 'absolute', left: 90, top: 300}}>
        <line x1={0} x2={900} y1={base} y2={base} stroke={C.ink} strokeWidth={3} />
        {DATA.map(([y, v], i) => {
          const g = spring({frame: f - 14 - i * 7, fps, config: {damping: 16, mass: 0.8}});
          const h = (v / max) * maxH * g, x = x0 + i * (bw + gap), last = i === DATA.length - 1;
          return (
            <g key={y}>
              <rect x={x} y={base - h} width={bw} height={h} rx={10} fill={last ? C.blue : C.cyan} opacity={last ? 1 : 0.55 + i * 0.07} />
              <text x={x + bw / 2} y={base - h - 30} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={last ? 54 : 40} fill={C.ink} opacity={g}>{v.toFixed(1)}</text>
              <text x={x + bw / 2} y={base + 56} textAnchor="middle" fontFamily={MONO} fontSize={32} fill={C.mute}>{y}</text>
            </g>
          );
        })}
        <path d={path} fill="none" stroke={C.sun} strokeWidth={6} strokeDasharray="1400" strokeDashoffset={1400 * (1 - lineP)} strokeLinecap="round" />
      </svg>
      <Source text="Fuente: BCH, vía La Prensa y El Heraldo. Cifras redondeadas; el BCH revisa sus series." delay={40} />
    </AbsoluteFill>
  );
};

/* ---------- 4. 1 de cada 3 (waffle) ---------- */
const Person: React.FC<{x: number; y: number; on: boolean; p: number}> = ({x, y, on, p}) => (
  <g transform={`translate(${x},${y}) scale(${0.6 + 0.4 * p})`} opacity={0.25 + 0.75 * p}>
    <circle cx={0} cy={-22} r={14} fill={on ? C.blue : C.line} />
    <path d="M-20,20 Q-20,-4 0,-4 Q20,-4 20,20 Z" fill={on ? C.blue : C.line} />
  </g>
);
const Waffle: React.FC = () => {
  const f = useCurrentFrame();
  const cols = 10, rows = 10, cell = 86, ON = 31;
  const order = Array.from({length: 100}, (_, i) => i);
  const count = Math.round(interpolate(f, [30, 85], [0, ON], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill style={{padding: '0 90px'}}>
      <div style={{marginTop: 220}}><Words text="Casi 1 de cada 3 hondureños recibe remesas" start={0} size={96} hi={[1, 2, 3, 4]} /></div>
      <svg width={900} height={900} style={{position: 'absolute', left: 90, top: 640}}>
        {order.map((i) => {
          const r = Math.floor(i / cols), c = i % cols;
          const p = fade(f, 8 + (r + c) * 1.2, 20 + (r + c) * 1.2);
          return <Person key={i} x={c * cell + 46} y={r * cell + 60} on={i < count} p={p} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 90, top: 1560, fontFamily: SANS, fontWeight: 800, fontSize: 56, color: C.ink, opacity: fade(f, 70, 85)}}>
        ≈ 3.06 millones de personas en 2025
      </div>
      <Source text="Fuente: BCH vía El Heraldo (8 jul 2026). Proporción calculada sobre ~10 millones de habitantes." delay={60} />
    </AbsoluteFill>
  );
};

/* ---------- 5. ¿en qué se usa? (dona) ---------- */
const Donut: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [12, 60], [0, 0.869], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const R = 300, L = 2 * Math.PI * R;
  const items = ['Salud', 'Educación', 'Gastos del hogar'];
  return (
    <AbsoluteFill style={{padding: '0 90px'}}>
      <div style={{marginTop: 220}}><Words text="¿En qué se usa ese dinero?" start={0} size={104} /></div>
      <svg width={900} height={760} style={{position: 'absolute', left: 90, top: 520}}>
        <circle cx={450} cy={380} r={R} fill="none" stroke={C.line} strokeWidth={90} />
        <circle cx={450} cy={380} r={R} fill="none" stroke={C.blue} strokeWidth={90} strokeDasharray={`${p * L} ${L}`} transform="rotate(-90 450 380)" />
        <text x={450} y={400} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={128} fill={C.ink}>{(p * 100).toFixed(1)}%</text>
        <text x={450} y={470} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={40} fill={C.mute}>gastos del día a día</text>
      </svg>
      <div style={{position: 'absolute', top: 1340, left: 90, right: 90, display: 'flex', flexWrap: 'wrap', gap: 20}}>
        {items.map((it, i) => (
          <div key={it} style={{opacity: fade(f, 60 + i * 5, 72 + i * 5), transform: `translateY(${(1 - fade(f, 60 + i * 5, 72 + i * 5)) * 30}px)`, border: `3px solid ${C.ink}`, borderRadius: 60, padding: '14px 34px', fontFamily: SANS, fontWeight: 700, fontSize: 44, color: C.ink}}>{it}</div>
        ))}
      </div>
      <Source text="Fuente: BCH vía El Heraldo (8 jul 2026). Consumo, salud, educación y otros gastos básicos." delay={70} />
    </AbsoluteFill>
  );
};

/* ---------- 6. cierre ---------- */
const Close: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f - 70, fps, config: {damping: 14}});
  return (
    <AbsoluteFill style={{background: C.ink, padding: '0 90px', justifyContent: 'center'}}>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 48, color: C.cyan, opacity: fade(f, 0, 12)}}>Las remesas sostienen a millones de familias.</div>
      <div style={{marginTop: 40}}><Words text="Pero detrás de cada envío hay alguien que se tuvo que ir." start={10} size={96} color={C.paper} gap={3} /></div>
      <div style={{marginTop: 70, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 70, color: C.sun, opacity: fade(f, 50, 65)}}>¿Qué haría falta para quedarse?</div>
      <div style={{marginTop: 80, alignSelf: 'flex-start', transform: `scale(${pop})`, transformOrigin: 'left center', border: `3px solid ${C.paper}`, color: C.paper, borderRadius: 60, padding: '16px 36px', fontFamily: SANS, fontWeight: 700, fontSize: 42}}>
        Contanos en los comentarios 👇
      </div>
    </AbsoluteFill>
  );
};

/* ---------- marco persistente ---------- */
const Frame: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const dark = f >= s(26.5);
  const col = dark ? C.paper : C.ink;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: 0, left: 0, height: 10, width: `${(f / durationInFrames) * 100}%`, background: C.sun}} />
      <div style={{position: 'absolute', top: 90, left: 90, display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{display: 'flex', gap: 5, alignItems: 'flex-end'}}>{[18, 30, 42].map((h) => <div key={h} style={{width: 10, height: h, background: C.blue}} />)}</div>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 30, color: col, letterSpacing: 3}}>HONDURAS EN DATOS</div>
      </div>
      <div style={{position: 'absolute', top: 96, right: 90, fontFamily: MONO, fontSize: 26, color: dark ? C.cyan : C.mute}}>#Remesas</div>
    </AbsoluteFill>
  );
};

const SCENES: [number, number, React.FC][] = [
  [0, 4, Hook], [4, 10, BigNumber], [10, 16.5, Bars], [16.5, 21.5, Waffle], [21.5, 26.5, Donut], [26.5, 32, Close],
];

export const Remesas: React.FC = () => (
  <AbsoluteFill style={{background: C.paper}}>
    {SCENES.map(([a, b, Comp], i) => (
      <Sequence key={i} from={s(a)} durationInFrames={s(b - a)}>
        {i < SCENES.length - 1 ? <SceneOut dur={s(b - a)}><Comp /></SceneOut> : <Comp />}
      </Sequence>
    ))}
    <Frame />
    <Audio src={staticFile('audio.wav')} />
  </AbsoluteFill>
);
