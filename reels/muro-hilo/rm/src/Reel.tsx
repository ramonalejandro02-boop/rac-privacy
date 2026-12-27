import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import KIT from "./kit.json";
import SHIFT from "./shift.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
const INK = "#0B0B0D", CREAM = "#FFF6E8", WOOD = "#F2A65A", HILO = "#FFE14A", RED = "#FF4B4B", GREEN = "#3BE38F", STONE = "#A9B8C6", SOIL = "#8A5A3C";
const MONO = "JetBrains Mono";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;

// ---------- montaje ----------
// fuente: 0–1.9 plano abierto A · 2.0–5.75 primer plano · 5.8–11.2 plano abierto B
type Seg = { a: number; b: number; src: number; rate: number; file: "clip" | "slow"; card?: boolean; audio?: boolean };
const SEGS: Seg[] = [
  { a: -COVER, b: 2.9, src: 7.05, rate: 1, file: "clip", audio: true },
  { a: 2.9, b: 4.25, src: 0.0, rate: 0.6, file: "slow" },
  { a: 4.25, b: st("c1"), src: 0.81, rate: 0.35, file: "slow" },
  { a: st("c1"), b: 11.3, src: 6.9, rate: 0.5, file: "slow" },
  { a: 11.3, b: 15.2, src: 2.9, rate: 0.5, file: "slow" },
  { a: 15.2, b: st("c2"), src: 8.4, rate: 0.6, file: "slow" },
  { a: st("c2"), b: 20.3, src: 2.0, rate: 0.47, file: "slow" },
  { a: 20.3, b: st("c3"), src: 4.85, rate: 0.24, file: "slow", card: true },
  { a: st("c3"), b: 26.0, src: 5.8, rate: 0.6, file: "slow" },
  { a: 26.0, b: st("cierre"), src: 9.0, rate: 0.18, file: "slow" },
  { a: st("cierre"), b: 40.0, src: 0.0, rate: 0.93, file: "slow" },
  { a: 40.0, b: END + 0.1, src: 8.1, rate: 0.44, file: "slow" },
];
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];
const srcAt = (v: number) => { const s = segAt(v); return s.src + (v - s.a) * s.rate; };
const isSlow = (s: Seg) => s.rate < 0.75 && !s.card;

// ---------- geometría pegada a la imagen (seguimiento de cámara) ----------
const SH = SHIFT as unknown as { w1: Record<string, [number, number]>; w2: Record<string, [number, number]> };
const shiftAt = (src: number): [number, number] => {
  if (src < 1.95) { const f = Math.min(39, Math.round(src * 30)); return SH.w1[String(f)] ?? [0, 0]; }
  const f = Math.max(174, Math.min(335, Math.round(src * 30))); return SH.w2[String(f)] ?? [0, 0];
};
type G = { posts: [number, number, number, number][]; R: [number, number, number, number]; L?: [number, number, number, number] };
const GW1: G = { posts: [[300, 140, 356, 800], [500, 110, 600, 780]], R: [610, 800, 690, 1900] };
const GW2: G = { posts: [[450, 260, 520, 900], [630, 260, 710, 900]], R: [690, 860, 755, 1800], L: [445, 880, 270, 1500] };
const geoAt = (v: number) => {
  const src = srcAt(v);
  if (src >= 2.0 && src < 5.8) return null;
  const g = src < 2.0 ? GW1 : GW2;
  const [dx, dy] = shiftAt(src);
  const s = segAt(v), z = 1 + (isSlow(s) ? prog(v, s.a, Math.min(1.4, s.b - s.a), INOUT) * 0.1 : 0);
  const ox = 540, oy = 1000; // centro del acercamiento
  const P = (x: number, y: number): [number, number] => [ox + (x + dx - ox) * z, oy + (y + dy - oy) * z];
  return { g, P };
};

// ---------- sonido (bajito, siempre debajo de la voz) ----------
type Take = { file: string; onset_s: number; peak_s: number; dur_s: number };
const ROLES = (KIT as unknown as { roles: Record<string, { align?: string; takes: Take[] } | null> }).roles;
const used: Record<string, number> = {};
const SFX: { at: number; file: string; vol: number; d: number }[] = [];
const fx = (role: string, v: number, vol = 1) => {
  const r = ROLES[role]!; const k = (used[role] = (used[role] ?? -1) + 1);
  const tk = r.takes[k % r.takes.length];
  SFX.push({ at: COVER + v - (r.align === "peak" ? tk.peak_s : tk.onset_s), file: `sfx/${tk.file}`, vol, d: tk.dur_s });
};
// golpes reales de piedra (tiempo de la fuente); en cámara lenta se coloca la muestra real en el cuadro del contacto
const CLACKS = [1.27, 2.47, 3.06, 3.75, 4.17, 4.83, 6.25, 6.85, 7.64, 8.08, 8.67, 9.33, 9.93, 10.25, 10.61];
const CON = [0.02, 0.023, 0.028, 0.018, 0.029, 0.022];
let ck = 0;
for (const s of SEGS) {
  if (s.audio || s.card) continue;
  let lastV = -9;
  for (const c of CLACKS) {
    const v = s.a + (c - 0.03 - s.src) / s.rate;
    if (c >= s.src && v < s.b - 0.1 && v - lastV > 0.45) { const k = ck++ % 6; SFX.push({ at: COVER + v - CON[k], file: `foley/clack${k}.wav`, vol: 0.5, d: 0.34 }); lastV = v; }
  }
}
for (const s of SEGS.slice(1)) fx("whoosh.short", s.a, 0.25);
fx("pop", w("hook", /^marcos$/), 0.4);
fx("tock", w("hook", /^andamio$/), 0.45);
fx("pop", w("hook", /^regla$/), 0.4);
fx("pop", w("c1", /^hilo$/), 0.4);
fx("pop", w("c1", /^cara$/), 0.35);
fx("tock", w("c1", /^afuera$/), 0.4);
const T_TICKS = [0, 1, 2, 3, 4].map((i) => w("c1", /^recta$/) + 0.05 + i * 0.22);
T_TICKS.forEach((t) => fx("tick", t, 0.4));
fx("pop", w("c2", /^ancho$/), 0.4);
fx("tock", w("c2", /^grueso$/), 0.4);
fx("tock", w("c2", /^delgado$/), 0.4);
fx("click.confirm", w("c2", /^madera$/), 0.4);
fx("land", w("c3", /^afuera$/) + 0.1, 0.4);
fx("land.light", w("c3", /^rellena$/) + 0.1, 0.4);
fx("whoosh.short", w("c3", /^larga$/), 0.35);
fx("land", w("c3", /^atraviesa$/) + 0.45, 0.45);
fx("click.confirm", w("c3", /^amarra$/), 0.4);
fx("pop", w("cierre", /^recta$/), 0.4);

// ---------- helpers ----------
const pill = (bg: string, fg = INK, fs = 44): React.CSSProperties => ({
  position: "absolute", display: "inline-flex", alignItems: "center", gap: 14, padding: "12px 28px", borderRadius: 14,
  background: bg, color: fg, fontFamily: "Nunito", fontWeight: 1000, fontSize: fs, whiteSpace: "nowrap", boxShadow: "0 16px 36px rgba(0,0,0,.5)",
});
const pop = (v: number, a: number, b = 1e9): React.CSSProperties => {
  const p = prog(v, a, 0.45, EXPO), o = prog(v, b, 0.2, IN);
  return { opacity: Math.min(1, p * 2) * (1 - o), scale: `${lerp(p, 0.6, 1) * (1 - o * 0.1)}`, filter: `blur(${(1 - p) * 8 + o * 8}px)` };
};
const center = (top: number): React.CSSProperties => ({ left: 540, top, translate: "-50% 0" });
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- video ----------
const Footage: React.FC = () => {
  const v = useT() - COVER;
  const s = segAt(v);
  const push = isSlow(s) ? prog(v, s.a, Math.min(1.4, s.b - s.a), INOUT) : 0;
  const lb = Math.max(...SEGS.filter(isSlow).map((g) => prog(v, g.a, 0.35) * (1 - prog(v, g.b - 0.2, 0.2))));
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "540px 1000px", scale: `${1 + push * 0.1}`, filter: "contrast(1.05) saturate(0.97) brightness(1.02)" }}>
        {SEGS.map((g, i) => {
          const from = Math.round((g.a + COVER) * FPS), dur = Math.round((g.b + COVER) * FPS) - from;
          return (
            <Sequence key={i} from={from} durationInFrames={dur} name={`${g.file}@${g.src}x${g.rate}`}>
              <OffthreadVideo src={staticFile(`${g.file}.mp4`)} trimBefore={Math.round(g.src * FPS)} playbackRate={g.rate}
                muted={!g.audio} volume={(f) => 0.15 * Math.min(1, f / 3, (dur - f) / 3)}
                style={{ width: 1080, height: 1920, filter: g.card ? "blur(16px)" : undefined, scale: g.card ? "1.08" : "1" }} />
              {g.card && <AbsoluteFill style={{ background: "rgba(8,8,10,.5)" }} />}
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 70 * lb, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70 * lb, background: "#000" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.4) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,.18) 26%, rgba(0,0,0,0) 38%)" }} />
    </AbsoluteFill>
  );
};

// ---------- marcos e hilos sobre la imagen ----------
const Overlay: React.FC<{ v: number; posts: number; R: number; L: number; laser?: number; ticks?: number[] }> = ({ v, posts, R, L, laser = 0, ticks = [] }) => {
  const geo = geoAt(v);
  if (!geo) return null;
  const { g, P } = geo;
  const els: React.ReactNode[] = [];
  if (posts > 0.01) g.posts.forEach(([x0, y0, x1, y1], i) => {
    const a = P(x0, y0), b = P(x1, y1), pul = 1 + 0.04 * Math.sin(v * 7 + i);
    els.push(<rect key={`p${i}`} x={a[0] - 10} y={a[1] - 10} width={(b[0] - a[0] + 20) * pul} height={b[1] - a[1] + 20} rx={10} fill={`rgba(242,166,90,${0.18 * posts})`} stroke={WOOD} strokeWidth={7} opacity={posts} style={{ filter: `drop-shadow(0 0 10px ${WOOD})` }} />);
  });
  const line = (k: string, seg: [number, number, number, number], p: number) => {
    if (p <= 0.01) return;
    const a = P(seg[0], seg[1]), b = P(seg[2], seg[3]);
    els.push(<line key={k} x1={a[0]} y1={a[1]} x2={lerp(p, a[0], b[0])} y2={lerp(p, a[1], b[1])} stroke={HILO} strokeWidth={7} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${HILO})` }} />);
    els.push(<circle key={`${k}c`} cx={a[0]} cy={a[1]} r={12} fill={HILO} />);
  };
  line("R", g.R, R);
  if (g.L) line("L", g.L, L);
  if (laser > 0.01) {
    const a = P(g.R[0], g.R[1]), b = P(g.R[2], g.R[3]);
    const t = (v * 0.8) % 1;
    els.push(<circle key="lz" cx={lerp(t, a[0], b[0])} cy={lerp(t, a[1], b[1])} r={26} fill={HILO} opacity={laser * 0.5} style={{ filter: "blur(6px)" }} />);
    ticks.forEach((p, i) => {
      if (p <= 0.01) return;
      const k = 0.18 + i * 0.16, x = lerp(k, a[0], b[0]), y = lerp(k, a[1], b[1]);
      els.push(<g key={`t${i}`} opacity={p} transform={`translate(${x + 34} ${y}) scale(${lerp(p, 0.5, 1)})`}>
        <circle r={24} fill={GREEN} /><path d="M-11 0 L-3 9 L12 -9" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>);
    });
  }
  return <svg width={1080} height={1920} style={{ position: "absolute" }}>{els}</svg>;
};

// ---------- escenas ----------
const Hook: React.FC<{ v: number }> = ({ v }) => {
  const mc = w("hook", /^marcos$/), an = w("hook", /^andamio$/), re = w("hook", /^regla$/);
  const posts = prog(v, mc - 0.1, 0.4);
  return (
    <>
      <Overlay v={v} posts={posts} R={prog(v, re, 1.2, INOUT)} L={0} />
      <div style={{ ...pill(WOOD, INK, 52), ...center(560), ...pop(v, mc - 0.05, 2.85) }}>MARCOS DE MADERA</div>
      <div style={{ ...pill(RED, CREAM, 56), ...center(560), rotate: "-4deg", ...pop(v, an - 0.1, 4.2) }}>✕ NO SON ANDAMIO</div>
      <div style={{ ...pill(HILO, INK, 54), ...center(1250), ...pop(v, re - 0.1, st("c1") - 0.1) }}>📏 son la REGLA</div>
    </>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => {
  const hi = w("c1", /^hilo$/), ca = w("c1", /^cara$/), ro = w("c1", /^rozar$/), af = w("c1", /^afuera$/), re = w("c1", /^recta$/), me = w("c1", /^medir$/);
  const s6 = 15.2;
  return (
    <>
      {v < 11.3 && <Overlay v={v} posts={0.7} R={prog(v, hi - 0.2, 1.2, INOUT)} L={prog(v, ca - 0.2, 1.2, INOUT)} />}
      {v >= s6 && <Overlay v={v} posts={0.5} R={1} L={1} laser={prog(v, s6, 0.4)} ticks={T_TICKS.map((t) => prog(v, t, 0.3))} />}
      <div style={{ ...pill(HILO, INK, 50), ...center(560), ...pop(v, hi - 0.1, ca - 0.25) }}>HILO GUÍA</div>
      <div style={{ ...pill(HILO, INK, 46), ...center(560), ...pop(v, ca - 0.1, 11.2) }}>uno por cada cara</div>
      <div style={{ ...pill(GREEN, INK, 50), ...center(1250), ...pop(v, ro - 0.1, af - 0.25) }}>✓ la piedra roza el hilo</div>
      <div style={{ ...pill(RED, CREAM, 50), ...center(1250), rotate: "-3deg", ...pop(v, af - 0.1, s6 - 0.1) }}>✕ nunca más afuera</div>
      <div style={{ ...pill("rgba(11,11,13,.85)", CREAM, 44), border: `3px solid ${GREEN}`, ...center(1250), ...pop(v, re - 0.1, st("c2") - 0.1) }}>
        recta {v > me - 0.1 ? <span style={{ color: HILO }}>· sin medir cada piedra</span> : ""}
      </div>
    </>
  );
};

// vista desde arriba: dos marcos, dos hilos y el muro entre ellos
const TopView: React.FC<{ v: number; k: number }> = ({ v, k }) => {
  const gr = w("c2", /^grueso$/), de = w("c2", /^delgado$/), ma = w("c2", /^madera$/);
  const wide = prog(v, gr - 0.1, 0.35) * (1 - prog(v, de - 0.15, 0.3));
  const thin = prog(v, de - 0.1, 0.35) * (1 - prog(v, ma - 0.15, 0.3));
  const half = 90 + wide * 50 - thin * 45;
  const bad = wide + thin;
  const cy = 330;
  const stones = Array.from({ length: 9 }, (_, i) => {
    const x = 150 + i * 66;
    return <rect key={i} x={x} y={cy - half} width={60} height={half * 2} rx={10} fill={STONE} stroke={INK} strokeWidth={3} opacity={0.9} />;
  });
  return (
    <svg width={860} height={600} style={{ position: "absolute", opacity: k }}>
      {stones}
      {[110, 750].map((x, i) => (
        <g key={i}>
          <rect x={x - 18} y={cy - 130} width={36} height={36} rx={6} fill={WOOD} />
          <rect x={x - 18} y={cy + 94} width={36} height={36} rx={6} fill={WOOD} />
          <rect x={x - 6} y={cy - 130} width={12} height={260} fill={WOOD} opacity={0.6} />
        </g>
      ))}
      <line x1={110} x2={750} y1={cy - 90} y2={cy - 90} stroke={HILO} strokeWidth={5} />
      <line x1={110} x2={750} y1={cy + 90} y2={cy + 90} stroke={HILO} strokeWidth={5} />
      <g stroke={bad > 0.5 ? RED : GREEN} strokeWidth={5} fill="none">
        <line x1={810} x2={810} y1={cy - half} y2={cy + half} />
        <path d={`M798 ${cy - half + 14} L810 ${cy - half} L822 ${cy - half + 14} M798 ${cy + half - 14} L810 ${cy + half} L822 ${cy + half - 14}`} />
      </g>
      <text x={430} y={560} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={28} textAnchor="middle">vista desde arriba</text>
    </svg>
  );
};

const C2: React.FC<{ v: number }> = ({ v }) => {
  const an = w("c2", /^ancho$/), gr = w("c2", /^grueso$/), de = w("c2", /^delgado$/), ma = w("c2", /^madera$/);
  const card = prog(v, 20.3, 0.35) * (1 - prog(v, st("c3") - 0.2, 0.2));
  return (
    <>
      <div style={{ ...pill(WOOD, INK, 52), ...center(1250), ...pop(v, an - 0.1, 20.2) }}>↔ ANCHO FIJO</div>
      {card > 0.01 && (
        <div style={{ position: "absolute", left: 110, width: 860, top: 540, height: 640, borderRadius: 28, background: "rgba(11,11,13,.82)", border: "2px solid rgba(255,255,255,.16)", opacity: card, scale: `${lerp(card, 0.92, 1)}`, overflow: "hidden" }}>
          <TopView v={v} k={1} />
          <div style={{ ...pill(RED, CREAM, 42), left: 430, top: 30, translate: "-50% 0", ...pop(v, gr - 0.1, de - 0.2) }}>✕ más grueso</div>
          <div style={{ ...pill(RED, CREAM, 42), left: 430, top: 30, translate: "-50% 0", ...pop(v, de - 0.1, ma - 0.2) }}>✕ más delgado</div>
          <div style={{ ...pill(GREEN, INK, 42), left: 430, top: 30, translate: "-50% 0", ...pop(v, ma - 0.1) }}>✓ igual que el marco</div>
        </div>
      )}
    </>
  );
};

// corte del muro: caras de piedra grande, relleno y piedra de amarre
const Section: React.FC<{ v: number }> = ({ v }) => {
  const af = w("c3", /^afuera$/), re = w("c3", /^rellena$/), la = w("c3", /^larga$/), at = w("c3", /^atraviesa$/), am = w("c3", /^amarra$/), ab = w("c3", /^abran$/), pa = w("c3", /^para$/);
  const els: React.ReactNode[] = [];
  const X0 = 250, X1 = 610, Y0 = 470, rows = 4, rh = 82;
  const push = prog(v, pa - 0.2, 0.5) * (1 - prog(v, ab + 0.5, 0.4));
  const faceIn = (r: number) => prog(v, af + r * 0.12, 0.4, EXPO);
  const tieY = Y0 - 2 * rh - rh / 2;
  const tieIn = prog(v, la, at - la + 0.45, INOUT);
  for (let r = 0; r < rows; r++) {
    const y = Y0 - (r + 1) * rh, f = faceIn(r);
    if (r === 2 && tieIn > 0) continue;
    els.push(<rect key={`L${r}`} x={X0 - 10} y={y - (1 - f) * 200} width={110} height={rh - 6} rx={12} fill={STONE} stroke={INK} strokeWidth={3} opacity={f} />);
    els.push(<rect key={`R${r}`} x={X1 - 100} y={y - (1 - f) * 200} width={110} height={rh - 6} rx={12} fill={STONE} stroke={INK} strokeWidth={3} opacity={f} />);
  }
  for (let i = 0; i < 40; i++) {
    const p = prog(v, re - 0.2 + rnd(i) * 0.8, 0.5, EXPO);
    if (p <= 0.01) continue;
    const x = X0 + 115 + rnd(i * 3) * (X1 - X0 - 240), y = Y0 - 12 - rnd(i * 7) * (rows * rh - 20);
    if (tieIn > 0.5 && Math.abs(y - tieY - rh / 2 + 6) < rh / 2) continue;
    els.push(<circle key={`s${i}`} cx={x} cy={y - (1 - p) * 120} r={i % 3 ? 12 : 18} fill={i % 2 ? SOIL : "#C2A27F"} opacity={p} />);
  }
  if (tieIn > 0) {
    const x = lerp(tieIn, 860, X0 - 10);
    els.push(<rect key="tie" x={x} y={tieY} width={X1 - X0 + 20} height={rh - 6} rx={14} fill="#D8C9A8" stroke={HILO} strokeWidth={5} style={{ filter: `drop-shadow(0 0 ${prog(v, am, 0.3) * 14}px ${HILO})` }} />);
  }
  if (push > 0.01) {
    [[X0 - 30, -1], [X1 + 30, 1]].forEach(([x, d], i) => {
      const off = Math.sin(v * 9) * 6 * push;
      els.push(<g key={`ar${i}`} opacity={push} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round">
        <line x1={x} y1={Y0 - 160} x2={x + d * (60 + off)} y2={Y0 - 160} />
        <path d={`M${x + d * (60 + off) - d * 16} ${Y0 - 176} L${x + d * (60 + off)} ${Y0 - 160} L${x + d * (60 + off) - d * 16} ${Y0 - 144}`} />
      </g>);
    });
  }
  els.push(<line key="gnd" x1={X0 - 60} x2={X1 + 60} y1={Y0 + 4} y2={Y0 + 4} stroke="rgba(255,255,255,.4)" strokeWidth={4} />);
  els.push(<text key="t1" x={X0 + 45} y={Y0 + 50} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={24} textAnchor="middle" opacity={faceIn(0)}>cara</text>);
  els.push(<text key="t2" x={X1 - 45} y={Y0 + 50} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={24} textAnchor="middle" opacity={faceIn(0)}>cara</text>);
  els.push(<text key="t3" x={(X0 + X1) / 2} y={Y0 + 50} fill="#C2A27F" fontFamily={MONO} fontWeight={800} fontSize={24} textAnchor="middle" opacity={prog(v, re, 0.4)}>relleno</text>);
  return <svg width={860} height={560} style={{ position: "absolute" }}>{els}</svg>;
};

const C3: React.FC<{ v: number }> = ({ v }) => {
  const de = w("c3", /^dentro$/), gr = w("c3", /^grandes$/), re = w("c3", /^rellena$/), la = w("c3", /^larga$/), am = w("c3", /^amarra$/), ab = w("c3", /^abran$/);
  const card = prog(v, 26.0, 0.35);
  return (
    <>
      <div style={{ ...pill("rgba(11,11,13,.85)", CREAM, 50), border: `3px solid ${WOOD}`, ...center(1250), ...pop(v, de - 0.1, 25.9) }}>¿y por dentro?</div>
      {card > 0.01 && (
        <div style={{ position: "absolute", left: 110, width: 860, top: 520, height: 560, borderRadius: 28, background: "rgba(11,11,13,.84)", border: "2px solid rgba(255,255,255,.16)", opacity: card, scale: `${lerp(card, 0.92, 1)}`, overflow: "hidden" }}>
          <Section v={v} />
          <div style={{ ...pill(STONE, INK, 38), left: 430, top: 24, translate: "-50% 0", ...pop(v, gr - 0.1, re - 0.2) }}>afuera: grandes y planas</div>
          <div style={{ ...pill("#C2A27F", INK, 38), left: 430, top: 24, translate: "-50% 0", ...pop(v, re - 0.1, la - 0.2) }}>adentro: piedra chica + tierra</div>
          <div style={{ ...pill(HILO, INK, 38), left: 430, top: 24, translate: "-50% 0", ...pop(v, la - 0.1, am - 0.2) }}>piedra de amarre ↔</div>
          <div style={{ ...pill(GREEN, INK, 38), left: 430, top: 24, translate: "-50% 0", ...pop(v, am - 0.1) }}>{v > ab ? "✓ las caras no se abren" : "✓ amarra las dos caras"}</div>
        </div>
      )}
    </>
  );
};

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const mc = w("cierre", /^marcos$/), hi = w("cierre", /^hilo$/), re = w("cierre", /^recta$/), ma = w("cierre", /^manana$/);
  const on = prog(v, 40.0, 0.5);
  return (
    <>
      {v >= 40.0 && <Overlay v={v} posts={on} R={prog(v, 40.1, 0.9, INOUT)} L={prog(v, 40.2, 0.9, INOUT)} />}
      <div style={{ position: "absolute", ...center(1250), display: "flex", gap: 16, alignItems: "center", ...pop(v, mc - 0.1, ma - 0.1) }}>
        <span style={{ ...pill(WOOD, INK, 46), position: "relative" }}>2 marcos</span>
        <span style={{ ...pill(HILO, INK, 46), position: "relative", ...pop(v, hi - 0.1) }}>+ hilo</span>
        <span style={{ ...pill(GREEN, INK, 46), position: "relative", ...pop(v, re - 0.1) }}>= recta</span>
      </div>
    </>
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
    <div style={{ position: "absolute", left: 120, right: 120, top: 300, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 18px", translate: `0 ${lerp(p, 20, 0)}px`, opacity: Math.min(1, p * 2) }}>
      {c.words.map((x, j) => {
        const on = v >= x.t - 0.04, q = prog(v, x.t - 0.04, 0.2);
        const base: React.CSSProperties = { fontFamily: "Nunito", fontWeight: 1000, fontSize: 72, lineHeight: 1.15, opacity: on ? 1 : 0.35, scale: `${lerp(q, 0.9, 1)}`,
          color: CREAM, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke", textShadow: "0 6px 0 rgba(0,0,0,.55)" };
        if (x.key && on) return <span key={j} style={{ ...base, WebkitTextStroke: "0px", textShadow: "none", color: INK, background: HILO, borderRadius: 12, padding: "0 14px 4px", rotate: `${lerp(q, -6, -2)}deg` }}>{x.w.replace(/[.,:;?¿]/g, "")}</span>;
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
  return (
    <AbsoluteFill style={{ opacity: o, background: INK }}>
      <Img src={staticFile("img/cover.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.05) brightness(.9)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.35) 30%, rgba(0,0,0,0) 42%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {GW1.posts.map(([x0, y0, x1, y1], i) => <rect key={i} x={x0 - 10} y={y0 - 10} width={x1 - x0 + 20} height={y1 - y0 + 20} rx={10} fill="none" stroke={WOOD} strokeWidth={9} />)}
        <line x1={GW1.R[0]} y1={GW1.R[1]} x2={GW1.R[2]} y2={GW1.R[3]} stroke={HILO} strokeWidth={9} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 120, right: 120, top: 300, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 108, lineHeight: 1, color: CREAM, letterSpacing: -2 }}>NO SON</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 108, lineHeight: 1, color: INK, background: HILO, borderRadius: 18, padding: "6px 30px 14px", rotate: "-2deg" }}>ANDAMIOS</div>
      </div>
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
      {v >= st("c3") && v < st("cierre") && <C3 v={v} />}
      {v >= st("cierre") && <Cierre v={v} />}
      <Captions v={v} />
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Footage />
    <Graphics />
    <Cover />
    <Sequence name="voz" from={Math.round(COVER * FPS)}><Audio src={staticFile("voz.wav")} volume={0.62} /></Sequence>
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, s.vol) * 0.28} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
