// Capa gráfica: fondos con profundidad, títulos cinéticos, chips, tarjetas, subtítulos y destellos.
import React from "react";
import { C, FONT, VO, sp, clamp, Line } from "./lib";

export const Defs: React.FC = () => (
  <defs>
    <filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="14" /></filter>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60" /></filter>
    <pattern id="dots" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="18" cy="18" r="2.2" fill="rgba(255,255,255,0.10)" /></pattern>
  </defs>
);

// fondo: degradado + manchas de luz que flotan + retícula de puntos
export const Bg: React.FC<{ top: string; bot: string; t: number; blobs?: string[] }> = ({ top, bot, t, blobs = [C.violet, C.coral, C.sky] }) => (
  <>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${top} 0%, ${bot} 100%)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <Defs />
      {blobs.map((c, i) => (
        <circle key={i} cx={200 + i * 340 + Math.sin(t * 0.4 + i * 2) * 80} cy={420 + i * 380 + Math.cos(t * 0.3 + i) * 90} r={260} fill={c} opacity={0.32} filter="url(#soft)" />
      ))}
      <rect width={1080} height={1920} fill="url(#dots)" />
    </svg>
  </>
);

// título cinético palabra por palabra; *palabra* = palabra resaltada con marcador
export const KTitle: React.FC<{ text: string; y: number; t: number; t0: number; size?: number; color?: string; mark?: string; markText?: string; rot?: number; stagger?: number }> = ({ text, y, t, t0, size = 110, color = C.cream, mark = C.coral, markText = C.white, rot = -2, stagger = 0.07 }) => {
  if (t < t0) return null;
  const words = text.split(" ");
  return (
    <div style={{ position: "absolute", left: 80, width: 920, top: y, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: `${size * 0.08}px ${size * 0.26}px`, rotate: `${rot}deg` }}>
      {words.map((w, i) => {
        const hl = w.startsWith("*"), word = w.replace(/\*/g, ""), p = sp(t, t0 + i * stagger, 12);
        const m = hl ? sp(t, t0 + i * stagger + 0.18, 20) : 0;
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: -1, color: hl ? markText : color, opacity: clamp(p * 2), translate: `0px ${(1 - p) * size * 0.7}px`, scale: `${0.6 + 0.4 * p}`, textShadow: "0 8px 0 rgba(10,10,40,0.28)", textTransform: "uppercase" }}>
            {hl && <span style={{ position: "absolute", left: -size * 0.12, right: -size * 0.12, top: size * 0.1, bottom: size * 0.02, background: mark, borderRadius: size * 0.16, scale: `${m} 1`, transformOrigin: "left center", zIndex: -1, rotate: "1.5deg" }} />}
            {word}
          </span>
        );
      })}
    </div>
  );
};

// chip con ícono a la izquierda
export const Chip: React.FC<{ x: number; y: number; t: number; t0: number; text: string; bg?: string; fg?: string; size?: number; icon?: React.ReactNode; rot?: number }> = ({ x, y, t, t0, text, bg = C.cream, fg = C.ink, size = 44, icon, rot = 0 }) => {
  const p = sp(t, t0, 11);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: `${p}`, rotate: `${rot}deg`, display: "flex", alignItems: "center", gap: 18, padding: `${size * 0.32}px ${size * 0.6}px`, background: bg, borderRadius: 999, boxShadow: "0 14px 0 rgba(10,10,40,0.22), 0 20px 40px rgba(0,0,0,0.25)", fontFamily: FONT, fontWeight: 900, fontSize: size, color: fg, whiteSpace: "nowrap", textTransform: "uppercase" }}>
      {icon && <svg width={size * 1.1} height={size * 1.1} viewBox="-50 -50 100 100">{icon}</svg>}
      {text}
    </div>
  );
};

// tarjeta de paso numerado
export const StepCard: React.FC<{ y: number; n: number; title: string; sub: string; col: string; on: boolean; t: number; t0: number; logo?: string }> = ({ y, n, title, sub, col, on, t, t0, logo }) => {
  const p = sp(t, t0, 14);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top: y, height: 160, translate: `${(1 - p) * (n % 2 ? 1000 : -1000)}px 0px`, opacity: on ? 1 : 0.55, scale: on ? "1.02" : "0.96", display: "flex", alignItems: "center", gap: 28, padding: "0 34px", boxSizing: "border-box", background: C.cream, borderRadius: 36, boxShadow: on ? `0 0 0 8px ${col}, 0 24px 50px rgba(0,0,0,0.35)` : "0 14px 30px rgba(0,0,0,0.25)" }}>
      <div style={{ width: 104, height: 104, borderRadius: 999, background: col, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.white, flexShrink: 0 }}>{n}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.ink, lineHeight: 1.05 }}>{title}</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: "#5A5470", marginTop: 6 }}>{sub}</div>
      </div>
      {logo && <img src={logo} style={{ width: 110, height: 110 }} />}
    </div>
  );
};

// subtítulos: grupos de hasta 5 palabras, aparecen al decirse, la palabra actual en amarillo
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
  for (let i = 0; i < out.length; i++) out[i].end = Math.min(out[i].end + 0.5, i + 1 < out.length ? out[i + 1].t : 1e9);
  return out;
})();
export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const pg = pages.find((p) => t >= p.t && t < p.end);
  if (!pg) return null;
  const cur = pg.words.filter((w) => t >= w.t).length - 1;
  return (
    <div style={{ position: "absolute", left: 160, width: 740, top: 1300, height: 140, display: "flex", flexWrap: "wrap", justifyContent: "center", alignContent: "flex-end", gap: "0px 24px" }}>
      {pg.words.map((w, i) => {
        const said = i <= cur, now = i === cur, pop = now ? 1 + 0.16 * clamp(1 - (t - w.t) / 0.14) : 1;
        return (
          <span key={i} style={{ fontFamily: FONT, fontWeight: 800, fontSize: 60, lineHeight: 1.15, color: now ? C.sun : C.white, opacity: said ? 1 : 0, scale: `${pop}`, transformOrigin: "left bottom", WebkitTextStroke: "12px #0B0B1A", paintOrder: "stroke fill", textShadow: "0 6px 14px rgba(0,0,0,0.45)" }}>{w.w}</span>
        );
      })}
    </div>
  );
};

export const BrandPill: React.FC<{ logo: string }> = ({ logo }) => (
  <div style={{ position: "absolute", left: 540, top: 300, translate: "-50% -50%", display: "flex", alignItems: "center", gap: 12, padding: "8px 26px 8px 10px", background: "rgba(255,246,233,0.95)", borderRadius: 999, boxShadow: "0 8px 20px rgba(0,0,0,0.25)" }}>
    <img src={logo} style={{ width: 54, height: 54 }} />
    <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: C.navy, letterSpacing: 1 }}>CONAFEPH</span>
  </div>
);

// cortina de transición: una franja diagonal de color que barre la pantalla en el corte
export const Wipe: React.FC<{ t: number; at: number; col: string }> = ({ t, at, col }) => {
  const d = t - (at - 0.28);
  if (d < 0 || d > 0.56) return null;
  const k = d / 0.56, x = -1600 + k * 3200;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={`M${x} 0 L${x + 900} 0 L${x + 300} 1920 L${x - 600} 1920 Z`} fill={col} />
      <path d={`M${x + 900} 0 L${x + 1000} 0 L${x + 400} 1920 L${x + 300} 1920 Z`} fill={C.sun} />
    </svg>
  );
};

// grano de película
export const Grain: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 12) % 50} /></filter>
    <rect width={1080} height={1920} filter="url(#grain)" />
  </svg>
);
