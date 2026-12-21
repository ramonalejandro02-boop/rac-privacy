import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import KIT from "./kit.json";
import TRACK from "./track.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
const INK = "#06121A", WHITE = "#F5FBFF", AQUA = "#29D3FF", CORAL = "#FF5A5F", YEL = "#FFD84A", GREEN = "#3BE38F";
const MONO = "JetBrains Mono";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;

// ---------- montaje ----------
type Seg = { a: number; b: number; src: number; rate: number; dark?: number; blur?: number; audio?: boolean };
const SEGS: Seg[] = [
  { a: -COVER, b: st("c1"), src: 0, rate: 1 },
  { a: st("c1"), b: st("c2"), src: 8.86, rate: 0.5, dark: 0.55, blur: 14 },
  { a: st("c2"), b: st("c3"), src: 12.78, rate: 0.4 },
  { a: st("c3"), b: 31.3, src: 1.0, rate: 0.8 },
  { a: 31.3, b: 35.0, src: 17.1, rate: 1.2 },
  { a: 35.0, b: END + 0.1, src: 21.6, rate: 1, audio: true },
];
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];
const srcAt = (v: number) => { const s = segAt(v); return s.src + (v - s.a) * s.rate; };

// ---------- seguimiento (desagüe y tubo) ----------
const TR = TRACK as unknown as { fps: number; drain: Record<string, [number, number]>; pipe: Record<string, [number, number]> };
const look = (tab: Record<string, [number, number]>, src: number): [number, number] | null => {
  const f = src * TR.fps, i0 = Math.floor(f), k = f - i0;
  const a = tab[String(i0)], b = tab[String(i0 + 1)] ?? a;
  if (!a) return null;
  return [lerp(k, a[0], b[0]), lerp(k, a[1], b[1])];
};
const D0: [number, number] = [763, 846];
// geometría del "sobre" en la imagen (src 0.3)
const P = { TL: [443, 713], TR: [1046, 725], BL: [368, 948], BR: [1050, 972], dTL: [705, 800], dTR: [822, 800], dBL: [705, 893], dBR: [822, 893] } as Record<string, [number, number]>;
const TRI: { name: string; pts: string[]; col: string }[] = [
  { name: "arriba", pts: ["TL", "TR", "dTR", "dTL"], col: AQUA },
  { name: "derecha", pts: ["TR", "BR", "dBR", "dTR"], col: YEL },
  { name: "abajo", pts: ["BL", "BR", "dBR", "dBL"], col: GREEN },
  { name: "izquierda", pts: ["TL", "BL", "dBL", "dTL"], col: CORAL },
];

// ---------- sonido ----------
type Take = { file: string; onset_s: number; peak_s: number; dur_s: number };
const ROLES = (KIT as unknown as { roles: Record<string, { align?: string; takes: Take[] } | null> }).roles;
const used: Record<string, number> = {};
const SFX: { at: number; file: string; vol: number; d: number }[] = [];
const fx = (role: string, v: number, vol = 1) => {
  const r = ROLES[role]!; const k = (used[role] = (used[role] ?? -1) + 1);
  const tk = r.takes[k % r.takes.length];
  SFX.push({ at: COVER + v - (r.align === "peak" ? tk.peak_s : tk.onset_s), file: `sfx/${tk.file}`, vol, d: tk.dur_s });
};
const fol = (file: string, v: number, d: number, vol = 1) => SFX.push({ at: COVER + v, file: `foley/${file}`, vol, d });
// tiempos de los gráficos (compartidos con el sonido)
const T_X = [0.8, 1.05, 1.3, 1.55].map((d) => d + 0); // trazo de cada línea
const T_PUD = [0, 1, 2, 3, 4].map((i) => 9.7 + i * 0.22);
const T_TRI = [0, 1, 2, 3].map((i) => w("c2", /^triangulos$/) + i * 0.22);
const T_DROPS = [0, 1, 2, 3, 4].map((i) => w("c3", /^caiga$/, 0) + i * 0.32);
T_X.forEach((t) => fx("tick", t, 0.45));
fx("tock", w("hook", /^adorno$/), 0.5);
fx("pop", w("hook", /^peces$/) + 0.05, 0.45);
T_PUD.forEach((t, i) => fol(`plip${i % 3}.wav`, t, 0.2, 0.5));
fx("whoosh.short", w("c1", /^rampa$/) - 0.15, 0.35);
fx("tock", w("c1", /^esquina$/), 0.45);
T_TRI.forEach((t) => fx("pop", t, 0.4));
fx("tick", w("c2", /^centimetros$/), 0.45);
T_DROPS.forEach((t, i) => fol(`plip${i % 3}.wav`, t, 0.2, 0.45));
fx("whoosh.long", 31.3, 0.35);
fx("pop", w("c3", /^tanque$/), 0.45);
for (const s of SEGS.slice(1)) if (s.a !== 31.3) fx("whoosh.short", s.a, 0.28);

// ---------- helpers ----------
const pill = (bg: string, fg = INK, fs = 44): React.CSSProperties => ({
  position: "absolute", display: "inline-flex", alignItems: "center", gap: 14, padding: "12px 28px", borderRadius: 14,
  background: bg, color: fg, fontFamily: "Nunito", fontWeight: 1000, fontSize: fs, whiteSpace: "nowrap", boxShadow: "0 16px 36px rgba(0,0,0,.45)",
});
const pop = (v: number, a: number, b = 1e9): React.CSSProperties => {
  const p = prog(v, a, 0.45, EXPO), o = prog(v, b, 0.2, IN);
  return { opacity: Math.min(1, p * 2) * (1 - o), scale: `${lerp(p, 0.6, 1) * (1 - o * 0.1)}`, filter: `blur(${(1 - p) * 8 + o * 8}px)` };
};
const center = (top: number): React.CSSProperties => ({ left: 540, top, translate: "-50% 0" });
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; c: string; op?: number; wd?: number; h?: number }> = ({ x1, y1, x2, y2, c, op = 1, wd = 7, h = 20 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  return (
    <g opacity={op} stroke={c} strokeWidth={wd} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <path d={`M${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} L${x2} ${y2} L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}`} />
    </g>
  );
};

// ---------- video ----------
const Footage: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      {SEGS.map((g, i) => {
        const from = Math.round((g.a + COVER) * FPS), dur = Math.round((g.b + COVER) * FPS) - from;
        const durF = dur;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`clip${i}x${g.rate}`}>
            <OffthreadVideo src={staticFile("clip.mp4")} trimBefore={Math.round(g.src * FPS)} playbackRate={g.rate} muted={!g.audio}
              volume={(f) => 0.15 * Math.min(1, f / 12, (durF - f) / 6)}
              style={{ width: 1080, height: 1920, filter: `brightness(1.03) contrast(1.05)${g.blur ? ` blur(${g.blur}px)` : ""}`, scale: g.blur ? "1.08" : "1" }} />
            <AbsoluteFill style={{ background: `rgba(4,12,18,${g.dark ?? 0})` }} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 58%, rgba(0,0,0,.3) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,.06) 24%, rgba(0,0,0,0) 34%)" }} />
    </AbsoluteFill>
  );
};

// ---------- el "sobre" pegado al piso ----------
const Envelope: React.FC<{ v: number; lines: number[]; fills: number[]; flow: number; drops?: number[] }> = ({ v, lines, fills, flow, drops = [] }) => {
  const d = look(TR.drain, srcAt(v));
  if (!d) return null;
  const ox = d[0] - D0[0], oy = d[1] - D0[1];
  const q = (k: string) => [P[k][0] + ox, P[k][1] + oy] as [number, number];
  const c = [D0[0] + ox, D0[1] + oy];
  const diag: [string, string][] = [["TL", "dTL"], ["TR", "dTR"], ["BL", "dBL"], ["BR", "dBR"]];
  const els: React.ReactNode[] = [];
  TRI.forEach((t, i) => {
    if (fills[i] <= 0.01) return;
    els.push(<polygon key={`f${i}`} points={t.pts.map((k) => q(k).join(",")).join(" ")} fill={t.col} opacity={fills[i] * 0.32} stroke={t.col} strokeWidth={4} strokeOpacity={fills[i]} />);
  });
  diag.forEach(([a, b], i) => {
    const p = lines[i]; if (p <= 0.01) return;
    const A = q(a), B = q(b);
    els.push(<line key={`l${i}`} x1={A[0]} y1={A[1]} x2={lerp(p, A[0], B[0])} y2={lerp(p, A[1], B[1])} stroke={WHITE} strokeWidth={9} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${AQUA})` }} />);
  });
  // flujo: puntos que viajan desde el borde de cada triángulo al desagüe
  if (flow > 0.01) {
    TRI.forEach((t, i) => {
      const A = q(t.pts[0]), B = q(t.pts[1]);
      for (let k = 0; k < 4; k++) {
        const along = 0.2 + k * 0.2;
        const sx = lerp(along, A[0], B[0]), sy = lerp(along, A[1], B[1]);
        const ph = ((v * 0.7 + k * 0.27 + i * 0.13) % 1);
        const x = lerp(ph, sx, c[0]), y = lerp(ph, sy, c[1]);
        els.push(<circle key={`p${i}${k}`} cx={x} cy={y} r={9} fill={AQUA} opacity={flow * Math.sin(ph * Math.PI)} />);
      }
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
      els.push(<Arrow key={`a${i}`} x1={lerp(0.15, mx, c[0])} y1={lerp(0.15, my, c[1])} x2={lerp(0.68, mx, c[0])} y2={lerp(0.68, my, c[1])} c={WHITE} op={flow * 0.9} wd={8} />);
    });
  }
  drops.forEach((p, i) => {
    if (p <= 0.01) return;
    const sx = c[0] + (rnd(i * 5) - 0.5) * 560, sy = c[1] + (rnd(i * 9 + 1) - 0.5) * 220;
    const tt = prog(p, 0.25, 0.75, INOUT);
    const x = lerp(tt, sx, c[0]), y = lerp(tt, sy, c[1]);
    els.push(<circle key={`dr${i}`} cx={sx} cy={sy} r={lerp(prog(p, 0, 0.25), 0, 40)} fill="none" stroke={AQUA} strokeWidth={5} opacity={1 - prog(p, 0.2, 0.3)} />);
    els.push(<circle key={`dd${i}`} cx={x} cy={y} r={13} fill={AQUA} opacity={1 - prog(p, 0.9, 0.1)} style={{ filter: `drop-shadow(0 0 8px ${AQUA})` }} />);
  });
  const ring = 1 + 0.1 * Math.sin(v * 6);
  els.push(<rect key="dr" x={c[0] - 62 * ring} y={c[1] - 52 * ring} width={124 * ring} height={104 * ring} rx={16} fill="none" stroke={AQUA} strokeWidth={6} opacity={Math.max(...lines) > 0.5 ? 0.9 : 0} />);
  return <svg width={1080} height={1920} style={{ position: "absolute" }}>{els}</svg>;
};

// ---------- diagramas isométricos ----------
const iso = (cx: number, cy: number, s: number) => (x: number, y: number, z: number) => [cx + (x - y) * 0.866 * s, cy + (x + y) * 0.5 * s - z * s] as [number, number];
const Plane: React.FC<{ v: number; mode: "plano" | "rampa" | "sobre"; k: number; cx: number; cy: number; s: number }> = ({ v, mode, k, cx, cy, s }) => {
  const pr = iso(cx, cy, s);
  const z = (x: number, y: number) => mode === "plano" ? 0 : mode === "rampa" ? k * 0.5 * (1 - (x + y) / 2) : k * 0.3 * Math.max(Math.abs(x), Math.abs(y));
  const els: React.ReactNode[] = [];
  if (mode === "sobre") {
    const quads: [number, number][][] = [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]];
    const cols = [AQUA, YEL, GREEN, CORAL];
    quads.forEach(([a, b], i) => {
      const pts = [pr(a[0], a[1], z(a[0], a[1])), pr(b[0], b[1], z(b[0], b[1])), pr(0, 0, 0)];
      els.push(<polygon key={`q${i}`} points={pts.map((p) => p.join(",")).join(" ")} fill={cols[i]} fillOpacity={0.3} stroke={WHITE} strokeWidth={4} />);
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      for (let j = 0; j < 3; j++) {
        const ph = (v * 0.8 + j / 3) % 1;
        const x = lerp(ph, m[0], 0), y = lerp(ph, m[1], 0);
        const p = pr(x, y, z(x, y));
        els.push(<circle key={`w${i}${j}`} cx={p[0]} cy={p[1]} r={9} fill={AQUA} opacity={k * Math.sin(ph * Math.PI)} />);
      }
    });
  } else {
    const c4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => pr(x, y, z(x, y)));
    els.push(<polygon key="pl" points={c4.map((p) => p.join(",")).join(" ")} fill="rgba(245,251,255,.12)" stroke={WHITE} strokeWidth={4} />);
    for (let i = -0.5; i <= 0.51; i += 0.5) {
      const a = pr(i, -1, z(i, -1)), b = pr(i, 1, z(i, 1)), c = pr(-1, i, z(-1, i)), d = pr(1, i, z(1, i));
      els.push(<line key={`g${i}a`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={WHITE} strokeOpacity={0.25} strokeWidth={2} />);
      els.push(<line key={`g${i}b`} x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} stroke={WHITE} strokeOpacity={0.25} strokeWidth={2} />);
    }
    if (mode === "plano") {
      const spots = [[-0.55, -0.4], [0.5, -0.6], [0.35, 0.5], [-0.5, 0.55], [0.7, 0.15]];
      spots.forEach(([x, y], i) => {
        const p = pr(x, y, 0), g = prog(v, T_PUD[i], 0.5, EXPO);
        els.push(<ellipse key={`pd${i}`} cx={p[0]} cy={p[1]} rx={g * 62} ry={g * 30} fill={AQUA} opacity={0.75} />);
      });
    } else {
      for (let j = 0; j < 9; j++) {
        const x0 = -0.9 + (j % 3) * 0.6, y0 = -0.9 + Math.floor(j / 3) * 0.6;
        const ph = (v * 0.6 + rnd(j)) % 1;
        const x = Math.min(1, x0 + ph * 0.9), y = Math.min(1, y0 + ph * 0.9);
        const p = pr(x, y, z(x, y));
        els.push(<circle key={`r${j}`} cx={p[0]} cy={p[1]} r={9} fill={AQUA} opacity={k * Math.sin(ph * Math.PI)} />);
      }
      const corner = pr(1, 1, z(1, 1));
      els.push(<ellipse key="cp" cx={corner[0]} cy={corner[1] - 4} rx={70 * k} ry={30 * k} fill={AQUA} opacity={0.8} />);
      const top = pr(-0.6, -0.6, z(-0.6, -0.6)), bot = pr(0.75, 0.75, z(0.75, 0.75));
      els.push(<Arrow key="ra" x1={top[0]} y1={top[1]} x2={bot[0]} y2={bot[1]} c={YEL} wd={9} h={26} op={k} />);
    }
  }
  const dc = pr(0, 0, z(0, 0));
  els.push(<rect key="dr" x={dc[0] - 22} y={dc[1] - 13} width={44} height={26} rx={6} fill={INK} stroke={WHITE} strokeWidth={4} />);
  return <g>{els}</g>;
};

const Card: React.FC<{ o: number; top: number; h: number; children: React.ReactNode }> = ({ o, top, h, children }) => (
  <div style={{ position: "absolute", left: 110, width: 860, top, height: h, borderRadius: 28, background: "rgba(6,18,26,.82)", border: "2px solid rgba(255,255,255,.16)", opacity: o, scale: `${lerp(o, 0.92, 1)}`, overflow: "hidden" }}>
    {children}
  </div>
);

// ---------- escenas ----------
const Hook: React.FC<{ v: number }> = ({ v }) => {
  const ad = w("hook", /^adorno$/), pe = w("hook", /^peces$/), el = w("hook", /^ellas$/);
  const lines = T_X.map((t) => prog(v, t, 0.6, INOUT));
  return (
    <>
      <Envelope v={v} lines={lines} fills={[0, 0, 0, 0]} flow={prog(v, el, 0.6)} />
      <div style={{ ...pill(CORAL, WHITE, 56), ...center(560), rotate: "-4deg", ...pop(v, ad - 0.1, el - 0.1) }}>✕ NO SON ADORNO</div>
      <div style={{ ...pill(AQUA, INK, 48), ...center(560), ...pop(v, pe - 0.1) }}>todo termina aquí ↓</div>
    </>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => {
  const pl = w("c1", /^plano$/), ra = w("c1", /^rampa$/), es = w("c1", /^esquina$/), ce = w("c1", /^centro$/);
  const card = prog(v, st("c1") + 0.05, 0.4) * (1 - prog(v, st("c2") - 0.2, 0.2));
  const isRamp = v >= ra - 0.3;
  const k = isRamp ? prog(v, ra - 0.3, 0.8, INOUT) : 1;
  return (
    <>
      <Card o={card} top={480} h={780}>
        <svg width={860} height={780} style={{ position: "absolute" }}>
          <Plane v={v} mode={isRamp ? "rampa" : "plano"} k={k} cx={430} cy={410} s={190} />
        </svg>
        <div style={{ ...pill(isRamp ? YEL : WHITE, INK, 42), left: 430, top: 30, translate: "-50% 0" }}>{isRamp ? "UNA SOLA RAMPA" : "PISO PLANO"}</div>
        <div style={{ ...pill(CORAL, WHITE, 42), left: 430, top: 680, translate: "-50% 0", ...pop(v, pl + 0.4, ra - 0.35) }}>✕ charcos</div>
        <div style={{ ...pill(CORAL, WHITE, 42), left: 430, top: 680, translate: "-50% 0", ...pop(v, es - 0.05) }}>✕ se va a la esquina{v > ce ? ", no al centro" : ""}</div>
      </Card>
    </>
  );
};

const C2: React.FC<{ v: number }> = ({ v }) => {
  const co = w("c2", /^cortar$/), cu = w("c2", /^cuatro$/), ba = w("c2", /^baja$/), un = w("c2", /^uno$/), me = w("c2", /^metro$/);
  const fills = T_TRI.map((t) => prog(v, t, 0.35) * (1 - prog(v, ba - 0.3, 0.3) * 0.5));
  const card = prog(v, ba - 0.2, 0.4) * (1 - prog(v, st("c3") - 0.2, 0.2));
  const ruler = prog(v, un - 0.2, 0.4);
  return (
    <>
      <Envelope v={v} lines={[1, 1, 1, 1].map(() => prog(v, co - 0.2, 0.5))} fills={fills} flow={prog(v, ba, 0.5)} />
      <div style={{ ...pill(WHITE, INK, 52), ...center(560), ...pop(v, cu - 0.1, ba - 0.3) }}>4 TRIÁNGULOS</div>
      <Card o={card} top={470} h={560}>
        <svg width={860} height={560} style={{ position: "absolute", opacity: 1 - ruler }}>
          <Plane v={v} mode="sobre" k={prog(v, ba - 0.1, 0.8, INOUT)} cx={430} cy={250} s={210} />
        </svg>
        {ruler > 0.01 && (
          <svg width={860} height={560} style={{ position: "absolute", opacity: ruler }}>
            <line x1={110} y1={330} x2={750} y2={390} stroke={WHITE} strokeWidth={10} strokeLinecap="round" />
            <line x1={110} y1={330} x2={750} y2={330} stroke={WHITE} strokeOpacity={0.35} strokeWidth={4} strokeDasharray="14 10" />
            <Arrow x1={750} y1={336} x2={750} y2={384} c={YEL} wd={6} h={14} />
            <text x={430} y={300} fill={WHITE} fontFamily={MONO} fontWeight={800} fontSize={40} textAnchor="middle">1 metro</text>
            <text x={770} y={440} fill={YEL} fontFamily={MONO} fontWeight={800} fontSize={44} textAnchor="end">1–2 cm</text>
            {Array.from({ length: 8 }, (_, i) => {
              const ph = (v * 0.5 + i / 8) % 1;
              return <circle key={i} cx={lerp(ph, 130, 730)} cy={lerp(ph, 318, 374)} r={9} fill={AQUA} opacity={Math.sin(ph * Math.PI)} />;
            })}
            <text x={430} y={510} fill={WHITE} fillOpacity={0.6} fontFamily={MONO} fontWeight={800} fontSize={28} textAnchor="middle">(inclinación exagerada)</text>
          </svg>
        )}
        <div style={{ ...pill(AQUA, INK, 40), left: 430, top: 28, translate: "-50% 0", ...pop(v, ba - 0.1, un - 0.3) }}>cada uno baja al centro</div>
        <div style={{ ...pill(YEL, INK, 40), left: 430, top: 28, translate: "-50% 0", ...pop(v, un - 0.1, me + 0.8) }}>apenas 1–2 %</div>
      </Card>
    </>
  );
};

const C3: React.FC<{ v: number }> = ({ v }) => {
  const ba = w("c3", /^bajada$/), dr = w("c3", /^drenaje$/), ta = w("c3", /^tanque$/), af = w("c3", /^afuera$/);
  const drops = T_DROPS.map((t) => (v >= t ? prog(v, t, 1.2) : 0));
  const pipeP = prog(v, 31.4, 3.2, INOUT);
  const pipe = look(TR.pipe, srcAt(v));
  return (
    <>
      {v < 31.3 && <Envelope v={v} lines={[1, 1, 1, 1]} fills={[0.5, 0.5, 0.5, 0.5]} flow={0.8} drops={drops} />}
      <div style={{ ...pill(GREEN, INK, 48), ...center(560), ...pop(v, ba - 0.1, 31.2) }}>✓ siempre encuentra la bajada</div>
      {v >= 31.3 && v < 35.0 && (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <path d="M 180 1500 C 300 1200, 700 1250, 860 760" fill="none" stroke={AQUA} strokeWidth={14} strokeLinecap="round" strokeDasharray={`${pipeP * 1300} 2000`} opacity={0.9} style={{ filter: `drop-shadow(0 0 10px ${AQUA})` }} />
          {Array.from({ length: 6 }, (_, i) => {
            const ph = (v * 0.9 + i / 6) % 1;
            if (ph > pipeP) return null;
            const t = ph, x = (1 - t) ** 3 * 180 + 3 * (1 - t) ** 2 * t * 300 + 3 * (1 - t) * t * t * 700 + t ** 3 * 860;
            const y = (1 - t) ** 3 * 1500 + 3 * (1 - t) ** 2 * t * 1200 + 3 * (1 - t) * t * t * 1250 + t ** 3 * 760;
            return <circle key={i} cx={x} cy={y} r={11} fill={WHITE} />;
          })}
        </svg>
      )}
      <div style={{ ...pill(CORAL, WHITE, 48), ...center(560), rotate: "-3deg", ...pop(v, dr - 0.1, 34.1) }}>✕ no va al drenaje</div>
      {pipe && v >= 35.0 && (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <circle cx={pipe[0]} cy={pipe[1]} r={lerp(prog(v, ta - 0.1, 0.5, EXPO), 20, 92) * (1 + 0.06 * Math.sin(v * 6))} fill="none" stroke={AQUA} strokeWidth={8} style={{ filter: `drop-shadow(0 0 10px ${AQUA})` }} />
        </svg>
      )}
      <div style={{ ...pill(AQUA, INK, 50), ...center(760), ...pop(v, af - 0.2) }}>sale aquí, al tanque</div>
    </>
  );
};

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const pe = w("cierre", /^pendiente$/), ma = w("cierre", /^manana$/);
  const pipe = look(TR.pipe, srcAt(v));
  return (
    <>
      {pipe && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: 1 - prog(v, pe + 0.5, 0.5) }}>
          <circle cx={pipe[0]} cy={pipe[1]} r={92 * (1 + 0.06 * Math.sin(v * 6))} fill="none" stroke={AQUA} strokeWidth={8} />
        </svg>
      )}
      <div style={{ ...pill("rgba(6,18,26,.82)", WHITE, 46), border: `3px solid ${YEL}`, ...center(1180), ...pop(v, pe - 0.1, ma - 0.1) }}>
        1–2 cm por metro <span style={{ color: YEL }}>·</span> invisible, pero funciona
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
          color: WHITE, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke", textShadow: "0 6px 0 rgba(0,0,0,.5)" };
        if (x.key && on) return <span key={j} style={{ ...base, WebkitTextStroke: "0px", textShadow: "none", color: INK, background: AQUA, borderRadius: 12, padding: "0 14px 4px", rotate: `${lerp(q, -6, -2)}deg` }}>{x.w.replace(/[.,:;?¿]/g, "")}</span>;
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
  const ox = 0, oy = 0;
  const q = (k: string) => [P[k][0] + ox, P[k][1] + oy];
  return (
    <AbsoluteFill style={{ opacity: o, background: INK }}>
      <Img src={staticFile("img/cover.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.06) brightness(.92)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.8) 0%, rgba(0,0,0,.3) 30%, rgba(0,0,0,0) 40%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {[["TL", "dTL"], ["TR", "dTR"], ["BL", "dBL"], ["BR", "dBR"]].map(([a, b], i) => {
          const A = q(a), B = q(b);
          return <line key={i} x1={A[0]} y1={A[1] - 40} x2={B[0]} y2={B[1] - 40} stroke={AQUA} strokeWidth={10} strokeLinecap="round" />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 120, right: 120, top: 300, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 104, lineHeight: 1, color: WHITE, letterSpacing: -2 }}>ESTAS LÍNEAS</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 104, lineHeight: 1, color: INK, background: AQUA, borderRadius: 18, padding: "6px 30px 14px", rotate: "-2deg" }}>NO SON ADORNO</div>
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
    <Sequence name="agua" from={0} durationInFrames={Math.round((31.4 + COVER) * FPS)}>
      <Audio src={staticFile("foley/agua.wav")} volume={(f) => 0.06 * Math.min(1, f / 15, (Math.round((31.4 + COVER) * FPS) - f) / 20)} />
    </Sequence>
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, s.vol) * 0.28} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
