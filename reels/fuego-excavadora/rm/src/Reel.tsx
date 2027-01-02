import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import KIT from "./kit.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
const INK = "#090B0F", CREAM = "#FFF6E8", RED = "#FF4B4B", YEL = "#FFD23F", AQUA = "#2FD6FF", GREEN = "#3BE38F", HOTC = "#FF8A2B";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;

// ---------- montaje ----------
type Seg = { a: number; b: number; src: number; rate: number; card?: boolean; z?: number };
const SEGS: Seg[] = [
  { a: -COVER, b: 1.2, src: 3.2, rate: 0.35 },
  { a: 1.2, b: 3.1, src: 1.6, rate: 0.35, z: 1.12 },
  { a: 3.1, b: 5.0, src: 4.6, rate: 0.4 },
  { a: 5.0, b: st("c1"), src: 6.0, rate: 0.35, z: 1.25 },
  { a: st("c1"), b: 9.6, src: 9.0, rate: 0.3 },
  { a: 9.6, b: st("c2"), src: 9.9, rate: 0.02, card: true },
  { a: st("c2"), b: 22.1, src: 0.6, rate: 0.02, card: true },
  { a: 22.1, b: st("c3"), src: 0.2, rate: 0.3, z: 1.15 },
  { a: st("c3"), b: 25.3, src: 7.5, rate: 0.35, z: 1.3 },
  { a: 25.3, b: st("c4"), src: 7.9, rate: 0.02, card: true },
  { a: st("c4"), b: 34.2, src: 4.4, rate: 0.35 },
  { a: 34.2, b: st("c5"), src: 10.0, rate: 0.25, z: 1.2 },
  { a: st("c5"), b: 40.6, src: 1.9, rate: 0.3 },
  { a: 40.6, b: st("cierre"), src: 5.5, rate: 0.3, z: 1.15 },
  { a: st("cierre"), b: 48.0, src: 8.0, rate: 0.3 },
  { a: 48.0, b: END + 0.1, src: 2.8, rate: 0.3, z: 1.1 },
];
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];
const isSlow = (s: Seg) => s.rate < 0.75 && !s.card;
const zoomAt = (v: number) => { const s = segAt(v); return isSlow(s) ? (s.z ?? 1) + prog(v, s.a, Math.min(1.6, s.b - s.a), INOUT) * 0.1 : 1; };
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
for (const s of SEGS.slice(1)) fx("whoosh.short", s.a, 0.22);
fx("pop", w("hook", /^fuego$/), 0.35);
fx("tock", w("hook", /^accidente$/), 0.4);
fx("click.confirm", w("hook", /^proposito$/), 0.4);
fx("pop", w("c1", /^oruga$/), 0.35);
fx("snap", w("c1", /^hielo$/), 0.3);
fx("tock", w("c1", /^cemento$/), 0.4);
fx("tock", w("c2", /^mueve$/), 0.4);
fx("snap", w("c2", /^revienta$/), 0.5);
fx("pop", w("c2", /^dolares$/), 0.35);
fx("tock", w("c3", /^raro$/), 0.45);
fx("pop", w("c3", /^miel$/), 0.35);
fx("pop", w("c3", /^refri$/), 0.35);
fx("whoosh.long", w("c4", /^derrite$/) - 0.1, 0.22);
fx("click.confirm", w("c4", /^suelta$/), 0.4);
fx("tock", w("c5", /^arriesgado$/), 0.4);
fx("click.confirm", w("c5", /^calentadores$/), 0.4);
fx("pop", w("cierre", /^descongelando$/), 0.35);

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
const Ico: React.FC<{ n: string; x: number; y: number; h: number; o?: number; s?: number; r?: number }> = ({ n, x, y, h, o = 1, s = 1, r = 0 }) => (
  <Img src={staticFile(`icons/${n}.png`)} style={{ position: "absolute", left: x, top: y, height: h, translate: "-50% -50%", opacity: o, scale: `${s}`, rotate: `${r}deg`, filter: "drop-shadow(0 10px 14px rgba(0,0,0,.5))" }} />
);
const popS = (v: number, a: number) => { const p = prog(v, a - 0.1, 0.45, EXPO); return { o: Math.min(1, p * 2), s: lerp(p, 0.4, 1) }; };

const ICE = "#BFEAFF", STEEL = "#8C95A1", EXC = "#F2B822";
// oruga dibujada: eslabones y rodillos
const Track: React.FC<{ x: number; y: number; wd: number; shift?: number }> = ({ x, y, wd, shift = 0 }) => {
  const n = 12, lw = wd / n;
  return (
    <g>
      <rect x={x} y={y} width={wd} height={110} rx={55} fill="#3A3F46" />
      {Array.from({ length: n + 1 }, (_, i) => { const xx = x + ((i * lw + shift) % (wd + lw)) ; return <rect key={i} x={xx - 4} y={y - 6} width={lw - 8} height={14} rx={3} fill={STEEL} />; })}
      {Array.from({ length: n + 1 }, (_, i) => { const xx = x + ((i * lw - shift + wd * 4) % (wd + lw)); return <rect key={`b${i}`} x={xx - 4} y={y + 102} width={lw - 8} height={14} rx={3} fill={STEEL} />; })}
      {[0.12, 0.35, 0.58, 0.81].map((f) => <circle key={f} cx={x + wd * f + 30} cy={y + 55} r={30} fill="#5A616B" stroke="#1E2228" strokeWidth={5} />)}
    </g>
  );
};

const Frozen: React.FC<{ v: number }> = ({ v }) => {
  const an = w("c1", /^anoche$/), lo = w("c1", /^lodo$/), hi = w("c1", /^hielo$/), ce = w("c1", /^cemento$/);
  const mud = prog(v, lo - 0.2, 0.5), ice = prog(v, hi - 0.2, 0.6, INOUT);
  const sn = popS(v, an);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Ico n="ice-snowflake" x={430} y={130} h={150} o={sn.o} s={sn.s} r={v * 20} />
      <div style={{ position: "absolute", left: 430, top: 215, translate: "-50% 0", fontFamily: "Nunito", fontWeight: 1000, fontSize: 34, color: ICE, opacity: sn.o, whiteSpace: "nowrap" }}>anoche: bajo cero ❄</div>
      <svg width={860} height={640} style={{ position: "absolute" }}>
        <Track x={130} y={300} wd={600} />
        {[0.24, 0.47, 0.7].map((f, i) => <ellipse key={i} cx={130 + 600 * f + 30} cy={365} rx={46} ry={26} fill={lerp(ice, 0, 1) > 0.5 ? ICE : "#6B4A2B"} opacity={mud} style={{ filter: ice > 0.5 ? `drop-shadow(0 0 12px ${ICE})` : undefined }} />)}
        <rect x={120} y={290} width={620} height={135} rx={60} fill={ICE} opacity={ice * 0.35} />
        <text x={430} y={490} fill={ice > 0.5 ? ICE : "#C99A6B"} fontFamily="Nunito" fontWeight={1000} fontSize={36} textAnchor="middle" opacity={mud}>{ice > 0.5 ? "el lodo se volvió hielo ❄" : "lodo adentro…"}</text>
        <rect x={80} y={430} width={700} height={22} fill="#EAF6FF" opacity={ice * 0.8} />
      </svg>
      <div style={{ ...pill(STEEL, INK, 38), left: 430, top: 540, translate: "-50% 0", ...pop(v, ce - 0.1) }}>🔒 pegada como llanta en cemento</div>
    </div>
  );
};

const Stuck: React.FC<{ v: number }> = ({ v }) => {
  const ar = w("c2", /^arrancas$/), ja = w("c2", /^jala$/), mu = w("c2", /^mueve$/), re = w("c2", /^revienta$/);
  const pull = prog(v, ja - 0.2, 0.3) * (1 - prog(v, re, 0.2));
  const shake = pull * Math.sin(v * 40) * 5;
  const crack = prog(v, re - 0.05, 0.3, EXPO);
  return (
    <svg width={860} height={640} style={{ position: "absolute" }}>
      <g transform={`translate(${shake} 0)`} opacity={prog(v, ar - 0.3, 0.3)}>
        <rect x={250} y={150} width={340} height={150} rx={20} fill={EXC} />
        <rect x={420} y={90} width={150} height={90} rx={14} fill="#2E3440" />
        <path d="M250 200 L120 120 L80 250" stroke={EXC} strokeWidth={34} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <Track x={170} y={330} wd={500} />
      </g>
      {pull > 0.01 && [0, 1, 2].map((i) => { const ph = (v * 2 + i / 3) % 1; return <path key={i} d={`M${700 + ph * 80} ${300 + i * 40} l40 0 m-14 -14 l14 14 l-14 14`} stroke={HOTC} strokeWidth={9} fill="none" opacity={pull * (1 - ph)} strokeLinecap="round" />; })}
      <text x={430} y={520} fill={RED} fontFamily="Nunito" fontWeight={1000} fontSize={38} textAnchor="middle" opacity={prog(v, mu - 0.2, 0.3) * (1 - crack)}>✕ la oruga no se mueve</text>
      <path d="M330 340 L360 380 L335 405 L370 445" stroke={CREAM} strokeWidth={9} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - crack} strokeLinecap="round" />
      <text x={430} y={520} fill={RED} fontFamily="Nunito" fontWeight={1000} fontSize={60} textAnchor="middle" opacity={crack} transform={`rotate(-4 430 520)`}>¡CRAC!</text>
    </svg>
  );
};

const Honey: React.FC<{ v: number }> = ({ v }) => {
  const ac = w("c3", /^aceite$/), es = w("c3", /^espeso$/), du = w("c3", /^duro$/);
  const j = popS(v, ac), f = popS(v, es);
  const drip = prog(v, es - 0.2, 4.0);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Ico n="fridge" x={200} y={250} h={260} o={f.o} s={f.s} />
      <Ico n="honey-jar" x={430} y={250} h={190} o={j.o} s={j.s} />
      <svg width={860} height={640} style={{ position: "absolute" }}>
        <g opacity={prog(v, ac - 0.2, 0.3)}>
          <rect x={600} y={90} width={120} height={28} rx={8} fill={STEEL} />
          <text x={660} y={70} fill={CREAM} fontFamily="Nunito" fontWeight={1000} fontSize={28} textAnchor="middle">aceite frío</text>
          <path d={`M640 118 Q660 ${118 + drip * 260} 680 118`} fill="#C98A1B" />
          <ellipse cx={660} cy={118 + drip * 260} rx={16} ry={22} fill="#C98A1B" opacity={drip > 0.02 ? 1 : 0} />
          <text x={660} y={460} fill={YEL} fontFamily="Nunito" fontWeight={1000} fontSize={28} textAnchor="middle" opacity={prog(v, es, 0.3)}>🐌 cae lentooo</text>
        </g>
        <text x={430} y={560} fill={RED} fontFamily="Nunito" fontWeight={1000} fontSize={38} textAnchor="middle" opacity={prog(v, du - 0.2, 0.3)}>todo se mueve duro ⚙</text>
      </svg>
    </div>
  );
};

// ---------- escenas ----------
const Hook: React.FC<{ v: number }> = ({ v }) => {
  const fu = w("hook", /^fuego$/), ac = w("hook", /^accidente$/), pr = w("hook", /^proposito$/);
  return (
    <>
      <div style={{ ...pill(RED, CREAM, 54), ...center(1380), rotate: "-3deg", ...pop(v, fu - 0.05, ac - 0.15) }}>🔥 ¿fuego a una excavadora?</div>
      <div style={{ ...pill(CREAM, INK, 54), ...center(1380), ...pop(v, ac - 0.05, pr - 0.15) }}>✕ no es accidente</div>
      <div style={{ ...pill(YEL, INK, 54), ...center(1380), ...pop(v, pr - 0.05, st("c1") - 0.1) }}>¡es a propósito! 🤔</div>
    </>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => {
  const or = w("c1", /^oruga$/);
  const [x0, y0] = scr(v, [300, 380]), [x1, y1] = scr(v, [1000, 1150]);
  return (
    <>
      {v < 9.6 && (
        <Full o={prog(v, or - 0.15, 0.3) * (1 - prog(v, 9.45, 0.15))}>
          <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={30} fill="none" stroke={YEL} strokeWidth={9} strokeDasharray="22 12" strokeDashoffset={-v * 40} />
        </Full>
      )}
      <div style={{ ...pill(YEL, INK, 52), ...center(1380), ...pop(v, or - 0.05, 9.5) }}>👇 la oruga</div>
      <Card o={cardO(v, 9.6, st("c2"))} top={560} h={640}><Frozen v={v} /></Card>
    </>
  );
};

const C2: React.FC<{ v: number }> = ({ v }) => {
  const ci = w("c2", /^cuesta$/), dl = w("c2", /^dolares$/);
  return (
    <>
      <div style={{ ...pill(CREAM, INK, 46), left: 540, top: 470, translate: "-50% 0", ...pop(v, st("c2"), 22.0) }}>¿y si la arrancas así?</div>
      <Card o={cardO(v, st("c2"), 22.1)} top={560} h={640}><Stuck v={v} /></Card>
      {v > 22.1 && (
        <>
          {Array.from({ length: 9 }, (_, i) => { const t = ci - 0.2 + i * 0.12; const p = prog(v, t, 1.4, IN); return <Ico key={i} n="gold-coin" x={200 + rnd(i) * 680} y={lerp(p, 380, 1500)} h={110} o={prog(v, t, 0.1) * (1 - prog(v, st("c3") - 0.2, 0.2))} r={v * 200 + i * 40} />; })}
          <div style={{ ...pill(YEL, INK, 56), ...center(1380), ...pop(v, dl - 0.1, st("c3") - 0.1) }}>💸 miles de dólares</div>
        </>
      )}
    </>
  );
};

const C3: React.FC<{ v: number }> = ({ v }) => {
  const ra = w("c3", /^raro$/);
  const flash = prog(v, ra - 0.05, 0.08) * (1 - prog(v, ra + 0.05, 0.25));
  return (
    <>
      <AbsoluteFill style={{ background: CREAM, opacity: flash * 0.35 }} />
      <div style={{ ...pill(RED, CREAM, 58), ...center(1380), rotate: "2deg", ...pop(v, ra - 0.05, 25.2) }}>⚠ lo raro…</div>
      <Card o={cardO(v, 25.3, st("c4"))} top={560} h={640}><Honey v={v} /></Card>
    </>
  );
};

const C4: React.FC<{ v: number }> = ({ v }) => {
  const de = w("c4", /^debajo$/), dr = w("c4", /^derrite$/), ca = w("c4", /^calienta$/), su = w("c4", /^suelta$/);
  const melt = prog(v, dr - 0.1, 2.2, INOUT);
  const heat = prog(v, ca - 0.1, 1.2, INOUT);
  return (
    <>
      <div style={{ ...pill(HOTC, INK, 52), ...center(1380), ...pop(v, de - 0.05, dr - 0.1) }}>🔥 justo debajo</div>
      <Full o={prog(v, dr - 0.2, 0.3) * (1 - prog(v, su + 0.6, 0.3))}>
        {[[330, 560], [520, 600], [720, 560]].map(([x, y], i) => <rect key={i} x={x - lerp(melt, 70, 10)} y={y} width={lerp(melt, 140, 20)} height={lerp(melt, 70, 10)} rx={16} fill={ICE} opacity={0.85 * (1 - melt * 0.8)} stroke="#FFFFFF" strokeWidth={4} />)}
        {Array.from({ length: 10 }, (_, i) => { const ph = (v * 0.9 + rnd(i)) % 1; const x = 300 + rnd(i + 3) * 460; return <ellipse key={i} cx={x} cy={lerp(ph, 640, 900)} rx={9} ry={13} fill={AQUA} opacity={melt * Math.sin(ph * Math.PI)} />; })}
      </Full>
      <div style={{ position: "absolute", left: 140, top: 520, width: 44, height: 300, borderRadius: 22, background: "rgba(255,255,255,.2)", border: `4px solid ${CREAM}`, overflow: "hidden", opacity: prog(v, ca - 0.2, 0.3) }}>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${lerp(heat, 10, 90)}%`, background: `linear-gradient(0deg, ${AQUA}, ${HOTC})` }} />
      </div>
      <div style={{ position: "absolute", left: 162, top: 470, translate: "-50% 0", fontFamily: "Nunito", fontWeight: 1000, fontSize: 30, color: CREAM, opacity: prog(v, ca - 0.2, 0.3), whiteSpace: "nowrap" }}>aceite 🌡</div>
      <div style={{ ...pill(AQUA, INK, 50), ...center(1380), ...pop(v, dr - 0.05, su - 0.15) }}>❄ hielo → agua 💦</div>
      <div style={{ ...pill(GREEN, INK, 54), ...center(1380), ...pop(v, su - 0.05, st("c5") - 0.1) }}>✓ ¡se suelta!</div>
    </>
  );
};

const C5: React.FC<{ v: number }> = ({ v }) => {
  const ar = w("c5", /^arriesgado$/), ma = w("c5", /^mangueras$/), ca = w("c5", /^calentadores$/), me = w("c5", /^mejor$/);
  const sg = popS(v, ar);
  return (
    <>
      <Ico n="warning-sign" x={540} y={1040} h={230} o={sg.o * (1 - prog(v, me - 0.3, 0.3))} s={sg.s} />
      <div style={{ ...pill(RED, CREAM, 48), ...center(1380), ...pop(v, ma - 0.05, me - 0.15) }}>⚠ mangueras con diésel arriba</div>
      <div style={{ ...pill(GREEN, INK, 50), ...center(1380), ...pop(v, ca - 0.1, st("cierre") - 0.1) }}>✓ mejor: calentadores</div>
    </>
  );
};

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const qu = w("cierre", /^quemar$/), de = w("cierre", /^descongelando$/), ma = w("cierre", /^manana$/);
  return (
    <div style={{ position: "absolute", ...center(1250), display: "flex", flexDirection: "column", gap: 18, alignItems: "center", ...pop(v, qu - 0.2, ma - 0.1) }}>
      <span style={{ ...pill(RED, CREAM, 50), position: "relative", textDecoration: v > de ? "line-through" : undefined }}>🔥 quemarla</span>
      <span style={{ ...pill(AQUA, INK, 50), position: "relative", ...pop(v, de - 0.05) }}>❄ descongelarla ✓</span>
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

      <div style={{ position: "absolute", left: 120, right: 120, top: 1330, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 100, lineHeight: 1, color: CREAM, letterSpacing: -2, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke" }}>NO ES UN</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 100, lineHeight: 1, color: INK, background: YEL, borderRadius: 18, padding: "6px 30px 14px", rotate: "-2deg" }}>ACCIDENTE 🔥</div>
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

export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Footage />
    <Graphics />
    <Cover />
    <Audio src={staticFile("foley/amb.wav")} volume={0.06} loop />
    <Sequence name="voz" from={Math.round(COVER * FPS)}><Audio src={staticFile("voz.wav")} volume={0.62} /></Sequence>
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, s.vol) * 0.28} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
