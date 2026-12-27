import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import KIT from "./kit.json";
import CAP from "./cap.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
const INK = "#090B0F", CREAM = "#FFF6E8", AQUA = "#2FD6FF", HOT = "#FF6A2B", RED = "#FF4B4B", GREEN = "#3BE38F", YEL = "#FFD23F", METAL = "#C9D2DC";
const MONO = "JetBrains Mono";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;

// ---------- montaje ----------
type Seg = { a: number; b: number; src: number; rate: number; card?: boolean };
const SEGS: Seg[] = [
  { a: -COVER, b: 4.0, src: 0.0, rate: 1 },
  { a: 4.0, b: st("c1"), src: 19.0, rate: 0.4 },
  { a: st("c1"), b: 9.3, src: 7.6, rate: 0.5 },
  { a: 9.3, b: st("c2"), src: 8.35, rate: 0.25, card: true },
  { a: st("c2"), b: 17.0, src: 0.3, rate: 0.5 },
  { a: 17.0, b: 28.0, src: 1.5, rate: 0.18, card: true },
  { a: 28.0, b: 31.6, src: 18.6, rate: 0.45 },
  { a: 31.6, b: st("c4"), src: 5.6, rate: 0.25, card: true },
  { a: st("c4"), b: st("cierre"), src: 21.6, rate: 0.5 },
  { a: st("cierre"), b: END + 0.1, src: 16.4, rate: 0.4 },
];
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];
const srcAt = (v: number) => { const s = segAt(v); return s.src + (v - s.a) * s.rate; };
const isSlow = (s: Seg) => s.rate < 0.75 && !s.card;

// ---------- tapa y boquilla, pegadas a la imagen ----------
const CAPT = CAP as unknown as Record<string, [number, number]>;
const capSrc = (src: number): [number, number] => {
  if (src >= 22.3) return [1020, 1200];
  return CAPT[String(Math.max(0, Math.min(755, Math.round(src * 30))))] ?? [740, 1000];
};
const neckSrc = (src: number): [number, number] => {
  if (src >= 22.3) return [790, 1165];
  const [x, y] = capSrc(src); return [x - 245, y - 158];
};
const zoomAt = (v: number) => { const s = segAt(v); return 1 + (isSlow(s) ? prog(v, s.a, Math.min(1.4, s.b - s.a), INOUT) * 0.1 : 0); };
const ORIG: [number, number] = [620, 1050];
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
for (const s of SEGS.slice(1)) fx("whoosh.short", s.a, 0.25);
fx("snap", 3.63, 0.45); // las pinzas cierran sobre la manguera (src 3.98)
fx("pop", w("hook", /^manguerita$/), 0.4);
fx("pop", w("hook", /^tapa$/), 0.35);
fx("tock", w("hook", /^tiraria$/), 0.4);
fx("pop", w("c1", /^cien$/), 0.4);
fx("tock", w("c1", /^cabe$/), 0.4);
fx("pop", w("c2", /^tapa$/, 1), 0.35);
fx("snap", w("c2", /^resorte$/), 0.4);
fx("pop", w("c2", /^presion$/), 0.35);
fx("pop", w("c2", /^veinte$/), 0.4);
fx("click", w("c3", /^cede$/), 0.45);
fx("pop", w("c3", /^deposito$/), 0.35);
fx("whoosh.long", w("c3", /^vacio$/) - 0.1, 0.3);
fx("tock", w("c4", /^aire$/), 0.4);
fx("click.confirm", w("c4", /^sellada$/), 0.4);
fx("pop", w("cierre", /^sale$/), 0.35);
fx("pop", w("cierre", /^vuelve$/), 0.35);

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
  <div style={{ position: "absolute", left: 110, width: 860, top, height: h, borderRadius: 28, background: "rgba(9,11,15,.84)", border: "2px solid rgba(255,255,255,.16)", opacity: o, scale: `${lerp(o, 0.92, 1)}`, overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,.5)" }}>
    {children}
  </div>
);

// ---------- video ----------
const Footage: React.FC = () => {
  const v = useT() - COVER;
  const z = zoomAt(v);
  const lb = Math.max(...SEGS.filter(isSlow).map((g) => prog(v, g.a, 0.35) * (1 - prog(v, g.b - 0.2, 0.2))));
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: `${ORIG[0]}px ${ORIG[1]}px`, scale: `${z}`, filter: "contrast(1.05) saturate(0.96)" }}>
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

// anillo sobre un punto real de la imagen
const Ring: React.FC<{ v: number; p: [number, number]; r: number; c: string; o: number; dash?: boolean }> = ({ v, p, r, c, o, dash }) => {
  if (o <= 0.01) return null;
  const [x, y] = scr(v, p);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <circle cx={x} cy={y} r={r * lerp(Math.min(1, o), 1.4, 1) * (1 + 0.04 * Math.sin(v * 7))} fill="none" stroke={c} strokeWidth={8} opacity={o} strokeDasharray={dash ? "16 12" : undefined} style={{ filter: `drop-shadow(0 0 10px ${c})` }} />
    </svg>
  );
};

// ---------- diagramas ----------
// radiador que se llena al calentarse
const Expand: React.FC<{ v: number }> = ({ v }) => {
  const ci = w("c1", /^cien$/), ex = w("c1", /^expande$/), ca = w("c1", /^cabe$/);
  const heat = prog(v, ci - 0.6, 1.2, INOUT);
  const lvl = lerp(prog(v, ex - 0.2, 1.4, INOUT), 0.72, 1.0);
  const spill = prog(v, ca - 0.2, 0.4);
  const X0 = 210, X1 = 650, Y0 = 170, Y1 = 560, Hh = Y1 - Y0;
  const ly = Y1 - Hh * lvl;
  const els: React.ReactNode[] = [];
  els.push(<rect key="w" x={X0} y={ly} width={X1 - X0} height={Y1 - ly} fill={heat > 0.5 ? "rgba(255,120,60,.55)" : "rgba(47,214,255,.5)"} />);
  for (let i = 0; i < 10; i++) els.push(<line key={`f${i}`} x1={X0 + 22 + i * 44} x2={X0 + 22 + i * 44} y1={Y0 + 10} y2={Y1 - 10} stroke="rgba(255,255,255,.18)" strokeWidth={6} />);
  els.push(<rect key="b" x={X0} y={Y0} width={X1 - X0} height={Hh} rx={14} fill="none" stroke={METAL} strokeWidth={8} />);
  els.push(<rect key="n" x={410} y={Y0 - 70} width={60} height={70} fill="none" stroke={METAL} strokeWidth={8} />);
  for (let i = 0; i < 8; i++) {
    const ph = (v * 0.7 + rnd(i)) % 1;
    els.push(<circle key={`bb${i}`} cx={X0 + 40 + rnd(i + 9) * (X1 - X0 - 80)} cy={lerp(ph, Y1 - 20, ly + 14)} r={7} fill="rgba(255,255,255,.7)" opacity={heat * Math.sin(ph * Math.PI)} />);
  }
  if (spill > 0.01) for (let i = 0; i < 5; i++) {
    const ph = (v * 1.1 + i / 5) % 1;
    els.push(<ellipse key={`s${i}`} cx={440 + ph * 160} cy={Y0 - 70 + ph * ph * 330} rx={11} ry={15} fill={AQUA} opacity={spill * (1 - ph)} />);
  }
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      {els}
      <text x={X0 - 24} y={Y1 - Hh * 0.72 + 8} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={24} textAnchor="end">frío</text>
      <line x1={X0 - 16} x2={X0} y1={Y1 - Hh * 0.72} y2={Y1 - Hh * 0.72} stroke={CREAM} strokeWidth={3} />
      <text x={X1 + 20} y={ly + 8} fill={heat > 0.5 ? HOT : AQUA} fontFamily={MONO} fontWeight={800} fontSize={28}>{Math.round(lerp(heat, 20, 98))} °C</text>
    </svg>
  );
};

// corte de la tapa: resorte, sello, salida lateral, manguera y depósito
const CapCut: React.FC<{ v: number }> = ({ v }) => {
  const re = w("c2", /^resorte$/), pr = w("c2", /^presion$/), ve = w("c2", /^veinte$/), ce = w("c3", /^cede$/), so = w("c3", /^sobra$/), en = w("c3", /^enfriarse$/), va = w("c3", /^vacio$/);
  const springHi = prog(v, re - 0.2, 0.5);
  const pres = prog(v, pr - 0.2, 0.5) * (1 - prog(v, en - 0.2, 0.5));
  const lift = prog(v, ce - 0.15, 0.4, EXPO) * (1 - prog(v, en - 0.3, 0.5));
  const out = prog(v, so - 0.4, 0.5) * (1 - prog(v, en - 0.3, 0.5));
  const back = prog(v, va - 0.2, 0.5);
  const tankLvl = lerp(out > 0.5 || v > so ? prog(v, so - 0.2, 2.6, INOUT) : 0, 0.3, 0.6) - back * prog(v, va, 2.2, INOUT) * 0.28;
  const els: React.ReactNode[] = [];
  const NX0 = 230, NX1 = 350, sealY = 300 - lift * 34, capY = 190;
  // cuello lleno de agua
  els.push(<rect key="nw" x={NX0} y={330} width={NX1 - NX0} height={300} fill={back > 0.3 ? "rgba(47,214,255,.5)" : "rgba(255,120,60,.5)"} />);
  els.push(<path key="nk" d={`M${NX0} 640 L${NX0} 260 M${NX1} 260 L${NX1} 312 M${NX1} 348 L${NX1} 640`} stroke={METAL} strokeWidth={8} fill="none" />);
  // tapa y resorte
  els.push(<rect key="cp" x={NX0 - 50} y={capY} width={NX1 - NX0 + 100} height={34} rx={10} fill={METAL} />);
  const coils = 6, top = capY + 34, bot = sealY - 2;
  const sp: string[] = [];
  for (let i = 0; i <= coils * 2; i++) sp.push(`${i % 2 ? NX0 + 20 : NX1 - 20},${lerp(i / (coils * 2), top, bot)}`);
  els.push(<polyline key="sp" points={sp.join(" ")} fill="none" stroke={springHi > 0.5 ? YEL : METAL} strokeWidth={7} strokeLinejoin="round" style={{ filter: springHi > 0.5 ? `drop-shadow(0 0 8px ${YEL})` : undefined }} />);
  els.push(<rect key="sl" x={NX0 + 8} y={sealY} width={NX1 - NX0 - 16} height={16} rx={6} fill="#2A2F38" stroke={CREAM} strokeWidth={3} />);
  // salida lateral -> manguera -> depósito
  const path = "M350 330 L560 330 Q600 330 600 370 L600 420";
  els.push(<path key="h" d={path} stroke="#20242B" strokeWidth={30} fill="none" strokeLinecap="round" />);
  els.push(<path key="h2" d={path} stroke="rgba(255,255,255,.25)" strokeWidth={4} fill="none" />);
  const TX0 = 540, TX1 = 760, TY0 = 420, TY1 = 620;
  els.push(<rect key="tw" x={TX0} y={TY1 - (TY1 - TY0) * tankLvl} width={TX1 - TX0} height={(TY1 - TY0) * tankLvl} fill="rgba(47,214,255,.5)" />);
  els.push(<rect key="t" x={TX0} y={TY0} width={TX1 - TX0} height={TY1 - TY0} rx={18} fill="none" stroke={CREAM} strokeWidth={6} />);
  // gotas viajando
  const flow = Math.max(out, back);
  if (flow > 0.01) {
    const pts: [number, number][] = [[350, 330], [560, 330], [600, 370], [600, 440]];
    const at = (u: number): [number, number] => { const k = Math.min(2.999, u * 3), i = Math.floor(k), f = k - i; return [lerp(f, pts[i][0], pts[i + 1][0]), lerp(f, pts[i][1], pts[i + 1][1])]; };
    for (let i = 0; i < 6; i++) {
      let u = (v * 0.8 + i / 6) % 1; if (back > out) u = 1 - u;
      const [x, y] = at(u);
      els.push(<circle key={`d${i}`} cx={x} cy={y} r={10} fill={back > out ? AQUA : "#FFB08A"} opacity={flow} />);
    }
  }
  // presión
  if (pres > 0.01) [[NX0 + 30, 420], [NX1 - 30, 420], [(NX0 + NX1) / 2, 380]].forEach(([x, y], i) => {
    const d = 8 * Math.sin(v * 9 + i);
    els.push(<g key={`pa${i}`} opacity={pres} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round"><line x1={x} y1={y + 40} x2={x} y2={y - 10 + d} /><path d={`M${x - 12} ${y + 4 + d} L${x} ${y - 10 + d} L${x + 12} ${y + 4 + d}`} /></g>);
  });
  return (
    <svg width={860} height={700} style={{ position: "absolute" }}>
      {els}
      <text x={290} y={672} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={24} textAnchor="middle">radiador</text>
      <text x={650} y={660} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={24} textAnchor="middle">depósito</text>
      {v > ve - 2 && v < st("c3") + 0.3 && (
        <g opacity={prog(v, ve - 1.5, 0.4) * (1 - prog(v, st("c3"), 0.3))}>
          <text x={650} y={250} fill={CREAM} fontFamily={MONO} fontWeight={800} fontSize={26} textAnchor="middle">hierve a</text>
          <text x={650} y={310} fill={YEL} fontFamily={MONO} fontWeight={800} fontSize={56} textAnchor="middle">{Math.round(lerp(prog(v, ve - 0.6, 0.9, INOUT), 100, 120))} °C</text>
        </g>
      )}
    </svg>
  );
};

// ---------- escenas ----------
const Hook: React.FC<{ v: number }> = ({ v }) => {
  const mg = w("hook", /^manguerita$/), ta = w("hook", /^tapa$/), ti = w("hook", /^tiraria$/), ca = w("hook", /^calienta$/);
  const src = srcAt(v);
  const [nx, ny] = scr(v, neckSrc(src));
  const spill = prog(v, ti - 0.1, 0.4) * (1 - prog(v, st("c1") - 0.2, 0.2));
  return (
    <>
      <Ring v={v} p={neckSrc(src)} r={70} c={AQUA} o={prog(v, mg - 0.1, 0.4) * (1 - prog(v, 3.9, 0.15)) + prog(v, 4.1, 0.4) * (1 - prog(v, ti - 0.2, 0.3))} />
      <Ring v={v} p={capSrc(src)} r={180} c={YEL} o={prog(v, ta - 0.1, 0.4) * (1 - prog(v, 3.9, 0.2))} dash />
      {spill > 0.01 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: spill }}>
          {Array.from({ length: 7 }, (_, i) => { const ph = (v * 1.2 + i / 7) % 1; return <ellipse key={i} cx={nx - 20 + (rnd(i) - 0.5) * 60 - ph * 40} cy={ny + ph * ph * 420} rx={12} ry={17} fill={AQUA} opacity={1 - ph} />; })}
        </svg>
      )}
      <div style={{ ...pill(AQUA, INK, 50), ...center(560), ...pop(v, mg - 0.05, ta - 0.1) }}>esta manguerita</div>
      <div style={{ ...pill(YEL, INK, 50), ...center(560), ...pop(v, ta - 0.05, 3.9) }}>tapa del radiador</div>
      <div style={{ ...pill(RED, CREAM, 50), ...center(1300), rotate: "-3deg", ...pop(v, ti - 0.05, st("c1") - 0.1) }}>✕ tiraría agua{v > ca - 0.1 ? " al calentarse" : ""}</div>
    </>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => {
  const ag = w("c1", /^agua$/), ex = w("c1", /^expande$/), ca = w("c1", /^cabe$/);
  const card = prog(v, 9.3, 0.35) * (1 - prog(v, st("c2") - 0.2, 0.2));
  return (
    <>
      <Ring v={v} p={capSrc(srcAt(v))} r={180} c={HOT} o={prog(v, ag - 0.1, 0.4) * (1 - prog(v, 9.2, 0.2))} />
      <Card o={card} top={540} h={640}>
        <Expand v={v} />
        <div style={{ ...pill(HOT, INK, 40), left: 430, top: 24, translate: "-50% 0", ...pop(v, 9.4, ex - 0.2) }}>casi 100 °C</div>
        <div style={{ ...pill(YEL, INK, 40), left: 430, top: 24, translate: "-50% 0", ...pop(v, ex - 0.1, ca - 0.2) }}>se expande ≈ +4 %</div>
        <div style={{ ...pill(RED, CREAM, 40), left: 430, top: 24, translate: "-50% 0", ...pop(v, ca - 0.1) }}>✕ ya no cabe</div>
      </Card>
    </>
  );
};

const C2C3: React.FC<{ v: number }> = ({ v }) => {
  const ta = w("c2", /^tapa$/, 1), cu = w("c2", /^cualquiera$/), re = w("c2", /^resorte$/), pr = w("c2", /^presion$/), hi = w("c2", /^hierve$/);
  const li = w("c3", /^limite$/), ce = w("c3", /^cede$/), ma = w("c3", /^manguera$/), de = w("c3", /^deposito$/), en = w("c3", /^enfriarse$/), va = w("c3", /^vacio$/), rg = w("c3", /^regreso$/);
  const card = prog(v, 17.0, 0.35) * (1 - prog(v, 27.9, 0.2)) + prog(v, 31.6, 0.35) * (1 - prog(v, st("c4") - 0.2, 0.2));
  const src = srcAt(v);
  const inFoot = v >= 28.0 && v < 31.6;
  const hose = prog(v, ma - 0.3, 0.5) * (1 - prog(v, 31.5, 0.15));
  const [nx, ny] = scr(v, neckSrc(src));
  return (
    <>
      <Ring v={v} p={capSrc(src)} r={180} c={YEL} o={prog(v, ta - 0.15, 0.4) * (1 - prog(v, 16.9, 0.2))} dash />
      <div style={{ ...pill(YEL, INK, 48), ...center(1300), ...pop(v, cu - 0.3, 16.9) }}>no es una tapa cualquiera</div>
      {card > 0.01 && (
        <Card o={card} top={520} h={700}>
          <CapCut v={v} />
          <div style={{ ...pill(YEL, INK, 38), left: 430, top: 22, translate: "-50% 0", ...pop(v, re - 0.1, pr - 0.2) }}>resorte por dentro</div>
          <div style={{ ...pill(RED, CREAM, 38), left: 430, top: 22, translate: "-50% 0", ...pop(v, pr - 0.1, hi - 0.2) }}>sistema a presión</div>
          <div style={{ ...pill(YEL, INK, 38), left: 430, top: 22, translate: "-50% 0", ...pop(v, hi - 0.1, li - 0.3) }}>con presión hierve más arriba</div>
          <div style={{ ...pill(RED, CREAM, 38), left: 430, top: 22, translate: "-50% 0", ...pop(v, li - 0.2, ce - 0.15) }}>pasa el límite…</div>
          <div style={{ ...pill(HOT, INK, 38), left: 430, top: 22, translate: "-50% 0", ...pop(v, ce - 0.1, 27.9) }}>el resorte cede → sale lo que sobra</div>
          <div style={{ ...pill(AQUA, INK, 38), left: 430, top: 22, translate: "-50% 0", ...pop(v, 31.7, va - 0.2) }}>{v > en - 0.1 ? "al enfriarse…" : "va al depósito"}</div>
          <div style={{ ...pill(AQUA, INK, 38), left: 430, top: 22, translate: "-50% 0", ...pop(v, va - 0.1) }}>{v > rg - 0.1 ? "↩ regresa por el mismo camino" : "vacío: la jala de regreso"}</div>
        </Card>
      )}
      {inFoot && hose > 0.01 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: hose }}>
          {Array.from({ length: 6 }, (_, i) => { const ph = (v * 0.9 + i / 6) % 1; return <circle key={i} cx={nx - ph * 260} cy={ny - ph * 330} r={13} fill={HOT} opacity={Math.sin(ph * Math.PI)} style={{ filter: `drop-shadow(0 0 6px ${HOT})` }} />; })}
          <circle cx={nx} cy={ny} r={60} fill="none" stroke={HOT} strokeWidth={7} />
        </svg>
      )}
      <div style={{ ...pill(HOT, INK, 48), ...center(1300), ...pop(v, ma - 0.15, de - 0.2) }}>sale por esta manguera</div>
      <div style={{ ...pill(CREAM, INK, 48), ...center(1300), ...pop(v, de - 0.1, 31.5) }}>→ al depósito de plástico</div>
    </>
  );
};

const C4: React.FC<{ v: number }> = ({ v }) => {
  const pu = w("c4", /^punta$/), se = w("c4", /^sellada$/), ai = w("c4", /^aire$/), vo = w("c4", /^volver$/);
  const src = srcAt(v);
  const [nx, ny] = scr(v, neckSrc(src));
  const air = prog(v, ai - 0.1, 0.4);
  return (
    <>
      <Ring v={v} p={neckSrc(src)} r={80} c={GREEN} o={prog(v, pu - 0.1, 0.4) * (1 - prog(v, ai - 0.2, 0.2))} />
      {air > 0.01 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: air * (1 - prog(v, st("cierre") - 0.2, 0.2)) }}>
          <circle cx={nx} cy={ny} r={80} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="14 12" />
          {Array.from({ length: 6 }, (_, i) => { const ph = (v * 0.8 + i / 6) % 1; const a = -2.2 + rnd(i) * 0.6; return <circle key={i} cx={nx + Math.cos(a) * lerp(ph, 230, 40)} cy={ny + Math.sin(a) * lerp(ph, 230, 40)} r={14} fill="none" stroke={CREAM} strokeWidth={4} opacity={Math.sin(ph * Math.PI)} />; })}
        </svg>
      )}
      <div style={{ ...pill(GREEN, INK, 50), ...center(560), ...pop(v, se - 0.1, ai - 0.2) }}>✓ bien sellada</div>
      <div style={{ ...pill(RED, CREAM, 50), ...center(560), rotate: "-3deg", ...pop(v, ai - 0.1, st("cierre") - 0.1) }}>✕ si entra aire{v > vo - 0.1 ? ", no vuelve" : ""}</div>
    </>
  );
};

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const re = w("cierre", /^resorte$/), sa = w("cierre", /^sale$/), vu = w("cierre", /^vuelve$/), ma = w("cierre", /^manana$/);
  return (
    <div style={{ position: "absolute", ...center(1250), display: "flex", flexDirection: "column", gap: 18, alignItems: "center", ...pop(v, re - 0.1, ma - 0.1) }}>
      <span style={{ ...pill("rgba(9,11,15,.85)", CREAM, 44), position: "relative", border: `3px solid ${YEL}` }}>resorte + manguera</span>
      <div style={{ display: "flex", gap: 16 }}>
        <span style={{ ...pill(HOT, INK, 44), position: "relative", ...pop(v, sa - 0.1) }}>sale cuando sobra →</span>
        <span style={{ ...pill(AQUA, INK, 44), position: "relative", ...pop(v, vu - 0.1) }}>← vuelve</span>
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
    <div style={{ position: "absolute", left: 120, right: 120, top: 300, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 18px", translate: `0 ${lerp(p, 20, 0)}px`, opacity: Math.min(1, p * 2) }}>
      {c.words.map((x, j) => {
        const on = v >= x.t - 0.04, q = prog(v, x.t - 0.04, 0.2);
        const base: React.CSSProperties = { fontFamily: "Nunito", fontWeight: 1000, fontSize: 72, lineHeight: 1.15, opacity: on ? 1 : 0.35, scale: `${lerp(q, 0.9, 1)}`,
          color: CREAM, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke", textShadow: "0 6px 0 rgba(0,0,0,.55)" };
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
  const [cx, cy] = capSrc(1.0), [nx, ny] = neckSrc(1.0);
  return (
    <AbsoluteFill style={{ opacity: o, background: INK }}>
      <Img src={staticFile("img/cover.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.05) brightness(.9)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.35) 30%, rgba(0,0,0,0) 42%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <circle cx={cx} cy={cy} r={185} fill="none" stroke={YEL} strokeWidth={9} strokeDasharray="18 12" />
        <circle cx={nx} cy={ny} r={75} fill="none" stroke={AQUA} strokeWidth={10} />
      </svg>
      <div style={{ position: "absolute", left: 120, right: 120, top: 300, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 84, lineHeight: 1, color: CREAM, letterSpacing: -2, whiteSpace: "nowrap" }}>ESTA MANGUERITA</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 100, lineHeight: 1, color: INK, background: AQUA, borderRadius: 18, padding: "6px 30px 14px", rotate: "-2deg" }}>NO SOBRA</div>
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
      {v >= st("c2") && v < st("c4") && <C2C3 v={v} />}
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
    <Sequence name="motor" from={0} durationInFrames={BED_DUR}>
      <Audio src={staticFile("foley/motor.wav")} loop volume={(f) => 0.03 * Math.min(1, f / 15, (BED_DUR - f) / 30)} />
    </Sequence>
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, s.vol) * 0.28} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
