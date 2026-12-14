// Estilo institucional: azul marino, blanco y un solo acento dorado; tarjetas limpias con sombra suave,
// tipografía única, movimientos sobrios. Márgenes centrados (x 100–980).
import React from "react";
import { C, FONT, VO, sp, lin, clamp, Line } from "./lib";

export const CHAPTERS = ["EL CASO", "LA REGLA", "EL ERROR", "LA SOLUCIÓN", "QUÉ HACER"];

// fondo: degradado marino con líneas finas diagonales muy tenues
export const PopBg: React.FC<{ t: number; col?: string; cy?: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="bgg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#123457" /><stop offset="1" stopColor="#0A1E35" /></linearGradient>
      <pattern id="lines" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0 L0 44" stroke="rgba(255,255,255,0.035)" strokeWidth={2} /></pattern>
      <radialGradient id="glow" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="rgba(80,130,190,0.28)" /><stop offset="1" stopColor="rgba(80,130,190,0)" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#bgg)" />
    <rect width={1080} height={1920} fill="url(#glow)" transform={`translate(${Math.sin(t * 0.25) * 30} 0)`} />
    <rect width={1080} height={1920} fill="url(#lines)" />
  </svg>
);

// encabezado: logo + capítulo + barra de progreso fina
export const Sticker: React.FC<{ ch: number; t: number; c0: number; logo?: string }> = ({ ch, t, c0, logo }) => {
  const p = lin(t, c0, c0 + 0.5);
  return (
    <>
      <div style={{ position: "absolute", left: 100, width: 880, top: 270, display: "flex", gap: 8 }}>
        {CHAPTERS.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 5, borderRadius: 3, background: "rgba(255,255,255,0.16)", overflow: "hidden" }}>
            <div style={{ width: `${i < ch ? 100 : i === ch ? 100 * p : 0}%`, height: "100%", background: i === ch ? C.gold : "rgba(255,255,255,0.7)" }} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 100, width: 880, top: 296, height: 56, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, opacity: p }}>
        {logo && <img src={logo} style={{ width: 52, height: 52 }} />}
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, letterSpacing: 5, color: C.gold }}>{String(ch + 1).padStart(2, "0")} · {CHAPTERS[ch]}</div>
      </div>
    </>
  );
};

// titular: blanco, aparece por palabras; *palabra* = dorado
export const PopTitle: React.FC<{ text: string; t: number; t0: number; y?: number; size?: number }> = ({ text, t, t0, y = 372, size = 62 }) => {
  const words = text.split(" ");
  return (
    <div style={{ position: "absolute", left: 100, width: 880, top: y, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0px ${size * 0.24}px` }}>
      {words.map((w, i) => {
        const hl = w.startsWith("*"), word = w.replace(/\*/g, ""), p = lin(t, t0 + i * 0.05, t0 + i * 0.05 + 0.45);
        return <span key={i} style={{ display: "inline-block", fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.12, letterSpacing: -0.5, color: hl ? C.gold : C.white, opacity: p, translate: `0px ${(1 - p) * 24}px` }}>{word}</span>;
      })}
    </div>
  );
};

// tarjeta blanca con esquinas redondeadas y sombra suave
export const CARD = { x: 100, y: 540, w: 940, h: 720 };
const K = 880 / 940;
export const Panel: React.FC<{ t: number; t0: number; children: React.ReactNode; html?: React.ReactNode; bg?: string; shake?: number }> = ({ t, t0, children, html, bg = C.white }) => {
  const p = lin(t, t0, t0 + 0.5);
  return (
    <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, transformOrigin: "left top", scale: `${K}` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: bg, overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,0.35)" }}>
        <div style={{ position: "absolute", inset: 0, opacity: p, translate: `${(1 - p) * 60}px 0px` }}>
          <svg width={CARD.w} height={CARD.h} style={{ position: "absolute", inset: 0 }}>{children}</svg>
          {html}
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, background: C.gold }} />
      </div>
    </div>
  );
};

// etiqueta sobria dentro de la tarjeta
export const Tag: React.FC<{ x: number; y: number; text: string; t: number; t0: number; tone?: "ink" | "red" | "green" | "white"; size?: number; rot?: number }> = ({ x, y, text, t, t0, tone = "ink", size = 28 }) => {
  const p = lin(t, t0, t0 + 0.35);
  if (p <= 0) return null;
  const bg = tone === "red" ? C.red : tone === "green" ? C.green : tone === "white" ? C.white : C.navy;
  const fg = tone === "white" ? C.navy : C.white;
  return <div style={{ position: "absolute", left: x, top: y, translate: `-50% ${-50 + (1 - p) * 30}%`, opacity: p, fontFamily: FONT, fontWeight: 700, fontSize: size, letterSpacing: 2, color: fg, background: bg, border: tone === "white" ? `2px solid ${C.navy}` : "none", borderRadius: 10, padding: "8px 18px", whiteSpace: "nowrap", boxShadow: "0 6px 16px rgba(10,30,53,0.18)" }}>{text}</div>;
};

// cita destacada (reemplaza el globo de cómic): rectángulo limpio con barra dorada
export const Burst: React.FC<{ x: number; y: number; text: string; t: number; t0: number; r?: number; col?: string }> = ({ x, y, text, t, t0 }) => {
  const p = lin(t, t0, t0 + 0.35);
  if (p <= 0) return null;
  const w = text.length * 22 + 60;
  return (
    <g opacity={p} transform={`translate(${x} ${y + (1 - p) * 16})`}>
      <rect x={-w / 2} y={-34} width={w} height={68} rx={12} fill={C.white} stroke="#D5DCE5" strokeWidth={2} />
      <rect x={-w / 2} y={-34} width={8} height={68} rx={4} fill={C.gold} />
      <text x={4} y={11} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill={C.navy}>{text}</text>
    </g>
  );
};

export const Tick: React.FC<{ x: number; y: number; r?: number; p: number }> = ({ x, y, r = 30, p }) => p <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${clamp(p)})`}>
    <circle r={r} fill={C.green} />
    <path d={`M${-r * 0.42} 0 L${-r * 0.1} ${r * 0.32} L${r * 0.45} ${-r * 0.32}`} stroke={C.white} strokeWidth={r * 0.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
export const Cross: React.FC<{ x: number; y: number; r?: number; p: number }> = ({ x, y, r = 30, p }) => p <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${clamp(p)})`}>
    <circle r={r} fill={C.red} />
    <path d={`M${-r * 0.32} ${-r * 0.32} L${r * 0.32} ${r * 0.32} M${r * 0.32} ${-r * 0.32} L${-r * 0.32} ${r * 0.32}`} stroke={C.white} strokeWidth={r * 0.2} strokeLinecap="round" />
  </g>
);

// subtítulos: texto blanco sobre franja marina translúcida; palabra actual en dorado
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
  const cur = pg.words.filter((w) => t >= w.t).length - 1;
  return (
    <div style={{ position: "absolute", left: 130, width: 820, top: 1330, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "2px 14px", padding: "12px 26px", background: "rgba(6,20,38,0.55)", borderRadius: 16 }}>
        {pg.words.map((w, i) => {
          const said = i <= cur, now = i === cur;
          return <span key={i} style={{ fontFamily: FONT, fontWeight: 800, fontSize: 52, lineHeight: 1.2, color: now ? C.gold : said ? C.white : "rgba(255,255,255,0.25)" }}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};
