import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import KIT from "./kit.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
const INK = "#090B0F", CREAM = "#FFF6E8", HOT = "#FF6A2B", RED = "#FF4B4B", YEL = "#FFD23F", AQUA = "#2FD6FF", GREEN = "#3BE38F", BRICK = "#C8634A", MORT = "#9AA0A6";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;

// ---------- montaje ----------
type Seg = { a: number; b: number; src: number; rate: number; card?: boolean };
const SEGS: Seg[] = [
  { a: -COVER, b: st("c1"), src: 8.2, rate: 0.38 },
  { a: st("c1"), b: 9.0, src: 11.3, rate: 0.4 },
  { a: 9.0, b: st("c2"), src: 11.8, rate: 0.02, card: true },
  { a: st("c2"), b: st("c3"), src: 12.0, rate: 0.02, card: true },
  { a: st("c3"), b: 29.2, src: 0.2, rate: 0.4 },
  { a: 29.2, b: 32.9, src: 5.6, rate: 0.4 },
  { a: 32.9, b: st("c4"), src: 7.1, rate: 0.02, card: true },
  { a: st("c4"), b: 39.9, src: 1.5, rate: 0.4 },
  { a: 39.9, b: st("cierre"), src: 2.5, rate: 0.02, card: true },
  { a: st("cierre"), b: END + 0.1, src: 11.0, rate: 0.22 },
];
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];
const srcAt = (v: number) => { const s = segAt(v); return s.src + (v - s.a) * s.rate; };
const isSlow = (s: Seg) => s.rate < 0.75 && !s.card;
const zoomAt = (v: number) => { const s = segAt(v); return 1 + (isSlow(s) ? prog(v, s.a, Math.min(1.6, s.b - s.a), INOUT) * 0.1 : 0); };
const ORIG: [number, number] = [540, 800];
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
// golpecitos reales de la cuchara y el ladrillo, en su cuadro de la cámara lenta
const REAL = [5.78, 6.45, 9.84, 11.51, 12.59, 12.77, 12.92];
for (const s of SEGS) if (!s.card) for (const t of REAL) { const v = s.a + (t - s.src) / s.rate; if (v >= s.a && v < s.b) SFX.push({ at: COVER + v - 0.03, file: `foley/t${t.toFixed(2)}.wav`, vol: 0.5, d: 0.35 }); }
for (const s of SEGS.slice(1)) fx("whoosh.short", s.a, 0.22);
fx("pop", w("hook", /^pegamento$/), 0.35);
fx("pop", w("hook", /^colchon$/), 0.35);
fx("click.confirm", w("hook", /^grueso$/), 0.35);
fx("tock", w("c1", /^chuecos$/), 0.4);
fx("pop", w("c1", /^puntitos$/), 0.35);
fx("snap", w("c1", /^revientan$/), 0.45);
fx("pop", w("c2", /^rellena$/), 0.35);
fx("click.confirm", w("c2", /^parejo$/), 0.4);
fx("tock", w("c2", /^piedras$/), 0.4);
fx("pop", w("c3", /^dedo$/), 0.35);
fx("tock", w("c3", /^ladear$/), 0.4);
fx("pop", w("c4", /^mojan$/), 0.35);
fx("whoosh.long", w("c4", /^chupa$/) - 0.1, 0.25);
fx("snap", w("c4", /^agarrar$/), 0.35);
fx("pop", w("cierre", /^acomoda$/), 0.35);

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
const Tx: React.FC<{ x: number; y: number; c?: string; fs?: number; a?: "middle" | "start" | "end"; o?: number; children: React.ReactNode }> = ({ x, y, c = CREAM, fs = 32, a = "middle", o = 1, children }) => (
  <text x={x} y={y} fill={c} fontFamily="Nunito" fontWeight={1000} fontSize={fs} textAnchor={a} opacity={o}>{children}</text>
);
// ladrillo chueco (borde de arriba y de abajo con bultos)
const Brick: React.FC<{ x: number; y: number; wd: number; h: number; seed: number; flat?: boolean }> = ({ x, y, wd, h, seed, flat }) => {
  const n = 8; const top: string[] = [], bot: string[] = [];
  for (let i = 0; i <= n; i++) { const xx = x + (wd * i) / n; top.push(`${xx},${y + (flat ? 0 : (rnd(seed + i) - 0.5) * 14)}`); bot.push(`${xx},${y + h + (flat ? 0 : (rnd(seed + 40 + i) - 0.5) * 14)}`); }
  return <polygon points={[...top, ...bot.reverse()].join(" ")} fill={BRICK} stroke="#7A2E1E" strokeWidth={3} />;
};

// ---------- video ----------
const Footage: React.FC = () => {
  const v = useT() - COVER;
  const z = zoomAt(v);
  const lb = Math.max(...SEGS.filter(isSlow).map((g) => prog(v, g.a, 0.35) * (1 - prog(v, g.b - 0.2, 0.2))));
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: `${ORIG[0]}px ${ORIG[1]}px`, scale: `${z}`, filter: "contrast(1.05) saturate(1.02)" }}>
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
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.42) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,.18) 26%, rgba(0,0,0,0) 38%)" }} />
    </AbsoluteFill>
  );
};

// ---------- dibujos ----------
// ladrillos chuecos que se apoyan en puntitos y se revientan
const Points: React.FC<{ v: number }> = ({ v }) => {
  const ch = w("c1", /^chuecos$/), en = w("c1", /^encima$/), pu = w("c1", /^puntitos$/), re = w("c1", /^revientan$/), pe = w("c1", /^peso$/);
  const bump = prog(v, ch - 0.2, 0.5);
  const drop = prog(v, en - 0.3, 0.6, EXPO);
  const wob = Math.sin(v * 6) * 3 * drop * (1 - prog(v, re - 0.1, 0.2));
  const crack = prog(v, re - 0.1, 0.3, EXPO);
  const press = prog(v, pe - 0.5, 0.5);
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      <g opacity={bump}><Brick x={180} y={380} wd={500} h={110} seed={3} /></g>
      <g transform={`translate(0 ${lerp(drop, -200, 0)}) rotate(${wob} 430 320)`} opacity={drop}>
        <Brick x={180} y={262} wd={500} h={110} seed={11} />
      </g>
      {[[260, 376], [470, 380], [620, 374]].map(([x, y], i) => (
        <g key={i} opacity={prog(v, pu - 0.2 + i * 0.12, 0.3)}>
          <circle cx={x} cy={y} r={16} fill={RED} style={{ filter: `drop-shadow(0 0 10px ${RED})` }} />
        </g>
      ))}
      {press > 0.01 && [300, 430, 560].map((x) => <g key={x} opacity={press}><line x1={x} y1={90} x2={x} y2={230} stroke={HOT} strokeWidth={10} strokeLinecap="round" /><path d={`M${x - 20} ${205} L${x} ${235} L${x + 20} ${205}`} stroke={HOT} strokeWidth={10} fill="none" strokeLinecap="round" /></g>)}
      <path d="M470 372 L450 310 L490 285 L460 262" stroke={CREAM} strokeWidth={7} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - crack} strokeLinecap="round" />
      <path d="M470 380 L455 430 L485 470 L470 492" stroke={CREAM} strokeWidth={7} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - crack} strokeLinecap="round" />
      <Tx x={430} y={580} fs={34} c={RED} o={prog(v, pu - 0.1, 0.3)}>{crack > 0.5 ? "¡crac! se revienta" : "solo 3 puntitos cargan todo"}</Tx>
    </svg>
  );
};

// la mezcla rellena y el peso se reparte; colchón contra piedras
const Fill: React.FC<{ v: number }> = ({ v }) => {
  const re = w("c2", /^rellena$/), pa = w("c2", /^parejo$/), co = w("c2", /^colchon$/), pi = w("c2", /^piedras$/);
  const fill = prog(v, re - 0.1, 0.8, INOUT);
  const even = prog(v, pa - 0.3, 0.5);
  const bed = prog(v, co - 0.5, 0.5);
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      <g opacity={1 - bed}>
        <Brick x={180} y={380} wd={500} h={110} seed={3} />
        <rect x={180} y={lerp(fill, 380, 360)} width={500} height={lerp(fill, 0, 26)} fill={MORT} opacity={fill} />
        <g transform={`translate(0 ${-fill * 16})`}><Brick x={180} y={262} wd={500} h={110} seed={11} /></g>
        {even > 0.01 && Array.from({ length: 9 }, (_, i) => { const x = 200 + i * 57; return <g key={i} opacity={even}><line x1={x} y1={120} x2={x} y2={200} stroke={GREEN} strokeWidth={7} strokeLinecap="round" /><path d={`M${x - 12} ${185} L${x} ${205} L${x + 12} ${185}`} stroke={GREEN} strokeWidth={7} fill="none" strokeLinecap="round" /></g>; })}
        <Tx x={430} y={580} fs={34} c={even > 0.5 ? GREEN : MORT} o={fill}>{even > 0.5 ? "✓ el peso se reparte parejo" : "la mezcla rellena los huecos"}</Tx>
      </g>
      {bed > 0.01 && (
        <g opacity={bed}>
          {/* colchón */}
          <rect x={80} y={320} width={320} height={70} rx={24} fill="#E8EEF8" />
          <ellipse cx={170} cy={300} rx={44} ry={30} fill={CREAM} />
          <rect x={200} y={282} width={180} height={40} rx={20} fill={AQUA} />
          <Tx x={240} y={450} fs={34} c={GREEN}>colchón ✓ 😴</Tx>
          {/* piedras */}
          <g opacity={prog(v, pi - 0.3, 0.3)}>
            {[500, 580, 680, 760].map((x, i) => <ellipse key={x} cx={x} cy={365 + (i % 2) * 8} rx={34} ry={24} fill="#7D7F84" />)}
            <ellipse cx={560} cy={315} rx={44} ry={30} fill={CREAM} />
            <rect x={590} y={297} width={180} height={40} rx={20} fill={HOT} transform={`rotate(${Math.sin(v * 9) * 4} 680 317)`} />
            <Tx x={640} y={450} fs={34} c={RED}>piedras ✕ 😣</Tx>
          </g>
        </g>
      )}
    </svg>
  );
};

// capas desiguales: la pared se ladea
const Tilt: React.FC<{ v: number }> = ({ v }) => {
  const fi = w("c3", /^fila$/), me = w("c3", /^menos$/), la = w("c3", /^ladear$/);
  const uneven = prog(v, fi - 0.2, 0.6, INOUT);
  const tilt = prog(v, la - 0.4, 1.0, INOUT);
  const rows = 5;
  const els: React.ReactNode[] = [];
  let y = 540;
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? 60 : 0;
    const mThick = lerp(uneven, 14, r % 2 ? 24 : 6);
    const skew = lerp(uneven, 0, r % 2 ? 8 : -8);
    for (let c = 0; c < 3; c++) {
      const x = 220 + off + c * 150;
      els.push(<rect key={`b${r}${c}`} x={x} y={y - 60} width={140} height={60} fill={BRICK} stroke="#7A2E1E" strokeWidth={3} />);
    }
    els.push(<polygon key={`m${r}`} points={`${220 + off},${y - 60} ${660 + off},${y - 60 - skew} ${660 + off},${y - 60 - skew - mThick} ${220 + off},${y - 60 - mThick}`} fill={MORT} />);
    y -= 60 + mThick;
  }
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      <g transform={`rotate(${tilt * 7} 430 560)`}>{els}</g>
      <line x1={430} y1={120} x2={430} y2={560} stroke={CREAM} strokeWidth={3} strokeDasharray="10 8" opacity={tilt} />
      <Tx x={430} y={610} fs={34} c={tilt > 0.3 ? RED : CREAM} o={prog(v, fi - 0.2, 0.3)}>{tilt > 0.3 ? "✕ la pared se ladea" : v > me - 0.1 ? "más… y menos" : "capas distintas"}</Tx>
    </svg>
  );
};

// ladrillo seco chupa el agua de la mezcla
const Thirst: React.FC<{ v: number }> = ({ v }) => {
  const se = w("c4", /^seco$/), ch = w("c4", /^chupa$/), sc = w("c4", /^seca$/), ag = w("c4", /^agarrar$/);
  const suck = prog(v, ch - 0.2, 1.2, INOUT);
  const dry = prog(v, sc - 0.2, 0.5);
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      <g opacity={prog(v, se - 0.2, 0.3)}>
        <rect x={180} y={330} width={500} height={120} fill="#D9A48A" stroke="#7A2E1E" strokeWidth={3} />
        <Tx x={430} y={400} fs={32} c={INK}>ladrillo seco 🥵</Tx>
        <rect x={180} y={290} width={500} height={40} fill={lerp(dry, 0, 1) > 0.5 ? "#C9C9C4" : MORT} />
        <Tx x={430} y={318} fs={26} c={INK}>mezcla</Tx>
        {Array.from({ length: 10 }, (_, i) => {
          const ph = (v * 0.8 + rnd(i)) % 1; const x = 200 + rnd(i + 4) * 460;
          return <ellipse key={i} cx={x} cy={lerp(ph, 300, 430)} rx={8} ry={11} fill={AQUA} opacity={suck * (1 - dry * 0.7) * Math.sin(ph * Math.PI)} />;
        })}
        {dry > 0.01 && <path d="M260 292 L280 330 M420 292 L410 330 M560 292 L585 330" stroke={INK} strokeWidth={5} opacity={dry} />}
      </g>
      <Tx x={430} y={200} fs={36} c={AQUA} o={suck * (1 - dry)}>↓ se chupa el agua</Tx>
      <Tx x={430} y={200} fs={36} c={RED} o={prog(v, ag - 0.2, 0.3)}>✕ la mezcla ya no agarra</Tx>
      <Tx x={430} y={540} fs={32} c={GREEN} o={prog(v, ag + 0.2, 0.4)}>por eso se mojan antes 💧</Tx>
    </svg>
  );
};

// ---------- escenas ----------
const Hook: React.FC<{ v: number }> = ({ v }) => {
  const me = w("hook", /^mezcla$/), pe = w("hook", /^pegamento$/), co = w("hook", /^colchon$/), gr = w("hook", /^grueso$/);
  // capa en el ladrillo recién sacado del marco (src ~9.3)
  const src = srcAt(v);
  const on = src >= 8.9 && src <= 9.9;
  const [x0, y0] = scr(v, [405, 690]), [x1, y1] = scr(v, [655, 1130]);
  return (
    <>
      {on && (
        <Full o={prog(v, me - 0.1, 0.3) * (1 - prog(v, 3.9, 0.2))}>
          <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={18} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="20 12" strokeDashoffset={-v * 40} />
        </Full>
      )}
      <div style={{ ...pill(MORT, INK, 50), ...center(1330), ...pop(v, me - 0.05, pe - 0.1) }}>la mezcla</div>
      <div style={{ ...pill(RED, CREAM, 50), ...center(1330), rotate: "-3deg", ...pop(v, pe - 0.05, co - 0.1) }}>✕ no solo pegamento</div>
      <div style={{ ...pill(YEL, INK, 50), ...center(1330), ...pop(v, co - 0.05, gr - 0.1) }}>es un colchón 🛏</div>
      <div style={{ ...pill(GREEN, INK, 50), ...center(1330), ...pop(v, gr - 0.05, st("c1") - 0.1) }}>siempre del mismo grueso</div>
    </>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => {
  const pe = w("c1", /^perfectos$/);
  return (
    <>
      <div style={{ ...pill(RED, CREAM, 50), ...center(1330), ...pop(v, pe - 0.1, 8.9) }}>no salen perfectos</div>
      <Card o={cardO(v, 9.0, st("c2"))} top={520} h={640}><Points v={v} /></Card>
    </>
  );
};

const C2: React.FC<{ v: number }> = ({ v }) => <Card o={cardO(v, st("c2"), st("c3"))} top={520} h={640}><Fill v={v} /></Card>;

const C3: React.FC<{ v: number }> = ({ v }) => {
  const ma = w("c3", /^marquito$/), mi = w("c3", /^misma$/), de = w("c3", /^dedo$/);
  const [fx0, fy0] = scr(v, [150, 330]), [fx1, fy1] = scr(v, [720, 960]);
  const gauge = prog(v, de - 0.2, 0.4) * (1 - prog(v, 32.8, 0.15));
  return (
    <>
      {v >= 29.2 && v < 32.9 && (
        <Full o={prog(v, 29.3, 0.3) * (1 - prog(v, 32.8, 0.1))}>
          <rect x={fx0} y={fy0} width={fx1 - fx0} height={fy1 - fy0} rx={18} fill="none" stroke={YEL} strokeWidth={8} />
        </Full>
      )}
      <div style={{ ...pill(YEL, INK, 50), ...center(1330), ...pop(v, ma - 0.1, mi - 0.2) }}>marquito de madera</div>
      <div style={{ ...pill(GREEN, INK, 48), ...center(1330), ...pop(v, mi - 0.1, de - 0.2) }}>misma capa a cada ladrillo</div>
      <div style={{ position: "absolute", ...center(1280), opacity: gauge, display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ width: 70, height: 120, borderRadius: "35px 35px 14px 14px", background: "#E8B895", border: `4px solid ${CREAM}` }} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 300, height: 10, background: BRICK }} />
          <div style={{ width: 300, height: 34, background: MORT, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Nunito", fontWeight: 1000, fontSize: 26, color: INK }}>≈ 1 dedo</div>
          <div style={{ width: 300, height: 10, background: BRICK }} />
        </div>
      </div>
      <Card o={cardO(v, 32.9, st("c4"))} top={520} h={660}><Tilt v={v} /></Card>
    </>
  );
};

const C4: React.FC<{ v: number }> = ({ v }) => {
  const mo = w("c4", /^mojan$/);
  return (
    <>
      <div style={{ ...pill(AQUA, INK, 50), ...center(1330), ...pop(v, mo - 0.1, 39.8) }}>💧 se mojan antes</div>
      <Card o={cardO(v, 39.9, st("cierre"))} top={520} h={640}><Thirst v={v} /></Card>
    </>
  );
};

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const pe = w("cierre", /^pega$/), ac = w("cierre", /^acomoda$/), ma = w("cierre", /^manana$/);
  return (
    <div style={{ position: "absolute", ...center(1250), display: "flex", flexDirection: "column", gap: 18, alignItems: "center", ...pop(v, pe - 0.1, ma - 0.1) }}>
      <span style={{ ...pill(MORT, INK, 48), position: "relative" }}>no solo pega…</span>
      <span style={{ ...pill(GREEN, INK, 48), position: "relative", ...pop(v, ac - 0.1) }}>acomoda para cargar parejo ✓</span>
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
      <Img src={staticFile("img/cover.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.06) saturate(1.05)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,.75) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <rect x={355} y={690} width={235} height={435} rx={18} fill="none" stroke={YEL} strokeWidth={10} strokeDasharray="22 12" />
      </svg>
      <div style={{ position: "absolute", left: 120, right: 120, top: 1300, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 100, lineHeight: 1, color: CREAM, letterSpacing: -2, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke" }}>NO ES</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 100, lineHeight: 1, color: INK, background: YEL, borderRadius: 18, padding: "6px 30px 14px", rotate: "-2deg" }}>PEGAMENTO</div>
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
