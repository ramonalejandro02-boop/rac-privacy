// Utilería vectorial plana: casas, toldo, luces, bocina, sillas, carros, ambulancia, íconos.
import React from "react";
import { C } from "./lib";
import { shade } from "./Person";

export const House: React.FC<{ x: number; y: number; w: number; h: number; col: string; roof?: string; lit?: boolean }> = ({ x, y, w, h, col, roof = "#3B2F5E", lit }) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} fill={col} />
    <rect x={x + w - 26} y={y - h} width={26} height={h} fill="rgba(0,0,0,0.12)" />
    <rect x={x - 16} y={y - h - 34} width={w + 32} height={40} rx={8} fill={roof} />
    <rect x={x + w * 0.12} y={y - 210} width={110} height={210} rx={8} fill={shade(col, 0.6)} />
    <circle cx={x + w * 0.12 + 92} cy={y - 105} r={7} fill={C.sun} />
    <rect x={x + w * 0.52} y={y - h + 70} width={w * 0.34} height={120} rx={10} fill={lit ? "#FFD98A" : "#2A3A66"} />
    <path d={`M${x + w * 0.69} ${y - h + 70} V${y - h + 190} M${x + w * 0.52} ${y - h + 130} H${x + w * 0.86}`} stroke={shade(col, 0.75)} strokeWidth={8} />
  </g>
);

// toldo de fiesta a rayas con borde ondulado
export const Tent: React.FC<{ x: number; y: number; w: number; t: number; colA?: string; colB?: string }> = ({ x, y, w, t, colA = C.coral, colB = C.cream }) => {
  const n = 8, sw = w / n, top = y - 420, eave = y - 300;
  return (
    <g>
      {[0, w].map((px, i) => <rect key={i} x={x + px - 9} y={eave} width={18} height={300} fill="#C9C3D9" />)}
      {Array.from({ length: n }).map((_, i) => (
        <path key={i} d={`M${x + i * sw} ${eave} L${x + w / 2 + (i - n / 2) * sw * 0.55} ${top} L${x + w / 2 + (i + 1 - n / 2) * sw * 0.55} ${top} L${x + (i + 1) * sw} ${eave} Z`} fill={i % 2 ? colB : colA} />
      ))}
      {Array.from({ length: n }).map((_, i) => (
        <path key={`s${i}`} d={`M${x + i * sw} ${eave} Q${x + i * sw + sw / 2} ${eave + 46 + Math.sin(t * 3 + i) * 4} ${x + (i + 1) * sw} ${eave} Z`} fill={i % 2 ? colB : colA} />
      ))}
    </g>
  );
};

export const Lights: React.FC<{ x1: number; x2: number; y: number; sag: number; t: number; n?: number }> = ({ x1, x2, y, sag, t, n = 11 }) => {
  const cols = [C.sun, C.pink, C.sky, C.mint, C.coral];
  const pt = (k: number) => [x1 + (x2 - x1) * k, y + sag * 4 * k * (1 - k)];
  return (
    <g>
      <path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}`} stroke="#2A2540" strokeWidth={4} fill="none" />
      {Array.from({ length: n }).map((_, i) => {
        const [bx, by] = pt((i + 0.5) / n), on = 0.6 + 0.4 * Math.sin(t * 4 + i * 1.7);
        return (
          <g key={i}>
            <circle cx={bx} cy={by + 16} r={26} fill={cols[i % 5]} opacity={0.28 * on} filter="url(#glow)" />
            <ellipse cx={bx} cy={by + 16} rx={9} ry={13} fill={cols[i % 5]} opacity={0.7 + 0.3 * on} />
          </g>
        );
      })}
    </g>
  );
};

export const Speaker: React.FC<{ x: number; y: number; s?: number; t: number; loud?: number }> = ({ x, y, s = 1, t, loud = 1 }) => {
  const beat = Math.pow(Math.abs(Math.sin(t * Math.PI * 2)), 6) * loud;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[1, 2, 3].map((k) => { const p = (t * 1.5 + k / 3) % 1; return <path key={k} d={`M70 ${-220 - p * 40} A${80 + p * 160} ${80 + p * 160} 0 0 1 70 ${-60 + p * 40}`} stroke={C.sun} strokeWidth={10} fill="none" opacity={(1 - p) * loud} transform={`translate(${30 + p * 120} 0)`} />; })}
      <rect x={-80} y={-300} width={160} height={300} rx={18} fill="#22223A" />
      <circle cx={0} cy={-210} r={40 * (1 + beat * 0.12)} fill="#3A3A5A" /><circle cx={0} cy={-210} r={16} fill="#111" />
      <circle cx={0} cy={-90} r={60 * (1 + beat * 0.12)} fill="#3A3A5A" /><circle cx={0} cy={-90} r={24} fill="#111" />
    </g>
  );
};

export const Chair: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = "#F2F2F7" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-40} y={-170} width={80} height={90} rx={14} fill={col} />
    <rect x={-44} y={-86} width={88} height={20} rx={8} fill={shade(col, 0.9)} />
    <path d="M-36 -66 L-44 0 M36 -66 L44 0" stroke={shade(col, 0.8)} strokeWidth={10} strokeLinecap="round" />
  </g>
);

export const Car: React.FC<{ x: number; y: number; s?: number; col: string; flip?: boolean }> = ({ x, y, s = 1, col, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
    <path d="M-230 -60 L-230 -130 Q-226 -150 -200 -152 L-120 -156 L-70 -230 Q-60 -242 -40 -242 L90 -242 Q110 -242 124 -226 L180 -156 L210 -152 Q232 -148 232 -126 L232 -60 Z" fill={col} />
    <path d="M-104 -160 L-60 -224 L10 -224 L10 -160 Z M28 -160 L28 -224 L92 -224 Q104 -224 112 -212 L148 -160 Z" fill="#BFE6F5" />
    <rect x={-230} y={-100} width={462} height={14} fill="rgba(0,0,0,0.12)" />
    <rect x={198} y={-140} width={30} height={18} rx={6} fill={C.sun} />
    {[-140, 140].map((wx) => (<g key={wx}><circle cx={wx} cy={-50} r={50} fill="#22222E" /><circle cx={wx} cy={-50} r={22} fill="#A6AEBB" /></g>))}
  </g>
);

export const Ambulance: React.FC<{ x: number; y: number; s?: number; t: number; flip?: boolean }> = ({ x, y, s = 1, t, flip }) => {
  const on = Math.sin(t * 14) > 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <circle cx={-60} cy={-330} r={70} fill={on ? "#FF3B3B" : "#3B7BFF"} opacity={0.35} filter="url(#glow)" />
      <rect x={-260} y={-310} width={360} height={250} rx={24} fill="#FBFBFF" />
      <path d="M100 -250 L180 -250 Q200 -250 214 -230 L250 -170 Q262 -152 262 -130 L262 -60 L100 -60 Z" fill="#FBFBFF" />
      <path d="M120 -232 L176 -232 Q186 -232 194 -220 L222 -172 L120 -172 Z" fill="#BFE6F5" />
      <rect x={-260} y={-160} width={522} height={30} fill={C.coral} />
      <rect x={-140} y={-280} width={34} height={100} rx={6} fill={C.coral} /><rect x={-172} y={-248} width={98} height={34} rx={6} fill={C.coral} />
      <rect x={-96} y={-338} width={34} height={30} rx={6} fill={on ? "#FF3B3B" : "#7A2A2A"} /><rect x={-58} y={-338} width={34} height={30} rx={6} fill={on ? "#2A3A7A" : "#3B7BFF"} />
      {[-160, 170].map((wx) => (<g key={wx}><circle cx={wx} cy={-50} r={50} fill="#22222E" /><circle cx={wx} cy={-50} r={22} fill="#A6AEBB" /></g>))}
    </g>
  );
};

export const ClockIcon: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={C.cream} /><circle r={r} fill="none" stroke={C.ink} strokeWidth={8} />
    <path d={`M0 0 L0 ${-r * 0.55}`} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
    <path d={`M0 0 L${Math.cos(t * 2) * r * 0.7} ${Math.sin(t * 2) * r * 0.7}`} stroke={C.coral} strokeWidth={7} strokeLinecap="round" />
    <circle r={8} fill={C.ink} />
  </g>
);

export const Siren: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const on = Math.sin(t * 12) > 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={-60} cy={-60} r={90} fill="#FF3B3B" opacity={on ? 0.4 : 0.05} filter="url(#glow)" />
      <circle cx={60} cy={-60} r={90} fill="#3B7BFF" opacity={on ? 0.05 : 0.4} filter="url(#glow)" />
      <rect x={-140} y={-30} width={280} height={40} rx={12} fill="#2A2A40" />
      <rect x={-120} y={-100} width={110} height={74} rx={24} fill={on ? "#FF3B3B" : "#7A2A2A"} />
      <rect x={10} y={-100} width={110} height={74} rx={24} fill={on ? "#2A3A7A" : "#3B7BFF"} />
    </g>
  );
};

export const Stars: React.FC<{ t: number; n?: number; h?: number }> = ({ t, n = 36, h = 900 }) => (
  <g>{Array.from({ length: n }).map((_, i) => { const x = (i * 263) % 1080, y = 120 + ((i * 167) % h), tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i)); return <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 4 : 2.5} fill="#FFF" opacity={tw * 0.8} />; })}</g>
);

export const Confetti: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const cols = [C.sun, C.coral, C.mint, C.sky, C.pink, C.violet];
  if (t < t0) return null;
  return (
    <g>{Array.from({ length: 60 }).map((_, i) => {
      const d = t - t0, x = (i * 97) % 1080 + Math.sin(d * 2 + i) * 30, y = -40 + d * (260 + (i % 7) * 40) - ((i * 53) % 400);
      if (y > 1700 || y < -60) return null;
      return <rect key={i} x={x} y={y} width={16} height={26} rx={4} fill={cols[i % 6]} transform={`rotate(${d * 200 + i * 40} ${x + 8} ${y + 13})`} />;
    })}</g>
  );
};

export const Check: React.FC<{ x: number; y: number; s?: number; p: number; col?: string }> = ({ x, y, s = 1, p, col = C.mint }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={44 * Math.min(1, p * 1.6)} fill={col} />
    <path d="M-20 0 L-5 16 L22 -16" stroke="#FFF" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 * (1 - Math.max(0, p * 1.6 - 0.6))} />
  </g>
);

export const BigX: React.FC<{ cx: number; cy: number; r: number; p: number }> = ({ cx, cy, r, p }) => {
  const a = Math.min(1, p * 2), b = Math.max(0, p * 2 - 1);
  return (
    <g stroke={C.coral} strokeWidth={34} strokeLinecap="round" opacity={0.92}>
      {a > 0 && <path d={`M${cx - r} ${cy - r} L${cx - r + 2 * r * a} ${cy - r + 2 * r * a}`} />}
      {b > 0 && <path d={`M${cx + r} ${cy - r} L${cx + r - 2 * r * b} ${cy - r + 2 * r * b}`} />}
    </g>
  );
};
