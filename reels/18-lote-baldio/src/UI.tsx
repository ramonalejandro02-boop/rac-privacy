// Estilo "ficha didáctica": papel cuadriculado, encabezado fijo con capítulo y progreso,
// una tarjeta blanca para la ilustración y subtítulos en una franja fija. Solo tinta + un acento.
import React from "react";
import { C, FONT, VO, sp, lin, clamp, Line } from "./lib";

export const CHAPTERS = ["EL CASO", "LA REGLA", "EL ERROR", "LA SOLUCIÓN", "QUÉ HACER"];

// fondo de papel con cuadrícula suave
export const Paper: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0 L0 0 0 60" fill="none" stroke={C.line} strokeWidth={2} /></pattern></defs>
    <rect width={1080} height={1920} fill={C.paper} />
    <rect width={1080} height={1920} fill="url(#grid)" />
  </svg>
);

// encabezado: barra de progreso por capítulos, etiqueta del capítulo y titular
export const Header: React.FC<{ ch: number; title: string; t: number; t0: number; c0: number; logo: string }> = ({ ch, title, t, t0, c0, logo }) => {
  const p = lin(t, t0, t0 + 0.5), pc = lin(t, c0, c0 + 0.6);
  return (
    <>
      <div style={{ position: "absolute", left: 100, top: 272, width: 880, display: "flex", gap: 10 }}>
        {CHAPTERS.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(27,35,64,0.12)", overflow: "hidden" }}>
            <div style={{ width: `${i < ch ? 100 : i === ch ? 100 * clamp(pc) : 0}%`, height: "100%", background: i === ch ? C.acc : C.ink }} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 100, width: 880, top: 304, height: 60, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: pc }}>
        <img src={logo} style={{ width: 58, height: 58 }} />
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.white, background: C.acc, borderRadius: 10, padding: "4px 14px" }}>{String(ch + 1).padStart(2, "0")}</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: C.acc }}>{CHAPTERS[ch]}</div>
      </div>
      <div style={{ position: "absolute", left: 100, top: 378, width: 880, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 58, lineHeight: 1.08, color: C.ink, letterSpacing: -1, opacity: p, translate: `0px ${(1 - p) * 30}px` }}>{title}</div>
    </>
  );
};

// tarjeta blanca donde vive la ilustración (coordenadas internas 940 x 720)
export const CARD = { x: 100, y: 516, w: 940, h: 720 };
const K = 880 / 940; // la tarjeta mide 880 x 674 en pantalla
export const Card: React.FC<{ t: number; t0: number; children: React.ReactNode; html?: React.ReactNode; bg?: string }> = ({ t, t0, children, html, bg = C.card }) => {
  const p = lin(t, t0, t0 + 0.55);
  return (
    <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, scale: `${K}`, transformOrigin: "left top", borderRadius: 38, background: bg, overflow: "hidden", boxShadow: "0 2px 0 rgba(27,35,64,0.08), 0 24px 50px rgba(27,35,64,0.10)" }}>
      <div style={{ position: "absolute", inset: 0, opacity: p, translate: `${(1 - p) * 80}px 0px` }}>
        <svg width={CARD.w} height={CARD.h} style={{ position: "absolute", inset: 0 }}>{children}</svg>
        {html}
      </div>
    </div>
  );
};

// etiqueta dentro de la tarjeta (tinta o acento)
export const Tag: React.FC<{ x: number; y: number; text: string; t: number; t0: number; tone?: "ink" | "acc" | "red" | "soft"; size?: number }> = ({ x, y, text, t, t0, tone = "ink", size = 28 }) => {
  const p = sp(t, t0, 14);
  if (p <= 0) return null;
  const bg = tone === "acc" ? C.acc : tone === "red" ? C.red : tone === "soft" ? C.paper : C.ink;
  const fg = tone === "soft" ? C.ink : C.white;
  return <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: `${p}`, fontFamily: FONT, fontWeight: 800, fontSize: size, letterSpacing: 2, color: fg, background: bg, borderRadius: 12, padding: "8px 18px", whiteSpace: "nowrap" }}>{text}</div>;
};

// palomita y equis dibujadas
export const Tick: React.FC<{ x: number; y: number; r?: number; p: number }> = ({ x, y, r = 30, p }) => p <= 0 ? null : (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * clamp(p * 2)} fill={C.acc} />
    <path d={`M${-r * 0.45} 0 L${-r * 0.1} ${r * 0.35} L${r * 0.5} ${-r * 0.35}`} stroke={C.white} strokeWidth={r * 0.22} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp(p * 2 - 0.6)} />
  </g>
);
export const Cross: React.FC<{ x: number; y: number; r?: number; p: number }> = ({ x, y, r = 30, p }) => p <= 0 ? null : (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * clamp(p * 2)} fill={C.red} />
    <path d={`M${-r * 0.35} ${-r * 0.35} L${r * 0.35} ${r * 0.35} M${r * 0.35} ${-r * 0.35} L${-r * 0.35} ${r * 0.35}`} stroke={C.white} strokeWidth={r * 0.22} strokeLinecap="round" opacity={clamp(p * 2 - 0.6)} />
  </g>
);

// subtítulos en franja fija: tinta sobre papel, palabra actual con marcador
type Page = { t: number; end: number; words: { w: string; t: number }[] };
const pages: Page[] = (() => {
  const out: Page[] = [];
  VO.lines.filter((l: Line) => l.scene !== "cierre").forEach((l) => {
    let cur: Page | null = null;
    l.words.forEach((w, i) => {
      if (!cur) cur = { t: w.t, end: w.end, words: [] };
      cur.words.push({ w: w.w, t: w.t }); cur.end = w.end;
      const brk = /[,.;:!?]$/.test(w.w) && cur.words.length >= 2;
      if (cur.words.length >= 6 || brk || i === l.words.length - 1) { out.push(cur); cur = null; }
    });
  });
  for (let i = 0; i < out.length; i++) out[i].end = Math.min(out[i].end + 0.5, i + 1 < out.length ? out[i + 1].t : 1e9);
  return out;
})();
export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const pg = pages.find((p) => t >= p.t && t < p.end);
  if (!pg) return null;
  const cur = pg.words.filter((w) => t >= w.t).length - 1;
  return (
    <div style={{ position: "absolute", left: 130, width: 820, top: 1330, height: 150, display: "flex", flexWrap: "wrap", justifyContent: "center", alignContent: "center", gap: "4px 16px" }}>
      {pg.words.map((w, i) => {
        const said = i <= cur, now = i === cur;
        return (
          <span key={i} style={{ position: "relative", isolation: "isolate", fontFamily: FONT, fontWeight: 800, fontSize: 54, lineHeight: 1.2, color: C.ink, opacity: said ? 1 : 0.18 }}>
            {now && <span style={{ position: "absolute", left: -6, right: -6, top: "48%", bottom: 2, background: C.hl, borderRadius: 6, zIndex: -1 }} />}
            {w.w}
          </span>
        );
      })}
    </div>
  );
};
