import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import KIT from "./kit.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
const INK = "#090B0F", CREAM = "#FFF6E8", HOT = "#FF6A2B", RED = "#FF4B4B", YEL = "#FFD23F", ICE = "#8FE3FF";
const STRAW = "#E9C46A", BRONZE = "#B9773A", PURPLE = "#8A4FBF", BLUE = "#3C6FE0";
const RAINBOW = `linear-gradient(90deg, ${STRAW}, ${BRONZE}, ${PURPLE}, ${BLUE})`;
const MONO = "JetBrains Mono";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;

// ---------- montaje ----------
type Seg = { a: number; b: number; src: number; rate: number; card?: boolean };
const SEGS: Seg[] = [
  { a: -COVER, b: st("c1"), src: 10.0, rate: 0.3 },
  { a: st("c1"), b: 10.35, src: 0.3, rate: 0.6 },
  { a: 10.35, b: 14.3, src: 6.6, rate: 0.5 },
  { a: 14.3, b: st("c2"), src: 8.6, rate: 0.25, card: true },
  { a: st("c2"), b: st("c3"), src: 8.9, rate: 0.5 },
  { a: st("c3"), b: 26.3, src: 11.9, rate: 0.35 },
  { a: 26.3, b: st("c4"), src: 12.6, rate: 0.02, card: true },
  { a: st("c4"), b: 44.6, src: 12.8, rate: 0.5 },
  { a: 44.6, b: 46.8, src: 18.6, rate: 0.6 },
  { a: 46.8, b: st("cierre"), src: 20.0, rate: 0.6 },
  { a: st("cierre"), b: 53.7, src: 14.0, rate: 0.1, card: true },
  { a: 53.7, b: 57.1, src: 10.4, rate: 0.4 },
  { a: 57.1, b: END + 0.1, src: 22.2, rate: 0.45 },
];
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];
const srcAt = (v: number) => { const s = segAt(v); return s.src + (v - s.a) * s.rate; };
const isSlow = (s: Seg) => s.rate < 0.75 && !s.card;

// ---------- hoja: banda de color y filo, marcados a mano cada segundo ----------
// [t, x centro, y banda, y filo]
const KF: [number, number, number, number][] = [
  [6, 650, 725, 875], [7, 700, 850, 1000], [8, 665, 850, 1025], [9, 660, 850, 1000], [10, 610, 735, 925], [11, 640, 750, 950],
  [12, 625, 750, 950], [13, 650, 750, 1000], [14, 625, 750, 950], [15, 625, 875, 1000], [16, 585, 900, 1025], [17, 575, 825, 1050],
  [18, 600, 800, 1025], [19, 655, 800, 1000], [20, 525, 725, 925], [21, 595, 800, 975], [22, 590, 760, 925], [24, 575, 760, 925],
];
const blade = (src: number) => {
  const s = Math.max(KF[0][0], Math.min(KF[KF.length - 1][0], src));
  let i = 0; while (i < KF.length - 2 && KF[i + 1][0] < s) i++;
  const [t0, ...a] = KF[i], [t1, ...b] = KF[i + 1], f = (s - t0) / (t1 - t0);
  return { x: lerp(f, a[0], b[0]), band: lerp(f, a[1], b[1]), edge: lerp(f, a[2], b[2]) };
};
const zoomAt = (v: number) => { const s = segAt(v); return 1 + (isSlow(s) ? prog(v, s.a, Math.min(1.6, s.b - s.a), INOUT) * 0.1 : 0); };
const ORIG: [number, number] = [640, 860];
const scr = (v: number, p: [number, number]): [number, number] => { const z = zoomAt(v); return [ORIG[0] + (p[0] - ORIG[0]) * z, ORIG[1] + (p[1] - ORIG[1]) * z]; };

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
const real = (file: string, v: number, vol: number, d: number) => SFX.push({ at: COVER + v, file: `foley/${file}.wav`, vol, d });
// chirridos reales del acero entrando al agua, en el cuadro exacto de la cámara lenta
real("sz1", 10.35 + (7.9 - 6.6) / 0.5, 0.5, 3.66);
real("sz2", st("c4") + (13.05 - 12.8) / 0.5, 0.4, 1.06);
real("sz3", st("c4") + (15.37 - 12.8) / 0.5, 0.4, 1.02);
real("sz4", st("c4") + (17.44 - 12.8) / 0.5, 0.4, 1.07);
real("sz5", 46.8 + (20.5 - 20.0) / 0.6, 0.45, 0.71);
real("sz6", 57.1 + (22.9 - 22.2) / 0.45, 0.4, 1.49);
for (const s of SEGS.slice(1)) fx("whoosh.short", s.a, 0.22);
fx("tock", w("hook", /^pintura$/), 0.4);
fx("tock", w("hook", /^mugre$/), 0.4);
fx("pop", w("hook", /^termometro$/), 0.4);
fx("pop", w("c1", /^rojo$/), 0.35);
fx("pop", w("c1", /^ochocientos$/), 0.35);
fx("pop", w("c1", /^durisimo$/), 0.4);
fx("snap", w("c1", /^vidrio$/), 0.45);
fx("tock", w("c2", /^toda$/), 0.4);
fx("pop", w("c3", /^oxida$/), 0.35);
fx("pop", w("c3", /^mil$/), 0.35);
fx("whoosh.long", w("c3", /^luz$/) - 0.1, 0.25);
fx("pop", w("c3", /^color$/), 0.35);
fx("pop", w("c4", /^paja$/), 0.35);
fx("pop", w("c4", /^bronce$/), 0.35);
fx("pop", w("c4", /^morado$/), 0.35);
fx("pop", w("c4", /^azul$/), 0.35);
fx("click.confirm", w("c4", /^congela$/), 0.4);
fx("pop", w("cierre", /^duro$/), 0.35);
fx("pop", w("cierre", /^flexible$/), 0.35);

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

// ---------- video ----------
const Footage: React.FC = () => {
  const v = useT() - COVER;
  const z = zoomAt(v);
  const lb = Math.max(...SEGS.filter(isSlow).map((g) => prog(v, g.a, 0.35) * (1 - prog(v, g.b - 0.2, 0.2))));
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: `${ORIG[0]}px ${ORIG[1]}px`, scale: `${z}`, filter: "contrast(1.06) saturate(1.04)" }}>
        {SEGS.map((g, i) => {
          const from = Math.round((g.a + COVER) * FPS), dur = Math.round((g.b + COVER) * FPS) - from;
          return (
            <Sequence key={i} from={from} durationInFrames={dur} name={`src${g.src}x${g.rate}`}>
              <OffthreadVideo src={staticFile("slow.mp4")} trimBefore={Math.round(g.src * FPS)} playbackRate={g.rate} muted
                style={{ width: 1080, height: 1920, filter: g.card ? "blur(16px)" : undefined, scale: g.card ? "1.08" : "1" }} />
              {g.card && <AbsoluteFill style={{ background: "rgba(8,10,14,.5)" }} />}
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 70 * lb, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70 * lb, background: "#000" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,.42) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,.18) 26%, rgba(0,0,0,0) 38%)" }} />
    </AbsoluteFill>
  );
};

// marco sobre la banda de color de la hoja
const BandBox: React.FC<{ v: number; o: number; c?: string; label?: string }> = ({ v, o, c = YEL }) => {
  if (o <= 0.01) return null;
  const b = blade(srcAt(v));
  const [x, y] = scr(v, [b.x, b.band]); const z = zoomAt(v);
  const hw = 250 * z * lerp(Math.min(1, o), 1.25, 1), hh = 75 * z * lerp(Math.min(1, o), 1.4, 1);
  return (
    <Full o={o}>
      <defs><linearGradient id="rb" x1="0" x2="1"><stop offset="0" stopColor={STRAW} /><stop offset=".35" stopColor={BRONZE} /><stop offset=".65" stopColor={PURPLE} /><stop offset="1" stopColor={BLUE} /></linearGradient></defs>
      <rect x={x - hw} y={y - hh} width={hw * 2} height={hh * 2} rx={22} fill="none" stroke={c === "rb" ? "url(#rb)" : c} strokeWidth={8} strokeDasharray="22 12" strokeDashoffset={-v * 40} style={{ filter: "drop-shadow(0 0 8px rgba(255,255,255,.5))" }} />
    </Full>
  );
};

// ---------- diagramas ----------
// vidrio que se agrieta: duro pero frágil
const Glass: React.FC<{ v: number }> = ({ v }) => {
  const du = w("c1", /^durisimo$/), fr = w("c1", /^fragil$/), vi = w("c1", /^vidrio$/);
  const crack = prog(v, vi - 0.05, 0.35, EXPO);
  const els: React.ReactNode[] = [];
  // red cristalina compacta
  for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) {
    const x = 150 + c * 70 + (r % 2) * 35, y = 170 + r * 62;
    const dx = crack * (x - 430) * 0.12 * (x > 430 ? 1 : 1), dy = crack * (y - 340) * 0.08;
    els.push(<circle key={`a${r}${c}`} cx={x + dx} cy={y + dy} r={22} fill={prog(v, du - 0.1, 0.4) > 0.5 ? "#9FB2C8" : "#6C7887"} stroke="rgba(255,255,255,.35)" strokeWidth={3} />);
  }
  const cracks = ["M430 120 L405 230 L460 300 L410 400 L450 520", "M405 230 L300 260 L210 330", "M460 300 L590 330 L700 300", "M410 400 L300 470"];
  return (
    <svg width={860} height={600} style={{ position: "absolute" }}>
      {els}
      {cracks.map((d, i) => <path key={i} d={d} stroke={CREAM} strokeWidth={7} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - crack} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${ICE})` }} />)}
      <text x={430} y={575} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={24} textAnchor="middle" opacity={prog(v, fr - 0.2, 0.4)}>golpe seco → se quiebra</text>
    </svg>
  );
};

// capa de óxido: interferencia de película delgada
const Film: React.FC<{ v: number }> = ({ v }) => {
  const mi = w("c3", /^mil$/), lu = w("c3", /^luz$/), ar = w("c3", /^arriba$/), ab = w("c3", /^abajo$/), co = w("c3", /^color$/), bu = w("c3", /^burbuja$/);
  const hair = prog(v, mi - 0.2, 0.5) * (1 - prog(v, lu - 0.4, 0.3));
  const rays = prog(v, lu - 0.1, 0.5) * (1 - prog(v, bu - 0.3, 0.3));
  const r1 = prog(v, ar - 0.1, 0.4), r2 = prog(v, ab - 0.1, 0.4), col = prog(v, co - 0.1, 0.5);
  const bub = prog(v, bu - 0.2, 0.5);
  const SY = 440, OY = 410; // acero y óxido
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="ox" x1="0" x2="1"><stop offset="0" stopColor={STRAW} /><stop offset=".35" stopColor={BRONZE} /><stop offset=".65" stopColor={PURPLE} /><stop offset="1" stopColor={BLUE} /></linearGradient>
        <radialGradient id="bb" cx=".4" cy=".35"><stop offset="0" stopColor="rgba(255,255,255,.05)" /><stop offset=".7" stopColor="rgba(143,227,255,.15)" /><stop offset=".85" stopColor="rgba(200,120,255,.55)" /><stop offset="1" stopColor="rgba(255,210,63,.8)" /></radialGradient>
      </defs>
      {/* acero + capa */}
      <g opacity={1 - bub}>
        <rect x={60} y={SY} width={740} height={150} fill="#6E7886" />
        <text x={430} y={SY + 90} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={30} textAnchor="middle">ACERO</text>
        <rect x={60} y={OY} width={740} height={SY - OY} fill="url(#ox)" opacity={0.9} />
        <text x={790} y={OY - 12} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={22} textAnchor="end">óxido</text>
        {/* cabello a escala */}
        {hair > 0.01 && (
          <g opacity={hair}>
            <circle cx={430} cy={210} r={lerp(hair, 20, 150)} fill="rgba(80,55,40,.9)" stroke={CREAM} strokeWidth={3} />
            <text x={430} y={218} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={30} textAnchor="middle">cabello</text>
            <text x={430} y={385} fill={YEL} fontFamily={MONO} fontWeight={800} fontSize={30} textAnchor="middle">capa: 1000× más delgada</text>
          </g>
        )}
        {rays > 0.01 && (
          <g opacity={rays} strokeLinecap="round" fill="none">
            <line x1={170} y1={90} x2={lerp(prog(v, lu - 0.1, 0.5), 170, 330)} y2={lerp(prog(v, lu - 0.1, 0.5), 90, OY)} stroke={CREAM} strokeWidth={9} />
            <line x1={330} y1={OY} x2={lerp(r1, 330, 490)} y2={lerp(r1, OY, 90)} stroke={ICE} strokeWidth={8} opacity={r1} />
            <line x1={330} y1={OY} x2={355} y2={SY} stroke={CREAM} strokeWidth={6} opacity={r2} />
            <line x1={355} y1={SY} x2={lerp(r2, 355, 540)} y2={lerp(r2, SY, 90)} stroke={PURPLE} strokeWidth={8} opacity={r2} />
            <text x={500} y={150} fill={ICE} fontFamily={MONO} fontWeight={800} fontSize={24} opacity={r1}>rebota arriba</text>
            <text x={555} y={200} fill="#C89BFF" fontFamily={MONO} fontWeight={800} fontSize={24} opacity={r2}>y abajo</text>
            <circle cx={520} cy={95} r={lerp(col, 0, 46)} fill="url(#ox)" opacity={col} style={{ filter: "drop-shadow(0 0 16px rgba(255,210,63,.8))" }} />
          </g>
        )}
      </g>
      {bub > 0.01 && (
        <g opacity={bub}>
          <circle cx={430} cy={320} r={lerp(bub, 60, 230)} fill="url(#bb)" stroke="rgba(255,255,255,.6)" strokeWidth={3} />
          <ellipse cx={360} cy={240} rx={50} ry={26} fill="rgba(255,255,255,.35)" />
          <text x={430} y={600} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={26} textAnchor="middle">mismo efecto que una burbuja</text>
        </g>
      )}
    </svg>
  );
};

// hoja: filo duro, cuerpo flexible
const Flex: React.FC<{ v: number }> = ({ v }) => {
  const du = w("cierre", /^duro$/), fl = w("cierre", /^flexible$/);
  const bend = prog(v, fl - 0.1, 0.5) * Math.sin((v - fl) * 5) * (1 - prog(v, 53.3, 0.3));
  const hard = prog(v, du - 0.1, 0.4);
  const X0 = 300, X1 = 560, T = 70, E = 560;
  const k = bend * 50;
  const body = `M${X0 + k * 0.2} ${T} L${X1 + k * 0.2} ${T} Q${X1 + k} ${(T + E) / 2} ${X1 + k * 0.4} ${E - 120} L${X0 + k * 0.4} ${E - 120} Q${X0 + k} ${(T + E) / 2} ${X0 + k * 0.2} ${T} Z`;
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      <defs><linearGradient id="bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7C8796" /><stop offset=".8" stopColor={STRAW} /><stop offset="1" stopColor={BLUE} /></linearGradient></defs>
      <path d={body} fill="url(#bd)" stroke={CREAM} strokeWidth={4} />
      <path d={`M${X0 + k * 0.4} ${E - 120} L${X1 + k * 0.4} ${E - 120} L${X1 + k * 0.4 + 10} ${E} L${X0 + k * 0.4 - 10} ${E} Z`} fill="#B9C6D6" stroke={hard > 0.5 ? ICE : CREAM} strokeWidth={hard > 0.5 ? 8 : 4} style={{ filter: hard > 0.5 ? `drop-shadow(0 0 12px ${ICE})` : undefined }} />
      <text x={X1 + 60} y={E - 50} fill={ICE} fontFamily={MONO} fontWeight={800} fontSize={30} opacity={hard}>← DURO</text>
      <text x={X1 + 60} y={E - 15} fill={CREAM} fontFamily={MONO} fontWeight={600} fontSize={22} opacity={hard}>corta</text>
      <text x={X1 + 60} y={250} fill={STRAW} fontFamily={MONO} fontWeight={800} fontSize={30} opacity={prog(v, fl - 0.1, 0.4)}>← FLEXIBLE</text>
      <text x={X1 + 60} y={285} fill={CREAM} fontFamily={MONO} fontWeight={600} fontSize={22} opacity={prog(v, fl - 0.1, 0.4)}>no se quiebra</text>
    </svg>
  );
};

// ---------- escenas ----------
const Hook: React.FC<{ v: number }> = ({ v }) => {
  const co = w("hook", /^colores$/), pi = w("hook", /^pintura$/), mu = w("hook", /^mugre$/), te = w("hook", /^termometro$/);
  const temps = prog(v, te - 0.1, 0.5);
  const b = blade(srcAt(v)); const [bx, by] = scr(v, [b.x, b.band]);
  return (
    <>
      <BandBox v={v} o={prog(v, co - 0.1, 0.4)} c="rb" />
      <div style={{ ...pill(RED, CREAM, 50), ...center(1240), rotate: "-3deg", ...pop(v, pi - 0.05, mu - 0.1) }}>✕ no es pintura</div>
      <div style={{ ...pill(RED, CREAM, 50), ...center(1240), rotate: "2deg", ...pop(v, mu - 0.05, te - 0.1) }}>✕ ni mugre</div>
      <div style={{ ...pill(YEL, INK, 50), ...center(1240), ...pop(v, te - 0.05, st("c1") - 0.1) }}>🌡 es un termómetro</div>
      {temps > 0.01 && (
        <Full o={temps * (1 - prog(v, st("c1") - 0.2, 0.2))}>
          {[["220°", STRAW, -195], ["250°", BRONZE, -65], ["270°", PURPLE, 65], ["300°", BLUE, 195]].map(([t, c, dx], i) => {
            const p = prog(v, te + i * 0.12, 0.4);
            const x = bx + (dx as number);
            return <g key={i} opacity={p}><line x1={x} y1={by + 40} x2={x} y2={by + 150 + i * 0} stroke={c as string} strokeWidth={5} /><rect x={x - 62} y={by + 150} width={124} height={56} rx={12} fill={c as string} /><text x={x} y={by + 189} fill={i > 1 ? CREAM : INK} fontFamily={MONO} fontWeight={800} fontSize={30} textAnchor="middle">{t}</text></g>;
          })}
        </Full>
      )}
    </>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => {
  const ro = w("c1", /^rojo$/), oc = w("c1", /^ochocientos$/), fi = w("c1", /^filo$/), go = w("c1", /^golpe$/), du = w("c1", /^durisimo$/), fr = w("c1", /^fragil$/);
  const t = Math.round(lerp(prog(v, ro - 0.3, oc + 0.6 - ro, INOUT), 30, 800));
  const steam = prog(v, go - 0.25, 0.3) * (1 - prog(v, 14.1, 0.2));
  const src = srcAt(v); const b = blade(src); const [ex, ey] = scr(v, [b.x, b.edge]);
  const card = prog(v, 14.3, 0.35) * (1 - prog(v, st("c2") - 0.2, 0.2));
  return (
    <>
      <div style={{ ...pill(HOT, INK, 64), ...center(1250), fontFamily: MONO, boxShadow: `0 0 50px ${HOT}`, ...pop(v, ro - 0.1, 10.3) }}>{t} °C</div>
      <div style={{ ...pill(CREAM, INK, 44), ...center(1370), ...pop(v, oc - 0.1, 10.3) }}>al rojo vivo</div>
      {v > 10.35 && v < 14.3 && (
        <Full o={prog(v, fi - 0.15, 0.3) * (1 - prog(v, 14.1, 0.2))}>
          <line x1={ex - 230} x2={ex + 230} y1={ey} y2={ey} stroke={ICE} strokeWidth={8} strokeDasharray="20 12" />
          {steam > 0.01 && Array.from({ length: 14 }, (_, i) => { const ph = (v * 0.5 + rnd(i)) % 1; return <circle key={i} cx={ex - 200 + rnd(i + 3) * 400 + Math.sin(v * 2 + i) * 20} cy={ey - ph * 380} r={lerp(ph, 18, 60)} fill="rgba(255,255,255,.4)" opacity={steam * (1 - ph)} style={{ filter: "blur(10px)" }} />; })}
        </Full>
      )}
      <div style={{ ...pill(ICE, INK, 48), ...center(1300), ...pop(v, fi - 0.1, 14.1) }}>solo el filo al agua</div>
      <Card o={card} top={540} h={620}>
        <Glass v={v} />
        <div style={{ ...pill(ICE, INK, 40), left: 430, top: 24, translate: "-50% 0", ...pop(v, du - 0.1, fr - 0.15) }}>durísimo</div>
        <div style={{ ...pill(RED, CREAM, 40), left: 430, top: 24, translate: "-50% 0", ...pop(v, fr - 0.05) }}>…pero frágil como vidrio</div>
      </Card>
    </>
  );
};

const C2: React.FC<{ v: number }> = ({ v }) => {
  const to = w("c2", /^toda$/), cu = w("c2", /^cuerpo$/), ca = w("c2", /^calor$/), fi = w("c2", /^filo$/);
  const src = srcAt(v); const b = blade(src);
  const [x, top] = scr(v, [b.x, b.band - 650]); const [, edge] = scr(v, [b.x, b.edge]);
  const heat = prog(v, ca - 0.2, 0.5);
  return (
    <>
      <div style={{ ...pill(RED, CREAM, 50), ...center(1260), rotate: "-2deg", ...pop(v, to - 0.1, cu - 0.2) }}>✕ no la mete toda</div>
      <Full o={prog(v, cu - 0.1, 0.4)}>
        <defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={HOT} stopOpacity=".85" /><stop offset="1" stopColor={HOT} stopOpacity="0" /></linearGradient></defs>
        <rect x={x - 180} y={Math.max(80, top)} width={360} rx={60} height={lerp(heat, 380, edge - top - 60)} fill="url(#hg)" style={{ mixBlendMode: "screen", filter: "blur(18px)" }} />
        {heat > 0.01 && Array.from({ length: 4 }, (_, i) => { const ph = (v * 0.55 + i / 4) % 1; const y = lerp(ph, top + 120, edge - 90); return <path key={i} d={`M${x - 60} ${y - 30} L${x} ${y + 10} L${x + 60} ${y - 30}`} stroke={HOT} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={heat * Math.sin(ph * Math.PI)} style={{ filter: `drop-shadow(0 0 10px ${HOT})` }} />; })}
        <line x1={x - 230} x2={x + 230} y1={edge} y2={edge} stroke={ICE} strokeWidth={8} opacity={prog(v, fi - 0.2, 0.3)} />
      </Full>
      <div style={{ ...pill(HOT, INK, 44), ...center(1260), ...pop(v, cu - 0.1, ca - 0.15) }}>el cuerpo sigue caliente</div>
      <div style={{ ...pill(HOT, INK, 44), ...center(1260), ...pop(v, ca - 0.05, st("c3") - 0.1) }}>el calor baja ↓ hacia el filo</div>
    </>
  );
};

const C3: React.FC<{ v: number }> = ({ v }) => {
  const ai = w("c3", /^aire$/), ox = w("c3", /^oxida$/);
  const src = srcAt(v); const b = blade(src); const [bx, by] = scr(v, [b.x, b.band]);
  const card = prog(v, 26.3, 0.35) * (1 - prog(v, st("c4") - 0.2, 0.2));
  const air = prog(v, ai - 0.15, 0.4) * (1 - prog(v, 26.2, 0.2));
  return (
    <>
      {air > 0.01 && (
        <Full o={air}>
          {Array.from({ length: 12 }, (_, i) => {
            const ph = (v * 0.45 + rnd(i)) % 1; const side = i % 2 ? 1 : -1;
            const x = bx + side * lerp(ph, 420, 120) + (rnd(i + 7) - 0.5) * 60, y = by + (rnd(i + 2) - 0.5) * 300 * (1 - ph);
            return <g key={i} opacity={Math.sin(ph * Math.PI)}><circle cx={x - 13} cy={y} r={15} fill="#E86A6A" /><circle cx={x + 13} cy={y} r={15} fill="#E86A6A" /><text x={x} y={y - 22} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={20} textAnchor="middle">O₂</text></g>;
          })}
        </Full>
      )}
      <BandBox v={v} o={prog(v, ox - 0.1, 0.4) * (1 - prog(v, 26.2, 0.2))} c="rb" />
      <div style={{ ...pill(CREAM, INK, 48), ...center(1270), ...pop(v, ox - 0.1, 26.2) }}>el aire oxida la superficie</div>
      <Card o={card} top={520} h={640}>
        <Film v={v} />
      </Card>
    </>
  );
};

const C4: React.FC<{ v: number }> = ({ v }) => {
  const gr = w("c4", /^gruesa$/), pa = w("c4", /^paja$/), br = w("c4", /^bronce$/), mo = w("c4", /^morado$/), az = w("c4", /^azul$/);
  const ll = w("c4", /^llega$/), to = w("c4", /^toda$/), cg = w("c4", /^congela$/);
  const src = srcAt(v); const b = blade(src); const [bx, by] = scr(v, [b.x, b.band]); const [, ey] = scr(v, [b.x, b.edge]);
  const ROWS: [string, string, string, number][] = [["PAJA", "220 °C", STRAW, pa], ["BRONCE", "250 °C", BRONZE, br], ["MORADO", "270 °C", PURPLE, mo], ["AZUL", "300 °C", BLUE, az]];
  const lg = prog(v, gr - 0.3, 0.4) * (1 - prog(v, 44.5, 0.2));
  const cur = ROWS.reduce((k, r, i) => (v >= r[3] - 0.1 ? i : k), -1);
  return (
    <>
      {/* leyenda de colores-temperatura a la izquierda */}
      <div style={{ position: "absolute", left: 120, top: 1150, width: 840, display: "flex", gap: 12, opacity: lg, translate: `0 ${lerp(lg, 30, 0)}px` }}>
        {ROWS.map(([n, t, c, at], i) => {
          const on = prog(v, at - 0.1, 0.35);
          return (
            <div key={i} style={{ flex: 1, borderRadius: 16, background: c, padding: "14px 6px", textAlign: "center", opacity: lerp(on, 0.28, 1), scale: `${lerp(on, 0.9, 1) * (cur === i ? 1.08 : 1)}`, boxShadow: cur === i ? `0 0 30px ${c}` : "none", border: cur === i ? `4px solid ${CREAM}` : "4px solid transparent" }}>
              <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 34, color: i > 1 ? CREAM : INK }}>{n}</div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 26, color: i > 1 ? CREAM : INK }}>{t}</div>
            </div>
          );
        })}
      </div>
      <div style={{ ...pill(CREAM, INK, 44), ...center(1360), ...pop(v, st("c4") + 0.1, gr + 0.6) }}>más calor = capa más gruesa</div>
      <div style={{ position: "absolute", left: 140, right: 140, top: 1395, height: 16, borderRadius: 8, background: RAINBOW, opacity: lg }} />
      {v < 44.6 && <BandBox v={v} o={prog(v, pa - 0.15, 0.4) * (1 - prog(v, 44.4, 0.2))} c={cur >= 0 ? ROWS[cur][2] : YEL} />}
      {v >= 44.6 && v < 46.8 && (
        <Full o={prog(v, ll - 0.2, 0.3) * (1 - prog(v, 46.7, 0.1))}>
          <line x1={bx + 300} y1={by - 60} x2={bx + 300} y2={ey - 20} stroke={YEL} strokeWidth={10} strokeLinecap="round" />
          <path d={`M${bx + 275} ${ey - 50} L${bx + 300} ${ey - 10} L${bx + 325} ${ey - 50}`} stroke={YEL} strokeWidth={10} fill="none" strokeLinecap="round" />
          <line x1={bx - 240} x2={bx + 240} y1={ey} y2={ey} stroke={YEL} strokeWidth={8} strokeDasharray="20 12" />
        </Full>
      )}
      <div style={{ ...pill(YEL, INK, 48), ...center(1250), ...pop(v, ll - 0.1, 46.7) }}>el color llega al filo</div>
      <div style={{ ...pill(ICE, INK, 56), ...center(1250), ...pop(v, to - 0.1, cg - 0.1) }}>¡toda al agua!</div>
      <div style={{ ...pill(ICE, INK, 56), ...center(1250), ...pop(v, cg - 0.05, st("cierre") - 0.1) }}>❄ se queda así</div>
    </>
  );
};

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const az = w("cierre", /^azul$/), hu = w("cierre", /^huella$/), ma = w("cierre", /^manana$/);
  const card = prog(v, st("cierre"), 0.35) * (1 - prog(v, 53.5, 0.2));
  return (
    <>
      <Card o={card} top={540} h={640}><Flex v={v} /></Card>
      <BandBox v={v} o={prog(v, az - 0.15, 0.4) * (1 - prog(v, 57.0, 0.15))} c="rb" />
      <div style={{ ...pill("rgba(9,11,15,.85)", CREAM, 50), ...center(1260), border: `3px solid ${BLUE}`, ...pop(v, hu - 0.2, ma - 0.1) }}>la huella del calor</div>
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
  const b = blade(11);
  return (
    <AbsoluteFill style={{ opacity: o, background: INK }}>
      <Img src={staticFile("img/cover.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.08) saturate(1.1)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.4) 28%, rgba(0,0,0,0) 40%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs><linearGradient id="cr" x1="0" x2="1"><stop offset="0" stopColor={STRAW} /><stop offset=".35" stopColor={BRONZE} /><stop offset=".65" stopColor={PURPLE} /><stop offset="1" stopColor={BLUE} /></linearGradient></defs>
        <rect x={b.x - 260} y={b.band - 80} width={520} height={160} rx={24} fill="none" stroke="url(#cr)" strokeWidth={10} strokeDasharray="24 12" />
      </svg>
      <div style={{ position: "absolute", left: 120, right: 120, top: 1180, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 104, lineHeight: 1, color: CREAM, letterSpacing: -2, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke" }}>NO ES</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 104, lineHeight: 1, color: INK, background: YEL, borderRadius: 18, padding: "6px 30px 14px", rotate: "-2deg" }}>PINTURA</div>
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
      {v >= st("c3") && v < st("c4") && <C3 v={v} />}
      {v >= st("c4") && v < st("cierre") && <C4 v={v} />}
      {v >= st("cierre") && <Cierre v={v} />}
      <Captions v={v} />
    </AbsoluteFill>
  );
};

const BED_DUR = Math.round((END + COVER) * FPS);
export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Footage />
    <Graphics />
    <Cover />
    <Sequence name="voz" from={Math.round(COVER * FPS)}><Audio src={staticFile("voz.wav")} volume={0.62} /></Sequence>
    <Sequence name="ambiente" from={0} durationInFrames={BED_DUR}>
      <Audio src={staticFile("foley/amb.wav")} loop volume={(f) => 0.06 * Math.min(1, f / 15, (BED_DUR - f) / 30)} />
    </Sequence>
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, s.vol) * 0.28} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
