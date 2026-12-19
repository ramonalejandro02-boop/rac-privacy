import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import KIT from "./kit.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
// paleta "taller"
const INK = "#0B0B0C", WOOD = "#F5A623", CREAM = "#FFF4E0", RED = "#FF3B30", CYAN = "#49D8FF", GREEN = "#3DDC84", STONE = "#C9CDD2";
const MONO = "JetBrains Mono";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth); // tiempo de voz absoluto
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;

// ---------- montaje: tiempo de voz -> fuente ----------
type Cam = { fx: number; fy: number; z: number; tx: number; ty: number };
type Seg = { a: number; b: number; src?: number; rate?: number; img?: string; cam?: [Cam, Cam]; dark?: number; blur?: number };
const SRC_HITS = [0.66, 1.59, 2.15, 3.16, 3.61, 3.96, 4.71, 5.07, 5.49, 6.26, 6.61, 8.03, 9.55, 11.1, 12.6, 14.1];
const camK = (fx: number, fy: number, z: number, tx = fx, ty = fy): Cam => ({ fx, fy, z, tx, ty });
const SEGS: Seg[] = [
  { a: -COVER, b: 3.99, src: 7.05, rate: 1 },
  { a: 3.99, b: 6.47, img: "s0.3", cam: [camK(430, 1300, 1.0), camK(430, 1440, 1.45, 540, 1150)] },
  { a: 6.47, b: st("c1"), src: 1.6, rate: 1.35 },
  { a: st("c1"), b: 14.55, src: 0.0, rate: 0.5 },
  { a: 14.55, b: st("c2"), img: "s0.3", cam: [camK(405, 1530, 1.5, 540, 1100), camK(405, 1530, 2.1, 540, 1000)] },
  { a: st("c2"), b: 23.3, src: 9.0, rate: 0.5 },
  { a: 23.3, b: 25.6, src: 10.65, rate: 1 },
  { a: 25.6, b: 27.0, img: "s0.3", cam: [camK(430, 900, 1.12, 540, 900), camK(430, 900, 1.0, 540, 900)], dark: 0.25 },
  { a: 27.0, b: st("c3"), src: 13.86, rate: 0.6 },
  { a: st("c3"), b: 31.0, src: 2.2, rate: 1.2 },
  { a: 31.0, b: st("c4"), img: "s4.8", cam: [camK(300, 600, 1.0), camK(300, 600, 1.12, 360, 640)], dark: 0.62, blur: 3 },
  { a: st("c4"), b: 36.6, src: 5.0, rate: 1 },
  { a: 36.6, b: st("cierre"), img: "s4.8", cam: [camK(540, 960, 1.15), camK(540, 960, 1.3)], dark: 0.7, blur: 16 },
  { a: st("cierre"), b: 51.9, src: 0.4, rate: 0.5 },
  { a: 51.9, b: END, src: 13.52, rate: 0.65 },
];
// golpes visibles en el tiempo de voz
const HITS: { v: number; slow: boolean }[] = [];
for (const s of SEGS) if (s.src !== undefined) for (const h of SRC_HITS) {
  const v = s.a + (h - s.src) / s.rate!;
  if (v >= s.a && v < s.b) HITS.push({ v, slow: s.rate! < 0.9 });
}

const camAt = (s: Seg, v: number) => {
  const p = prog(v, s.a, s.b - s.a, INOUT);
  const [c0, c1] = s.cam!;
  const z = lerp(p, c0.z, c1.z), fx = lerp(p, c0.fx, c1.fx), fy = lerp(p, c0.fy, c1.fy), tx = lerp(p, c0.tx, c1.tx), ty = lerp(p, c0.ty, c1.ty);
  const ox = Math.min(0, Math.max(1080 - 1080 * z, tx - fx * z));
  const oy = Math.min(0, Math.max(1920 - 1920 * z, ty - fy * z));
  return { z, ox, oy, pt: (x: number, y: number) => [ox + x * z, oy + y * z] as [number, number] };
};
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];

// ---------- sonido ----------
type Take = { file: string; onset_s: number; peak_s: number; dur_s: number };
const ROLES = (KIT as unknown as { roles: Record<string, { align?: string; takes: Take[] } | null> }).roles;
const used: Record<string, number> = {};
const SFX: { at: number; file: string; vol: number; d: number }[] = [];
const fx = (role: string, v: number, vol = 1) => {
  const r = ROLES[role]!; const k = (used[role] = (used[role] ?? -1) + 1);
  const tk = r.takes[k % r.takes.length];
  SFX.push({ at: Math.max(0, COVER + v + 1 / FPS - (r.align === "peak" ? tk.peak_s : tk.onset_s)), file: `sfx/${tk.file}`, vol, d: tk.dur_s });
};
const REAL = ["hits/h1.59.wav", "hits/h8.03.wav", "hits/h12.6.wav", "hits/h14.1.wav"];
HITS.forEach((h, i) => {
  SFX.push({ at: Math.max(0, COVER + h.v - 0.03), file: REAL[i % REAL.length], vol: h.slow ? 1.5 : 1.1, d: 0.6 });
  if (h.slow) fx("hit", h.v, 0.7);
});
for (const s of SEGS.slice(1)) if (s.a > 0.5) fx("whoosh.short", s.a - 0.08, 0.45);
fx("land", w("hook", /^enterrado$/), 0.9); fx("land", w("hook", /^clavado$/), 0.9); fx("land", w("hook", /^pegado$/), 0.9);
fx("pop", w("hook", /^apoyado$/)); fx("tock", w("hook", /^piedra$/)); fx("whoosh.long", w("hook", /^terremotos$/) - 0.2, 0.6);
fx("pop", w("c1", /^tradicional$/)); fx("pop", w("c1", /^madera$/, 0)); fx("tock", w("c1", /^piedra$/, 0));
fx("tick", w("c1", /^humedad$/), 0.6); fx("click.confirm", w("c1", /^pudre$/) + 0.2);
fx("pop", w("c2", /^mazo$/)); fx("pop", w("c2", /^poco$/, 0) + 0.2, 0.7); fx("click.confirm", w("c2", /^centrado$/)); fx("click.confirm", w("c2", /^derecho$/));
fx("whoosh.short", w("c3", /^arriba$/), 0.5); fx("whoosh.long", 31.0, 0.5); fx("snap", w("c3", /^rompecabezas$/) + 0.15); fx("land", w("c3", /^clavo$/), 0.8);
fx("whoosh.long", w("c4", /^tiembla$/) - 0.3, 0.6); fx("tick", w("c4", /^deslizarse$/), 0.6); fx("pop", w("c4", /^flexionan$/));
fx("hit", w("c4", /^romperse$/), 0.8); fx("click.confirm", w("c4", /^energia$/) + 0.3);
fx("pop", w("cierre", /^mil$/)); fx("tick", w("cierre", /^manana$/), 0.5);

// ---------- utilidades visuales ----------
const pill = (bg: string, fg = INK, fs = 44): React.CSSProperties => ({
  position: "absolute", display: "inline-flex", alignItems: "center", gap: 14, padding: "14px 30px", borderRadius: 16,
  background: bg, color: fg, fontFamily: "Nunito", fontWeight: 1000, fontSize: fs, whiteSpace: "nowrap", boxShadow: "0 18px 40px rgba(0,0,0,.55)",
});
/** aparece con resorte y sale */
const pop = (v: number, a: number, b = 1e9): React.CSSProperties => {
  const p = prog(v, a, 0.45, EXPO), o = prog(v, b, 0.2, IN);
  return { opacity: Math.min(1, p * 2) * (1 - o), scale: `${lerp(p, 0.6, 1) * (1 - o * 0.1)}`, filter: `blur(${(1 - p) * 8 + o * 8}px)` };
};
const center = (top: number): React.CSSProperties => ({ left: 540, top, translate: "-50% 0" });
const kick = (v: number) => HITS.reduce((a, h) => a + (v >= h.v ? Math.exp(-(v - h.v) * 9) * (h.slow ? 1 : 0.55) : 0), 0);

// ---------- capa de video ----------
const Footage: React.FC = () => {
  const v = useT() - COVER;
  const s = segAt(v);
  const quake = prog(v, w("hook", /^terremotos$/) - 0.05, 0.15) * (1 - prog(v, st("c1") - 0.25, 0.25))
    + prog(v, st("c4"), 0.2) * (1 - prog(v, 36.5, 0.15));
  const sx = quake * (Math.sin(v * 53) * 18 + Math.sin(v * 31) * 10), sy = quake * Math.sin(v * 41) * 12, rot = quake * Math.sin(v * 37) * 0.8;
  const k = kick(v);
  const cut = SEGS.reduce((a, g) => a + (v >= g.a && g.a > 0 ? Math.exp(-(v - g.a) * 7) : 0), 0);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ translate: `${sx}px ${sy}px`, rotate: `${rot}deg`, scale: `${1.0 + k * 0.05 + cut * 0.06 + quake * 0.06}`, filter: "contrast(1.06) saturate(1.12)" }}>
        {SEGS.map((g, i) => {
          const from = Math.round((g.a + COVER) * FPS), dur = Math.round((g.b + COVER) * FPS) - from;
          if (g.src !== undefined)
            return (
              <Sequence key={i} from={from} durationInFrames={dur} name={`clip${i}`}>
                <OffthreadVideo src={staticFile("clip.mp4")} trimBefore={Math.round(g.src * FPS)} playbackRate={g.rate} muted style={{ width: 1080, height: 1920 }} />
              </Sequence>
            );
          if (s !== g) return null;
          const c = camAt(g, v);
          return (
            <AbsoluteFill key={i}>
              <Img src={staticFile(`img/${g.img}.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", translate: `${c.ox}px ${c.oy}px`, scale: `${c.z}`, filter: `blur(${g.blur ?? 0}px)` }} />
              <AbsoluteFill style={{ background: `rgba(8,8,10,${g.dark ?? 0})` }} />
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
      {/* destello en golpes y cortes */}
      <AbsoluteFill style={{ background: CREAM, opacity: Math.min(0.35, k * 0.22 + cut * 0.25), mixBlendMode: "overlay" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 58%, rgba(0,0,0,.7) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- gráficos por escena ----------
const Stamp: React.FC<{ v: number; at: number; out: number; top: number; children: React.ReactNode }> = ({ v, at, out, top, children }) => {
  const p = prog(v, at, 0.22, EXPO), o = prog(v, out, 0.25, IN);
  if (v < at) return null;
  return (
    <div style={{ position: "absolute", left: 540, top, translate: `-50% 0`, rotate: `${-5 + o * 25}deg`, scale: `${lerp(p, 2.2, 1)}`, opacity: Math.min(1, p * 3) * (1 - o),
      border: `8px solid ${RED}`, borderRadius: 14, padding: "6px 30px", background: "rgba(10,10,12,.62)", color: RED,
      fontFamily: "Nunito", fontWeight: 1000, fontSize: 68, letterSpacing: 2, whiteSpace: "nowrap", } as React.CSSProperties}>
      {children}
    </div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; c: string; p: number; wdt?: number }> = ({ x1, y1, x2, y2, c, p, wdt = 8 }) => {
  const x = lerp(p, x1, x2), y = lerp(p, y1, y2), a = Math.atan2(y2 - y1, x2 - x1);
  const h = 26;
  return (
    <g opacity={p > 0 ? 1 : 0}>
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={c} strokeWidth={wdt} strokeLinecap="round" />
      <path d={`M${x} ${y} L${x - h * Math.cos(a - 0.5)} ${y - h * Math.sin(a - 0.5)} M${x} ${y} L${x - h * Math.cos(a + 0.5)} ${y - h * Math.sin(a + 0.5)}`} stroke={c} strokeWidth={wdt} strokeLinecap="round" fill="none" />
    </g>
  );
};

/** columna + piedra en la foto ancha (s0.3), en coordenadas de imagen */
const COL = { x0: 300, x1: 560, yTop: 0, yBase: 1450 };
const STN = { x0: 296, x1: 512, y0: 1440, y1: 1628 };

const Hook: React.FC<{ v: number }> = ({ v }) => {
  const e = w("hook", /^enterrado$/), c = w("hook", /^clavado$/), pg = w("hook", /^pegado$/), ap = w("hook", /^apoyado$/), pi = w("hook", /^piedra$/), te = w("hook", /^terremotos$/);
  const s = SEGS[1];
  const out1 = 3.85;
  return (
    <>
      <Stamp v={v} at={e} out={out1} top={430}>✕ ENTERRADO</Stamp>
      <Stamp v={v} at={c} out={out1 + 0.05} top={580}>✕ CLAVADO</Stamp>
      <Stamp v={v} at={pg} out={out1 + 0.1} top={730}>✕ PEGADO</Stamp>
      {v >= s.a && v < s.b && (() => {
        const cm = camAt(s, v);
        const [ax, ay] = cm.pt(COL.x0, STN.y0 + 4), [bx] = cm.pt(COL.x1 - 40, 0), [, top] = cm.pt(0, 900);
        const [sx0, sy0] = cm.pt(STN.x0, STN.y0), [sx1, sy1] = cm.pt(STN.x1, STN.y1);
        const pa = prog(v, ap, 0.5), pp = prog(v, pi - 0.1, 0.5);
        return (
          <>
            <svg width={1080} height={1920} style={{ position: "absolute" }}>
              {/* gravedad */}
              {[0, 1, 2].map((i) => <Arrow key={i} x1={lerp(i / 2, ax + 40, bx - 30)} y1={top} x2={lerp(i / 2, ax + 40, bx - 30)} y2={ay - 60} c={CYAN} p={prog(v, ap - 0.2 + i * 0.08, 0.5)} />)}
              {/* línea de contacto */}
              <line x1={ax - 30} x2={lerp(pa, ax - 30, bx + 60)} y1={ay} y2={ay} stroke={CYAN} strokeWidth={10} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${CYAN})` }} />
              <rect x={sx0} y={sy0} width={sx1 - sx0} height={sy1 - sy0} rx={40} fill="none" stroke={WOOD} strokeWidth={8} strokeDasharray={`${pp * 1400} 2000`} style={{ filter: `drop-shadow(0 0 10px ${WOOD})` }} />
            </svg>
            <div style={{ ...pill(CYAN, INK, 52), ...center(420), ...pop(v, ap - 0.05) }}>SOLO APOYADO</div>
            <div style={{ ...pill(WOOD, INK, 40), left: Math.min(Math.max(sx1 + 24, 140), 700), top: Math.min(sy0 + 10, 1240), ...pop(v, pi) }}>PIEDRA</div>
          </>
        );
      })()}
      {v >= te - 0.1 && v < st("c1") && (
        <>
          <Seismo v={v} top={760} />
          <div style={{ ...pill(RED, CREAM, 64), ...center(470), ...pop(v, te - 0.05, st("c1") - 0.2) }}>⚠ TERREMOTOS</div>
        </>
      )}
    </>
  );
};

/** sismógrafo que se dibuja de izquierda a derecha */
const Seismo: React.FC<{ v: number; top: number; amp?: number }> = ({ v, top, amp = 1 }) => {
  const pts: string[] = [];
  for (let x = 120; x <= 960; x += 8) {
    const env = Math.exp(-Math.pow((x - 540) / 260, 2));
    const y = Math.sin(x * 0.21 + v * 30) * 70 * env * amp + Math.sin(x * 0.57 + v * 17) * 18 * env * amp;
    pts.push(`${x},${y}`);
  }
  return (
    <svg width={1080} height={300} style={{ position: "absolute", left: 0, top: top - 150 }}>
      <polyline points={pts.map((p) => { const [x, y] = p.split(",").map(Number); return `${x},${150 + y}`; }).join(" ")} fill="none" stroke={RED} strokeWidth={7} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px ${RED})` }} />
    </svg>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => {
  const tr = w("c1", /^tradicional$/), md = w("c1", /^madera$/, 0), pi = w("c1", /^piedra$/, 0), hu = w("c1", /^humedad$/), pu = w("c1", /^pudre$/);
  const s = SEGS[4];
  return (
    <>
      <div style={{ ...pill("rgba(10,10,12,.78)", CREAM, 40), ...center(430), border: `3px solid ${WOOD}`, ...pop(v, tr - 0.2, 14.4) }}>
        <span style={{ color: WOOD }}>CARPINTERÍA</span> TRADICIONAL CHINA
      </div>
      {v >= s.a && v < s.b && (() => {
        const cm = camAt(s, v);
        const [cx0, cy0] = cm.pt(COL.x0 + 6, 980), [cx1, cy1] = cm.pt(COL.x1 - 30, STN.y0);
        const [sx0, sy0] = cm.pt(STN.x0, STN.y0), [sx1, sy1] = cm.pt(STN.x1, STN.y1);
        const ph = prog(v, hu - 0.4, 0.4), drops = [];
        for (let i = 0; i < 14; i++) {
          const per = 1.4, ph2 = (((v - hu + 0.4) / per + i * 0.37) % 1 + 1) % 1;
          const x = lerp((i * 0.61) % 1, sx0 - 60, sx1 + 60);
          const y = lerp(ph2, sy1 + 300, sy0 + 30);
          drops.push(<path key={i} d={`M${x} ${y - 22} C ${x + 14} ${y - 2}, ${x + 12} ${y + 14}, ${x} ${y + 14} C ${x - 12} ${y + 14}, ${x - 14} ${y - 2}, ${x} ${y - 22} Z`} fill={CYAN} opacity={ph * Math.min(1, ph2 * 4) * (1 - prog(ph2, 0.75, 0.25)) * (1 - prog(v, s.b - 0.3, 0.3))} />);
        }
        const blk = prog(v, hu + 0.3, 0.4);
        return (
          <>
            <svg width={1080} height={1920} style={{ position: "absolute" }}>
              <rect x={cx0} y={cy0} width={cx1 - cx0} height={cy1 - cy0} fill="none" stroke={WOOD} strokeWidth={7} strokeDasharray={`${prog(v, md - 0.2, 0.6) * 2400} 3000`} />
              <rect x={sx0} y={sy0} width={sx1 - sx0} height={sy1 - sy0} rx={36} fill="rgba(201,205,210,.12)" stroke={STONE} strokeWidth={8} strokeDasharray={`${prog(v, pi - 0.1, 0.6) * 2400} 3000`} />
              {drops}
              <line x1={sx0 - 40} x2={sx1 + 40} y1={sy0 - 2} y2={sy0 - 2} stroke={CYAN} strokeWidth={10} opacity={blk} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px ${CYAN})` }} />
            </svg>
            <div style={{ ...pill(WOOD, INK, 40), left: Math.min(cx1 + 26, 700), top: Math.max(560, cy0 + 60), ...pop(v, md) }}>MADERA</div>
            <div style={{ ...pill(STONE, INK, 40), left: Math.min(sx1 + 26, 700), top: Math.min(sy0 + 30, 1200), ...pop(v, pi) }}>PIEDRA</div>
            <div style={{ ...pill(CYAN, INK, 46), ...center(430), ...pop(v, hu - 0.1, pu - 0.15) }}>HUMEDAD ↑ BLOQUEADA</div>
            <div style={{ ...pill(GREEN, INK, 56), ...center(430), ...pop(v, pu - 0.05) }}>✓ NO SE PUDRE</div>
          </>
        );
      })()}
    </>
  );
};

const Toc: React.FC<{ v: number; at: number; top?: number }> = ({ v, at, top = 560 }) => {
  if (v < at || v > at + 0.9) return null;
  const p = prog(v, at, 0.25, EXPO), o = prog(v, at + 0.55, 0.3, IN);
  const lines = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, r0 = lerp(p, 60, 150), r1 = lerp(p, 90, 260);
    lines.push(<line key={i} x1={540 + r0 * Math.cos(a)} y1={top + 60 + r0 * Math.sin(a)} x2={540 + r1 * Math.cos(a)} y2={top + 60 + r1 * Math.sin(a)} stroke={WOOD} strokeWidth={9} strokeLinecap="round" opacity={1 - o} />);
  }
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>{lines}</svg>
      <div style={{ position: "absolute", left: 540, top, translate: "-50% 0", scale: `${lerp(p, 2, 1)}`, opacity: 1 - o, rotate: "-4deg",
        fontFamily: "Nunito", fontWeight: 1000, fontSize: 120, color: CREAM, WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke", textShadow: `0 8px 0 ${INK}` }}>¡TOC!</div>
    </>
  );
};

const C2: React.FC<{ v: number }> = ({ v }) => {
  const mz = w("c2", /^mazo$/), ce = w("c2", /^centrado$/), de = w("c2", /^derecho$/), as = w("c2", /^astillar$/);
  const hits = HITS.filter((h) => h.v >= st("c2") && h.v < st("c3"));
  const s = SEGS[7];
  return (
    <>
      <Toc v={v} at={hits[0].v} />
      <div style={{ ...pill(WOOD, INK, 50), ...center(800), ...pop(v, mz - 0.05, 23.2) }}>MAZO DE MADERA</div>
      {hits.slice(1, 3).map((h, i) => (
        <div key={i} style={{ ...pill("rgba(10,10,12,.8)", WOOD, 56), border: `3px solid ${WOOD}`, ...center(470 + i * 120), ...pop(v, h.v, 25.55) }}>← {i + 1} mm</div>
      ))}
      {v >= s.a && v < s.b && (() => {
        const cm = camAt(s, v);
        const [px, py0] = cm.pt(432, 60), [, py1] = cm.pt(0, 1440);
        const pl = prog(v, s.a, 0.6);
        return (
          <>
            <svg width={1080} height={1920} style={{ position: "absolute" }}>
              <line x1={px} x2={px} y1={py0} y2={lerp(pl, py0, py1)} stroke={CYAN} strokeWidth={6} strokeDasharray="22 16" style={{ filter: `drop-shadow(0 0 8px ${CYAN})` }} />
              <path d={`M${px - 26} ${lerp(pl, py0, py1)} L${px + 26} ${lerp(pl, py0, py1)} L${px} ${lerp(pl, py0, py1) + 44} Z`} fill={CYAN} />
              <path d={`M${px + 90} ${py1 - 4} L${px + 90} ${py1 - 90} M${px + 90} ${py1 - 4} L${px + 176} ${py1 - 4}`} stroke={GREEN} strokeWidth={7} fill="none" opacity={prog(v, de - 0.1, 0.3)} />
            </svg>
            <div style={{ ...pill(GREEN, INK, 50), left: 140, top: 480, ...pop(v, ce - 0.05) }}>✓ CENTRADO</div>
            <div style={{ ...pill(GREEN, INK, 50), left: 140, top: 600, ...pop(v, de - 0.05) }}>✓ DERECHO 90°</div>
          </>
        );
      })()}
      {v >= 27.0 && <div style={{ ...pill("rgba(10,10,12,.8)", CREAM, 44), border: `3px solid ${GREEN}`, ...center(400), ...pop(v, as - 0.1, st("c3") - 0.15) }}>
        madera <span style={{ color: WOOD }}>vs</span> madera = <span style={{ color: GREEN }}>sin astillas</span></div>}
      {v >= 27.0 && <Toc v={v} at={hits[hits.length - 1].v} top={640} />}
    </>
  );
};

const C3: React.FC<{ v: number }> = ({ v }) => {
  const ar = w("c3", /^arriba$/), rc = w("c3", /^rompecabezas$/), cl = w("c3", /^clavo$/), en = w("c3", /^encajan$/);
  const a = 31.0;
  // ensamble de caja y espiga (vista lateral, rayos X)
  const slide = prog(v, Math.max(a, en + 0.6), Math.max(0.5, rc + 0.15 - Math.max(a, en + 0.6)), INOUT);
  const snap = prog(v, rc + 0.15, 0.3);
  const bx = lerp(slide, 1000, 560); // borde izquierdo del cuerpo de la viga
  const show = prog(v, a, 0.4);
  const P = { x0: 400, x1: 560, y0: 420, y1: 1220 };
  const by0 = 700, by1 = 900, ty0 = 745, ty1 = 855;
  return (
    <>
      <div style={{ ...pill(WOOD, INK, 52), ...center(430), ...pop(v, ar - 0.1, a - 0.1) }}>↑ ARRIBA</div>
      {v >= a - 0.05 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: show }}>
          <defs>
            <linearGradient id="wd" x1="0" x2="1"><stop offset="0" stopColor="#B9783A" /><stop offset="0.5" stopColor="#E0A866" /><stop offset="1" stopColor="#A86A30" /></linearGradient>
            <linearGradient id="wh" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#E0A866" /><stop offset="1" stopColor="#A86A30" /></linearGradient>
          </defs>
          {/* poste */}
          <rect x={P.x0} y={P.y0} width={P.x1 - P.x0} height={P.y1 - P.y0} fill="url(#wd)" stroke={INK} strokeWidth={6} rx={6} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={P.x0 + 30 + i * 34} x2={P.x0 + 26 + i * 34} y1={P.y0 + 20} y2={P.y1 - 20} stroke="#8A5424" strokeWidth={3} opacity={0.5} />)}
          {/* caja (mortaja) */}
          <rect x={P.x0} y={ty0} width={P.x1 - P.x0} height={ty1 - ty0} fill="#1A120A" stroke={CYAN} strokeWidth={5} strokeDasharray="14 10" />
          {/* viga + espiga */}
          <g transform={`translate(${bx - 560} 0)`}>
            <rect x={560} y={by0} width={390} height={by1 - by0} fill="url(#wh)" stroke={INK} strokeWidth={6} />
            <rect x={P.x0} y={ty0} width={160} height={ty1 - ty0} fill="url(#wh)" stroke={INK} strokeWidth={5} />
          </g>
          {/* rayos X: la espiga dentro del poste */}
          <rect x={P.x0} y={ty0} width={P.x1 - P.x0} height={ty1 - ty0} fill={CYAN} opacity={snap * 0.35} />
          <rect x={P.x0 - 12} y={ty0 - 12} width={P.x1 - P.x0 + 24} height={ty1 - ty0 + 24} fill="none" stroke={CYAN} strokeWidth={6} opacity={snap * (1 - prog(v, rc + 0.5, 0.6) * 0.5)} style={{ filter: `drop-shadow(0 0 14px ${CYAN})` }} />
          <text x={230} y={ty0 - 40} fill={CYAN} fontFamily={MONO} fontWeight={800} fontSize={46} opacity={prog(v, a + 0.3, 0.4)}>caja</text>
          <text x={700} y={by0 - 30} fill={WOOD} fontFamily={MONO} fontWeight={800} fontSize={46} opacity={prog(v, a + 0.3, 0.4) * (bx < 1000 ? 1 : 0)}>espiga</text>
        </svg>
      )}
      {v >= rc && <div style={{ ...pill(CYAN, INK, 50), ...center(1150), ...pop(v, rc + 0.15, cl - 0.15) }}>ENCAJA COMO ROMPECABEZAS</div>}
      {v >= cl - 0.1 && (
        <div style={{ ...pill(RED, CREAM, 58), ...center(1150), ...pop(v, cl - 0.05) }}>
          <span style={{ fontFamily: MONO }}>CLAVOS: 0</span>
        </div>
      )}
    </>
  );
};

/** diagramas del sismo */
const C4: React.FC<{ v: number }> = ({ v }) => {
  const de = w("c4", /^deslizarse$/), fl = w("c4", /^flexionan$/), ro = w("c4", /^romperse$/), to = w("c4", /^todo$/), en = w("c4", /^energia$/);
  const A = 36.6;
  if (v < st("c4")) return null;
  if (v < A) return (
    <>
      <Seismo v={v} top={1180} amp={1.2} />
      <div style={{ ...pill(RED, CREAM, 64), ...center(430), ...pop(v, st("c4") + 0.15) }}>⚠ SISMO</div>
    </>
  );
  const ph1 = prog(v, A, 0.4) * (1 - prog(v, fl - 0.35, 0.3));
  const ph2 = prog(v, fl - 0.25, 0.4);
  const freq = 1.7;
  const g = Math.sin((v - A) * Math.PI * 2 * freq);
  // fase 1: piedra se mueve con el suelo, la columna se queda
  const gx = g * 70, cx = g * 18;
  // fase 2: armazón que se deforma; amplitud baja con la energía
  const amp = 80 * (1 - prog(v, to, en + 0.6 - to, INOUT) * 0.85);
  const dx = Math.sin((v - A) * Math.PI * 2 * 1.3) * amp;
  const gx2 = Math.sin((v - A) * Math.PI * 2 * 1.3 + 0.9) * amp * 0.5;
  const energy = 1 - prog(v, to, en + 0.6 - to, INOUT) * 0.86;
  const ground = (y: number, off: number, op: number) => (
    <g opacity={op}>
      <rect x={110} y={y} width={860} height={120} fill="#3A2A1C" stroke={WOOD} strokeWidth={3} />
      {Array.from({ length: 22 }, (_, i) => <line key={i} x1={130 + i * 40 + (off % 40)} y1={y + 120} x2={160 + i * 40 + (off % 40)} y2={y + 10} stroke={WOOD} strokeWidth={3} opacity={0.35} />)}
    </g>
  );
  return (
    <>
      {/* cuadrícula tipo plano */}
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: prog(v, A, 0.4) * 0.5 }}>
        {Array.from({ length: 12 }, (_, i) => <line key={`v${i}`} x1={110 + i * 78} x2={110 + i * 78} y1={360} y2={1300} stroke={CYAN} strokeWidth={1} opacity={0.3} />)}
        {Array.from({ length: 13 }, (_, i) => <line key={`h${i}`} x1={110} x2={970} y1={360 + i * 78} y2={360 + i * 78} stroke={CYAN} strokeWidth={1} opacity={0.3} />)}
      </svg>
      {ph1 > 0.01 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: ph1 }}>
          {ground(1130, gx, 1)}
          <rect x={430 + gx} y={1040} width={220} height={92} rx={30} fill={STONE} stroke={INK} strokeWidth={5} />
          <rect x={470 + cx} y={470} width={140} height={572} fill="#D39A58" stroke={INK} strokeWidth={5} />
          <line x1={440} x2={640} y1={1040} y2={1040} stroke={CYAN} strokeWidth={8} style={{ filter: `drop-shadow(0 0 10px ${CYAN})` }} transform={`translate(${(gx + cx) / 2} 0)`} />
          <Arrow x1={540 - 120} y1={1290} x2={540 - 260} y2={1290} c={RED} p={prog(v, A + 0.2, 0.4)} />
          <Arrow x1={540 + 120} y1={1290} x2={540 + 260} y2={1290} c={RED} p={prog(v, A + 0.2, 0.4)} />
        </svg>
      )}
      {ph1 > 0.01 && <div style={{ ...pill(CYAN, INK, 52), ...center(360), ...pop(v, de - 0.1, fl - 0.35) }}>↔ SE DESLIZA</div>}
      {ph2 > 0.01 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: ph2 }}>
          {ground(1130, gx2, 1)}
          {[300, 780].map((x, i) => (
            <g key={i}>
              <rect x={x - 80 + gx2} y={1050} width={160} height={82} rx={26} fill={STONE} stroke={INK} strokeWidth={5} />
              <line x1={x + gx2} y1={1050} x2={x + dx} y2={560} stroke="#D39A58" strokeWidth={70} />
            </g>
          ))}
          <line x1={250 + dx} x2={830 + dx} y1={540} y2={540} stroke="#E0A866" strokeWidth={64} />
          {[300, 780].map((x, i) => {
            const pulse = 0.6 + 0.4 * Math.abs(Math.sin((v - A) * 6));
            return <circle key={i} cx={x + dx} cy={545} r={56} fill="none" stroke={WOOD} strokeWidth={9} opacity={prog(v, fl - 0.1, 0.4) * pulse} style={{ filter: `drop-shadow(0 0 14px ${WOOD})` }} />;
          })}
        </svg>
      )}
      {ph2 > 0.01 && <div style={{ ...pill(WOOD, INK, 50), ...center(360), ...pop(v, fl - 0.05, ro - 0.15) }}>UNIONES QUE SE FLEXIONAN</div>}
      {v >= ro - 0.1 && (
        <div style={{ position: "absolute", left: 130, right: 130, top: 360, display: "flex", justifyContent: "space-between", ...pop(v, ro - 0.05, to - 0.1) }}>
          <div style={{ ...pill(RED, CREAM, 42), position: "relative" }}>✕ RÍGIDO SE ROMPE</div>
          <div style={{ ...pill(GREEN, INK, 42), position: "relative" }}>✓ FLEXIBLE</div>
        </div>
      )}
      {v >= to - 0.1 && (
        <div style={{ position: "absolute", left: 160, width: 760, top: 340, ...pop(v, to - 0.05) }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 36, color: CREAM, marginBottom: 12 }}>ENERGÍA DEL SISMO <span style={{ color: energy < 0.3 ? GREEN : RED }}>{Math.round(energy * 100)}%</span></div>
          <div style={{ height: 40, borderRadius: 12, border: `4px solid ${CREAM}`, overflow: "hidden" }}>
            <div style={{ width: `${energy * 100}%`, height: "100%", background: energy < 0.3 ? GREEN : `linear-gradient(90deg, ${RED}, ${WOOD})` }} />
          </div>
        </div>
      )}
    </>
  );
};

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const mi = w("cierre", /^mil$/), ma = w("cierre", /^manana$/);
  const n = Math.round(lerp(prog(v, mi - 0.6, 0.9, INOUT), 0, 1000));
  return (
    <>
      <div style={{ position: "absolute", ...center(400), textAlign: "center", ...pop(v, mi - 0.6, ma - 0.1) }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 190, lineHeight: 1, color: WOOD, WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke", textShadow: `0 10px 0 ${INK}` }}>+{n.toLocaleString("es-MX")}</div>
        <div style={{ ...pill(CREAM, INK, 50), position: "relative", marginTop: 10 }}>AÑOS DE PIE</div>
      </div>
      <Toc v={v} at={HITS[HITS.length - 1].v} top={520} />
    </>
  );
};

// ---------- capítulos ----------
const CH = [["c1", "LA PIEDRA"], ["c2", "EL MAZO"], ["c3", "SIN CLAVOS"], ["c4", "EL SISMO"]] as const;
const Chapters: React.FC<{ v: number }> = ({ v }) => {
  if (v < st("c1") - 0.1) return null;
  const cur = CH.reduce((a, [id], i) => (v >= st(id) ? i : a), 0);
  const done = v >= st("cierre");
  return (
    <div style={{ position: "absolute", left: 130, top: 290, display: "flex", alignItems: "center", gap: 10, opacity: prog(v, st("c1"), 0.3) * (1 - prog(v, END - 0.4, 0.3)) }}>
      {CH.map(([id], i) => {
        const on = done || i <= cur, now = !done && i === cur;
        const p = prog(v, st(id), 0.4);
        return <div key={id} style={{ width: now ? 70 : 36, height: 14, borderRadius: 7, background: on ? WOOD : "rgba(255,255,255,.3)", scale: now ? `${lerp(p, 1.3, 1)}` : "1" }} />;
      })}
      <div style={{ marginLeft: 10, fontFamily: MONO, fontWeight: 800, fontSize: 36, color: done ? GREEN : CREAM, textShadow: "0 2px 10px rgba(0,0,0,.8)" }}>
        {done ? "✓ +1000 AÑOS" : `0${cur + 1} · ${CH[cur][1]}`}
      </div>
    </div>
  );
};

// ---------- subtítulos ----------
type Wd = { w: string; t: number; d: number; key: boolean };
const CHUNKS: { words: Wd[]; end: number }[] = [];
for (const s of SCENES) {
  const keys = (s.clave ?? []).map(norm); let g: Wd[] = [];
  s.words.forEach((x, i) => {
    const n = s.words[i + 1]; g.push({ ...x, key: keys.includes(norm(x.w)) });
    const chars = g.reduce((a, y) => a + y.w.length + 1, 0);
    if (!n || /[.,:;?!]$/.test(x.w) || chars > 22 || g.length >= 4 || n.t - (x.t + x.d) > 0.25) { CHUNKS.push({ words: g, end: n ? n.t : s.end }); g = []; }
  });
}
const Captions: React.FC<{ v: number }> = ({ v }) => {
  const c = CHUNKS.find((c) => v >= c.words[0].t - 0.08 && v < c.end - 0.02);
  if (!c) return null;
  const p = prog(v, c.words[0].t - 0.08, 0.25);
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top: 1330, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 18px", translate: `0 ${lerp(p, 24, 0)}px`, opacity: Math.min(1, p * 2) }}>
      {c.words.map((x, j) => {
        const on = v >= x.t - 0.04;
        const q = prog(v, x.t - 0.04, 0.2);
        const base: React.CSSProperties = { fontFamily: "Nunito", fontWeight: 1000, fontSize: 70, lineHeight: 1.15, opacity: on ? 1 : 0.35, scale: `${lerp(q, 0.9, 1)}`,
          color: CREAM, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke", textShadow: "0 6px 0 rgba(0,0,0,.6)" };
        if (x.key && on) return <span key={j} style={{ ...base, WebkitTextStroke: "0px", textShadow: "none", color: INK, background: WOOD, borderRadius: 12, padding: "0 14px 4px", rotate: `${lerp(q, -6, -2)}deg` }}>{x.w.replace(/[.,:;]$/, "")}</span>;
        return <span key={j} style={base}>{x.w}</span>;
      })}
    </div>
  );
};

// ---------- portada ----------
const Cover: React.FC = () => {
  const t = useT();
  if (t > COVER + 0.25) return null;
  const o = 1 - prog(t, COVER, 0.22, IN);
  const [sx0, sy0] = [STN.x0, STN.y0], [sx1] = [STN.x1];
  return (
    <AbsoluteFill style={{ opacity: o, background: INK }}>
      <Img src={staticFile("img/s0.3.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.08) saturate(1.15) brightness(.8)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.35) 45%, rgba(0,0,0,0) 65%)" }} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 300, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 104, lineHeight: 1, color: CREAM, letterSpacing: -2 }}>NI CLAVADO,</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 96, lineHeight: 1, color: INK, background: WOOD, borderRadius: 18, padding: "6px 30px 14px", rotate: "-2deg" }}>NI ENTERRADO</div>
        <div style={{ marginTop: 34 }}><span style={{ ...pill(RED, CREAM, 50), position: "relative" }}>¿y aguanta terremotos?</span></div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <rect x={sx0 - 10} y={sy0 - 10} width={sx1 - sx0 + 20} height={200} rx={44} fill="none" stroke={WOOD} strokeWidth={10} />
        <Arrow x1={760} y1={1180} x2={sx1 + 40} y2={sy0 + 40} c={WOOD} p={1} wdt={12} />
      </svg>
    </AbsoluteFill>
  );
};

const Graphics: React.FC = () => {
  const v = useT() - COVER;
  return (
    <AbsoluteFill>
      {v < st("c1") && <Hook v={v} />}
      {v >= st("c1") && v < st("c2") && <C1 v={v} />}
      {v >= st("c2") && v < st("c3") && <C2 v={v} />}
      {v >= st("c3") && v < st("c4") && <C3 v={v} />}
      {v >= st("c4") && v < st("cierre") && <C4 v={v} />}
      {v >= st("cierre") && <Cierre v={v} />}
      <Chapters v={v} />
      <Captions v={v} />
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Footage />
    <Graphics />
    <Cover />
    <Sequence name="voz" from={Math.round(COVER * FPS)}><Audio src={staticFile("voz.wav")} /></Sequence>
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.round(s.at * FPS)} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, 0.5 * s.vol)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
