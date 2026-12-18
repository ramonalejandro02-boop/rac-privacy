import React from "react";
import { AMBER, CYAN, HOT } from "./lib";

/** Celular 300x600, origen arriba-izquierda. bars = rayitas encendidas (0-4), heat 0-1 = vista térmica, batt 0-1 */
export const Phone: React.FC<{ bars?: number; heat?: number; batt?: number; barGlow?: number; t?: number; screen?: React.ReactNode }> = ({
  bars = 1, heat = 0, batt = 0.8, barGlow = 0, t = 0, screen,
}) => {
  const blink = bars <= 1 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 5)) : 1;
  return (
    <g>
      <defs>
        <linearGradient id="ph-body" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#4A505C" /><stop offset=".5" stopColor="#262A33" /><stop offset="1" stopColor="#14161C" />
        </linearGradient>
        <linearGradient id="ph-scr" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1B2340" /><stop offset="1" stopColor="#0B0F1E" />
        </linearGradient>
        <radialGradient id="ph-heat" cx=".5" cy=".42" r=".75">
          <stop offset="0" stopColor="#FFF1A8" /><stop offset=".22" stopColor="#FFB020" /><stop offset=".5" stopColor="#FF3D1F" />
          <stop offset=".78" stopColor="#9B1C6B" /><stop offset="1" stopColor="#2A0F4A" />
        </radialGradient>
        <clipPath id="ph-clip"><rect x="0" y="0" width="300" height="600" rx="48" /></clipPath>
      </defs>
      <rect x="-6" y="-6" width="312" height="612" rx="54" fill="#0A0B0F" />
      <rect x="0" y="0" width="300" height="600" rx="48" fill="url(#ph-body)" stroke="#5A606C" strokeWidth="3" />
      <rect x="14" y="14" width="272" height="572" rx="38" fill="url(#ph-scr)" />
      <g clipPath="url(#ph-clip)">
        {screen}
        {/* barra de estado */}
        <text x="44" y="62" fontFamily="Nunito" fontWeight="900" fontSize="26" fill="#F4F5F7">9:41</text>
        <rect x="118" y="34" width="64" height="22" rx="11" fill="#05060A" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={200 + i * 11} y={58 - (i + 1) * 6} width="8" height={(i + 1) * 6} rx="2"
            fill={i < bars ? (bars <= 1 ? HOT : "#F4F5F7") : "rgba(255,255,255,.22)"} opacity={i < bars ? blink : 1} />
        ))}
        {barGlow > 0 && <rect x="190" y="26" width="58" height="42" rx="10" fill="none" stroke={AMBER} strokeWidth="4" opacity={barGlow} />}
        <rect x="248" y="40" width="34" height="18" rx="5" fill="none" stroke="#F4F5F7" strokeWidth="2.5" />
        <rect x="251" y="43" width={28 * batt} height="12" rx="3" fill={batt < 0.3 ? "#FF453A" : "#F4F5F7"} />
        {/* vista térmica */}
        <rect x="0" y="0" width="300" height="600" fill="url(#ph-heat)" opacity={heat * 0.92} style={{ mixBlendMode: "screen" }} />
      </g>
      <rect x="112" y="572" width="76" height="6" rx="3" fill="rgba(255,255,255,.4)" />
      <path d="M30 20 L 130 20 L 30 200 Z" fill="#fff" opacity=".05" />
    </g>
  );
};

/** Torre celular 200x480, base abajo-centro en (100,480) */
export const Tower: React.FC<{ t?: number; color?: string }> = ({ t = 0, color = CYAN }) => (
  <g>
    <path d="M100 30 L 30 480 M100 30 L 170 480" stroke="#9AA3AE" strokeWidth="9" strokeLinecap="round" />
    {[120, 220, 320, 420].map((y, i) => {
      const w = 12 + (y - 30) * 0.155;
      return <path key={i} d={`M${100 - w} ${y} L ${100 + w} ${y + 50} M${100 + w} ${y} L ${100 - w} ${y + 50} M${100 - w} ${y} H ${100 + w}`} stroke="#6B7380" strokeWidth="5" />;
    })}
    <rect x="60" y="60" width="16" height="70" rx="4" fill="#D7DCE3" /><rect x="124" y="60" width="16" height="70" rx="4" fill="#D7DCE3" />
    <rect x="92" y="40" width="16" height="70" rx="4" fill="#D7DCE3" />
    <circle cx="100" cy="22" r="12" fill="#FF453A" opacity={0.4 + 0.6 * (Math.sin(t * 4) > 0 ? 1 : 0.2)} style={{ filter: "drop-shadow(0 0 12px #FF453A)" }} />
    <path d="M20 480 H 180" stroke="#9AA3AE" strokeWidth="8" strokeLinecap="round" />
  </g>
);

/** Batería horizontal 220x110 */
export const Battery: React.FC<{ level: number }> = ({ level }) => (
  <g>
    <rect x="0" y="0" width="200" height="110" rx="22" fill="#12151C" stroke="#D7DCE3" strokeWidth="8" />
    <rect x="204" y="34" width="16" height="42" rx="6" fill="#D7DCE3" />
    <rect x="14" y="14" width={172 * level} height="82" rx="12" fill={level < 0.35 ? "#FF453A" : "#34D399"} />
    <path d="M108 22 L 80 60 H 104 L 92 90 L 124 48 H 100 Z" fill="#fff" opacity=".9" />
  </g>
);

/** Chip 220x220 centrado en (110,110); hot 0-1 */
export const Chip: React.FC<{ hot: number }> = ({ hot }) => (
  <g>
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i}>
        <rect x={38 + i * 32} y="-14" width="14" height="28" rx="3" fill="#B9C0CA" />
        <rect x={38 + i * 32} y="206" width="14" height="28" rx="3" fill="#B9C0CA" />
        <rect x="-14" y={38 + i * 32} width="28" height="14" rx="3" fill="#B9C0CA" />
        <rect x="206" y={38 + i * 32} width="28" height="14" rx="3" fill="#B9C0CA" />
      </g>
    ))}
    <rect x="0" y="0" width="220" height="220" rx="24" fill="#1A1E27" stroke="#5A606C" strokeWidth="5" />
    <rect x="40" y="40" width="140" height="140" rx="14" fill={`rgb(${40 + 215 * hot}, ${44 + 50 * hot}, ${58 - 30 * hot})`}
      style={{ filter: hot > 0.05 ? `drop-shadow(0 0 ${40 * hot}px ${HOT})` : undefined }} />
    <text x="110" y="124" textAnchor="middle" fontFamily="JetBrains Mono" fontWeight="800" fontSize="34" fill="#F4F5F7">CHIP</text>
  </g>
);
