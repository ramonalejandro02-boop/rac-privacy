import React from "react";
import QRD from "./qr.json";

// ---------- paleta "escáner" ----------
export const BG = "#050807";
export const G = "#1CF58A"; // verde láser
export const WH = "#F2F5F3";
export const RD = "#FF3B5C";
export const AM = "#FFC53D";
export const MUTED = "#7E8A85";

export const QR = QRD as unknown as { n: number; m: number[][]; tear: number[][]; logo: number };
export const N = QR.n;
export const hash = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
export const isFinder = (x: number, y: number) =>
  (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7);

type QRProps = {
  id: string;
  size: number;
  reveal?: number; // 0..1 aparición módulo a módulo
  tearOff?: { dx: number; dy: number; rot: number; op: number } | null; // trozo arrancado (null = en su sitio)
  hideTear?: boolean; // el trozo ya no está
  finderHi?: number; // 0..1 atenúa todo menos los localizadores
  color?: (x: number, y: number, on: boolean) => string | null; // color por módulo (null = normal)
  logo?: number; // 0..1
  rebuild?: number; // 0..1 los módulos arrancados vuelven en verde
};

/** QR real (nivel H). Dibuja en coordenadas locales 0..size, con zona blanca alrededor */
export const QRCode: React.FC<QRProps> = ({ id, size, reveal = 1, tearOff = null, hideTear = false, finderHi = 0, color, logo = 0, rebuild = 0 }) => {
  const c = size / N, pad = c * 1.6;
  const L = QR.logo, la = (N - L) / 2;
  const gone = hideTear || rebuild > 0 || !!tearOff;
  const dark: React.ReactNode[] = [], tornDark: React.ReactNode[] = [], tornPaper: React.ReactNode[] = [], holes: React.ReactNode[] = [], rb: React.ReactNode[] = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const on = QR.m[y][x] === 1, i = y * N + x, t = QR.tear[y][x] === 1;
    const ext = t && (x === N - 1 || QR.tear[y][x + 1] === 1) && x === N - 1 ? pad : 0; // llega al borde
    if (t) {
      holes.push(<rect key={i} x={x * c} y={y * c} width={c + 0.8 + ext} height={c + 0.8} fill="#000" />);
      tornPaper.push(<rect key={i} x={x * c} y={y * c} width={c + 0.8 + ext} height={c + 0.8} fill={WH} />);
    }
    if (logo > 0.5 && x >= la && x < la + L && y >= la && y < la + L) continue;
    const rv = Math.max(0, Math.min(1, (reveal - hash(i) * 0.8) / 0.2));
    if (rv <= 0) continue;
    const cc = color?.(x, y, on);
    const fill = cc ?? (on ? BG : null);
    if (!fill) continue;
    const dim = finderHi > 0 && !isFinder(x, y) ? 1 - finderHi * 0.8 : 1;
    const r = <rect key={i} x={x * c} y={y * c} width={c + 0.6} height={c + 0.6} fill={fill} opacity={rv * dim} />;
    if (t) {
      if (rebuild > 0 && on) {
        const k = Math.max(0, Math.min(1, (rebuild - hash(i + 7) * 0.7) / 0.3));
        if (k > 0) rb.push(<rect key={i} x={x * c + (c * (1 - k)) / 2} y={y * c + (c * (1 - k)) / 2} width={c * k + 0.6} height={c * k + 0.6} fill={G} style={{ filter: `drop-shadow(0 0 6px ${G})` }} />);
      }
      tornDark.push(r);
    } else dark.push(r);
  }
  const paperOp = Math.min(1, reveal * 3);
  return (
    <g>
      <defs>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={-pad - 10} y={-pad - 10} width={size + pad * 2 + 20} height={size + pad * 2 + 20}>
          <rect x={-pad} y={-pad} width={size + pad * 2} height={size + pad * 2} fill="#fff" />
          {gone && holes}
        </mask>
      </defs>
      <rect x={-pad} y={-pad} width={size + pad * 2} height={size + pad * 2} rx={c * 0.8} fill={WH} opacity={paperOp} mask={`url(#${id}-m)`} />
      {dark}
      {rb}
      {logo > 0 && (
        <g opacity={Math.min(1, logo * 2)} transform={`translate(${(la + L / 2) * c} ${(la + L / 2) * c}) scale(${0.6 + 0.4 * logo})`}>
          <rect x={(-L * c) / 2 + c * 0.4} y={(-L * c) / 2 + c * 0.4} width={L * c - c * 0.8} height={L * c - c * 0.8} rx={c * 1.4} fill={G} stroke={BG} strokeWidth={c * 0.5} />
          <text x="0" y={c * 1.2} textAnchor="middle" fontSize={c * 3.4}>💡</text>
        </g>
      )}
      {!gone && tornDark}
      {tearOff && tearOff.op > 0 && (
        <g transform={`translate(${tearOff.dx} ${tearOff.dy}) rotate(${tearOff.rot} ${size} ${size * 0.6})`} opacity={tearOff.op}>
          <g style={{ filter: "drop-shadow(0 18px 24px rgba(0,0,0,.6))" }}>{tornPaper}</g>{tornDark}
        </g>
      )}
    </g>
  );
};

/** Código de barras w x h */
export const Barcode: React.FC<{ w: number; h: number; seed?: number }> = ({ w, h, seed = 1 }) => {
  const bars: React.ReactNode[] = []; let x = 0, i = 0;
  while (x < w) {
    const bw = 3 + Math.floor(hash(seed * 100 + i) * 4) * 3;
    if (i % 2 === 0) bars.push(<rect key={i} x={x} y={0} width={bw} height={h} fill={BG} />);
    x += bw; i++;
  }
  return <g><rect x={-12} y={-10} width={w + 24} height={h + 20} fill={WH} rx={6} />{bars}</g>;
};

/** Tablero de Go 9x9, lado s. stones: progreso 0..1 */
export const GoBoard: React.FC<{ s: number; stones: number }> = ({ s, stones }) => {
  const k = 9, step = s / (k - 1);
  const lines = [];
  for (let i = 0; i < k; i++) {
    lines.push(<line key={`h${i}`} x1={0} y1={i * step} x2={s} y2={i * step} stroke="#3A2A12" strokeWidth={3} />);
    lines.push(<line key={`v${i}`} x1={i * step} y1={0} x2={i * step} y2={s} stroke="#3A2A12" strokeWidth={3} />);
  }
  const st = [];
  for (let i = 0; i < k * k; i++) {
    const hh = hash(i + 300);
    if (hh < 0.55) continue;
    const p = Math.max(0, Math.min(1, (stones - hash(i + 900) * 0.8) / 0.2));
    if (p <= 0) continue;
    const x = (i % k) * step, y = Math.floor(i / k) * step, black = hh > 0.77;
    st.push(<g key={i} transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={step * 0.44} fill={black ? "#111" : "#F5F2EA"} stroke="#000" strokeWidth={2} />
      <circle cx={-step * 0.12} cy={-step * 0.12} r={step * 0.12} fill="#fff" opacity={black ? 0.25 : 0.7} />
    </g>);
  }
  return (
    <g>
      <rect x={-step * 0.8} y={-step * 0.8} width={s + step * 1.6} height={s + step * 1.6} rx={16} fill="#D9A55B" />
      <rect x={-step * 0.8} y={-step * 0.8} width={s + step * 1.6} height={s + step * 1.6} rx={16} fill="none" stroke="#8A5A22" strokeWidth={6} />
      {lines}{st}
    </g>
  );
};

/** Disco compacto, radio r */
export const CD: React.FC<{ r: number; rot: number }> = ({ r, rot }) => (
  <g transform={`rotate(${rot})`}>
    <defs>
      <radialGradient id="cd-g"><stop offset=".2" stopColor="#d9dde3" /><stop offset="1" stopColor="#9aa3ae" /></radialGradient>
      <linearGradient id="cd-rb" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#ff5fa2" stopOpacity=".7" /><stop offset=".3" stopColor="#ffe066" stopOpacity=".6" />
        <stop offset=".55" stopColor="#5ef1c3" stopOpacity=".6" /><stop offset=".8" stopColor="#6c8cff" stopOpacity=".7" /><stop offset="1" stopColor="#ff5fa2" stopOpacity=".2" />
      </linearGradient>
    </defs>
    <circle r={r} fill="url(#cd-g)" /><circle r={r} fill="url(#cd-rb)" />
    <circle r={r * 0.32} fill="#c8ced6" stroke="#8a929c" strokeWidth={3} /><circle r={r * 0.12} fill={BG} />
  </g>
);

/** Sonda espacial simple */
export const Probe: React.FC = () => (
  <g>
    <path d="M-10 -80 L 10 -80 L 0 -130 Z" fill="#C9CED6" />
    <circle cx="0" cy="-40" r="56" fill="none" stroke="#E6E9EE" strokeWidth="8" />
    <path d="M-56 -40 A 56 56 0 0 0 56 -40" fill="#E6E9EE" />
    <rect x="-22" y="10" width="44" height="40" rx="6" fill={AM} />
    <path d="M-22 30 H -110 M22 30 H 110" stroke="#9AA3AE" strokeWidth="6" />
    <rect x="-150" y="16" width="44" height="28" fill="#2F5BFF" stroke="#9AA3AE" strokeWidth="3" />
    <rect x="106" y="16" width="44" height="28" fill="#2F5BFF" stroke="#9AA3AE" strokeWidth="3" />
  </g>
);

/** Esquinas de visor (cámara) alrededor de un rect */
export const Brackets: React.FC<{ x: number; y: number; w: number; h: number; color?: string; len?: number; sw?: number; op?: number }> = ({ x, y, w, h, color = G, len = 50, sw = 8, op = 1 }) => (
  <g stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round" opacity={op}>
    <path d={`M${x} ${y + len} V ${y} H ${x + len}`} /><path d={`M${x + w - len} ${y} H ${x + w} V ${y + len}`} />
    <path d={`M${x} ${y + h - len} V ${y + h} H ${x + len}`} /><path d={`M${x + w - len} ${y + h} H ${x + w} V ${y + h - len}`} />
  </g>
);

/** las 8 máscaras estándar del QR (i = fila, j = columna) */
export const MASKS: ((i: number, j: number) => boolean)[] = [
  (i, j) => (i + j) % 2 === 0,
  (i) => i % 2 === 0,
  (_i, j) => j % 3 === 0,
  (i, j) => (i + j) % 3 === 0,
  (i, j) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0,
  (i, j) => ((i * j) % 2) + ((i * j) % 3) === 0,
  (i, j) => (((i * j) % 2) + ((i * j) % 3)) % 2 === 0,
  (i, j) => (((i + j) % 2) + ((i * j) % 3)) % 2 === 0,
];
