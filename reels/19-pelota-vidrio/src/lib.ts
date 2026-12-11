// Datos y utilidades compartidas: tiempos reales de la voz, resortes y paleta.
import { spring, interpolate, Easing } from "remotion";
import voice from "./voice.json";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export type Word = { w: string; t: number; end: number };
export type Line = { t: number; end: number; text: string; who: string; scene: string; words: Word[] };
export const VO = voice as { duration: number; lines: Line[]; env: number[] };

export const C = {
  bg: "#FFD43B", bgDot: "rgba(0,0,0,0.10)", ink: "#111111", white: "#FFFFFF", red: "#E8392B", blue: "#2D6CDF", green: "#1FA45B", acc: "#1FA45B", paper: "#FFF8E6", sub: "#444444",
};
export const FONT = "Brand";

const n = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ0-9]/g, "");
export const at = (scene: string, k = 0) => VO.lines.filter((l) => l.scene === scene)[k];
export const wt = (line: Line, word: string) => { const w = line.words.find((x) => n(x.w).startsWith(n(word))); return w ? w.t : line.t; };

// progreso con resorte a partir del segundo t0 (0 antes)
export const sp = (t: number, t0: number, damping = 13, mass = 0.7) =>
  t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping, mass, stiffness: 140 } });
export const lin = (t: number, a: number, b: number, from = 0, to = 1, ease = Easing.bezier(0.16, 1, 0.3, 1)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// boca: abertura (0..1) del personaje que habla en el instante t
export const mouth = (who: string, t: number) => {
  const l = VO.lines.find((x) => x.who === who && t >= x.t && t <= x.end);
  if (!l) return 0;
  const v = VO.env[Math.floor(t * FPS)] ?? 0;
  return clamp(v * 1.3);
};
