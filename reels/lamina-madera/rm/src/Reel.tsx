import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import KIT from "./kit.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
const INK = "#090B0F", CREAM = "#FFF6E8", HOT = "#FF6A2B", RED = "#FF4B4B", YEL = "#FFD23F", AQUA = "#2FD6FF", GREEN = "#3BE38F", WOOD = "#C9742E", METAL = "#AEB8C4", WOOL = "#D8C9A0";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;

// ---------- montaje ----------
type Seg = { a: number; b: number; src: number; rate: number; card?: boolean };
const SEGS: Seg[] = [
  { a: -COVER, b: st("c1"), src: 4.4, rate: 0.2 },
  { a: st("c1"), b: 8.7, src: 5.8, rate: 0.3 },
  { a: 8.7, b: st("c2"), src: 6.4, rate: 0.03, card: true },
  { a: st("c2"), b: 19.5, src: 2.6, rate: 0.35 },
  { a: 19.5, b: 22.9, src: 0.0, rate: 0.35 },
  { a: 22.9, b: st("c3"), src: 0.6, rate: 0.03, card: true },
  { a: st("c3"), b: 35.3, src: 1.35, rate: 0.3 },
  { a: 35.3, b: st("c4"), src: 2.4, rate: 0.03, card: true },
  { a: st("c4"), b: 41.8, src: 3.2, rate: 0.4 },
  { a: 41.8, b: st("cierre"), src: 3.8, rate: 0.03, card: true },
  { a: st("cierre"), b: END + 0.1, src: 6.0, rate: 0.29 },
];
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];
const isSlow = (s: Seg) => s.rate < 0.75 && !s.card;
const zoomAt = (v: number) => { const s = segAt(v); return 1 + (isSlow(s) ? prog(v, s.a, Math.min(1.6, s.b - s.a), INOUT) * 0.1 : 0); };
const ORIG: [number, number] = [540, 1000];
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
// taladro real, en el cuadro exacto de la cámara lenta
SFX.push({ at: COVER + st("c3") + (1.62 - 1.35) / 0.3, file: "foley/drill.wav", vol: 0.5, d: 1.71 });
for (const s of SEGS.slice(1)) fx("whoosh.short", s.a, 0.22);
fx("tock", w("hook", /^no$/), 0.45);
fx("tock", w("hook", /^metal$/), 0.45);
fx("tock", w("hook", /^metal$/) + 0.18, 0.35);
fx("pop", w("c1", /^moja$/), 0.35);
fx("pop", w("c1", /^hincha$/), 0.35);
fx("pop", w("c1", /^pudre$/), 0.35);
fx("pop", w("c1", /^pintarla$/), 0.35);
fx("click.confirm", w("c1", /^anos$/), 0.4);
fx("pop", w("c2", /^lana$/), 0.35);
fx("pop", w("c2", /^cobija$/), 0.35);
fx("pop", w("c2", /^invierno$/), 0.3);
fx("pop", w("c2", /^verano$/), 0.3);
fx("tock", w("c2", /^tapa$/), 0.35);
fx("pop", w("c3", /^tornillo$/), 0.35);
fx("whoosh.short", w("c3", /^siguiente$/), 0.3);
fx("click.confirm", w("c3", /^nunca$/), 0.4);
fx("pop", w("c4", /^huequito$/), 0.35);
fx("whoosh.long", w("c4", /^aire$/) - 0.1, 0.25);
fx("pop", w("cierre", /^chamarra$/), 0.35);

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
const T = (x: number, y: number, s: string, c = CREAM, fs = 30, anchor: "middle" | "start" | "end" = "middle", o = 1) => (
  <text x={x} y={y} fill={c} fontFamily="Nunito" fontWeight={1000} fontSize={fs} textAnchor={anchor} opacity={o}>{s}</text>
);

// ---------- video ----------
const Footage: React.FC = () => {
  const v = useT() - COVER;
  const z = zoomAt(v);
  const lb = Math.max(...SEGS.filter(isSlow).map((g) => prog(v, g.a, 0.35) * (1 - prog(v, g.b - 0.2, 0.2))));
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: `${ORIG[0]}px ${ORIG[1]}px`, scale: `${z}`, filter: "contrast(1.05) saturate(1.05)" }}>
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
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 52%, rgba(0,0,0,0) 55%, rgba(0,0,0,.42) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,.18) 26%, rgba(0,0,0,0) 38%)" }} />
    </AbsoluteFill>
  );
};

// ---------- diagramas ----------
// madera contra lámina
const VersusCard: React.FC<{ v: number }> = ({ v }) => {
  const mo = w("c1", /^moja$/), hi = w("c1", /^hincha$/), pu = w("c1", /^pudre$/), pi = w("c1", /^pintarla$/), la = w("c1", /^lamina$/), so = w("c1", /^sol$/), ll = w("c1", /^lluvia$/), an = w("c1", /^anos$/);
  const sw = prog(v, hi - 0.1, 0.5, EXPO);
  const rot = prog(v, pu - 0.1, 0.6);
  const paint = prog(v, pi - 0.1, 0.5);
  const right = prog(v, la - 0.2, 0.4);
  const rows: [string, number, string][] = [["se moja", mo, "💧"], ["se hincha", hi, "↔"], ["se pudre", pu, "🍄"], ["pintar cada rato", pi, "🖌"]];
  const rain = (x0: number, o: number) => Array.from({ length: 8 }, (_, i) => { const ph = (v * 1.3 + rnd(i)) % 1; return <line key={i} x1={x0 + rnd(i + 5) * 260} y1={90 + ph * 180} x2={x0 + rnd(i + 5) * 260 - 6} y2={90 + ph * 180 + 22} stroke={AQUA} strokeWidth={5} strokeLinecap="round" opacity={o * (1 - ph)} />; });
  return (
    <svg width={860} height={680} style={{ position: "absolute" }}>
      {/* madera */}
      {T(215, 70, "MADERA", WOOD, 40)}
      {rain(85, prog(v, mo - 0.1, 0.3) * (1 - prog(v, st("c1") + 7, 1)))}
      <g transform={`translate(215 300) scale(${1 + sw * 0.08} ${1 + sw * 0.16}) rotate(${sw * 3})`}>
        <rect x={-120} y={-30} width={240} height={60} rx={6} fill={WOOD} />
        {[0, 1, 2].map((k) => <path key={k} d={`M-110 ${-14 + k * 14} Q0 ${-22 + k * 14} 110 ${-12 + k * 14}`} stroke="#8A4B1C" strokeWidth={3} fill="none" />)}
        {Array.from({ length: 6 }, (_, k) => <circle key={k} cx={-90 + rnd(k) * 180} cy={-18 + rnd(k + 3) * 36} r={lerp(rot, 0, 10 + rnd(k) * 8)} fill="#2E2A1E" opacity={0.85} />)}
      </g>
      {paint > 0.01 && <g opacity={paint}><rect x={300} y={230} width={20} height={70} rx={4} fill="#8B5A2B" transform={`rotate(${Math.sin(v * 8) * 15} 310 300)`} /><rect x={293} y={210} width={34} height={26} rx={4} fill={YEL} transform={`rotate(${Math.sin(v * 8) * 15} 310 300)`} /></g>}
      {rows.map(([s, at, ic], i) => (
        <g key={i} opacity={prog(v, at - 0.1, 0.3)}>
          <text x={60} y={420 + i * 62} fill={RED} fontFamily="Nunito" fontWeight={1000} fontSize={38}>✕ {s} {ic}</text>
        </g>
      ))}
      <line x1={430} y1={40} x2={430} y2={650} stroke="rgba(255,255,255,.2)" strokeWidth={3} />
      {/* lámina */}
      <g opacity={right}>
        {T(645, 70, "LÁMINA", METAL, 40)}
        {rain(515, prog(v, ll - 0.1, 0.3))}
        <g transform="translate(645 300)">
          <rect x={-120} y={-30} width={240} height={60} rx={6} fill={WOOD} />
          {[0, 1, 2].map((k) => <path key={k} d={`M-110 ${-14 + k * 14} Q0 ${-22 + k * 14} 110 ${-12 + k * 14}`} stroke="#8A4B1C" strokeWidth={3} fill="none" />)}
          <rect x={-120} y={-30} width={240} height={10} fill={METAL} />
        </g>
        {prog(v, so - 0.1, 0.3) > 0.01 && <g opacity={prog(v, so - 0.1, 0.3)}><circle cx={770} cy={150} r={34} fill={YEL} style={{ filter: `drop-shadow(0 0 16px ${YEL})` }} />{Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2 + v; return <line key={k} x1={770 + Math.cos(a) * 44} y1={150 + Math.sin(a) * 44} x2={770 + Math.cos(a) * 60} y2={150 + Math.sin(a) * 60} stroke={YEL} strokeWidth={5} strokeLinecap="round" />; })}</g>}
        <text x={490} y={420} fill={GREEN} fontFamily="Nunito" fontWeight={1000} fontSize={34} opacity={prog(v, so - 0.1, 0.3)}>✓ aguanta sol ☀</text>
        <text x={490} y={482} fill={GREEN} fontFamily="Nunito" fontWeight={1000} fontSize={34} opacity={prog(v, ll - 0.1, 0.3)}>✓ aguanta lluvia</text>
        <text x={490} y={544} fill={GREEN} fontFamily="Nunito" fontWeight={1000} fontSize={34} opacity={prog(v, an - 0.1, 0.3)}>✓ dura años</text>
      </g>
    </svg>
  );
};

// la casa con cobija
const Blanket: React.FC<{ v: number }> = ({ v }) => {
  const co = w("c2", /^cobija$/), inv = w("c2", /^invierno$/), ve = w("c2", /^verano$/), ta = w("c2", /^tapa$/);
  const wrap = prog(v, co - 0.2, 0.8, INOUT);
  const win = prog(v, inv - 0.1, 0.4) * (1 - prog(v, ve - 0.2, 0.2));
  const sum = prog(v, ve - 0.1, 0.4) * (1 - prog(v, ta - 0.3, 0.2));
  const noi = prog(v, ta - 0.2, 0.4);
  const HX = 300, HY = 240, HW = 260, HH = 230;
  const els: React.ReactNode[] = [];
  // flechas de calor adentro que rebotan
  if (win > 0.01) for (let i = 0; i < 4; i++) {
    const ph = (v * 0.8 + i / 4) % 1; const y = HY + 50 + i * 45; const x = lerp(ph < 0.5 ? ph * 2 : 2 - ph * 2, HX + 60, HX + HW - 10);
    els.push(<path key={`w${i}`} d={`M${x - 30} ${y} L${x} ${y}`} stroke={HOT} strokeWidth={10} strokeLinecap="round" opacity={win} />);
  }
  if (sum > 0.01) for (let i = 0; i < 4; i++) {
    const ph = (v * 0.8 + i / 4) % 1; const y = HY + 50 + i * 45; const x = ph < 0.5 ? lerp(ph * 2, 830, HX + HW + 40) : lerp((ph - 0.5) * 2, HX + HW + 40, 830);
    els.push(<path key={`s${i}`} d={`M${x} ${y} L${x + 30} ${y}`} stroke={YEL} strokeWidth={10} strokeLinecap="round" opacity={sum} />);
  }
  if (noi > 0.01) for (let i = 0; i < 3; i++) {
    const ph = (v * 0.9 + i / 3) % 1; const r = lerp(ph, 20, 150);
    els.push(<path key={`n${i}`} d={`M${740 - r * 0.2} ${HY + HH / 2 - r * 0.6} Q${740 - r} ${HY + HH / 2} ${740 - r * 0.2} ${HY + HH / 2 + r * 0.6}`} stroke={CREAM} strokeWidth={6} fill="none" opacity={noi * (1 - ph)} />);
  }
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      {/* casa */}
      <path d={`M${HX - 30} ${HY} L${HX + HW / 2} ${HY - 130} L${HX + HW + 30} ${HY} Z`} fill="#5A6270" />
      <rect x={HX} y={HY} width={HW} height={HH} fill="#3A404B" />
      <rect x={HX + 100} y={HY + 130} width={60} height={100} fill="#20242B" />
      {/* cobija */}
      <rect x={HX - 18} y={HY} width={HW + 36} height={HH * wrap} fill="none" stroke={WOOL} strokeWidth={22} opacity={0.95} />
      {wrap > 0.3 && <text x={HX + HW / 2} y={HY + HH + 60} fill={WOOL} fontFamily="Nunito" fontWeight={1000} fontSize={32} textAnchor="middle" opacity={wrap}>lana de roca = cobija</text>}
      {els}
      {win > 0.01 && <text x={120} y={200} fill={HOT} fontFamily="Nunito" fontWeight={1000} fontSize={34} opacity={win}>❄ invierno:</text>}
      {win > 0.01 && <text x={120} y={240} fill={CREAM} fontFamily="Nunito" fontWeight={800} fontSize={28} opacity={win}>el calor no sale</text>}
      {sum > 0.01 && <text x={120} y={200} fill={YEL} fontFamily="Nunito" fontWeight={1000} fontSize={34} opacity={sum}>☀ verano:</text>}
      {sum > 0.01 && <text x={120} y={240} fill={CREAM} fontFamily="Nunito" fontWeight={800} fontSize={28} opacity={sum}>no entra tanto</text>}
      {noi > 0.01 && <text x={120} y={200} fill={CREAM} fontFamily="Nunito" fontWeight={1000} fontSize={34} opacity={noi}>🔇 menos ruido</text>}
    </svg>
  );
};

// tiras encimadas: el tornillo queda tapado y el agua resbala
const Overlap: React.FC<{ v: number }> = ({ v }) => {
  const si = w("c3", /^siguiente$/), ta = w("c3", /^tapa$/), re = w("c3", /^resbala$/), nu = w("c3", /^nunca$/);
  const slide = prog(v, si - 0.2, 0.9, INOUT);
  const rain = prog(v, re - 0.3, 0.4);
  // vista de lado: pared a la izquierda, tiras inclinadas
  const strip = (y: number, key: string, dy = 0, o = 1) => (
    <g key={key} transform={`translate(0 ${dy})`} opacity={o}>
      <path d={`M300 ${y} L300 ${y + 40} L560 ${y + 180} L560 ${y + 150} Z`} fill={WOOD} stroke={CREAM} strokeWidth={3} />
      <rect x={300} y={y - 30} width={16} height={50} fill={METAL} />
    </g>
  );
  const sy = lerp(slide, -160, 0);
  const screwO = 1 - prog(v, ta - 0.2, 0.3) * 0.75;
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      <rect x={250} y={40} width={50} height={560} fill="#4A505A" />
      {T(275, 630, "pared", CREAM, 26)}
      {strip(330, "b")}
      {/* tornillo de la tira de abajo */}
      <g opacity={screwO}><line x1={280} y1={322} x2={340} y2={322} stroke={YEL} strokeWidth={10} strokeLinecap="round" /><circle cx={345} cy={322} r={12} fill={YEL} /></g>
      {strip(150, "t", sy)}
      <g transform={`translate(0 ${sy})`}><line x1={280} y1={142} x2={340} y2={142} stroke={YEL} strokeWidth={10} strokeLinecap="round" /><circle cx={345} cy={142} r={12} fill={YEL} /></g>
      {/* gotas resbalando por encima */}
      {rain > 0.01 && Array.from({ length: 5 }, (_, i) => {
        const ph = (v * 0.7 + i / 5) % 1; const x = lerp(ph, 330, 620); const y = ph < 0.55 ? lerp(ph / 0.55, 170, 300) + 0 : lerp((ph - 0.55) / 0.45, 350, 520);
        return <ellipse key={i} cx={x} cy={y} rx={11} ry={15} fill={AQUA} opacity={rain * (1 - Math.max(0, ph - 0.85) / 0.15)} />;
      })}
      <text x={620} y={200} fill={YEL} fontFamily="Nunito" fontWeight={1000} fontSize={32} opacity={1 - prog(v, ta - 0.2, 0.3)}>← tornillo arriba</text>
      <text x={600} y={340} fill={GREEN} fontFamily="Nunito" fontWeight={1000} fontSize={32} opacity={prog(v, ta - 0.1, 0.3)}>tornillo tapado ✓</text>
      <text x={620} y={560} fill={AQUA} fontFamily="Nunito" fontWeight={1000} fontSize={34} textAnchor="middle" opacity={prog(v, nu - 0.1, 0.3)}>el agua nunca llega ✓</text>
    </svg>
  );
};

// huequito de aire
const AirGap: React.FC<{ v: number }> = ({ v }) => {
  const hu = w("c4", /^huequito$/), ai = w("c4", /^aire$/), se = w("c4", /^seca$/), mo = w("c4", /^moho$/);
  const gap = prog(v, hu - 0.15, 0.4);
  const air = prog(v, ai - 0.2, 0.5);
  const dry = prog(v, se - 0.1, 1.5, INOUT);
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      <rect x={150} y={60} width={120} height={520} fill="#4A505A" />
      {T(210, 620, "pared", CREAM, 26)}
      <rect x={270} y={60} width={130} height={520} fill={WOOL} opacity={0.9} />
      {T(335, 620, "lana", CREAM, 26)}
      <rect x={400} y={60} width={90} height={520} fill={AQUA} opacity={0.15 * gap} />
      <rect x={490} y={60} width={40} height={520} fill={WOOD} stroke={CREAM} strokeWidth={3} />
      {T(510, 620, "lámina", CREAM, 26)}
      <line x1={400} y1={40} x2={490} y2={40} stroke={YEL} strokeWidth={5} opacity={gap} />
      {T(445, 30, "huequito", YEL, 28, "middle", gap)}
      {air > 0.01 && Array.from({ length: 4 }, (_, i) => {
        const ph = (v * 0.6 + i / 4) % 1; const y = lerp(ph, 560, 80);
        return <path key={i} d={`M425 ${y + 30} L445 ${y} L465 ${y + 30}`} stroke={CREAM} strokeWidth={8} fill="none" strokeLinecap="round" opacity={air * Math.sin(ph * Math.PI)} />;
      })}
      {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={410 + rnd(i) * 70} cy={120 + rnd(i + 3) * 420} rx={8} ry={11} fill={AQUA} opacity={(1 - dry) * 0.9} />)}
      {Array.from({ length: 5 }, (_, i) => <circle key={`m${i}`} cx={290 + rnd(i + 9) * 90} cy={150 + rnd(i + 2) * 380} r={16} fill="#3E5A2E" opacity={prog(v, mo - 0.3, 0.3) * 0.9} />)}
      <text x={600} y={200} fill={CREAM} fontFamily="Nunito" fontWeight={1000} fontSize={34} opacity={air}>↑ corre el aire</text>
      <text x={600} y={260} fill={GREEN} fontFamily="Nunito" fontWeight={1000} fontSize={34} opacity={prog(v, se - 0.1, 0.3)}>✓ seca</text>
      <text x={600} y={400} fill={RED} fontFamily="Nunito" fontWeight={1000} fontSize={34} opacity={prog(v, mo - 0.2, 0.3)}>✕ sin moho</text>
    </svg>
  );
};

// ---------- escenas ----------
const Hook: React.FC<{ v: number }> = ({ v }) => {
  const ma = w("hook", /^madera$/), no = w("hook", /^no$/), la = w("hook", /^lamina$/), me = w("hook", /^metal$/);
  const knock = Math.max(0, 1 - (v - me) / 0.35) * (v >= me ? 1 : 0);
  const [kx, ky] = scr(v, [700, 1100]);
  return (
    <>
      <div style={{ ...pill(WOOD, CREAM, 52), ...center(560), ...pop(v, ma - 0.1, no - 0.1) }}>¿madera? 🪵</div>
      <div style={{ ...pill(RED, CREAM, 52), ...center(560), rotate: "-3deg", ...pop(v, no - 0.05, la - 0.1) }}>✕ no es madera</div>
      <div style={{ ...pill(METAL, INK, 52), ...center(560), ...pop(v, la - 0.05, st("c1") - 0.1) }}>es lámina de metal 🔩</div>
      {v >= me && (
        <Full o={1 - prog(v, st("c1") - 0.2, 0.2)}>
          {[0, 1].map((k) => { const t = v - me - k * 0.18; if (t < 0) return null; return <circle key={k} cx={kx} cy={ky} r={lerp(Math.min(1, t / 0.4), 30, 170)} fill="none" stroke={CREAM} strokeWidth={6} opacity={Math.max(0, 1 - t / 0.5)} />; })}
          <text x={kx} y={ky - 180} fill={CREAM} fontFamily="Nunito" fontWeight={1000} fontSize={54} textAnchor="middle" opacity={Math.min(1, (v - me) * 4) * (1 - prog(v, st("c1") - 0.2, 0.2))} style={{ paintOrder: "stroke", stroke: INK, strokeWidth: 10, scale: `${1 + knock * 0.15}` }}>¡toc toc!</text>
        </Full>
      )}
    </>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => (
  <>
    <div style={{ ...pill(YEL, INK, 48), ...center(1300), ...pop(v, st("c1") + 0.05, 8.6) }}>¿y por qué no madera?</div>
    <Card o={cardO(v, 8.7, st("c2"))} top={520} h={680}><VersusCard v={v} /></Card>
  </>
);

const C2: React.FC<{ v: number }> = ({ v }) => {
  const at = w("c2", /^atras$/), la = w("c2", /^lana$/);
  const box = prog(v, la - 0.15, 0.4) * (1 - prog(v, 22.8, 0.15));
  return (
    <>
      <div style={{ ...pill(YEL, INK, 48), ...center(1300), ...pop(v, at - 0.1, 19.4) }}>lo bueno está atrás 👀</div>
      {v >= 19.5 && v < 22.9 && (
        <Full o={box}>
          {[[300, 380, 1040, 1540]].map(([x0, y0, x1, y1], i) => {
            const [a, b] = scr(v, [x0, y0]), [c, d] = scr(v, [x1, y1]);
            return <rect key={i} x={a} y={b} width={c - a} height={d - b} rx={14} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="20 12" strokeDashoffset={-v * 40} opacity={prog(v, la - 0.15 + i * 0.12, 0.3)} />;
          })}
        </Full>
      )}
      <div style={{ ...pill(WOOL, INK, 50), ...center(1300), ...pop(v, la - 0.05, 22.8) }}>lana de roca</div>
      <Card o={cardO(v, 22.9, st("c3"))} top={520} h={640}><Blanket v={v} /></Card>
    </>
  );
};

const C3: React.FC<{ v: number }> = ({ v }) => {
  const to = w("c3", /^tornillo$/), ar = w("c3", /^arriba$/);
  const [sx, sy] = scr(v, [500, 1095]);
  return (
    <>
      {v < 35.3 && (
        <Full o={prog(v, to - 0.15, 0.3) * (1 - prog(v, 35.2, 0.1))}>
          <circle cx={sx} cy={sy} r={70} fill="none" stroke={YEL} strokeWidth={8} style={{ filter: `drop-shadow(0 0 10px ${YEL})` }} />
          {v > ar - 0.1 && <path d={`M${sx} ${sy - 90} L${sx} ${sy - 230} M${sx - 30} ${sy - 200} L${sx} ${sy - 235} L${sx + 30} ${sy - 200}`} stroke={YEL} strokeWidth={10} fill="none" strokeLinecap="round" />}
        </Full>
      )}
      <div style={{ ...pill(YEL, INK, 50), ...center(1400), ...pop(v, to - 0.1, 35.2) }}>{v > ar - 0.1 ? "el tornillo va arriba ↑" : "el tornillo"}</div>
      <Card o={cardO(v, 35.3, st("c4"))} top={520} h={660}><Overlap v={v} /></Card>
    </>
  );
};

const C4: React.FC<{ v: number }> = ({ v }) => (
  <>
    <div style={{ ...pill(CREAM, INK, 48), ...center(1300), ...pop(v, st("c4") + 0.1, 41.7) }}>lámina ↔ pared</div>
    <Card o={cardO(v, 41.8, st("cierre"))} top={520} h={660}><AirGap v={v} /></Card>
  </>
);

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const fu = w("cierre", /^fuera$/), ch = w("cierre", /^chamarra$/), ma = w("cierre", /^manana$/);
  return (
    <div style={{ position: "absolute", ...center(1250), display: "flex", flexDirection: "column", gap: 18, alignItems: "center", ...pop(v, fu - 0.1, ma - 0.1) }}>
      <span style={{ ...pill(WOOD, CREAM, 48), position: "relative" }}>por fuera: parece madera</span>
      <span style={{ ...pill(WOOL, INK, 48), position: "relative", ...pop(v, ch - 0.1) }}>por dentro: una chamarra 🧥</span>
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
      <Img src={staticFile("img/cover.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.06) saturate(1.1)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.8) 0%, rgba(0,0,0,.3) 28%, rgba(0,0,0,0) 40%)" }} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 300, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 104, lineHeight: 1, color: CREAM, letterSpacing: -2, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke" }}>NO ES</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 104, lineHeight: 1, color: INK, background: YEL, borderRadius: 18, padding: "6px 30px 14px", rotate: "-2deg" }}>MADERA</div>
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
