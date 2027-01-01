import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import TL from "./timeline.json";

export const COVER = 0.35; // portada como primer cuadro
export const AMBER = "#FFC53D";
export const CYAN = "#3FE0FF";
export const HOT = "#FF5A1F";
export const INK = "#0A0D14";

type Word = { w: string; t: number; d: number };
type Scene = { id: string; start: number; end: number; words: Word[]; clave?: string[] };
export const SCENES = (TL as unknown as { scenes: Scene[] }).scenes;
export const TOTAL_VOICE = (TL as unknown as { total: number }).total;
export const S = Object.fromEntries(SCENES.map((s) => [s.id, s])) as Record<string, Scene>;

export const norm = (x: string) =>
  x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ]/g, "");

/** tiempo local (segundos, dentro de la escena) de la palabra que coincide con rx */
export const W = (sid: string, rx: RegExp, nth = 0) => {
  const s = S[sid];
  const m = s.words.filter((w) => rx.test(norm(w.w)));
  if (!m.length) throw new Error(`sin coincidencia ${rx} en ${sid}`);
  return m[Math.min(nth, m.length - 1)].t - s.start;
};
export const dur = (sid: string) => S[sid].end - S[sid].start;

/** segundos locales de la secuencia actual */
export const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
export const IN = Easing.bezier(0.55, 0, 1, 0.45);

/** 0→1 entre a y a+d con easing */
export const prog = (t: number, a: number, d = 0.6, e = EXPO) => interpolate(t, [a, a + d], [0, 1], { ...CL, easing: e });
export const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

/** resorte 0→1 que arranca en el segundo `at` */
export const useSpring = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (at: number, damping = 12, mass = 0.7, stiffness = 140) =>
    spring({ frame: f - at * fps, fps, config: { damping, mass, stiffness } });
};

/** entra (resorte, desenfoque) en `a`, sale rápido en `b` */
export const enterExit = (t: number, sp: number, a: number, b = 1e9, dy = 60) => {
  const o = prog(t, b, 0.22, IN);
  return {
    opacity: Math.min(1, prog(t, a, 0.35)) * (1 - o),
    translate: `0px ${lerp(sp, dy, 0) + o * -20}px`,
    scale: `${lerp(Math.min(sp, 1.2), 0.85, 1) * (1 - o * 0.08)}`,
    filter: `blur(${(1 - prog(t, a, 0.4)) * 12 + o * 10}px)`,
  } as React.CSSProperties;
};

export const chip = (bg: string, fg = INK): React.CSSProperties => ({
  position: "absolute",
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "14px 30px",
  borderRadius: 999,
  background: bg,
  color: fg,
  fontFamily: "Nunito",
  fontWeight: 900,
  fontSize: 40,
  whiteSpace: "nowrap",
  boxShadow: "0 18px 40px rgba(0,0,0,.55)",
});

export const serif: React.CSSProperties = { fontFamily: "InstrumentSerif", fontStyle: "italic", fontWeight: 400 };

/** etiqueta de sección arriba a la izquierda */
export const Tag: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => (
  <div
    style={{
      position: "absolute",
      left: 130,
      top: 500,
      fontFamily: "JetBrains Mono",
      fontWeight: 800,
      fontSize: 30,
      padding: "8px 18px",
      borderRadius: 12,
      background: AMBER,
      color: INK,
      opacity: prog(t, 0.05, 0.3),
      translate: `${lerp(prog(t, 0.05, 0.6), -200, 0)}px 0px`,
    }}
  >
    {children}
  </div>
);

/** ondas que salen de (x,y): anillos que se expanden en bucle determinista */
export const Rings: React.FC<{ t: number; x: number; y: number; color?: string; n?: number; period?: number; maxR?: number; width?: number; from?: number; to?: number; arc?: boolean; dir?: number }> = ({
  t, x, y, color = CYAN, n = 4, period = 1.2, maxR = 400, width = 8, from = 0, to = 1e9, arc = true, dir = -90,
}) => {
  if (t < from || t > to + period) return null;
  const items = [];
  for (let i = 0; i < n; i++) {
    const ph = ((t - from) / period + i / n) % 1;
    const born = from + (i / n) * period * -1;
    if (t - from < (i / n) * period * 0 && born) continue;
    const fadeEnd = t > to ? 1 - prog(t, to, period * 0.6) : 1;
    const r = 30 + ph * maxR;
    const op = (1 - ph) * Math.min(1, (t - from) * 3) * fadeEnd;
    if (arc) {
      const a0 = ((dir - 50) * Math.PI) / 180, a1 = ((dir + 50) * Math.PI) / 180;
      items.push(
        <path key={i} d={`M${x + r * Math.cos(a0)} ${y + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${x + r * Math.cos(a1)} ${y + r * Math.sin(a1)}`}
          stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" opacity={op} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />,
      );
    } else {
      items.push(<circle key={i} cx={x} cy={y} r={r} stroke={color} strokeWidth={width} fill="none" opacity={op} />);
    }
  }
  return <g>{items}</g>;
};
