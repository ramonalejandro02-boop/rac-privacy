import React from "react";

// ---------- paleta "editorial de papel" ----------
export const PAPER = "#F4EEE3";
export const BLACK = "#15130F";
export const RED = "#FF4B2B";
export const BLUE = "#2F5BFF";
export const YEL = "#FFD23F";
export const GREEN = "#19B67A";
export const OL = 7; // grosor de contorno

const zig = (x0: number, x1: number, y: number, h: number, n = 14) => {
  let d = `M${x0} ${y}`;
  const step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) d += ` L ${x0 + step * (i + 0.5)} ${y + (i % 2 ? h : -h) * 0.5} L ${x0 + step * (i + 1)} ${y}`;
  return d;
};

/** Papa frita, centrada en 0,0, ~120x90 */
export const Crisp: React.FC<{ rot?: number; s?: number; burnt?: number; broken?: boolean }> = ({ rot = 0, s = 1, burnt = 0, broken = false }) => {
  const c = burnt > 0 ? `rgb(${255 - 120 * burnt},${210 - 90 * burnt},${80 - 30 * burnt})` : "#FFCB45";
  return (
    <g transform={`rotate(${rot}) scale(${s})`}>
      {broken ? (
        <>
          <path d="M-60 -10 Q -55 -45 -10 -40 L 0 0 L -20 30 Q -58 25 -60 -10 Z" fill={c} stroke={BLACK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M10 -38 Q 55 -40 62 0 Q 50 36 0 40 L 14 6 Z" fill={c} stroke={BLACK} strokeWidth={5} strokeLinejoin="round" transform="translate(14 6) rotate(14)" />
        </>
      ) : (
        <path d="M-62 -6 Q -58 -44 -8 -42 Q 46 -46 62 -4 Q 60 34 6 42 Q -48 44 -62 -6 Z" fill={c} stroke={BLACK} strokeWidth={5} strokeLinejoin="round" />
      )}
      {!broken && <>
        <circle cx="-22" cy="-8" r="6" fill="#E89A1E" /><circle cx="18" cy="10" r="5" fill="#E89A1E" /><circle cx="30" cy="-16" r="4" fill="#E89A1E" />
        <path d="M-40 -24 Q -20 -32 4 -28" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".7" />
      </>}
    </g>
  );
};

/** Molécula de 2 átomos, centrada en 0,0 */
export const Mol: React.FC<{ kind: "N" | "O"; rot?: number; s?: number; face?: boolean }> = ({ kind, rot = 0, s = 1, face = false }) => {
  const c = kind === "N" ? BLUE : RED;
  return (
    <g transform={`rotate(${rot}) scale(${s})`}>
      {[-24, 24].map((x) => (
        <g key={x}>
          <circle cx={x} cy={0} r={28} fill={c} stroke={BLACK} strokeWidth={5} />
          <circle cx={x - 9} cy={-9} r={7} fill="#fff" opacity=".45" />
          {!face && <text x={x} y={11} textAnchor="middle" fontFamily="Nunito" fontWeight="900" fontSize="30" fill="#fff">{kind}</text>}
        </g>
      ))}
      {face && <g>
        <path d="M-36 -8 l 12 5 M-12 -8 l -12 5" stroke={BLACK} strokeWidth="5" strokeLinecap="round" />
        <circle cx="-30" cy="4" r="4" fill={BLACK} /><circle cx="-18" cy="4" r="4" fill={BLACK} />
        <path d="M14 12 q 10 -10 20 0" stroke={BLACK} strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>}
    </g>
  );
};

/**
 * Bolsa de papas 360x500 (origen arriba-izquierda). xray 0-1 deja ver el interior;
 * squash: >1 aplastada; children = contenido interior (coords de la bolsa)
 */
export const Bag: React.FC<{ xray?: number; squash?: number; children?: React.ReactNode; id?: string }> = ({ xray = 0, squash = 1, children, id = "bg" }) => {
  const b = 34 * squash; // abombado de los costados
  const body = `M30 50 C ${30 - b} 170, ${30 - b} 330, 30 450 L 330 450 C ${330 + b} 330, ${330 + b} 170, 330 50 Z`;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-clip`}><path d={body} /></clipPath>
        <linearGradient id={`${id}-sheen`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity=".0" /><stop offset=".25" stopColor="#fff" stopOpacity=".35" /><stop offset=".4" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      {/* sombra dura */}
      <path d={body} fill={BLACK} transform="translate(16 16)" />
      <path d={body} fill="#FFF8EC" />
      <g clipPath={`url(#${id}-clip)`}>{children}</g>
      {/* frente de la bolsa */}
      <g opacity={1 - xray}>
        <path d={body} fill={RED} />
        <rect x="-20" y="300" width="400" height="80" fill={YEL} transform="rotate(-8 180 340)" clipPath={`url(#${id}-clip)`} />
        <ellipse cx="180" cy="210" rx="120" ry="78" fill="#fff" stroke={BLACK} strokeWidth={6} />
        <text x="180" y="232" textAnchor="middle" fontFamily="Nunito" fontWeight="1000" fontSize="62" fill={BLACK} letterSpacing="-2">PAPAS</text>
        <g transform="translate(180 350) scale(.9)"><Crisp rot={-10} /></g>
        <path d={body} fill={`url(#${id}-sheen)`} />
      </g>
      <path d={body} fill="none" stroke={BLACK} strokeWidth={OL} strokeLinejoin="round" />
      {/* sellos dentados */}
      {[18, 430].map((y) => (
        <g key={y}>
          <rect x="22" y={y} width="316" height="38" rx="4" fill={xray > 0.5 ? "#E9E1D2" : "#D93A1C"} stroke={BLACK} strokeWidth={OL} />
          <path d={zig(30, 330, y + 19, 12, 16)} stroke={BLACK} strokeWidth="3" fill="none" opacity=".5" />
        </g>
      ))}
    </g>
  );
};

/** Camión de lado ~520x300 */
export const Truck: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g>
    <rect x="16" y="16" width="330" height="210" rx="14" fill={BLACK} />
    <rect x="0" y="0" width="330" height="210" rx="14" fill="#fff" stroke={BLACK} strokeWidth={OL} />
    {children}
    <path d="M340 70 H 430 Q 470 70 490 120 L 510 170 V 210 H 340 Z" fill={BLUE} stroke={BLACK} strokeWidth={OL} strokeLinejoin="round" />
    <path d="M362 90 H 428 Q 450 92 464 130 H 362 Z" fill="#BFD7FF" stroke={BLACK} strokeWidth={5} />
    {[80, 250, 430].map((x) => (
      <g key={x}><circle cx={x} cy={228} r={40} fill={BLACK} /><circle cx={x} cy={228} r={16} fill="#BDB5A6" /></g>
    ))}
  </g>
);
