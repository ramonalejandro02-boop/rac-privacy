import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import KIT from "./kit.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
const INK = "#060A10", CREAM = "#F4F8FF", CYAN = "#3EE0FF", BLUE = "#2E7BFF", YEL = "#FFD23F", RED = "#FF3B4A", GREEN = "#38E08A";
const MONO = "JetBrains Mono";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;

// ---------- montaje ----------
type Cam = { fx: number; fy: number; z: number; tx: number; ty: number };
type Seg = { a: number; b: number; src?: number; rate?: number; img?: string; cam?: [Cam, Cam]; dark?: number; blur?: number };
const ck = (fx: number, fy: number, z: number, tx = fx, ty = fy): Cam => ({ fx, fy, z, tx, ty });
const TOUCH = 7.95; // la losa toca el piso (fuente)
const SEGS: Seg[] = [
  { a: -COVER, b: 4.1, src: 1.9, rate: 0.8 },
  { a: 4.1, b: st("c1"), src: 5.46, rate: 0.25 },
  { a: st("c1"), b: st("c2"), img: "s9.5", cam: [ck(590, 1210, 1.0), ck(590, 1210, 1.85, 540, 1180)] },
  { a: st("c2"), b: st("c3"), src: 8.3, rate: 0.15, dark: 0.62, blur: 18 },
  { a: st("c3"), b: 24.9, src: 7.2, rate: 0.37 },
  { a: 24.9, b: st("c4"), img: "s9.5", cam: [ck(920, 1090, 1.0), ck(920, 1090, 1.7, 640, 1060)] },
  { a: st("c4"), b: st("cierre"), src: 9.7, rate: 0.5, dark: 0.3 },
  { a: st("cierre"), b: 40.6, src: 13.29, rate: 0.35, dark: 0.35 },
  { a: 40.6, b: END + 0.1, src: 0.0, rate: 0.26, dark: 0.45 },
];
const touchV = SEGS[4].a + (TOUCH - SEGS[4].src!) / SEGS[4].rate!;
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];
const camAt = (s: Seg, v: number) => {
  const p = prog(v, s.a, s.b - s.a, INOUT);
  const [c0, c1] = s.cam!;
  const z = lerp(p, c0.z, c1.z), fx = lerp(p, c0.fx, c1.fx), fy = lerp(p, c0.fy, c1.fy), tx = lerp(p, c0.tx, c1.tx), ty = lerp(p, c0.ty, c1.ty);
  const ox = Math.min(0, Math.max(1080 - 1080 * z, tx - fx * z)), oy = Math.min(0, Math.max(1920 - 1920 * z, ty - fy * z));
  return { z, ox, oy, pt: (x: number, y: number) => [ox + x * z, oy + y * z] as [number, number] };
};
// en s9.5 (píxeles de la imagen)
const CUPS: [number, number][] = [[485, 1195], [600, 1238], [690, 1195]];
const CLIPS: [number, number][] = [[813, 1108], [960, 1240], [1015, 1165], [1031, 1026], [923, 964], [810, 978]];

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
const foley = (file: string, v: number, d: number, vol = 1) => SFX.push({ at: COVER + v, file: `foley/${file}`, vol, d });
// el brazo se mueve en la fuente de 2.7 a 5.5 s
const armStart = SEGS[0].a + (2.7 - SEGS[0].src!) / SEGS[0].rate!;
foley("servo.wav", armStart, 3.6, 0.55);
foley("servo_lento.wav", 4.1, 2.4, 0.5);
foley("servo_baja.wav", touchV - 2.15, 2.2, 0.5);
fx("land", touchV, 0.7); fx("land.light", touchV + 0.02, 0.4);
foley("bomba.wav", w("c1", /^bomba$/) + 0.05, 2.8, 0.55);
foley("aire.wav", w("c4", /^entrar$/), 1.4, 0.6);
for (const id of ["c1", "c2", "cierre"]) fx("whoosh.short", st(id), 0.3);
fx("whoosh.short", 24.9, 0.3); fx("whoosh.short", 40.6, 0.25);
fx("tock", w("hook", /^motor$/), 0.55); fx("pop", w("hook", /^aire$/), 0.55);
fx("tock", w("c2", /^chupan$/), 0.5); fx("pop", w("c2", /^empuja$/), 0.5); fx("land.light", w("c2", /^kilo$/) + 0.35, 0.55);
fx("tick", w("c3", /^rojas$/), 0.45); fx("click.confirm", w("c3", /^altura$/) + 0.1, 0.45);
for (const rx of [/^pegamento$/, /^ganchos$/, /^rayar$/]) fx("tick", w("c4", rx), 0.45);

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
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; c: string; op?: number; wd?: number }> = ({ x1, y1, x2, y2, c, op = 1, wd = 7 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 20;
  return (
    <g opacity={op} stroke={c} strokeWidth={wd} strokeLinecap="round" fill="none">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <path d={`M${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} L${x2} ${y2} L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}`} />
    </g>
  );
};

// ---------- video ----------
const Footage: React.FC = () => {
  const v = useT() - COVER;
  const s = segAt(v);
  const land = v >= touchV ? Math.exp(-(v - touchV) * 10) : 0;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: `${1 + land * 0.03}`, translate: `0 ${land * 8}px`, filter: "brightness(1.12) contrast(1.06) saturate(1.0)" }}>
        {SEGS.map((g, i) => {
          if (g.src === undefined) return null;
          const from = Math.round((g.a + COVER) * FPS), dur = Math.round((g.b + COVER) * FPS) - from;
          return (
            <Sequence key={i} from={from} durationInFrames={dur} name={`clip${i}x${g.rate}`}>
              <OffthreadVideo src={staticFile("clip.mp4")} trimBefore={Math.round(g.src * FPS)} playbackRate={g.rate} muted
                style={{ width: 1080, height: 1920, filter: g.blur ? `blur(${g.blur}px)` : undefined, scale: g.blur ? "1.08" : "1" }} />
            </Sequence>
          );
        })}
        {s.img && (() => {
          const c = camAt(s, v);
          return <Img src={staticFile(`img/${s.img}.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", translate: `${c.ox}px ${c.oy}px`, scale: `${c.z}` }} />;
        })()}
        <AbsoluteFill style={{ background: `rgba(4,7,12,${s.dark ?? 0})` }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: CREAM, opacity: land * 0.25, mixBlendMode: "overlay" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,.32) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.5) 0%, rgba(0,0,0,.08) 26%, rgba(0,0,0,0) 36%)" }} />
    </AbsoluteFill>
  );
};

// ---------- diagrama de la ventosa (corte) ----------
const BELL = "M-130 0 C -125 -60, -90 -105, -40 -112 L 40 -112 C 90 -105, 125 -60, 130 0 Z";
const insideBell = (x: number, y: number) => y < -8 && y > -105 && Math.abs(x) < 120 - (y + 105) * -0.05 && Math.abs(x) < 125 * Math.sqrt(Math.max(0, 1 - ((y + 8) / 105) ** 2)) + 5;
const Cup: React.FC<{ v: number; x: number; y: number; s: number; air: number; push: number; pump?: boolean; flow?: number; inflow?: number; gap?: number; out?: number }> = ({ v, x, y, s, air, push, pump = true, flow = 0, inflow = 0, gap = 0, out = 46 }) => {
  const mol: React.ReactNode[] = [];
  let k = 0;
  for (let i = 0; i < 400 && k < out; i++) {
    const mx = -380 + rnd(i) * 760, my = -330 + rnd(i + 999) * 520;
    if (insideBell(mx, my) || (my > -4 && my < 50 && Math.abs(mx) < 310) || (Math.abs(mx) < 26 && my < -100 && my > -215) || (pump && Math.abs(mx) < 90 && my < -195)) continue;
    k++;
    const jx = Math.sin(v * (3 + rnd(i) * 4) + i) * 7, jy = Math.cos(v * (3 + rnd(i + 3) * 4) + i) * 7;
    mol.push(<circle key={`o${i}`} cx={mx + jx} cy={my + jy} r={8} fill={CYAN} opacity={0.75} />);
  }
  const nin = Math.round(air * 14);
  for (let i = 0; i < nin; i++) {
    const mx = -90 + rnd(i + 50) * 180, my = -95 + rnd(i + 70) * 80;
    const jx = Math.sin(v * 5 + i) * 6, jy = Math.cos(v * 4 + i) * 6;
    mol.push(<circle key={`i${i}`} cx={mx + jx} cy={my + jy} r={8} fill={CYAN} opacity={0.9} />);
  }
  // moléculas saliendo por la manguera (o entrando)
  for (let i = 0; i < 5; i++) {
    if (flow > 0.01) { const ph = ((v * 1.6 + i / 5) % 1); mol.push(<circle key={`f${i}`} cx={0} cy={-110 - ph * 95} r={7} fill={CYAN} opacity={flow * (1 - ph)} />); }
    if (inflow > 0.01) { const ph = ((v * 1.8 + i / 5) % 1); mol.push(<circle key={`n${i}`} cx={0} cy={-205 + ph * 120} r={7} fill={CYAN} opacity={inflow * Math.min(1, ph * 3)} />); }
  }
  const arrows: React.ReactNode[] = [];
  if (push > 0.01) {
    for (let i = 0; i < 7; i++) {
      const ax = -240 + i * 80, bob = Math.sin(v * 6 + i) * 6;
      arrows.push(<Arrow key={`u${i}`} x1={ax} y1={175 + bob} x2={ax} y2={70 + bob} c={YEL} op={push} wd={9} />);
    }
    for (const ax of [-150, 150]) arrows.push(<Arrow key={`d${ax}`} x1={ax * 0.8} y1={-240} x2={ax * 0.6} y2={-130} c={YEL} op={push} wd={9} />);
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {mol}
      <rect x={-310} y={gap} width={620} height={44} rx={6} fill="#D9E1EA" stroke={INK} strokeWidth={5} />
      <path d={BELL} fill="rgba(46,123,255,.18)" stroke={BLUE} strokeWidth={9} strokeLinejoin="round" />
      <rect x={-20} y={-205} width={40} height={95} fill="#1E2A3A" stroke={BLUE} strokeWidth={5} />
      {pump && (
        <g>
          <rect x={-90} y={-295} width={180} height={92} rx={14} fill="#1E2A3A" stroke={BLUE} strokeWidth={5} />
          <text x={0} y={-238} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={34} textAnchor="middle">BOMBA</text>
        </g>
      )}
      {arrows}
    </g>
  );
};

const AirMeter: React.FC<{ air: number; top: number }> = ({ air, top }) => (
  <div style={{ position: "absolute", left: 160, width: 760, top, fontFamily: MONO, fontWeight: 800, fontSize: 32, color: CREAM }}>
    <div style={{ display: "flex", justifyContent: "space-between" }}><span>aire dentro de la ventosa</span><span style={{ color: air < 0.3 ? YEL : CYAN }}>{Math.round(air * 100)}%</span></div>
    <div style={{ height: 22, marginTop: 8, borderRadius: 8, border: `3px solid ${CREAM}`, overflow: "hidden" }}>
      <div style={{ width: `${air * 100}%`, height: "100%", background: CYAN }} />
    </div>
  </div>
);

// ---------- escenas ----------
const Hook: React.FC<{ v: number }> = ({ v }) => {
  const ps = w("hook", /^personas$/), mo = w("hook", /^motor$/), ai = w("hook", /^aire$/);
  const parts: React.ReactNode[] = [];
  const p = prog(v, ai - 0.2, 0.6);
  for (let i = 0; i < 26; i++) {
    const ang = rnd(i) * Math.PI * 2 + v * (0.6 + rnd(i + 4)), r = 180 + rnd(i + 9) * 260;
    parts.push(<circle key={i} cx={540 + Math.cos(ang) * r} cy={980 + Math.sin(ang) * r * 0.55} r={6 + rnd(i + 2) * 6} fill={CYAN} opacity={p * 0.8} />);
  }
  return (
    <>
      <div style={{ position: "absolute", left: 160, right: 160, top: 820, display: "flex", justifyContent: "center", gap: 20, ...pop(v, ps - 0.2, 4.0) }}>
        <div style={{ ...pill("rgba(6,10,16,.78)", CREAM, 46), position: "relative", border: `3px solid ${CREAM}` }}>= 2 personas</div>
      </div>
      <div style={{ ...pill(RED, CREAM, 60), ...center(560), rotate: "-4deg", ...pop(v, mo - 0.05, ai - 0.25), textDecoration: "line-through", textDecorationThickness: 6 }}>MOTOR</div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>{parts}</svg>
      <div style={{ ...pill(CYAN, INK, 72), ...center(560), ...pop(v, ai - 0.15) }}>EL AIRE</div>
    </>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => {
  const ve = w("c1", /^ventosas$/), bo = w("c1", /^bomba$/), lo = w("c1", /^losa$/);
  const s = SEGS[2];
  const c = camAt(s, v);
  const air = 1 - prog(v, bo + 0.2, 2.6, INOUT) * 0.92;
  const card = prog(v, bo - 0.3, 0.4);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {CUPS.map(([x, y], i) => {
          const [sx, sy] = c.pt(x, y);
          const p = prog(v, ve - 0.15 + i * 0.1, 0.5);
          const pulse = 1 + 0.08 * Math.sin(v * 6 + i);
          return <ellipse key={i} cx={sx} cy={sy} rx={44 * c.z * pulse * p} ry={22 * c.z * pulse * p} fill="none" stroke={CYAN} strokeWidth={6} opacity={p * (1 - card * 0.6)} style={{ filter: `drop-shadow(0 0 10px ${CYAN})` }} />;
        })}
      </svg>
      <div style={{ ...pill(CYAN, INK, 52), ...center(640), ...pop(v, ve - 0.1, bo - 0.35) }}>VENTOSAS</div>
      {card > 0.01 && (
        <div style={{ position: "absolute", left: 110, width: 860, top: 470, height: 610, borderRadius: 28, background: "rgba(6,10,16,.84)", border: "2px solid rgba(255,255,255,.15)", opacity: card, scale: `${lerp(card, 0.92, 1)}` }}>
          <svg width={860} height={610} style={{ position: "absolute" }}>
            <Cup v={v} x={430} y={430} s={0.95} air={air} push={0} flow={prog(v, bo + 0.2, 0.3) * (air > 0.12 ? 1 : 0)} out={30} />
          </svg>
          <AirMeter air={air} top={-0} />
        </div>
      )}
      <div style={{ ...pill(YEL, INK, 44), ...center(1110), ...pop(v, lo - 0.2) }}>casi sin aire adentro</div>
    </>
  );
};

const C2: React.FC<{ v: number }> = ({ v }) => {
  const ch = w("c2", /^chupan$/), af = w("c2", /^afuera$/), em = w("c2", /^empuja$/), ki = w("c2", /^kilo$/), ce = w("c2", /^centimetro$/);
  const show = prog(v, st("c2") + 0.1, 0.5) * (1 - prog(v, ki - 0.35, 0.3));
  const push = prog(v, em - 0.1, 0.5);
  const sq = prog(v, ki - 0.3, 0.5), drop = prog(v, ki - 0.05, 0.45, IN);
  return (
    <>
      {show > 0.01 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: show }}>
          <Cup v={v} x={540} y={950} s={1.25} air={0.08} push={push} pump={false} out={60} />
          {prog(v, af - 0.1, 0.4) > 0 && <text x={540} y={1245} fill={CYAN} fontFamily={MONO} fontWeight={800} fontSize={40} textAnchor="middle" opacity={prog(v, af - 0.1, 0.4)}>aire de afuera</text>}
        </svg>
      )}
      <div style={{ ...pill(RED, CREAM, 56), ...center(470), rotate: "-3deg", ...pop(v, ch - 0.05, em - 0.2) }}>✕ NO CHUPA</div>
      <div style={{ ...pill(YEL, INK, 56), ...center(470), ...pop(v, em - 0.1, ki - 0.4) }}>EL AIRE EMPUJA ↑</div>
      {sq > 0.01 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: sq * (1 - prog(v, st("c3") - 0.25, 0.25)) }}>
          <rect x={420} y={960} width={240} height={240} fill="rgba(62,224,255,.12)" stroke={CYAN} strokeWidth={6} />
          <text x={540} y={1250} fill={CYAN} fontFamily={MONO} fontWeight={800} fontSize={44} textAnchor="middle">1 cm²</text>
          <g transform={`translate(0 ${lerp(drop, -520, 0)})`}>
            <path d="M440 960 L640 960 L610 800 L470 800 Z" fill="#2A3442" stroke={CREAM} strokeWidth={5} />
            <rect x={505} y={770} width={70} height={34} rx={10} fill="none" stroke={CREAM} strokeWidth={6} />
            <text x={540} y={905} fill={YEL} fontFamily="Nunito" fontWeight={1000} fontSize={64} textAnchor="middle">≈1 kg</text>
          </g>
        </svg>
      )}
      <div style={{ ...pill(CREAM, INK, 44), ...center(600), ...pop(v, ce - 0.1, st("c3") - 0.15) }}>sobre cada centímetro cuadrado</div>
    </>
  );
};

const C3: React.FC<{ v: number }> = ({ v }) => {
  const ro = w("c3", /^rojas$/), ni = w("c3", /^niveladores$/), al = w("c3", /^altura$/);
  const s = SEGS[5];
  const inF = v >= s.a && v < s.b;
  const c = inF ? camAt(s, v) : null;
  const diag = prog(v, ni + 0.6, 0.4);
  const settle = prog(v, al - 0.3, 0.6, INOUT);
  const seam = prog(v, touchV - 0.05, 0.35) * (1 - prog(v, 24.75, 0.2));
  return (
    <>
      {seam > 0.01 && <div style={{ ...pill(CYAN, INK, 46), ...center(640), opacity: seam }}>junto a la pieza anterior</div>}
      {inF && c && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: 1 - diag * 0.7 }}>
          {CLIPS.map(([x, y], i) => {
            const [sx, sy] = c.pt(x, y);
            const p = prog(v, ro - 0.1 + i * 0.09, 0.4);
            return <circle key={i} cx={sx} cy={sy} r={36 * p} fill="none" stroke={RED} strokeWidth={6} opacity={p} style={{ filter: `drop-shadow(0 0 8px ${RED})` }} />;
          })}
        </svg>
      )}
      <div style={{ ...pill(RED, CREAM, 52), ...center(560), ...pop(v, ni - 0.1, st("c4") - 0.1) }}>NIVELADORES</div>
      {diag > 0.01 && (
        <div style={{ position: "absolute", left: 110, width: 860, top: 690, height: 400, borderRadius: 28, background: "rgba(6,10,16,.84)", border: "2px solid rgba(255,255,255,.15)", opacity: diag * (1 - prog(v, st("c4") - 0.2, 0.2)), scale: `${lerp(diag, 0.92, 1)}` }}>
          <svg width={860} height={400} style={{ position: "absolute" }}>
            <g transform="translate(430 210)">
              <rect x={-400} y={50} width={800} height={50} fill="#5B6470" />
              <text x={-390} y={92} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={26} opacity={0.7}>mortero</text>
              <rect x={-380} y={0} width={366} height={46} rx={4} fill="#D9E1EA" stroke={INK} strokeWidth={4} />
              <rect x={14} y={lerp(settle, -26, 0)} width={366} height={46} rx={4} fill="#D9E1EA" stroke={INK} strokeWidth={4} />
              <rect x={-8} y={-6} width={16} height={96} fill={RED} />
              <rect x={-48} y={-46} width={96} height={40} rx={8} fill={RED} />
              <line x1={-380} x2={380} y1={-2} y2={-2} stroke={settle > 0.95 ? GREEN : YEL} strokeWidth={5} strokeDasharray="16 10" opacity={prog(v, al - 0.6, 0.3)} />
            </g>
          </svg>
          <div style={{ ...pill(GREEN, INK, 44), left: 430, top: 300, translate: "-50% 0", ...pop(v, al + 0.15) }}>✓ misma altura</div>
        </div>
      )}
      {v < touchV && <div style={{ ...pill("rgba(6,10,16,.78)", CREAM, 44), border: `3px solid ${CYAN}`, ...center(640), ...pop(v, st("c3") + 0.3, touchV - 0.15) }}>el brazo la baja…</div>}
    </>
  );
};

const C4: React.FC<{ v: number }> = ({ v }) => {
  const so = w("c4", /^soltarla$/), en = w("c4", /^entrar$/), pe = w("c4", /^pegamento$/), ga = w("c4", /^ganchos$/), ra = w("c4", /^rayar$/);
  const card = prog(v, so - 0.2, 0.4) * (1 - prog(v, pe - 0.4, 0.3));
  const inflow = prog(v, en, 0.2) * (1 - prog(v, en + 1.0, 0.3));
  const air = 0.08 + prog(v, en, 0.9, EXPO) * 0.92;
  const gap = prog(v, en + 0.5, 0.5, EXPO) * 60;
  return (
    <>
      {card > 0.01 && (
        <div style={{ position: "absolute", left: 110, width: 860, top: 470, height: 640, borderRadius: 28, background: "rgba(6,10,16,.84)", border: "2px solid rgba(255,255,255,.15)", opacity: card, scale: `${lerp(card, 0.92, 1)}` }}>
          <svg width={860} height={640} style={{ position: "absolute" }}>
            <Cup v={v} x={430} y={410} s={0.95} air={air} push={0} inflow={inflow} gap={gap} out={30} />
          </svg>
          <AirMeter air={air} top={0} />
          <div style={{ ...pill(GREEN, INK, 44), left: 430, top: 560, translate: "-50% 0", ...pop(v, en + 0.6) }}>la suelta</div>
        </div>
      )}
      {[[pe, "sin pegamento"], [ga, "sin ganchos"], [ra, "sin rayones"]].map(([t, txt], i) => (
        <div key={i} style={{ ...pill(GREEN, INK, 50), ...center(540 + i * 110), ...pop(v, (t as number) - 0.1, st("cierre") - 0.15) }}>✓ {txt as string}</div>
      ))}
    </>
  );
};

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const fu = w("cierre", /^fuerza$/), cu = w("cierre", /^cuerpo$/), si = w("cierre", /^sientes$/), ma = w("cierre", /^manana$/);
  const g = prog(v, cu - 0.3, 0.5) * (1 - prog(v, ma + 0.2, 0.5));
  const arrows: React.ReactNode[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, pulse = Math.sin(v * 5 + i * 0.7) * 10;
    const cx = 540, cy = 860;
    arrows.push(<Arrow key={i} x1={cx + Math.cos(a) * (330 + pulse)} y1={cy + Math.sin(a) * (330 + pulse) * 1.05} x2={cx + Math.cos(a) * (250 + pulse)} y2={cy + Math.sin(a) * (250 + pulse) * 1.05} c={YEL} op={prog(v, cu - 0.1 + i * 0.03, 0.3)} wd={8} />);
  }
  return (
    <>
      <div style={{ ...pill(YEL, INK, 52), ...center(560), ...pop(v, fu - 0.1, cu - 0.4) }}>la misma fuerza</div>
      {g > 0.01 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: g }}>
          <circle cx={540} cy={720} r={62} fill="rgba(244,248,255,.14)" stroke={CREAM} strokeWidth={6} />
          <path d="M455 1050 L455 860 C 455 800, 490 790, 540 790 C 590 790, 625 800, 625 860 L625 1050 Z" fill="rgba(244,248,255,.14)" stroke={CREAM} strokeWidth={6} />
          {arrows}
        </svg>
      )}
      <div style={{ ...pill("rgba(6,10,16,.8)", CREAM, 44), border: `3px solid ${YEL}`, ...center(1240), ...pop(v, si - 0.1, ma + 0.2) }}>y ni la sientes</div>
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
        if (x.key && on) return <span key={j} style={{ ...base, WebkitTextStroke: "0px", textShadow: "none", color: INK, background: CYAN, borderRadius: 12, padding: "0 14px 4px", rotate: `${lerp(q, -6, -2)}deg` }}>{x.w.replace(/[.,:;?¿]/g, "")}</span>;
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
      <Img src={staticFile("img/cover.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.05) brightness(1.0)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.35) 38%, rgba(0,0,0,0) 55%)" }} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 300, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 92, lineHeight: 1, color: CREAM, letterSpacing: -2 }}>NO LA AGARRA:</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 92, lineHeight: 1.05, color: INK, background: CYAN, borderRadius: 18, padding: "8px 30px 14px", rotate: "-2deg" }}>LA EMPUJA<br />EL AIRE</div>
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
    <Sequence name="voz" from={Math.round(COVER * FPS)}><Audio src={staticFile("voz.wav")} volume={0.7} /></Sequence>
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, s.vol) * 0.7} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
