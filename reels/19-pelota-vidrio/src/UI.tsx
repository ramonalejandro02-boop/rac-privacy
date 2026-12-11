// Estilo "pop cómic": fondo amarillo con trama de puntos y rayos, viñetas con borde negro grueso
// y sombra dura, texto solo negro/blanco. Márgenes centrados (x 100–980).
import React from "react";
import { C, FONT, VO, sp, lin, clamp, Line } from "./lib";

export const CHAPTERS = ["EL CASO", "LA REGLA", "EL ERROR", "LA SOLUCIÓN", "QUÉ HACER"];

// fondo: amarillo, rayos que giran lento y trama de puntos
export const PopBg: React.FC<{ t: number; col?: string; cy?: number }> = ({ t, col = C.bg, cy = 880 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="3.2" fill={C.bgDot} /></pattern></defs>
    <rect width={1080} height={1920} fill={col} />
    <g transform={`rotate(${t * 4} 540 ${cy})`}>
      {Array.from({ length: 18 }).map((_, i) => {
        const a = (i / 18) * Math.PI * 2, b = a + Math.PI / 36;
        return <path key={i} d={`M540 ${cy} L${540 + Math.cos(a) * 1800} ${cy + Math.sin(a) * 1800} L${540 + Math.cos(b) * 1800} ${cy + Math.sin(b) * 1800} Z`} fill="rgba(255,255,255,0.22)" />;
      })}
    </g>
    <rect width={1080} height={1920} fill="url(#dots)" />
  </svg>
);

// etiqueta de capítulo tipo sticker + puntos de progreso
export const Sticker: React.FC<{ ch: number; t: number; c0: number }> = ({ ch, t, c0 }) => {
  const p = sp(t, c0, 11);
  return (
    <div style={{ position: "absolute", left: 540, top: 300, translate: "-50% -50%", display: "flex", alignItems: "center", gap: 18, scale: `${0.6 + 0.4 * p}`, opacity: clamp(p * 2) }}>
      <div style={{ rotate: "-3deg", background: C.ink, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 32, letterSpacing: 3, padding: "8px 20px", borderRadius: 10, boxShadow: `5px 5px 0 ${C.white}` }}>{String(ch + 1).padStart(2, "0")} · {CHAPTERS[ch]}</div>
      <div style={{ display: "flex", gap: 8 }}>
        {CHAPTERS.map((_, i) => <div key={i} style={{ width: 16, height: 16, borderRadius: 99, border: `3px solid ${C.ink}`, background: i <= ch ? C.ink : "transparent" }} />)}
      </div>
    </div>
  );
};

// titular cinético en negro; *palabra* = palabra en caja negra con letra blanca
export const PopTitle: React.FC<{ text: string; t: number; t0: number; y?: number; size?: number }> = ({ text, t, t0, y = 360, size = 70 }) => {
  const words = text.split(" ");
  return (
    <div style={{ position: "absolute", left: 100, width: 880, top: y, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${size * 0.1}px ${size * 0.24}px` }}>
      {words.map((w, i) => {
        const hl = w.startsWith("*"), word = w.replace(/\*/g, ""), p = sp(t, t0 + i * 0.06, 11);
        return (
          <span key={i} style={{ display: "inline-block", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.05, textTransform: "uppercase", letterSpacing: -1, color: hl ? C.white : C.ink, background: hl ? C.ink : "transparent", padding: hl ? `0 ${size * 0.14}px` : 0, borderRadius: 8, rotate: hl ? "-2deg" : "0deg", opacity: clamp(p * 2), scale: `${0.5 + 0.5 * p}`, translate: `0px ${(1 - p) * 40}px` }}>{word}</span>
        );
      })}
    </div>
  );
};

// viñeta: borde negro, sombra dura, entra "golpeando"
export const CARD = { x: 100, y: 540, w: 940, h: 720 };
const K = 880 / 940;
export const Panel: React.FC<{ t: number; t0: number; children: React.ReactNode; html?: React.ReactNode; bg?: string; shake?: number }> = ({ t, t0, children, html, bg = C.white, shake = 0 }) => {
  const p = sp(t, t0, 12, 0.6);
  const sx = shake * Math.sin(t * 60) * 8, sy = shake * Math.cos(t * 53) * 6;
  return (
    <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, transformOrigin: "left top", scale: `${K}`, translate: `${sx}px ${sy}px` }}>
      <div style={{ position: "absolute", inset: 0, scale: `${1.12 - 0.12 * p}`, rotate: `${(1 - p) * 3}deg`, opacity: clamp(p * 3), borderRadius: 26, border: `9px solid ${C.ink}`, boxShadow: `16px 16px 0 ${C.ink}`, background: bg, overflow: "hidden", boxSizing: "border-box" }}>
        <svg width={CARD.w - 18} height={CARD.h - 18} viewBox={`9 9 ${CARD.w - 18} ${CARD.h - 18}`} style={{ position: "absolute", inset: 0 }}>{children}</svg>
        <div style={{ position: "absolute", left: -9, top: -9, width: CARD.w, height: CARD.h }}>{html}</div>
      </div>
    </div>
  );
};

// etiqueta dentro de la viñeta
export const Tag: React.FC<{ x: number; y: number; text: string; t: number; t0: number; tone?: "ink" | "red" | "green" | "white"; size?: number; rot?: number }> = ({ x, y, text, t, t0, tone = "ink", size = 30, rot = -2 }) => {
  const p = sp(t, t0, 11);
  if (p <= 0) return null;
  const bg = tone === "red" ? C.red : tone === "green" ? C.green : tone === "white" ? C.white : C.ink;
  const fg = tone === "white" ? C.ink : C.white;
  return <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: `${p}`, rotate: `${rot}deg`, fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: 1.5, color: fg, background: bg, border: `5px solid ${C.ink}`, borderRadius: 12, padding: "6px 18px", whiteSpace: "nowrap", boxShadow: `6px 6px 0 ${C.ink}` }}>{text}</div>;
};

// globo de grito estilo cómic
export const Burst: React.FC<{ x: number; y: number; text: string; t: number; t0: number; r?: number; col?: string }> = ({ x, y, text, t, t0, r = 120, col = C.white }) => {
  const p = sp(t, t0, 9);
  if (p <= 0) return null;
  const pts = Array.from({ length: 24 }).map((_, i) => { const a = (i / 24) * Math.PI * 2, rr = i % 2 ? r : r * 0.72; return `${Math.cos(a) * rr * 1.35},${Math.sin(a) * rr}`; }).join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(${p}) rotate(${-6 + Math.sin(t * 8) * 2})`}>
      <polygon points={pts} fill={col} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 0.36} fill={C.ink}>{text}</text>
    </g>
  );
};

export const Tick: React.FC<{ x: number; y: number; r?: number; p: number }> = ({ x, y, r = 30, p }) => p <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${clamp(p)})`}>
    <circle r={r} fill={C.green} stroke={C.ink} strokeWidth={5} />
    <path d={`M${-r * 0.45} 0 L${-r * 0.1} ${r * 0.35} L${r * 0.5} ${-r * 0.35}`} stroke={C.white} strokeWidth={r * 0.24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
export const Cross: React.FC<{ x: number; y: number; r?: number; p: number }> = ({ x, y, r = 30, p }) => p <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${clamp(p)})`}>
    <circle r={r} fill={C.red} stroke={C.ink} strokeWidth={5} />
    <path d={`M${-r * 0.35} ${-r * 0.35} L${r * 0.35} ${r * 0.35} M${r * 0.35} ${-r * 0.35} L${-r * 0.35} ${r * 0.35}`} stroke={C.white} strokeWidth={r * 0.24} strokeLinecap="round" />
  </g>
);

// subtítulos en caja blanca con borde negro; palabra actual en amarillo
type Page = { t: number; end: number; words: { w: string; t: number }[] };
const pages: Page[] = (() => {
  const out: Page[] = [];
  VO.lines.filter((l: Line) => l.scene !== "cierre").forEach((l) => {
    let cur: Page | null = null;
    l.words.forEach((w, i) => {
      if (!cur) cur = { t: w.t, end: w.end, words: [] };
      cur.words.push({ w: w.w, t: w.t }); cur.end = w.end;
      const brk = /[,.;:!?]$/.test(w.w) && cur.words.length >= 2;
      if (cur.words.length >= 5 || brk || i === l.words.length - 1) { out.push(cur); cur = null; }
    });
  });
  for (let i = 0; i < out.length; i++) out[i].end = Math.min(out[i].end + 0.4, i + 1 < out.length ? out[i + 1].t : 1e9);
  return out;
})();
export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const pg = pages.find((p) => t >= p.t && t < p.end);
  if (!pg) return null;
  const cur = pg.words.filter((w) => t >= w.t).length - 1, pin = sp(t, pg.t, 14);
  return (
    <div style={{ position: "absolute", left: 130, width: 820, top: 1330, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "2px 14px", padding: "12px 22px", background: C.white, border: `6px solid ${C.ink}`, borderRadius: 18, boxShadow: `8px 8px 0 ${C.ink}`, scale: `${0.9 + 0.1 * pin}` }}>
        {pg.words.map((w, i) => {
          const said = i <= cur, now = i === cur;
          return <span key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, lineHeight: 1.18, color: said ? C.ink : "rgba(17,17,17,0.22)", background: now ? C.bg : "transparent", borderRadius: 8, padding: "0 6px" }}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};
