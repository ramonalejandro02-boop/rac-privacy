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
const INK = "#080A0E", CREAM = "#FFF6E8", HOT = "#FF5A1F", RED = "#FF3B3B", YEL = "#FFD23F", STEAM = "#8FE8FF", GREEN = "#3BE38F";
const MONO = "JetBrains Mono";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;

// ---------- montaje: archivos de origen ----------
// clip = original 30 fps (con sonido); slowA/slow60/slowB = interpolados a 60 fps para cámara lenta
const FILES = { clip: 0, slowA: 0, slow60: 9.5, slowB: 23.4 } as const;
type File = keyof typeof FILES;
type Seg = { a: number; b: number; src: number; rate: number; file: File; card?: boolean; audio?: boolean };
const SEGS: Seg[] = [
  { a: -COVER, b: 5.6, src: 0.8, rate: 1, file: "clip", audio: true },
  { a: 5.6, b: st("c1"), src: 19.5, rate: 0.4, file: "slow60" },
  { a: st("c1"), b: 14.7, src: 5.9, rate: 0.5, file: "slowA" },
  { a: 14.7, b: st("c2"), src: 1.0, rate: 0.5, file: "slowA" },
  { a: st("c2"), b: 22.3, src: 8.56, rate: 0.19, file: "slowA" },
  { a: 22.3, b: st("c3"), src: 6.0, rate: 0.3, file: "slowA", card: true },
  { a: st("c3"), b: 32.05, src: 8.5, rate: 0.43, file: "slowA" },
  { a: 32.05, b: 34.0, src: 9.55, rate: 0.43, file: "slow60" },
  { a: 34.0, b: 35.0, src: 10.6, rate: 1, file: "clip", audio: true },
  { a: 35.0, b: st("c4"), src: 12.5, rate: 1, file: "clip", audio: true },
  { a: st("c4"), b: 45.2, src: 22.5, rate: 0.4, file: "slow60" },
  { a: 45.2, b: 48.0, src: 23.5, rate: 0.3, file: "slowB", card: true },
  { a: 48.0, b: st("cierre"), src: 23.6, rate: 0.48, file: "slowB" },
  { a: st("cierre"), b: END + 0.1, src: 26.7, rate: 0.3, file: "slowB" },
];
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];
const srcAt = (v: number) => { const s = segAt(v); return s.src + (v - s.a) * s.rate; };
const slowness = (s: Seg) => (s.rate < 0.75 && !s.card ? 1 : 0);

// ---------- seguimiento del cuello de la botella ----------
const TR = (TRACK as unknown as { neck: Record<string, [number, number]> }).neck;
const neckAt = (src: number): [number, number] => {
  const f = Math.max(80, Math.min(894, src * 30)), i0 = Math.floor(f), k = f - i0;
  const a = TR[String(i0)] ?? TR["80"], b = TR[String(i0 + 1)] ?? a;
  return [lerp(k, a[0], b[0]), lerp(k, a[1], b[1])];
};

// ---------- estallidos reales (tiempo de la fuente, primer cuadro con chorro visible) ----------
const BSRC = [10.11, 11.22, 13.9, 15.88, 17.08, 18.55, 20.0, 20.37, 22.7, 23.13];
type Burst = { src: number; v: number; slow: boolean; n: number };
const BURSTS: Burst[] = [];
for (const s of SEGS) {
  if (s.card) continue;
  for (const [n, b] of BSRC.entries()) {
    const v = s.a + (b - s.src) / s.rate;
    if (b >= s.src && v < s.b && v >= Math.max(s.a, -0.2)) BURSTS.push({ src: b, v, slow: s.rate < 0.75, n: n + 1 });
  }
}
BURSTS.sort((a, b) => a.v - b.v);
const envB = (v: number, k = 7) => BURSTS.reduce((a, h) => a + (v >= h.v ? Math.exp(-(v - h.v) * (h.slow ? k * 0.45 : k)) * (h.slow ? 1.2 : 0.7) : 0), 0);

// ---------- sonido (todo bajito, por debajo de la voz) ----------
type Take = { file: string; onset_s: number; peak_s: number; dur_s: number };
const ROLES = (KIT as unknown as { roles: Record<string, { align?: string; takes: Take[] } | null> }).roles;
const used: Record<string, number> = {};
const SFX: { at: number; file: string; vol: number; d: number }[] = [];
const fx = (role: string, v: number, vol = 1) => {
  const r = ROLES[role]!; const k = (used[role] = (used[role] ?? -1) + 1);
  const tk = r.takes[k % r.takes.length];
  SFX.push({ at: COVER + v - (r.align === "peak" ? tk.peak_s : tk.onset_s), file: `sfx/${tk.file}`, vol, d: tk.dur_s });
};
const BON = [0.029, 0.06, 0.005, 0.05];
// en cámara lenta el sonido original va silenciado: estallido real justo en el cuadro del chorro
BURSTS.filter((b) => b.slow).forEach((b, i) => {
  const k = [1, 2, 0, 3][i % 4];
  SFX.push({ at: COVER + b.v - BON[k], file: `foley/burst${k}.wav`, vol: 0.55, d: 0.95 });
});
for (const s of SEGS) if (s.a > 0 && slowness(s) && segAt(s.a - 0.01).rate >= 0.75) fx("whoosh.short", s.a, 0.35);
fx("pop", w("hook", /^ochocientos$/), 0.4);
fx("tock", w("hook", /^nada$/), 0.4);
fx("pop", w("c1", /^quinientos$/), 0.4);
fx("pop", w("c2", /^cojin$/, 0), 0.4);
fx("pop", w("c2", /^sarten$/), 0.4);
fx("tick", w("c3", /^trescientos$/), 0.45);
fx("snap", w("c3", /^rompe$/) - 0.05, 0.4);
fx("pop", w("c3", /^setecientas$/), 0.45);
fx("tock", w("c4", /^rapido$/), 0.4);
fx("pop", w("c4", /^cien$/), 0.4);
fx("click.confirm", w("c4", /^aguanto$/), 0.45);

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
// color de incandescencia del acero según temperatura
const glowCol = (t: number) => {
  const stops: [number, number[]][] = [[450, [60, 20, 20]], [550, [140, 20, 10]], [700, [215, 40, 20]], [850, [255, 90, 25]], [1000, [255, 160, 40]], [1150, [255, 225, 120]]];
  if (t <= stops[0][0]) return `rgb(${stops[0][1].join(",")})`;
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) {
    const k = (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]);
    return `rgb(${stops[i - 1][1].map((c, j) => Math.round(lerp(k, c, stops[i][1][j]))).join(",")})`;
  }
  return "rgb(255,225,120)";
};

// ---------- video ----------
const Footage: React.FC = () => {
  const v = useT() - COVER;
  const s = segAt(v);
  const [nx, ny] = neckAt(srcAt(v));
  const e = Math.min(1.3, envB(v));
  const slow = slowness(s);
  const push = slow ? prog(v, s.a, Math.min(1.4, s.b - s.a), INOUT) : 0;
  const z = 1 + push * 0.14 + e * 0.02;
  const sh = Math.min(1, e) * 6;
  const lb = Math.max(...SEGS.filter((g) => slowness(g)).map((g) => prog(v, g.a, 0.35) * (1 - prog(v, g.b - 0.2, 0.2))));
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: `${nx}px ${ny}px`, scale: `${z}`, translate: `${Math.sin(v * 70) * sh}px ${Math.cos(v * 61) * sh}px`,
        filter: `contrast(${1.04 + e * 0.03}) saturate(0.97) brightness(${1 + e * 0.05})` }}>
        {SEGS.map((g, i) => {
          const from = Math.round((g.a + COVER) * FPS), dur = Math.round((g.b + COVER) * FPS) - from;
          const local = g.src - FILES[g.file];
          return (
            <Sequence key={i} from={from} durationInFrames={dur} name={`${g.file}@${g.src}x${g.rate}`}>
              <OffthreadVideo src={staticFile(`${g.file}.mp4`)} trimBefore={Math.round(local * FPS)} playbackRate={g.rate}
                muted={!g.audio} volume={(f) => 0.15 * Math.min(1, f / 3, (dur - f) / 3)}
                style={{ width: 1080, height: 1920, filter: g.card ? "blur(16px)" : undefined, scale: g.card ? "1.08" : "1" }} />
              {g.card && <AbsoluteFill style={{ background: "rgba(6,8,12,.55)" }} />}
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 70 * lb, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70 * lb, background: "#000" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 52%, rgba(0,0,0,.45) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,.15) 28%, rgba(0,0,0,0) 40%)" }} />
    </AbsoluteFill>
  );
};

// posición en pantalla de un punto de la fuente, con el mismo acercamiento que Footage
const screen = (v: number, p: [number, number]): [number, number] => {
  const s = segAt(v);
  const [nx, ny] = neckAt(srcAt(v));
  const slow = slowness(s);
  const z = 1 + (slow ? prog(v, s.a, Math.min(1.4, s.b - s.a), INOUT) : 0) * 0.14 + Math.min(1.3, envB(v)) * 0.02;
  return [nx + (p[0] - nx) * z, ny + (p[1] - ny) * z];
};

// ---------- estallidos: onda + chorro de gotas que sale del cuello ----------
const Bursts: React.FC<{ v: number }> = ({ v }) => {
  const els: React.ReactNode[] = [];
  for (const b of BURSTS) {
    const d = v - b.v, L = b.slow ? 2.0 : 0.9;
    if (d < 0 || d > L) continue;
    const s = segAt(v); if (s.card) continue;
    const [x, y] = screen(v, neckAt(srcAt(v)));
    const k = b.slow ? 0.45 : 1;
    for (let r = 0; r < 2; r++) {
      const pr = prog(d * k, r * 0.06, 0.5, EXPO);
      els.push(<ellipse key={`${b.n}r${r}${b.v}`} cx={x} cy={y} rx={24 + pr * 210} ry={(24 + pr * 210) * 0.42} fill="none" stroke={r ? STEAM : CREAM} strokeWidth={(1 - pr) * 9 + 1} opacity={(1 - pr) * 0.85} />);
    }
    els.push(<circle key={`${b.n}f${b.v}`} cx={x} cy={y - 10} r={lerp(prog(d * k, 0, 0.2), 20, 70)} fill={CREAM} opacity={(1 - prog(d * k, 0, 0.14)) * 0.7} />);
    const tt = d * k;
    for (let i = 0; i < (b.slow ? 22 : 12); i++) {
      const ang = -Math.PI / 2 + (rnd(b.n * 31 + i) - 0.5) * 1.3;
      const sp = 500 + rnd(b.n * 7 + i) * 900;
      const px = x + Math.cos(ang) * sp * tt, py = y + Math.sin(ang) * sp * tt + 1400 * tt * tt;
      els.push(<circle key={`${b.n}p${i}${b.v}`} cx={px} cy={py} r={2.5 + rnd(i * 3 + b.n) * 5} fill={i % 4 ? CREAM : STEAM} opacity={(1 - prog(tt, 0.2, 0.5)) * 0.9} />);
    }
  }
  return <svg width={1080} height={1920} style={{ position: "absolute" }}>{els}</svg>;
};

// contador de estallidos
const BurstCount: React.FC<{ v: number }> = ({ v }) => {
  const a = st("c3"), b = st("c4") + 2.4;
  const show = prog(v, w("c3", /^rompe$/), 0.3) * (1 - prog(v, b, 0.3));
  if (show <= 0.01) return null;
  const done = BURSTS.filter((x) => x.v <= v && x.v >= a);
  const lastB = done[done.length - 1];
  const kick = lastB ? Math.exp(-(v - lastB.v) * 6) : 0;
  return (
    <div style={{ position: "absolute", right: 130, top: 520, opacity: show, textAlign: "right", fontFamily: MONO, fontWeight: 800, color: CREAM, textShadow: "0 4px 16px rgba(0,0,0,.8)" }}>
      <div style={{ fontSize: 28, opacity: 0.85 }}>ESTALLIDOS</div>
      <div style={{ fontSize: 86, lineHeight: 1, color: STEAM, scale: `${1 + kick * 0.18}`, transformOrigin: "right center" }}>{String(done.length).padStart(2, "0")}</div>
    </div>
  );
};

// ---------- termómetro ----------
const tempAt = (v: number) => {
  const oc = w("hook", /^ochocientos$/), qu = w("c1", /^quinientos$/), cl = w("c1", /^claro$/), tr = w("c3", /^trescientos$/);
  if (v < st("c1")) return lerp(prog(v, oc - 0.2, 0.9, INOUT), 20, 800);
  if (v < 14.7) return lerp(prog(v, qu - 0.3, 0.7, INOUT), 800, 520);
  if (v < st("c2")) return lerp(prog(v, cl - 0.4, 0.8, INOUT), 520, 1050);
  if (v < st("c3")) return 700;
  if (v < st("c4")) return lerp(prog(v, st("c3") + 0.1, tr - st("c3") + 0.1, INOUT), 700, 300) - prog(v, w("c3", /^rompe$/), 4, INOUT) * 120;
  return 100;
};
const Thermo: React.FC<{ v: number }> = ({ v }) => {
  const show = prog(v, w("hook", /^ochocientos$/) - 0.3, 0.4) * (1 - prog(v, 5.5, 0.25)) + prog(v, st("c1") + 0.3, 0.4) * (1 - prog(v, st("c2") - 0.15, 0.2))
    + prog(v, st("c3") + 0.1, 0.4) * (1 - prog(v, 34.6, 0.3)) + prog(v, w("c4", /^aqui$/) - 0.1, 0.4) * (1 - prog(v, st("cierre") - 0.1, 0.3));
  if (show <= 0.01) return null;
  const T = tempAt(v), H = 520, x0 = 150, y0 = 640;
  const f = Math.min(1, T / 1200);
  const isWater = v >= st("c4");
  const col = isWater ? STEAM : glowCol(Math.max(T, 600));
  const ticks = [100, 300, 500, 800, 1100];
  return (
    <div style={{ position: "absolute", left: 0, top: 0, opacity: show }}>
      <svg width={420} height={1300} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={x0 - 26} y={y0 - 20} width={52} height={H + 40} rx={26} fill="rgba(8,10,14,.72)" stroke="rgba(255,255,255,.3)" strokeWidth={3} />
        <rect x={x0 - 12} y={y0 + H * (1 - f)} width={24} height={H * f} rx={12} fill={col} style={{ filter: `drop-shadow(0 0 12px ${col})` }} />
        <circle cx={x0} cy={y0 + H + 40} r={38} fill={col} stroke="rgba(255,255,255,.3)" strokeWidth={3} />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x0 + 30} x2={x0 + 46} y1={y0 + H * (1 - t / 1200)} y2={y0 + H * (1 - t / 1200)} stroke="rgba(255,255,255,.6)" strokeWidth={3} />
            <text x={x0 + 54} y={y0 + H * (1 - t / 1200) + 9} fill="rgba(255,255,255,.75)" fontFamily={MONO} fontWeight={800} fontSize={24}>{t}</text>
          </g>
        ))}
      </svg>
      <div style={{ position: "absolute", left: 110, top: y0 - 104, fontFamily: MONO, fontWeight: 800, fontSize: 56, color: CREAM, textShadow: "0 4px 18px rgba(0,0,0,.9)" }}>
        {Math.round(T / 10) * 10}<span style={{ fontSize: 34 }}>°C</span>
      </div>
      <div style={{ position: "absolute", left: 112, top: y0 + H + 96, fontFamily: MONO, fontWeight: 800, fontSize: 24, whiteSpace: "nowrap", color: "rgba(255,255,255,.85)", textShadow: "0 3px 12px rgba(0,0,0,.9)" }}>
        {isWater ? "agua / vidrio" : v >= st("c3") ? "metal bajo el agua" : "acero"}
      </div>
    </div>
  );
};

// ---------- escenas ----------
const Hook: React.FC<{ v: number }> = ({ v }) => {
  const na = w("hook", /^nada$/), es = w("hook", /^estalla$/), en = w("hook", /^enfria$/);
  const [x, y] = screen(v, neckAt(srcAt(v)));
  return (
    <>
      {v > 3.0 && v < 5.6 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: prog(v, 3.0, 0.4) * (1 - prog(v, 5.4, 0.2)) }}>
          <ellipse cx={x} cy={y} rx={70 + Math.sin(v * 9) * 4} ry={34} fill="none" stroke={HOT} strokeWidth={6} strokeDasharray="14 10" />
        </svg>
      )}
      <div style={{ ...pill("rgba(8,10,14,.82)", CREAM, 46), border: `3px solid ${CREAM}`, ...center(1250), ...pop(v, na - 0.15, 5.5) }}>…casi nada 🤫</div>
      <div style={{ ...pill(STEAM, INK, 58), ...center(1300), rotate: "-3deg", ...pop(v, es - 0.05, en - 0.2) }}>¡ESTALLA!</div>
      <div style={{ ...pill(YEL, INK, 50), ...center(1300), ...pop(v, en - 0.1, st("c1") - 0.1) }}>¿cuando se enfría?</div>
    </>
  );
};

const GlowScale: React.FC<{ v: number }> = ({ v }) => {
  const show = prog(v, w("c1", /^brillar$/) - 0.2, 0.4) * (1 - prog(v, st("c2") - 0.2, 0.2));
  if (show <= 0.01) return null;
  const T = tempAt(v), X0 = 290, X1 = 930, t0 = 400, t1 = 1200;
  const px = (t: number) => X0 + ((t - t0) / (t1 - t0)) * (X1 - X0);
  const stops = Array.from({ length: 17 }, (_, i) => t0 + (i * (t1 - t0)) / 16);
  return (
    <div style={{ position: "absolute", left: 0, top: 1330, width: 1080, height: 220, opacity: show, translate: `0 ${lerp(show, 30, 0)}px` }}>
      <svg width={1080} height={220} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="gl" x1="0" x2="1">{stops.map((t, i) => <stop key={i} offset={i / 16} stopColor={glowCol(t)} />)}</linearGradient>
        </defs>
        <rect x={X0 - 150} y={20} width={X1 - X0 + 180} height={180} rx={22} fill="rgba(8,10,14,.72)" stroke="rgba(255,255,255,.15)" strokeWidth={2} />
        <rect x={X0} y={70} width={X1 - X0} height={46} rx={23} fill="url(#gl)" />
        {[500, 700, 900, 1100].map((t) => <text key={t} x={px(t)} y={160} fill="rgba(255,255,255,.8)" fontFamily={MONO} fontWeight={800} fontSize={26} textAnchor="middle">{t}°</text>)}
        <path d={`M${px(Math.max(t0, Math.min(t1, T)))} 120 l-16 26 h32 z`} fill={CREAM} />
        <text x={X0 - 130} y={102} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={26}>BRILLO</text>
        <text x={X0 - 130} y={134} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={26}>DEL ACERO</text>
      </svg>
    </div>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => {
  const pi = w("c1", /^pintura$/), qu = w("c1", /^quinientos$/), ca = w("c1", /^caliente$/);
  return (
    <>
      <div style={{ ...pill(RED, CREAM, 50), ...center(560), rotate: "-3deg", ...pop(v, pi - 0.1, 11.1) }}>✕ no es pintura</div>
      <div style={{ ...pill("rgba(8,10,14,.82)", CREAM, 46), border: `3px solid ${HOT}`, ...center(560), ...pop(v, qu - 0.1, 14.6) }}>brilla desde <span style={{ color: HOT }}>~500 °C</span></div>
      <div style={{ ...pill(YEL, INK, 48), ...center(560), ...pop(v, ca - 0.25, st("c2") - 0.15) }}>más claro = más caliente</div>
      <GlowScale v={v} />
    </>
  );
};

// corte de una barra caliente dentro del agua, con su capa de vapor
const FilmDiagram: React.FC<{ v: number; broken: number }> = ({ v, broken }) => {
  const els: React.ReactNode[] = [];
  const cx = 430, cy = 330, bw = 300, bh = 120, gap = 34;
  els.push(<rect key="w" x={30} y={120} width={800} height={430} rx={24} fill="rgba(60,150,255,.18)" />);
  // capa de vapor ondulante
  const film = (1 - broken);
  const pts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const rx = bw / 2 + gap + Math.sin(a * 6 + v * 7) * 6, ry = bh / 2 + gap + Math.cos(a * 5 + v * 6) * 6;
    pts.push(`${cx + Math.cos(a) * rx},${cy + Math.sin(a) * ry}`);
  }
  els.push(<polygon key="f" points={pts.join(" ")} fill="rgba(240,250,255,.28)" stroke={CREAM} strokeWidth={4} strokeDasharray={broken > 0.05 ? "18 22" : undefined} opacity={film * 0.95 + 0.05} />);
  els.push(<rect key="b" x={cx - bw / 2} y={cy - bh / 2} width={bw} height={bh} rx={18} fill={glowCol(broken > 0 ? lerp(broken, 760, 450) : 760)} style={{ filter: `drop-shadow(0 0 ${18 * film}px ${HOT})` }} />);
  // moléculas de agua: rebotan en el cojín o llegan al metal
  for (let i = 0; i < 18; i++) {
    const a = rnd(i) * Math.PI * 2, ph = (v * 0.9 + rnd(i + 40)) % 1;
    const far = 260, near = broken > 0.5 ? 0 : 1;
    const ex = bw / 2 + (near ? gap + 6 : 0), ey = bh / 2 + (near ? gap + 6 : 0);
    const dist = ph < 0.5 ? lerp(ph * 2, 1, 0) : lerp((ph - 0.5) * 2, 0, near ? 1 : 0);
    const x = cx + Math.cos(a) * (ex + dist * far * 0.9), y = cy + Math.sin(a) * (ey + dist * far * 0.5);
    els.push(<circle key={`m${i}`} cx={x} cy={y} r={11} fill="#4FA8FF" stroke="#BFE4FF" strokeWidth={3} />);
  }
  return <g>{els}</g>;
};

const Pan: React.FC<{ v: number; k: number }> = ({ v, k }) => {
  const els: React.ReactNode[] = [];
  els.push(<path key="p" d="M120 420 Q430 470 740 420 L760 400 L100 400 Z" fill="#2B2F36" stroke={CREAM} strokeWidth={4} />);
  els.push(<rect key="h" x={740} y={398} width={110} height={22} rx={10} fill="#2B2F36" stroke={CREAM} strokeWidth={4} />);
  els.push(<rect key="s" x={110} y={392} width={640} height={10} rx={5} fill={HOT} style={{ filter: `drop-shadow(0 0 14px ${HOT})` }} />);
  for (let i = 0; i < 5; i++) {
    const x = 190 + i * 125 + Math.sin(v * 2.3 + i) * 22;
    const hop = Math.abs(Math.sin(v * 6 + i * 1.7));
    const y = 370 - hop * 70;
    els.push(<ellipse key={`v${i}`} cx={x} cy={388} rx={30 * (1 - hop * 0.5)} ry={5} fill={CREAM} opacity={0.5 * (1 - hop)} />);
    els.push(<ellipse key={`d${i}`} cx={x} cy={y} rx={26 + (1 - hop) * 6} ry={20 - (1 - hop) * 4} fill="#4FA8FF" stroke="#BFE4FF" strokeWidth={3} />);
  }
  return <g opacity={k}>{els}</g>;
};

const C2: React.FC<{ v: number }> = ({ v }) => {
  const va = w("c2", /^vapor$/), ai = w("c2", /^aisla$/), si = w("c2", /^sisea$/), sa = w("c2", /^sarten$/), bai = w("c2", /^bailar$/);
  const [x, y] = screen(v, neckAt(srcAt(v)));
  const card = prog(v, 22.3, 0.35) * (1 - prog(v, st("c3") - 0.2, 0.2));
  const pan = prog(v, bai - 0.3, 0.5);
  return (
    <>
      {v < 22.4 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: prog(v, va - 0.2, 0.4) * (1 - prog(v, 22.2, 0.2)) }}>
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={x} cy={y - 20 - i * 6} rx={60 + i * 18 + Math.sin(v * 8 + i) * 5} ry={30 + i * 10} fill="none" stroke={CREAM} strokeOpacity={0.8 - i * 0.22} strokeWidth={5} strokeDasharray="10 12" strokeDashoffset={v * 60 * (i % 2 ? 1 : -1)} />
          ))}
        </svg>
      )}
      <div style={{ ...pill(CREAM, INK, 48), ...center(1180), ...pop(v, va - 0.1, 22.2) }}>capa de VAPOR</div>
      {card > 0.01 && (
        <div style={{ position: "absolute", left: 110, width: 860, top: 520, height: 700, borderRadius: 28, background: "rgba(8,10,14,.8)", border: "2px solid rgba(255,255,255,.16)", opacity: card, scale: `${lerp(card, 0.92, 1)}`, overflow: "hidden" }}>
          <svg width={860} height={700} style={{ position: "absolute", opacity: 1 - pan }}>
            <FilmDiagram v={v} broken={0} />
          </svg>
          <svg width={860} height={700} style={{ position: "absolute" }}><Pan v={v} k={pan} /></svg>
          <div style={{ ...pill(CREAM, INK, 40), left: 430, top: 30, translate: "-50% 0", ...pop(v, 22.3, bai - 0.4) }}>el vapor hace de COJÍN</div>
          <div style={{ ...pill(STEAM, INK, 40), left: 430, top: 600, translate: "-50% 0", ...pop(v, ai - 0.1, si - 0.2) }}>aísla: el agua no toca el metal</div>
          <div style={{ ...pill("rgba(255,255,255,.12)", CREAM, 40), left: 430, top: 600, translate: "-50% 0", ...pop(v, si - 0.1, bai - 0.4) }}>solo sisea… <span style={{ fontFamily: MONO }}>ssss</span></div>
          <div style={{ ...pill(YEL, INK, 40), left: 430, top: 60, translate: "-50% 0", ...pop(v, sa - 0.15) }}>gotas que bailan en el sartén</div>
        </div>
      )}
    </>
  );
};

const C3: React.FC<{ v: number }> = ({ v }) => {
  const tr = w("c3", /^trescientos$/), ro = w("c3", /^rompe$/), go = w("c3", /^golpe$/), mi = w("c3", /^mil$/), es = w("c3", /^espacio$/), di = w("c3", /^disparado$/);
  const [x, y] = screen(v, neckAt(srcAt(v)));
  const vb = prog(v, mi - 0.3, 0.4) * (1 - prog(v, es + 0.9, 0.25));
  const grow = prog(v, mi, 1.3, INOUT);
  // cojín que se rompe: anillo discontinuo que se abre en pedazos
  const brk = prog(v, ro - 0.05, 0.6, EXPO);
  return (
    <>
      {v < ro + 0.7 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: prog(v, st("c3"), 0.3) * (1 - prog(v, ro + 0.3, 0.4)) }}>
          {Array.from({ length: 10 }, (_, i) => {
            const a0 = (i / 10) * Math.PI * 2, a1 = a0 + 0.45;
            const off = brk * (90 + rnd(i) * 80);
            const ox = Math.cos(a0 + 0.22) * off, oy = Math.sin(a0 + 0.22) * off * 0.6 - brk * 40;
            const p = (a: number) => `${x + ox + Math.cos(a) * 80},${y - 20 + oy + Math.sin(a) * 38}`;
            return <path key={i} d={`M${p(a0)} A80 38 0 0 1 ${p(a1)}`} fill="none" stroke={CREAM} strokeWidth={6} strokeLinecap="round" />;
          })}
        </svg>
      )}
      <div style={{ ...pill("rgba(8,10,14,.82)", CREAM, 46), border: `3px solid ${YEL}`, ...center(1250), ...pop(v, tr - 0.1, ro - 0.15) }}>por debajo de <span style={{ color: YEL }}>~300 °C</span></div>
      <div style={{ ...pill(RED, CREAM, 56), ...center(1250), rotate: "-3deg", ...pop(v, ro - 0.05, go - 0.15) }}>EL COJÍN SE ROMPE</div>
      <div style={{ ...pill(STEAM, INK, 50), ...center(1250), ...pop(v, go - 0.1, mi - 0.4) }}>agua + acero = hervor instantáneo</div>
      {vb > 0.01 && (
        <div style={{ position: "absolute", left: 610, top: 690, width: 340, height: 420, borderRadius: 24, background: "rgba(8,10,14,.8)", border: "2px solid rgba(255,255,255,.18)", opacity: vb, scale: `${lerp(vb, 0.9, 1)}` }}>
          <svg width={340} height={420} style={{ position: "absolute" }}>
            <rect x={40} y={300} width={34} height={34} rx={6} fill="#4FA8FF" stroke="#BFE4FF" strokeWidth={3} />
            <text x={57} y={372} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={22} textAnchor="middle">agua</text>
            {(() => { const s = lerp(grow, 34, 250); return <rect x={310 - s} y={334 - s} width={s} height={s} rx={10} fill="rgba(240,250,255,.25)" stroke={CREAM} strokeWidth={4} strokeDasharray="10 8" />; })()}
            <text x={190} y={372} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={22} textAnchor="middle">vapor</text>
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 64, color: YEL }}>×{Math.round(lerp(grow, 1, 1700))}</div>
        </div>
      )}
      <div style={{ ...pill(YEL, INK, 52), ...center(1250), ...pop(v, di - 0.1, st("c4") - 0.1) }}>↑ sale por el cuello</div>
    </>
  );
};

const bottlePath = (x: number, y: number, k = 1) => {
  const p = (dx: number, dy: number) => `${x + dx * k},${y + dy * k}`;
  return `M${p(-38, -26)} L${p(38, -26)} L${p(36, 160)} C${p(40, 250)} ${p(92, 270)} ${p(94, 360)} L${p(94, 790)} Q${p(94, 830)} ${p(56, 830)} L${p(-56, 830)} Q${p(-94, 830)} ${p(-94, 790)} L${p(-94, 360)} C${p(-92, 270)} ${p(-40, 250)} ${p(-36, 160)} Z`;
};

const C4: React.FC<{ v: number }> = ({ v }) => {
  const bo = w("c4", /^botella$/), ra = w("c4", /^rapido$/), aq = w("c4", /^aqui$/), pa = w("c4", /^pareja$/), ci = w("c4", /^cien$/), ag = w("c4", /^aguanto$/);
  const card = prog(v, 45.2, 0.35) * (1 - prog(v, 48.0, 0.2));
  const crack = prog(v, ra - 0.05, 0.4, EXPO);
  const [x, y] = screen(v, neckAt(srcAt(v)));
  const glass = prog(v, aq - 0.1, 0.6) * (1 - prog(v, st("cierre") + 0.2, 0.4));
  return (
    <>
      <div style={{ ...pill(YEL, INK, 56), ...center(1250), ...pop(v, bo - 0.1, 45.1) }}>¿y la botella?</div>
      {card > 0.01 && (
        <div style={{ position: "absolute", left: 110, width: 860, top: 560, height: 560, borderRadius: 28, background: "rgba(8,10,14,.82)", border: "2px solid rgba(255,255,255,.16)", opacity: card, scale: `${lerp(card, 0.92, 1)}` }}>
          <svg width={860} height={560} style={{ position: "absolute" }}>
            <defs><linearGradient id="gw" x1="0" x2="1"><stop offset="0" stopColor={RED} /><stop offset="0.45" stopColor="#FF9A3D" /><stop offset="1" stopColor="#3E8BFF" /></linearGradient></defs>
            <rect x={110} y={200} width={640} height={130} rx={16} fill="url(#gw)" opacity={0.85} stroke={CREAM} strokeWidth={4} />
            <text x={150} y={385} fill={RED} fontFamily={MONO} fontWeight={800} fontSize={30}>CALIENTE</text>
            <text x={710} y={385} fill="#6FB0FF" fontFamily={MONO} fontWeight={800} fontSize={30} textAnchor="end">FRÍO</text>
            <text x={430} y={170} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={28} textAnchor="middle">pared de vidrio</text>
            <path d="M420 200 L445 238 L410 262 L448 296 L425 330" fill="none" stroke={CREAM} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${crack * 200} 400`} style={{ filter: "drop-shadow(0 0 6px #000)" }} />
          </svg>
          <div style={{ ...pill(RED, CREAM, 44), left: 430, top: 440, translate: "-50% 0", ...pop(v, ra - 0.05) }}>✕ se dilata disparejo → se raja</div>
        </div>
      )}
      {glass > 0.01 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: glass }}>
          <path d={bottlePath(x, y)} fill="rgba(143,232,255,.14)" stroke={STEAM} strokeWidth={6} style={{ filter: `drop-shadow(0 0 12px ${STEAM})` }} strokeDasharray={`${prog(v, aq - 0.1, 1.0, INOUT) * 2600} 2600`} />
        </svg>
      )}
      <div style={{ ...pill(STEAM, INK, 48), left: 560, top: 1000, ...pop(v, pa - 0.1, ci - 0.2) }}>todo parejo</div>
      <div style={{ ...pill(STEAM, INK, 48), left: 560, top: 1000, ...pop(v, ci - 0.1, ag - 0.3) }}>≤ 100 °C</div>
      <div style={{ ...pill(GREEN, INK, 60), ...center(1250), rotate: "-4deg", ...pop(v, ag - 0.1, st("cierre") + 0.4) }}>✓ AGUANTÓ</div>
    </>
  );
};

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const ex = w("cierre", /^explosion$/), si = w("cierre", /^sino$/), ma = w("cierre", /^manana$/);
  return (
    <>
      <div style={{ ...pill("rgba(8,10,14,.82)", CREAM, 44), border: `3px solid ${HOT}`, ...center(1150), ...pop(v, ex, si - 0.15) }}>✕ no es el calor más alto</div>
      <div style={{ ...pill(STEAM, INK, 46), ...center(1150), ...pop(v, si - 0.05, ma - 0.1) }}>es cuando el agua <b>TOCA</b> el metal</div>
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
        if (x.key && on) return <span key={j} style={{ ...base, WebkitTextStroke: "0px", textShadow: "none", color: INK, background: YEL, borderRadius: 12, padding: "0 14px 4px", rotate: `${lerp(q, -6, -2)}deg` }}>{x.w.replace(/[.,:;?¿]/g, "")}</span>;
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
      <Img src={staticFile("img/cover.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.05) saturate(1.0) brightness(.9)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.35) 30%, rgba(0,0,0,0) 42%)" }} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 300, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 112, lineHeight: 1, color: CREAM, letterSpacing: -2 }}>ESTALLA</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 96, lineHeight: 1, color: INK, background: STEAM, borderRadius: 18, padding: "6px 30px 14px", rotate: "-2deg" }}>AL ENFRIARSE</div>
      </div>
    </AbsoluteFill>
  );
};

const Graphics: React.FC = () => {
  const v = useT() - COVER;
  return (
    <AbsoluteFill>
      <Bursts v={v} />
      <Thermo v={v} />
      <BurstCount v={v} />
      {v < st("c1") && <Hook v={v} />}
      {v >= st("c1") && v < st("c2") && <C1 v={v} />}
      {v >= st("c2") && v < st("c3") && <C2 v={v} />}
      {v >= st("c3") && v < st("c4") && <C3 v={v} />}
      {v >= st("c4") && v < st("cierre") && <C4 v={v} />}
      {v >= st("cierre") && <Cierre v={v} />}
      <Captions v={v} />
    </AbsoluteFill>
  );
};

// siseo de fondo mientras el sonido original está silenciado (cámara lenta / tarjetas)
const HISS = SEGS.filter((s) => !s.audio);

export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Footage />
    <Graphics />
    <Cover />
    <Sequence name="voz" from={Math.round(COVER * FPS)}><Audio src={staticFile("voz.wav")} volume={0.62} /></Sequence>
    {HISS.map((s, i) => {
      const from = Math.round((s.a + COVER) * FPS), dur = Math.round((s.b + COVER) * FPS) - from;
      return (
        <Sequence key={`h${i}`} name="siseo" from={from} durationInFrames={dur}>
          <Audio src={staticFile("foley/hiss.wav")} loop volume={(f) => 0.12 * Math.min(1, f / 6, (dur - f) / 6)} />
        </Sequence>
      );
    })}
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, s.vol) * 0.28} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
