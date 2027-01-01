import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import KIT from "./kit.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
const INK = "#090B0F", CREAM = "#FFF6E8", HOT = "#FF6A2B", RED = "#FF4B4B", YEL = "#FFD23F", AQUA = "#2FD6FF", GREEN = "#3BE38F", RUB = "#2B2F36", METAL = "#AEB8C4";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;

// ---------- montaje ----------
type Seg = { a: number; b: number; src: number; rate: number; card?: boolean; audio?: boolean };
const SEGS: Seg[] = [
  { a: -COVER, b: st("c1"), src: 10.6, rate: 0.55 },
  { a: st("c1"), b: 11.0, src: 15.5, rate: 0.5 },
  { a: 11.0, b: st("c2"), src: 13.3, rate: 0.03, card: true },
  { a: st("c2"), b: 21.5, src: 44.0, rate: 0.5 },
  { a: 21.5, b: st("c3"), src: 45.1, rate: 0.03, card: true },
  { a: st("c3"), b: 33.9, src: 12.3, rate: 0.35 },
  { a: 33.9, b: st("c4"), src: 52.8, rate: 0.35 },
  { a: st("c4"), b: st("c5"), src: 54.5, rate: 0.03, card: true },
  { a: st("c5"), b: 49.9, src: 44.5, rate: 0.4 },
  { a: 49.9, b: st("cierre"), src: 88.2, rate: 1, audio: true },
  { a: st("cierre"), b: END + 0.1, src: 100.5, rate: 0.8 },
];
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];
const srcAt = (v: number) => { const s = segAt(v); return s.src + (v - s.a) * s.rate; };
const isSlow = (s: Seg) => s.rate < 0.75 && !s.card;
const zoomAt = (v: number) => { const s = segAt(v); return 1 + (isSlow(s) ? prog(v, s.a, Math.min(1.6, s.b - s.a), INOUT) * 0.1 : 0); };
const ORIG: [number, number] = [540, 900];
const scr = (v: number, p: [number, number]): [number, number] => { const z = zoomAt(v); return [ORIG[0] + (p[0] - ORIG[0]) * z, ORIG[1] + (p[1] - ORIG[1]) * z]; };
// soporte en el carro (marcado a mano)
const MKF: [number, number, number][] = [[10.8, 450, 1000], [11.9, 408, 1025], [13.3, 478, 950], [14.0, 560, 840], [14.6, 660, 700], [16, 660, 700]];
const mount = (src: number): [number, number] => {
  const s = Math.max(MKF[0][0], Math.min(MKF[MKF.length - 1][0], src)); let i = 0; while (i < MKF.length - 2 && MKF[i + 1][0] < s) i++;
  const f = (s - MKF[i][0]) / (MKF[i + 1][0] - MKF[i][0]); return [lerp(f, MKF[i][1], MKF[i + 1][1]), lerp(f, MKF[i][2], MKF[i + 1][2])];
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
for (const s of SEGS.slice(1)) if (!s.audio) fx("whoosh.short", s.a, 0.22);
fx("pop", w("hook", /^hule$/), 0.4);
fx("tock", w("hook", /^rompen$/), 0.45);
fx("pop", w("c1", /^volante$/), 0.35);
fx("pop", w("c1", /^asiento$/), 0.35);
fx("pop", w("c1", /^cafe$/), 0.35);
fx("pop", w("c2", /^hule$/), 0.35);
fx("pop", w("c2", /^liquido$/), 0.35);
fx("pop", w("c2", /^tenis$/), 0.35);
fx("tock", w("c2", /^golpe$/), 0.4);
fx("click.confirm", w("c2", /^pasa$/), 0.35);
fx("snap", w("c3", /^raja$/), 0.45);
fx("tock", w("c3", /^hunde$/), 0.4);
fx("tock", w("c4", /^golpe$/), 0.5);
fx("tock", w("c4", /^reversa$/), 0.45);
fx("click.confirm", w("c5", /^firme$/), 0.4);
fx("pop", w("cierre", /^ti$/), 0.35);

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
const shakeV = (v: number) => { const a = w("c1", /^tiembla$/); return prog(v, a - 0.1, 0.2) * (1 - prog(v, 10.9, 0.1)); };

// ---------- video ----------
const Footage: React.FC = () => {
  const v = useT() - COVER;
  const z = zoomAt(v);
  const lb = Math.max(...SEGS.filter(isSlow).map((g) => prog(v, g.a, 0.35) * (1 - prog(v, g.b - 0.2, 0.2))));
  const sh = shakeV(v); const sx = sh * 7 * Math.sin(v * 120), sy = sh * 6 * Math.cos(v * 97);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: `${ORIG[0]}px ${ORIG[1]}px`, scale: `${z * (1 + sh * 0.01)}`, translate: `${sx}px ${sy}px`, filter: "contrast(1.06) saturate(1.05)" }}>
        {SEGS.map((g, i) => {
          const from = Math.round((g.a + COVER) * FPS), dur = Math.round((g.b + COVER) * FPS) - from;
          return (
            <Sequence key={i} from={from} durationInFrames={dur} name={`src${g.src}x${g.rate}`}>
              <OffthreadVideo src={staticFile("slow.mp4")} trimBefore={Math.round(g.src * FPS)} playbackRate={g.rate} muted
                style={{ width: 1080, height: 1920, objectFit: "cover", filter: g.card ? "blur(16px)" : undefined, scale: g.card ? "1.08" : "1" }} />
              {g.card && <AbsoluteFill style={{ background: "rgba(8,10,14,.5)" }} />}
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 70 * lb, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70 * lb, background: "#000" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.42) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,.18) 26%, rgba(0,0,0,0) 38%)" }} />
    </AbsoluteFill>
  );
};

// ---------- dibujos ----------
// el motor tiembla y la temblorina llega a todo
const Shake: React.FC<{ v: number }> = ({ v }) => {
  const at = w("c1", /^atornillado$/), vo = w("c1", /^volante$/), as = w("c1", /^asiento$/), ca = w("c1", /^cafe$/);
  const j = Math.sin(v * 70) * 6;
  const bolt = prog(v, at - 0.1, 0.4);
  const targets: [number, number, number, string][] = [[640, 170, vo, "volante"], [640, 330, as, "asiento"], [640, 490, ca, "café"]];
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      <g transform={`translate(${j} ${j * 0.6})`}>
        <rect x={80} y={230} width={230} height={170} rx={18} fill="#5A6270" stroke={CREAM} strokeWidth={4} />
        <Tx x={195} y={330} fs={38}>MOTOR</Tx>
      </g>
      <rect x={60} y={420} width={280} height={24} fill={METAL} />
      {bolt > 0.01 && [120, 270].map((x) => <g key={x} opacity={bolt}><line x1={x} y1={395} x2={x} y2={450} stroke={YEL} strokeWidth={10} /><circle cx={x} cy={395} r={11} fill={YEL} /></g>)}
      <Tx x={200} y={500} fs={28} o={bolt} c={YEL}>atornillado directo</Tx>
      {targets.map(([x, y, at2, s], i) => {
        const o = prog(v, at2 - 0.15, 0.3);
        const jj = Math.sin(v * 70 + i) * 5 * o;
        return (
          <g key={i} opacity={o}>
            {[0, 1, 2].map((k) => { const ph = (v * 1.5 + k / 3) % 1; return <path key={k} d={`M${lerp(ph, 330, x - 90)} ${lerp(ph, 320, y) - 24} q14 24 0 48`} stroke={HOT} strokeWidth={6} fill="none" opacity={1 - ph} />; })}
            <g transform={`translate(${jj} 0)`}>
              {i === 0 && <g><circle cx={x} cy={y} r={50} fill="none" stroke={CREAM} strokeWidth={10} /><line x1={x - 50} y1={y} x2={x + 50} y2={y} stroke={CREAM} strokeWidth={8} /><line x1={x} y1={y} x2={x} y2={y + 50} stroke={CREAM} strokeWidth={8} /></g>}
              {i === 1 && <path d={`M${x - 40} ${y + 40} L${x + 40} ${y + 40} L${x + 40} ${y + 10} L${x - 20} ${y + 10} L${x - 30} ${y - 50} L${x - 50} ${y - 50} Z`} fill={CREAM} />}
              {i === 2 && <g><path d={`M${x - 30} ${y - 40} L${x + 30} ${y - 40} L${x + 22} ${y + 35} L${x - 22} ${y + 35} Z`} fill={CREAM} /><ellipse cx={x} cy={y - 30} rx={26} ry={6} fill="#6B3E1E" /></g>}
            </g>
            <Tx x={x + 70} y={y + 12} a="start" fs={34}>{s}</Tx>
          </g>
        );
      })}
    </svg>
  );
};

// corte del soporte y la suela del tenis
const Inside: React.FC<{ v: number }> = ({ v }) => {
  const hu = w("c2", /^hule$/), li = w("c2", /^liquido$/), su = w("c2", /^suela$/), go = w("c2", /^golpe$/), pa = w("c2", /^pasa$/);
  const shoe = prog(v, su - 0.2, 0.5);
  const cut = 1 - shoe;
  const hit = v > go - 0.1 ? Math.max(0, 1 - (v - go) / 0.5) : 0;
  const wave = prog(v, go - 0.1, 0.9);
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      {cut > 0.01 && (
        <g opacity={cut}>
          <rect x={250} y={90} width={360} height={60} rx={10} fill={METAL} />
          <Tx x={430} y={130} fs={28} c={INK}>se atornilla al motor</Tx>
          <path d="M250 150 Q230 300 280 430 L580 430 Q630 300 610 150 Z" fill={RUB} stroke={prog(v, hu - 0.1, 0.3) > 0.5 ? YEL : CREAM} strokeWidth={6} />
          <Tx x={430} y={230} fs={34} c={YEL} o={prog(v, hu - 0.1, 0.3)}>HULE</Tx>
          <ellipse cx={430} cy={330} rx={120} ry={lerp(prog(v, li - 0.1, 0.4), 0, 55)} fill={AQUA} opacity={0.8} />
          <Tx x={430} y={342} fs={30} c={INK} o={prog(v, li - 0.1, 0.3)}>líquido</Tx>
          <rect x={230} y={430} width={400} height={50} rx={8} fill={METAL} />
          <Tx x={430} y={465} fs={28} c={INK}>se atornilla al carro</Tx>
        </g>
      )}
      {shoe > 0.01 && (
        <g opacity={shoe}>
          <path d="M170 300 Q180 180 330 190 L470 200 Q560 210 640 280 Q700 330 690 360 L170 360 Z" fill="#E8E8E8" />
          <rect x={160} y={360} width={545} height={lerp(hit, 60, 38)} rx={20} fill={RUB} stroke={YEL} strokeWidth={5} />
          <Tx x={430} y={398} fs={30} c={YEL}>suela</Tx>
          <line x1={120} y1={510} x2={760} y2={510} stroke={METAL} strokeWidth={10} />
          {[0, 1, 2].map((k) => { const y = lerp(wave, 120, 350) + k * 30; return <path key={k} d={`M330 ${y} q100 -20 200 0`} stroke={HOT} strokeWidth={8} fill="none" opacity={(1 - wave) * (wave > 0 ? 1 : 0)} />; })}
          <Tx x={430} y={80} fs={34} c={HOT} o={prog(v, go - 0.1, 0.3)}>↓ golpe</Tx>
          <Tx x={430} y={580} fs={36} c={GREEN} o={prog(v, pa - 0.15, 0.3)}>✓ no pasa al piso</Tx>
        </g>
      )}
    </svg>
  );
};

// semáforo: vibra / golpe al arrancar
const Car: React.FC<{ v: number }> = ({ v }) => {
  const vi = w("c4", /^vibran$/), se = w("c4", /^semaforo$/), go = w("c4", /^golpe$/), ar = w("c4", /^arrancas$/), re = w("c4", /^reversa$/), mo = w("c4", /^moviendose$/);
  const vib = prog(v, vi - 0.1, 0.3) * (1 - prog(v, go - 0.2, 0.2));
  const j = vib * Math.sin(v * 80) * 6;
  const bumps = [go, re].map((t) => (v > t - 0.05 ? Math.max(0, 1 - (v - t) / 0.35) : 0));
  const bump = Math.max(...bumps);
  const lurch = prog(v, mo - 0.2, 0.4);
  const ex = lurch * Math.sin(v * 6) * 18;
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      {/* semáforo */}
      <g opacity={prog(v, se - 0.2, 0.3)}>
        <rect x={700} y={80} width={80} height={220} rx={16} fill="#20242B" stroke={CREAM} strokeWidth={3} />
        <circle cx={740} cy={125} r={26} fill={RED} style={{ filter: `drop-shadow(0 0 14px ${RED})` }} /><circle cx={740} cy={190} r={26} fill="#3A3A20" /><circle cx={740} cy={255} r={26} fill="#1E3A26" />
        <rect x={732} y={300} width={16} height={200} fill="#20242B" />
      </g>
      <g transform={`translate(${j + bump * 14} ${-bump * 18 + Math.abs(j) * 0.3})`}>
        <path d="M110 420 L150 330 Q170 300 220 300 L420 300 Q470 300 500 340 L580 360 Q620 370 620 420 Z" fill="#3E7BD6" stroke={CREAM} strokeWidth={4} />
        <rect x={150} y={330} width={120} height={40} rx={6} fill="#9CC8FF" opacity={0.6} />
        <rect x={290} y={330} width={120} height={40} rx={6} fill="#9CC8FF" opacity={0.6} />
        {/* motor dentro */}
        <rect x={470 + ex} y={360} width={90} height={50} rx={8} fill={lurch > 0.3 ? HOT : "#5A6270"} stroke={CREAM} strokeWidth={3} />
      </g>
      <circle cx={200} cy={430} r={42} fill={RUB} stroke={CREAM} strokeWidth={5} />
      <circle cx={520} cy={430} r={42} fill={RUB} stroke={CREAM} strokeWidth={5} />
      <line x1={60} y1={474} x2={800} y2={474} stroke={METAL} strokeWidth={6} />
      {vib > 0.01 && [0, 1, 2].map((k) => <path key={k} d={`M${120 - k * 22} ${330 + k * 30} q-14 14 0 28`} stroke={YEL} strokeWidth={6} fill="none" opacity={vib} />)}
      {bump > 0.01 && <Tx x={360} y={250} fs={64} c={RED} o={bump}>¡PUM!</Tx>}
      <Tx x={430} y={560} fs={34} o={prog(v, ar - 0.15, 0.3) * (1 - prog(v, mo - 0.3, 0.2))}>al arrancar o meter reversa</Tx>
      <Tx x={430} y={560} fs={34} c={HOT} o={lurch}>el motor se mueve de más</Tx>
    </svg>
  );
};

// ---------- escenas ----------
const Hook: React.FC<{ v: number }> = ({ v }) => {
  const mo = w("hook", /^motor$/), pe = w("hook", /^pegado$/), hu = w("hook", /^hule$/), es = w("hook", /^este$/), ro = w("hook", /^rompen$/), si = w("hook", /^sientes$/);
  const [mx, my] = scr(v, mount(srcAt(v)));
  return (
    <>
      <div style={{ ...pill(RED, CREAM, 50), ...center(1320), rotate: "-3deg", ...pop(v, pe - 0.1, hu - 0.2) }}>✕ no va pegado</div>
      <div style={{ ...pill(YEL, INK, 50), ...center(1320), ...pop(v, hu - 0.1, ro - 0.2) }}>taco de hule = soporte</div>
      <div style={{ ...pill(RED, CREAM, 50), ...center(1320), ...pop(v, ro - 0.1, st("c1") - 0.1) }}>{v > si - 0.1 ? "se siente en todo el carro" : "cuando se rompe…"}</div>
      <Full o={prog(v, es - 0.5, 0.4) * (1 - prog(v, st("c1") - 0.2, 0.2))}>
        <circle cx={mx} cy={my} r={170} fill="none" stroke={YEL} strokeWidth={9} strokeDasharray="22 12" strokeDashoffset={-v * 40} style={{ filter: `drop-shadow(0 0 10px ${YEL})` }} />
      </Full>
      <div style={{ ...pill("rgba(9,11,15,.8)", CREAM, 40), ...center(560), border: `3px solid ${CREAM}`, ...pop(v, mo - 0.1, pe - 0.2) }}>🚗 motor</div>
    </>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => {
  const ti = w("c1", /^tiembla$/);
  return (
    <>
      <div style={{ ...pill(HOT, INK, 50), ...center(1320), ...pop(v, ti - 0.1, 10.9) }}>〰 tiembla siempre</div>
      <Card o={cardO(v, 11.0, st("c2"))} top={520} h={640}><Shake v={v} /></Card>
    </>
  );
};

const C2: React.FC<{ v: number }> = ({ v }) => {
  const so = w("c2", /^soportes$/);
  return (
    <>
      <div style={{ ...pill(YEL, INK, 50), ...center(1320), ...pop(v, so - 0.15, 21.4) }}>los soportes</div>
      <Card o={cardO(v, 21.5, st("c3"))} top={520} h={640}><Inside v={v} /></Card>
    </>
  );
};

const C3: React.FC<{ v: number }> = ({ v }) => {
  const an = w("c3", /^anos$/), ra = w("c3", /^raja$/), li = w("c3", /^liga$/), de = w("c3", /^dedo$/), hu = w("c3", /^hunde$/), ag = w("c3", /^aguanta$/);
  const [cx, cy] = scr(v, [450, 905]);
  const crack = prog(v, ra - 0.1, 0.4, EXPO) * (1 - prog(v, 33.8, 0.1));
  const press = v >= 33.9 ? prog(v, de - 0.2, 0.3) * (1 - prog(v, st("c4") - 0.2, 0.2)) : 0;
  return (
    <>
      <div style={{ ...pill(CREAM, INK, 46), ...center(560), ...pop(v, an - 0.1, ra - 0.2) }}>⏳ con los años…</div>
      <div style={{ ...pill(RED, CREAM, 48), ...center(560), rotate: "-2deg", ...pop(v, ra - 0.05, 33.8) }}>{v > li - 0.1 ? "se raja como liga vieja" : "se raja"}</div>
      {crack > 0.01 && (
        <Full o={crack}>
          <circle cx={cx} cy={cy} r={150} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="16 12" />
          <path d={`M${cx - 60} ${cy - 40} L${cx - 25} ${cy - 5} L${cx - 45} ${cy + 30} L${cx - 10} ${cy + 70}`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - crack} />
        </Full>
      )}
      {press > 0.01 && (
        <Full o={press}>
          <circle cx={600} cy={800} r={230} fill="none" stroke={RED} strokeWidth={8} />
          <path d={`M860 560 L860 ${lerp(prog(v, hu - 0.3, 0.6), 640, 760)} M835 ${lerp(prog(v, hu - 0.3, 0.6), 615, 735)} L860 ${lerp(prog(v, hu - 0.3, 0.6), 645, 765)} L885 ${lerp(prog(v, hu - 0.3, 0.6), 615, 735)}`} stroke={RED} strokeWidth={10} fill="none" strokeLinecap="round" />
        </Full>
      )}
      <div style={{ ...pill(RED, CREAM, 50), ...center(1320), ...pop(v, hu - 0.1, ag - 0.2) }}>👆 se hunde</div>
      <div style={{ ...pill(RED, CREAM, 50), ...center(1320), rotate: "2deg", ...pop(v, ag - 0.1, st("c4") - 0.1) }}>✕ ya no aguanta</div>
    </>
  );
};

const C4: React.FC<{ v: number }> = ({ v }) => <Card o={cardO(v, st("c4"), st("c5"))} top={520} h={640}><Car v={v} /></Card>;

const C5: React.FC<{ v: number }> = ({ v }) => {
  const nu = w("c5", /^nuevo$/), fi = w("c5", /^firme$/), ju = w("c5", /^juego$/), at = w("c5", /^atornilla$/), se = w("c5", /^sentado$/);
  return (
    <>
      <div style={{ ...pill(GREEN, INK, 50), ...center(1320), ...pop(v, nu - 0.1, fi - 0.2) }}>✓ el nuevo: hule completo</div>
      <div style={{ ...pill(GREEN, INK, 50), ...center(1320), ...pop(v, fi - 0.1, 49.8) }}>{v > ju - 0.1 ? "firme, pero con juego" : "firme"}</div>
      <div style={{ ...pill(YEL, INK, 48), ...center(1320), ...pop(v, at - 0.1, se - 0.2) }}>🔧 mismo lugar</div>
      <div style={{ ...pill(GREEN, INK, 50), ...center(1320), ...pop(v, se - 0.1, st("cierre") - 0.1) }}>motor bien sentado ✓</div>
    </>
  );
};

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const ta = w("cierre", /^taco$/), ti = w("cierre", /^ti$/), ma = w("cierre", /^manana$/);
  return (
    <div style={{ position: "absolute", ...center(1250), display: "flex", flexDirection: "column", gap: 18, alignItems: "center", ...pop(v, ta - 0.1, ma - 0.1) }}>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <span style={{ ...pill("#5A6270", CREAM, 46), position: "relative" }}>motor</span>
        <span style={{ ...pill(YEL, INK, 46), position: "relative" }}>hule</span>
        <span style={{ ...pill(CREAM, INK, 46), position: "relative", ...pop(v, ti - 0.1) }}>tú 🙂</span>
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
  const [mx, my] = mount(11.5);
  return (
    <AbsoluteFill style={{ opacity: o, background: INK }}>
      <Img src={staticFile("img/cover.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.06) saturate(1.05)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.8) 0%, rgba(0,0,0,.3) 28%, rgba(0,0,0,0) 40%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <circle cx={mx} cy={my} r={180} fill="none" stroke={YEL} strokeWidth={10} strokeDasharray="24 12" />
      </svg>
      <div style={{ position: "absolute", left: 120, right: 120, top: 300, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 96, lineHeight: 1, color: CREAM, letterSpacing: -2, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke" }}>TU MOTOR</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 96, lineHeight: 1, color: INK, background: YEL, borderRadius: 18, padding: "6px 30px 14px", rotate: "-2deg" }}>NO VA PEGADO</div>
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
      {v >= st("c4") && v < st("c5") && <C4 v={v} />}
      {v >= st("c5") && v < st("cierre") && <C5 v={v} />}
      {v >= st("cierre") && <Cierre v={v} />}
      <Captions v={v} />
    </AbsoluteFill>
  );
};

const AF = Math.round((49.9 + COVER) * FPS), AD = Math.round((st("cierre") + COVER) * FPS) - AF;
export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Footage />
    <Graphics />
    <Cover />
    <Sequence name="voz" from={Math.round(COVER * FPS)}><Audio src={staticFile("voz.wav")} volume={0.62} /></Sequence>
    <Sequence name="audio-real" from={AF} durationInFrames={AD}>
      <Audio src={staticFile("foley/apriete.wav")} trimBefore={Math.round(0.2 * FPS)} volume={(f) => 0.15 * Math.min(1, f / 8, (AD - f) / 8)} />
    </Sequence>
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, s.vol) * 0.28} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
