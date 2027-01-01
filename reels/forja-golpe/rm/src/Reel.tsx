import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import KIT from "./kit.json";
import HITS from "./hits.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
const INK = "#090B0F", CREAM = "#FFF6E8", HOT = "#FF6A2B", RED = "#FF4B4B", YEL = "#FFD23F", ICE = "#8FE3FF", GREEN = "#3BE38F", STEEL = "#8A96A6";
const MONO = "JetBrains Mono";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;
const H = HITS as number[];

// ---------- montaje ----------
type Seg = { a: number; b: number; src: number; rate: number; card?: boolean; audio?: boolean };
const C3A = st("c3"), C3B = st("c4");
const SEGS: Seg[] = [
  { a: -COVER, b: st("c1"), src: 1.75, rate: 0.33 },
  { a: st("c1"), b: 11.0, src: 4.5, rate: 0.45 },
  { a: 11.0, b: st("c2"), src: 5.9, rate: 0.05, card: true },
  { a: st("c2"), b: C3A, src: 6.0, rate: 0.01, card: true },
  { a: C3A, b: C3B, src: 6.1, rate: 1, audio: true },
  { a: C3B, b: 44.6, src: 8.5, rate: 0.05, card: true },
  { a: 44.6, b: st("cierre"), src: 9.0, rate: 0.4 },
  { a: st("cierre"), b: 51.6, src: 14.3, rate: 0.5 },
  { a: 51.6, b: END + 0.1, src: 11.0, rate: 0.4 },
];
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];
const srcAt = (v: number) => { const s = segAt(v); return s.src + (v - s.a) * s.rate; };
const isSlow = (s: Seg) => s.rate < 0.75 && !s.card;
// golpes visibles en tiempo de voz
const HV: { v: number; k: number; slow: boolean }[] = [];
for (const s of SEGS) if (!s.card) H.forEach((t, k) => { const v = s.a + (t - s.src) / s.rate; if (v >= s.a + 0.05 && v < s.b - 0.05) HV.push({ v, k, slow: isSlow(s) }); });

// punta de la barra (marcada a mano)
const BKF: [number, number, number][] = [[0, 610, 1000], [1.5, 610, 1020], [3, 590, 1030], [5, 560, 1035], [8, 545, 1035], [14, 545, 1030], [16.5, 560, 1000]];
const bar = (src: number): [number, number] => {
  const s = Math.max(0, Math.min(16.5, src)); let i = 0; while (i < BKF.length - 2 && BKF[i + 1][0] < s) i++;
  const f = (s - BKF[i][0]) / (BKF[i + 1][0] - BKF[i][0]); return [lerp(f, BKF[i][1], BKF[i + 1][1]), lerp(f, BKF[i][2], BKF[i + 1][2])];
};
const zoomAt = (v: number) => { const s = segAt(v); return 1 + (isSlow(s) ? prog(v, s.a, Math.min(1.6, s.b - s.a), INOUT) * 0.12 : 0); };
const ORIG: [number, number] = [580, 1020];
const scr = (v: number, p: [number, number]): [number, number] => { const z = zoomAt(v); return [ORIG[0] + (p[0] - ORIG[0]) * z, ORIG[1] + (p[1] - ORIG[1]) * z]; };
const lastHit = (v: number) => HV.filter((h) => h.v <= v).pop();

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
// golpes reales en el cuadro exacto de la cámara lenta (el tramo a velocidad real usa su propio audio)
for (const h of HV) if (h.slow) SFX.push({ at: COVER + h.v - 0.02, file: `foley/h${String(h.k).padStart(2, "0")}.wav`, vol: 0.5, d: 0.32 });
for (const s of SEGS.slice(1)) fx("whoosh.short", s.a, 0.22);
fx("pop", w("c1", /^mil$/), 0.35);
fx("tock", w("c1", /^dureza$/), 0.4);
fx("pop", w("c1", /^plastilina$/), 0.35);
fx("pop", w("c2", /^granitos$/), 0.35);
fx("tock", w("c2", /^traban$/), 0.4);
fx("snap", w("c2", /^parte$/), 0.45);
fx("pop", w("c2", /^deslizan$/), 0.35);
fx("click.confirm", w("c2", /^acomoda$/), 0.4);
fx("snap", w("c3", /^agrietar$/), 0.35);
fx("pop", w("c4", /^finos$/), 0.35);
fx("pop", w("c4", /^fibras$/), 0.35);
fx("tock", w("c4", /^molde$/), 0.4);
fx("pop", w("cierre", /^fuego$/), 0.35);
fx("pop", w("cierre", /^golpe$/), 0.35);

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
const Card: React.FC<{ o: number; top: number; h: number; children: React.ReactNode }> = ({ o, top, h, children }) => (
  <div style={{ position: "absolute", left: 110, width: 860, top, height: h, borderRadius: 28, background: "rgba(9,11,15,.86)", border: "2px solid rgba(255,255,255,.16)", opacity: o, scale: `${lerp(o, 0.92, 1)}`, overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,.5)" }}>
    {children}
  </div>
);
const Full: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) => <svg width={1080} height={1920} style={{ position: "absolute", opacity: o }}>{children}</svg>;
const cardO = (v: number, a: number, b: number) => prog(v, a, 0.35) * (1 - prog(v, b - 0.2, 0.2));

// ---------- video ----------
const Footage: React.FC = () => {
  const v = useT() - COVER;
  const z = zoomAt(v);
  const lb = Math.max(...SEGS.filter(isSlow).map((g) => prog(v, g.a, 0.35) * (1 - prog(v, g.b - 0.2, 0.2))));
  const lh = lastHit(v); const kick = lh && lh.slow ? Math.max(0, 1 - (v - lh.v) / 0.25) : 0;
  const sx = kick * 14 * Math.sin(v * 90), sy = kick * 18;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: `${ORIG[0]}px ${ORIG[1]}px`, scale: `${z * (1 + kick * 0.015)}`, translate: `${sx}px ${sy}px`, filter: "contrast(1.06) saturate(1.05)" }}>
        {SEGS.map((g, i) => {
          const from = Math.round((g.a + COVER) * FPS), dur = Math.round((g.b + COVER) * FPS) - from;
          return (
            <Sequence key={i} from={from} durationInFrames={dur} name={`src${g.src}x${g.rate}`}>
              {g.audio ? (
                <OffthreadVideo src={staticFile("slow.mp4")} trimBefore={Math.round(g.src * FPS)} muted style={{ width: 1080, height: 1920 }} />
              ) : (
                <OffthreadVideo src={staticFile("slow.mp4")} trimBefore={Math.round(g.src * FPS)} playbackRate={g.rate} muted
                  style={{ width: 1080, height: 1920, filter: g.card ? "blur(16px)" : undefined, scale: g.card ? "1.08" : "1" }} />
              )}
              {g.card && <AbsoluteFill style={{ background: "rgba(8,10,14,.5)" }} />}
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${scr(v, bar(srcAt(v)))[0]}px ${scr(v, bar(srcAt(v)))[1]}px, rgba(255,170,80,${kick * 0.45}) 0%, rgba(255,120,40,0) 40%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 70 * lb, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70 * lb, background: "#000" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 52%, rgba(0,0,0,0) 55%, rgba(0,0,0,.42) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,.18) 26%, rgba(0,0,0,0) 38%)" }} />
    </AbsoluteFill>
  );
};

// chispas en cada golpe en cámara lenta
const Sparks: React.FC<{ v: number }> = ({ v }) => {
  const s = segAt(v); if (!isSlow(s)) return null;
  const hs = HV.filter((h) => h.slow && v >= h.v && v < h.v + 0.9);
  if (!hs.length) return null;
  const [bx, by] = scr(v, bar(srcAt(v)));
  return (
    <Full>
      {hs.map((h) => {
        const t = v - h.v;
        return (
          <g key={h.k}>
            <circle cx={bx} cy={by - 60} r={lerp(Math.min(1, t / 0.25), 30, 170)} fill="none" stroke={YEL} strokeWidth={6} opacity={Math.max(0, 1 - t / 0.3)} />
            {Array.from({ length: 16 }, (_, i) => {
              const a = -Math.PI * (0.05 + rnd(h.k * 31 + i) * 0.9) + (rnd(i + h.k) > 0.8 ? Math.PI * 0.2 : 0);
              const sp = 380 + rnd(i * 7 + h.k) * 520;
              const x = bx + Math.cos(a) * sp * t * 0.9, y = by - 60 + Math.sin(a) * sp * t * 0.9 + 900 * t * t;
              const x2 = bx + Math.cos(a) * sp * (t - 0.04) * 0.9, y2 = by - 60 + Math.sin(a) * sp * (t - 0.04) * 0.9 + 900 * (t - 0.04) ** 2;
              return <line key={i} x1={x2} y1={y2} x2={x} y2={y} stroke={i % 3 ? "#FFC46B" : "#FFF3C4"} strokeWidth={5} strokeLinecap="round" opacity={Math.max(0, 1 - t / (0.5 + rnd(i) * 0.4))} style={{ filter: "drop-shadow(0 0 6px #FF8A2B)" }} />;
            })}
          </g>
        );
      })}
    </Full>
  );
};

// ---------- diagramas ----------
// dureza contra temperatura
const Curve: React.FC<{ v: number }> = ({ v }) => {
  const te = w("c1", /^temperatura$/), du = w("c1", /^dureza$/), pl = w("c1", /^plastilina$/);
  const X0 = 110, X1 = 780, Y0 = 110, Y1 = 470;
  const hard = (T: number) => 1 / (1 + Math.exp((T - 620) / 110)) * 0.92 + 0.05;
  const px = (T: number) => lerp(T / 1200, X0, X1), py = (h: number) => lerp(h, Y1, Y0);
  const draw = prog(v, 11.0, 1.0, INOUT);
  const pts: string[] = []; for (let T = 0; T <= 1200 * draw; T += 20) pts.push(`${px(T)},${py(hard(T))}`);
  const dot = lerp(prog(v, du - 0.9, 1.0, INOUT), 20, 1050);
  const blob = prog(v, pl - 0.1, 0.5); const sq = 1 + 0.25 * Math.max(0, Math.sin((v - pl) * 6)) * blob;
  return (
    <svg width={860} height={600} style={{ position: "absolute" }}>
      <line x1={X0} y1={Y1} x2={X1 + 20} y2={Y1} stroke={CREAM} strokeWidth={4} />
      <line x1={X0} y1={Y1} x2={X0} y2={Y0 - 20} stroke={CREAM} strokeWidth={4} />
      <text x={X0 - 14} y={Y0 + 10} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={22} textAnchor="end" transform={`rotate(-90 ${X0 - 30} ${Y0 + 80})`}>dureza</text>
      {[0, 400, 800, 1200].map((T) => <text key={T} x={px(T)} y={Y1 + 38} fill={CREAM} fontFamily={MONO} fontWeight={700} fontSize={22} textAnchor="middle">{T}°</text>)}
      <polyline points={pts.join(" ")} fill="none" stroke={ICE} strokeWidth={8} strokeLinecap="round" />
      <rect x={px(900)} y={Y0 - 10} width={px(1200) - px(900)} height={Y1 - Y0 + 10} fill={HOT} opacity={0.18 * prog(v, te - 0.2, 0.4)} />
      <text x={(px(900) + px(1200)) / 2} y={Y0 + 20} fill={HOT} fontFamily={MONO} fontWeight={800} fontSize={24} textAnchor="middle" opacity={prog(v, te - 0.2, 0.4)}>al rojo</text>
      {v > du - 0.9 && <circle cx={px(dot)} cy={py(hard(dot))} r={18} fill={dot > 800 ? HOT : ICE} style={{ filter: `drop-shadow(0 0 12px ${dot > 800 ? HOT : ICE})` }} />}
      {blob > 0.01 && <ellipse cx={560} cy={280} rx={70 * sq} ry={48 / sq} fill={HOT} opacity={blob} style={{ filter: `drop-shadow(0 0 20px ${HOT})` }} />}
    </svg>
  );
};

// granos: en frío se parten, en caliente se deslizan
const Grains: React.FC<{ v: number }> = ({ v }) => {
  const gr = w("c2", /^granitos$/), tr = w("c2", /^traban$/), go = w("c2", /^golpe$/), pa = w("c2", /^parte$/), ca = w("c2", /^caliente$/i), de = w("c2", /^deslizan$/), go2 = w("c2", /^golpe$/, 1), ac = w("c2", /^acomoda$/);
  const hot = prog(v, ca - 0.2, 0.6);
  const crack = prog(v, pa - 0.15, 0.3, EXPO) * (1 - hot);
  const hammerT = (a: number) => { const d = v - a; return d < -0.35 ? 0 : d < 0 ? 1 - (-d / 0.35) : Math.max(0, 1 - d / 0.4); };
  const hy = lerp(Math.max(hammerT(pa), hammerT(go2 + 0.3)), -40, 110);
  const slide = prog(v, de - 0.1, 1.2, INOUT) + prog(v, go2 + 0.2, 0.6, INOUT);
  const els: React.ReactNode[] = [];
  const R = 6, C = 9;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const i = r * C + c;
    const sh = hot > 0 ? Math.min(1.4, slide) * (r - (R - 1) / 2) * 7 * hot - 10 * hot : 0;
    const x = 130 + c * 72 + (r % 2) * 36 + sh + (rnd(i) - 0.5) * 10;
    const y = 200 + r * 58 * lerp(hot * prog(v, go2 + 0.2, 0.6), 1, 0.85) + (rnd(i + 50) - 0.5) * 8;
    const side = x > 430 ? 1 : -1;
    const dx = crack * side * 18;
    const col = hot > 0.5 ? `rgb(255,${Math.round(lerp(hot, 160, 120))},60)` : STEEL;
    els.push(<polygon key={i} points={Array.from({ length: 6 }, (_, k) => { const a = (k / 6) * Math.PI * 2 + rnd(i) * 0.5; const rr = 34 + rnd(i * 3 + k) * 6; return `${x + dx + Math.cos(a) * rr},${y + Math.sin(a) * rr * 0.85}`; }).join(" ")} fill={col} stroke={hot > 0.5 ? "#FFE3B0" : "#2A3038"} strokeWidth={4} opacity={prog(v, gr - 0.3 + (i % 9) * 0.03, 0.4)} />);
  }
  return (
    <svg width={860} height={620} style={{ position: "absolute" }}>
      {els}
      {/* martillo */}
      <g opacity={prog(v, go - 0.5, 0.3)}><rect x={350} y={hy - 60} width={160} height={70} rx={10} fill="#4A4F57" stroke={CREAM} strokeWidth={4} /><rect x={420} y={hy - 200} width={20} height={140} fill="#8B5A2B" /></g>
      <path d="M430 150 L400 250 L455 330 L410 420 L440 540" stroke={CREAM} strokeWidth={8} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - crack} strokeLinecap="round" opacity={crack > 0 ? 1 : 0} style={{ filter: `drop-shadow(0 0 10px ${ICE})` }} />
      <text x={430} y={600} fill={hot > 0.5 ? HOT : ICE} fontFamily={MONO} fontWeight={800} fontSize={28} textAnchor="middle">{hot > 0.5 ? (v > ac - 0.2 ? "se acomodan ✓" : "se deslizan") : v > tr - 0.1 ? "frío: trabados" : "granos de cristal"}</text>
    </svg>
  );
};

// molde contra forjado
const Fibers: React.FC<{ v: number }> = ({ v }) => {
  const fi = w("c4", /^finos$/), fb = w("c4", /^fibras$/);
  const show = prog(v, C3B + 0.2, 0.8, INOUT); const fine = prog(v, fi - 0.3, 0.6, INOUT);
  const fib = prog(v, fb - 0.2, 0.8, INOUT);
  const els: React.ReactNode[] = [];
  // pieza en forma de gancho: curvas
  const curve = (k: number, u: number): [number, number] => {
    const r = 120 + k * 16; const a = lerp(u, Math.PI, Math.PI * 1.5);
    if (u < 0.5) return [430 + Math.cos(lerp(u * 2, Math.PI, Math.PI * 1.5)) * r, 360 + Math.sin(lerp(u * 2, Math.PI, Math.PI * 1.5)) * r];
    void a; return [430 + (u - 0.5) * 2 * 300, 360 - r];
  };
  for (let k = 0; k < 8; k++) {
    const pts: string[] = []; for (let u = 0; u <= 1.0001; u += 0.05) { const [x, y] = curve(k, u); pts.push(`${x},${y}`); }
    els.push(<polyline key={`f${k}`} points={pts.join(" ")} fill="none" stroke={HOT} strokeWidth={9} strokeLinecap="round" opacity={0.9} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - fib} />);
  }
  // granos finos (puntos) antes de las fibras
  for (let i = 0; i < 70; i++) {
    const k = i % 8, u = rnd(i) ; const [x, y] = curve(k, u);
    els.push(<circle key={`g${i}`} cx={x + (rnd(i + 9) - 0.5) * 10} cy={y + (rnd(i + 4) - 0.5) * 10} r={lerp(fine, 18, 7)} fill="#FFB36B" opacity={show * (1 - fib * 0.7)} />);
  }
  return (
    <svg width={860} height={620} style={{ position: "absolute" }}>
      {els}
      <text x={430} y={590} fill={HOT} fontFamily={MONO} fontWeight={800} fontSize={28} textAnchor="middle" opacity={fib}>las fibras siguen la forma</text>
    </svg>
  );
};

// ---------- escenas ----------
const Hook: React.FC<{ v: number }> = ({ v }) => {
  const co = w("hook", /^corta$/), gr = w("hook", /^gruesa$/), az = w("hook", /^azar$/), ro = w("hook", /^romperse$/);
  const n = HV.filter((h) => h.v <= v && h.v < st("c1")).length;
  const sq = Math.min(1, n / 6);
  const bh = lerp(sq, 230, 130), bw = lerp(sq, 50, 92);
  const gauge = prog(v, co - 0.3, 0.4) * (1 - prog(v, st("c1") - 0.2, 0.2));
  return (
    <>
      {gauge > 0.01 && (
        <div style={{ position: "absolute", left: 140, top: 1250, width: 800, height: 290, borderRadius: 24, background: "rgba(9,11,15,.78)", border: "2px solid rgba(255,255,255,.16)", opacity: gauge }}>
          <svg width={800} height={290} style={{ position: "absolute" }}>
            <rect x={120 - 25} y={255 - 230} width={50} height={230} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth={3} strokeDasharray="10 8" />
            <rect x={120 - bw / 2} y={255 - bh} width={bw} height={bh} rx={8} fill={HOT} style={{ filter: `drop-shadow(0 0 16px ${HOT})` }} />
            <text x={230} y={90} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={34}>ALTO  <tspan fill={RED}>{Math.round(lerp(sq, 100, 57))}%</tspan> ↓</text>
            <text x={230} y={150} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={34} opacity={prog(v, gr - 0.2, 0.3)}>GRUESO <tspan fill={GREEN}>{Math.round(lerp(sq, 100, 184))}%</tspan> ↑</text>
            <text x={230} y={225} fill={YEL} fontFamily={MONO} fontWeight={800} fontSize={40}>golpe #{n}</text>
          </svg>
        </div>
      )}
      <div style={{ ...pill(CREAM, INK, 46), ...center(560), ...pop(v, az - 0.1, ro - 0.2) }}>✕ no es al azar</div>
      <div style={{ ...pill(GREEN, INK, 46), ...center(560), ...pop(v, ro - 0.1, st("c1") - 0.1) }}>cambia de forma sin romperse</div>
    </>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => {
  const ro = w("c1", /^rojo$/), mi = w("c1", /^mil$/), du = w("c1", /^dureza$/), pl = w("c1", /^plastilina$/);
  const t = Math.round(lerp(prog(v, ro - 0.2, mi + 0.3 - ro, INOUT), 25, 1000));
  const [bx, by] = scr(v, bar(srcAt(v)));
  return (
    <>
      {v < 11 && (
        <Full o={prog(v, ro - 0.1, 0.4) * (1 - prog(v, 10.8, 0.2))}>
          <circle cx={bx} cy={by - 40} r={120} fill="none" stroke={HOT} strokeWidth={8} strokeDasharray="18 12" strokeDashoffset={-v * 40} />
        </Full>
      )}
      <div style={{ ...pill(HOT, INK, 70), ...center(1280), fontFamily: MONO, boxShadow: `0 0 50px ${HOT}`, ...pop(v, ro - 0.1, 10.9) }}>{t >= 1000 ? "+1000" : t} °C</div>
      <Card o={cardO(v, 11.0, st("c2"))} top={540} h={600}>
        <Curve v={v} />
        <div style={{ ...pill(ICE, INK, 38), left: 430, top: 22, translate: "-50% 0", ...pop(v, 11.1, du - 0.2) }}>dureza del acero</div>
        <div style={{ ...pill(RED, CREAM, 38), left: 430, top: 22, translate: "-50% 0", ...pop(v, du - 0.1, pl - 0.2) }}>pierde casi toda su dureza</div>
        <div style={{ ...pill(HOT, INK, 38), left: 430, top: 22, translate: "-50% 0", ...pop(v, pl - 0.1) }}>como plastilina muy dura</div>
      </Card>
    </>
  );
};

const C2: React.FC<{ v: number }> = ({ v }) => {
  const en = w("c2", /^en$/), ca = w("c2", /^caliente$/i);
  return (
    <Card o={cardO(v, st("c2"), C3A)} top={520} h={660}>
      <Grains v={v} />
      <div style={{ ...pill(ICE, INK, 40), left: 430, top: 22, translate: "-50% 0", ...pop(v, en - 0.1, ca - 0.2) }}>❄ en frío</div>
      <div style={{ ...pill(HOT, INK, 40), left: 430, top: 22, translate: "-50% 0", ...pop(v, ca - 0.1) }}>🔥 caliente</div>
    </Card>
  );
};

const C3: React.FC<{ v: number }> = ({ v }) => {
  const ra = w("c3", /^rapido$/), tr = w("c3", /^tres$/), en = w("c3", /^enfria$/), ro = w("c3", /^rojo$/), ri = w("c3", /^rigido$/), ag = w("c3", /^agrietar$/);
  const n = HV.filter((h) => !h.slow && h.v >= C3A && h.v <= v).length;
  const lh = lastHit(v); const flash = lh && !lh.slow ? Math.max(0, 1 - (v - lh.v) / 0.2) : 0;
  const cool = prog(v, en - 0.2, ri - en + 0.3, INOUT);
  const col = `rgb(${Math.round(lerp(cool, 255, 110))},${Math.round(lerp(cool, 170, 30))},${Math.round(lerp(cool, 60, 20))})`;
  const crack = prog(v, ag - 0.05, 0.35, EXPO);
  return (
    <>
      <div style={{ position: "absolute", right: 130, top: 470, textAlign: "right", opacity: prog(v, C3A + 0.1, 0.3) * (1 - prog(v, C3B - 0.2, 0.2)) }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 130, color: YEL, lineHeight: 1, scale: `${1 + flash * 0.15}`, transformOrigin: "right center", textShadow: "0 8px 0 rgba(0,0,0,.5)" }}>{n}</div>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 38, color: CREAM, textShadow: "0 4px 0 rgba(0,0,0,.6)" }}>golpes</div>
      </div>
      <div style={{ ...pill(YEL, INK, 50), ...center(1260), ...pop(v, ra - 0.1, en - 0.2) }}>{v > tr - 0.1 ? "≈ 3 golpes por segundo" : "rápido"}</div>
      <div style={{ position: "absolute", left: 140, right: 140, top: 1240, opacity: prog(v, en - 0.1, 0.3) * (1 - prog(v, C3B - 0.2, 0.2)) }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 40, color: CREAM, textAlign: "center", marginBottom: 12, textShadow: "0 4px 0 rgba(0,0,0,.6)" }}>{v > ri - 0.1 ? "se pone rígido" : v > ro - 0.2 ? "si baja del rojo…" : "se enfría"}</div>
        <div style={{ height: 46, borderRadius: 23, background: "rgba(0,0,0,.6)", border: "3px solid rgba(255,255,255,.3)", overflow: "hidden" }}>
          <div style={{ width: `${lerp(cool, 100, 28)}%`, height: "100%", background: col, boxShadow: `0 0 24px ${col}` }} />
        </div>
      </div>
      {crack > 0.01 && (
        <Full o={1 - prog(v, C3B - 0.2, 0.2)}>
          <path d="M540 1480 L500 1440 L530 1400 L480 1350 M530 1400 L590 1380" stroke={RED} strokeWidth={9} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - crack} strokeLinecap="round" />
          <text x={620} y={1470} fill={RED} fontFamily="Nunito" fontWeight={1000} fontSize={48} opacity={crack} style={{ paintOrder: "stroke", stroke: INK, strokeWidth: 8 }}>se agrieta</text>
        </Full>
      )}
    </>
  );
};

const C4: React.FC<{ v: number }> = ({ v }) => {
  const fi = w("c4", /^finos$/), fo = w("c4", /^forjada$/), mo = w("c4", /^molde$/);
  const [bx, by] = scr(v, bar(srcAt(v)));
  return (
    <>
      <Card o={cardO(v, C3B, 44.6)} top={520} h={640}>
        <Fibers v={v} />
        <div style={{ ...pill(HOT, INK, 40), left: 430, top: 22, translate: "-50% 0", ...pop(v, fi - 0.1) }}>granos más finos</div>
      </Card>
      {v >= 44.6 && (
        <Full o={prog(v, 44.7, 0.3)}>
          <circle cx={bx} cy={by - 30} r={130} fill="none" stroke={GREEN} strokeWidth={8} />
        </Full>
      )}
      <div style={{ ...pill(GREEN, INK, 50), ...center(1260), ...pop(v, fo - 0.1, mo - 0.2) }}>✓ forjada: aguanta más</div>
      <div style={{ ...pill(CREAM, INK, 42), ...center(1260), ...pop(v, mo - 0.1, st("cierre") - 0.1) }}>que una hecha en molde</div>
    </>
  );
};

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const fu = w("cierre", /^fuego$/), go = w("cierre", /^golpe$/), ma = w("cierre", /^manana$/);
  return (
    <div style={{ position: "absolute", ...center(1240), display: "flex", flexDirection: "column", gap: 18, alignItems: "center", ...pop(v, fu - 0.1, ma - 0.1) }}>
      <span style={{ ...pill(HOT, INK, 48), position: "relative" }}>🔥 fuego → ablanda</span>
      <span style={{ ...pill(YEL, INK, 48), position: "relative", ...pop(v, go - 0.1) }}>🔨 golpe → ordena por dentro</span>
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
    <div style={{ position: "absolute", left: 120, right: 120, top: 300, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 18px", translate: `0 ${lerp(p, 20, 0)}px`, opacity: Math.min(1, p * 2) }}>
      {c.words.map((x, j) => {
        const on = v >= x.t - 0.04, q = prog(v, x.t - 0.04, 0.2);
        const base: React.CSSProperties = { fontFamily: "Nunito", fontWeight: 1000, fontSize: 72, lineHeight: 1.15, opacity: on ? 1 : 0.35, scale: `${lerp(q, 0.9, 1)}`,
          color: CREAM, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke", textShadow: "0 6px 0 rgba(0,0,0,.55)" };
        if (x.key && on) return <span key={j} style={{ ...base, WebkitTextStroke: "0px", textShadow: "none", color: INK, background: HOT, borderRadius: 12, padding: "0 14px 4px", rotate: `${lerp(q, -6, -2)}deg` }}>{x.w.replace(/[.,:;?¿]/g, "")}</span>;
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
      <Img src={staticFile("img/cover.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.08) saturate(1.1)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,.75) 100%)" }} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 1250, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 100, lineHeight: 1, color: CREAM, letterSpacing: -2, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke" }}>¿POR QUÉ</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 100, lineHeight: 1, color: INK, background: HOT, borderRadius: 18, padding: "6px 30px 14px", rotate: "-2deg" }}>AL ROJO?</div>
      </div>
    </AbsoluteFill>
  );
};

const Graphics: React.FC = () => {
  const v = useT() - COVER;
  return (
    <AbsoluteFill>
      <Sparks v={v} />
      {v < st("c1") && <Hook v={v} />}
      {v >= st("c1") && v < st("c2") && <C1 v={v} />}
      {v >= st("c2") && v < C3A && <C2 v={v} />}
      {v >= C3A && v < C3B && <C3 v={v} />}
      {v >= C3B && v < st("cierre") && <C4 v={v} />}
      {v >= st("cierre") && <Cierre v={v} />}
      <Captions v={v} />
    </AbsoluteFill>
  );
};

const C3F = Math.round((C3A + COVER) * FPS), C3D = Math.round((C3B + COVER) * FPS) - C3F;
export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Footage />
    <Graphics />
    <Cover />
    <Sequence name="voz" from={Math.round(COVER * FPS)}><Audio src={staticFile("voz.wav")} volume={0.62} /></Sequence>
    <Sequence name="audio-real" from={C3F} durationInFrames={C3D}>
      <Audio src={staticFile("orig.wav")} trimBefore={Math.round(6.1 * FPS)} volume={(f) => 0.15 * Math.min(1, f / 8, (C3D - f) / 8)} />
    </Sequence>
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, s.vol) * 0.28} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
