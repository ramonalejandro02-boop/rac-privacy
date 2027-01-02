import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import KIT from "./kit.json";
import { COVER, EXPO, IN, INOUT, S, SCENES, TOTAL_VOICE, W, lerp, norm, prog, useT } from "./lib";

loadFont({ family: "Nunito", url: staticFile("fonts/Nunito.ttf"), weight: "200 1000" });
loadFont({ family: "JetBrains Mono", url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800" });

const FPS = 30;
const INK = "#090B0F", CREAM = "#FFF6E8", RED = "#FF4B4B", YEL = "#FFD23F", AQUA = "#2FD6FF", GREEN = "#3BE38F";
const w = (sid: string, rx: RegExp, nth = 0) => S[sid].start + W(sid, rx, nth);
const st = (sid: string) => S[sid].start;
const END = TOTAL_VOICE;

// ---------- montaje ----------
type Seg = { a: number; b: number; src: number; rate: number; card?: boolean };
const SEGS: Seg[] = [
  { a: -COVER, b: 3.2, src: 5.0, rate: 0.35 },
  { a: 3.2, b: 6.3, src: 6.24, rate: 0.3 },
  { a: 6.3, b: st("c1"), src: 6.5, rate: 0.02, card: true },
  { a: st("c1"), b: st("c2"), src: 0.3, rate: 0.02, card: true },
  { a: st("c2"), b: 23.7, src: 0.2, rate: 0.3 },
  { a: 23.7, b: st("c3"), src: 1.6, rate: 0.02, card: true },
  { a: st("c3"), b: 30.3, src: 2.7, rate: 0.45 },
  { a: 30.3, b: 32.2, src: 1.55, rate: 0.35 },
  { a: 32.2, b: st("c4"), src: 2.2, rate: 0.02, card: true },
  { a: st("c4"), b: 42.3, src: 7.4, rate: 0.42 },
  { a: 42.3, b: st("c5"), src: 11.0, rate: 0.35 },
  { a: st("c5"), b: st("cierre"), src: 12.8, rate: 0.02, card: true },
  { a: st("cierre"), b: END + 0.1, src: 5.6, rate: 0.18 },
];
const segAt = (v: number) => SEGS.find((s) => v >= s.a && v < s.b) ?? SEGS[SEGS.length - 1];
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
// cortes reales de la navaja, la cinta y la bolsa, en su cuadro de la cámara lenta
const REAL = [0.45, 1.18, 1.33, 1.62, 1.78, 1.97, 3.15, 4.89, 8.65, 9.69, 11.62];
for (const s of SEGS) if (!s.card) for (const t of REAL) { const v = s.a + (t - s.src) / s.rate; if (v >= s.a && v < s.b) SFX.push({ at: COVER + v - 0.03, file: `foley/t${t.toFixed(2)}.wav`, vol: 0.45, d: 0.35 }); }
for (const s of SEGS.slice(1)) fx("whoosh.short", s.a, 0.22);
fx("pop", w("hook", /^manzanas$/), 0.35);
fx("pop", w("hook", /^aguacates$/), 0.35);
fx("pop", w("hook", /^naranjas$/), 0.35);
fx("pop", w("c1", /^semilla$/), 0.35);
fx("tock", w("c1", /^agria$/), 0.4);
fx("click.confirm", w("c2", /^igualita$/), 0.4);
fx("pop", w("c3", /^capita$/), 0.35);
fx("whoosh.long", w("c3", /^corre$/) - 0.1, 0.22);
fx("click.confirm", w("c3", /^pegada$/), 0.4);
fx("pop", w("c4", /^bolsita$/), 0.35);
fx("snap", w("c5", /^sana$/), 0.3);
fx("pop", w("c5", /^hojas$/), 0.35);
fx("pop", w("cierre", /^fruta$/), 0.35);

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
const LEAF = "#5BCB5A", BARK = "#7A5A3C", WOOD = "#E9D8A6", CAMB = "#3BE38F";
const Ico: React.FC<{ n: string; x: number; y: number; h: number; o?: number; s?: number; r?: number }> = ({ n, x, y, h, o = 1, s = 1, r = 0 }) => (
  <Img src={staticFile(`icons/${n}.png`)} style={{ position: "absolute", left: x, top: y, height: h, translate: "-50% -50%", opacity: o, scale: `${s}`, rotate: `${r}deg`, filter: "drop-shadow(0 10px 14px rgba(0,0,0,.5))" }} />
);
const popS = (v: number, a: number) => { const p = prog(v, a - 0.1, 0.45, EXPO); return { o: Math.min(1, p * 2), s: lerp(p, 0.4, 1) }; };

const Fruits: React.FC<{ v: number }> = ({ v }) => {
  const ma = w("hook", /^manzanas$/), ag = w("hook", /^aguacates$/), na = w("hook", /^naranjas$/);
  const it: [string, number, number, string][] = [["apple-2", 190, Math.min(ma, w("hook", /^nacen$/)), "manzana"], ["avocado-2", 430, ag, "aguacate"], ["orange-2", 670, na, "naranja"]];
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {it.map(([n, x, t, l]) => { const p = popS(v, t); const bob = Math.sin(v * 2.4 + x) * 6; return (
        <React.Fragment key={n}>
          <Ico n={n} x={x} y={250 + bob} h={200} o={p.o} s={p.s} />
          <div style={{ position: "absolute", left: x, top: 380, translate: "-50% 0", fontFamily: "Nunito", fontWeight: 1000, fontSize: 34, color: CREAM, opacity: p.o }}>{l}</div>
        </React.Fragment>
      ); })}
      <div style={{ position: "absolute", left: 430, top: 470, translate: "-50% 0", fontFamily: "Nunito", fontWeight: 1000, fontSize: 38, color: GREEN, whiteSpace: "nowrap", opacity: prog(v, na + 0.3, 0.4) }}>🌿 casi todas, de árbol injertado</div>
    </div>
  );
};

const Seed: React.FC<{ v: number }> = ({ v }) => {
  const se = w("c1", /^semilla$/), na = w("c1", /^nace$/), ig = w("c1", /^igual$/), ch = w("c1", /^chica$/), ag = w("c1", /^agria$/), an = w("c1", /^anos$/);
  const grow = prog(v, na - 0.2, 1.0, INOUT);
  const yrs = Math.floor(lerp(prog(v, an - 0.2, 1.2), 0, 7));
  const sour = popS(v, ch);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* fruta buena */}
      <Ico n="apple-2" x={170} y={200} h={150} o={popS(v, se - 0.3).o} s={popS(v, se - 0.3).s} />
      <div style={{ position: "absolute", left: 170, top: 290, translate: "-50% 0", fontFamily: "Nunito", fontWeight: 1000, fontSize: 30, color: GREEN, whiteSpace: "nowrap", opacity: popS(v, se - 0.3).o }}>fruta buena</div>
      <svg width={860} height={640} style={{ position: "absolute" }}>
        <g opacity={prog(v, se, 0.3)}>
          <line x1={250} y1={200} x2={330} y2={200} stroke={CREAM} strokeWidth={6} /><path d="M318 188 L334 200 L318 212" stroke={CREAM} strokeWidth={6} fill="none" />
          <ellipse cx={400} cy={200} rx={22} ry={30} fill="#8A5A2B" stroke="#4A2E12" strokeWidth={4} />
          <text x={400} y={275} fill={CREAM} fontFamily="Nunito" fontWeight={1000} fontSize={28} textAnchor="middle">semilla</text>
        </g>
        <g opacity={prog(v, na - 0.3, 0.3)}>
          <line x1={450} y1={200} x2={520} y2={200} stroke={CREAM} strokeWidth={6} /><path d="M508 188 L524 200 L508 212" stroke={CREAM} strokeWidth={6} fill="none" />
        </g>
        <text x={430} y={600} fill={RED} fontFamily="Nunito" fontWeight={1000} fontSize={36} textAnchor="middle" opacity={prog(v, ig - 0.2, 0.3)}>✕ no sale igual</text>
      </svg>
      <Ico n="apple-tree" x={660} y={lerp(grow, 330, 230)} h={lerp(grow, 40, 300)} o={grow} />
      <Ico n="green-apple" x={600} y={470} h={90} o={sour.o} s={sour.s} r={Math.sin(v * 8) * 5 * prog(v, ag, 0.2)} />
      <div style={{ position: "absolute", left: 600, top: 520, translate: "-50% 0", fontFamily: "Nunito", fontWeight: 1000, fontSize: 28, color: YEL, whiteSpace: "nowrap", opacity: prog(v, ag - 0.2, 0.3) }}>chica y agria 😖</div>
      <div style={{ ...pill(YEL, INK, 38), left: 160, top: 420, translate: "-50% 0", opacity: prog(v, an - 0.2, 0.3) }}>⏳ {yrs} años…</div>
    </div>
  );
};

const Graft: React.FC<{ v: number }> = ({ v }) => {
  const ra = w("c2", /^raices$/), fr = w("c2", /^fruta$/), ig = w("c2", /^igualita$/);
  const top = prog(v, 23.75, 0.6, EXPO), root = prog(v, ra - 0.2, 0.4), fru = prog(v, fr - 0.2, 0.4);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={860} height={660} style={{ position: "absolute" }}>
        {/* tronco fuerte con raíces */}
        <rect x={395} y={330} width={70} height={210} rx={10} fill={BARK} />
        {[-1, 1].map((d) => <path key={d} d={`M430 530 Q${430 + d * 60} 560 ${430 + d * 140} 600`} stroke={BARK} strokeWidth={16} fill="none" strokeLinecap="round" />)}
        <path d="M430 540 L430 610" stroke={BARK} strokeWidth={14} strokeLinecap="round" />
        <rect x={250} y={515} width={360} height={100} rx={20} fill={root > 0.01 ? "rgba(59,227,143,.12)" : "none"} stroke={GREEN} strokeWidth={4} strokeDasharray="12 8" opacity={root} />
        <text x={430} y={652} fill={GREEN} fontFamily="Nunito" fontWeight={1000} fontSize={32} textAnchor="middle" opacity={root}>raíces del fuerte 💪</text>
        <line x1={380} y1={332} x2={480} y2={332} stroke={YEL} strokeWidth={6} strokeDasharray="10 6" opacity={top} />
        <text x={200} y={340} fill={YEL} fontFamily="Nunito" fontWeight={1000} fontSize={28} textAnchor="middle" opacity={top}>unión ✂</text>
      </svg>
      {/* copa del árbol bueno encima */}
      <div style={{ position: "absolute", left: 430, top: lerp(top, 60, 180), translate: "-50% -50%", width: 330, height: 330, overflow: "hidden", opacity: top }}>
        <Img src={staticFile("icons/apple-tree.png")} style={{ position: "absolute", left: 165 - 102, top: -10, height: 524 * 0.66, filter: "drop-shadow(0 10px 14px rgba(0,0,0,.5))" }} />
      </div>
      <div style={{ ...pill(RED, CREAM, 34), left: 660, top: 120, translate: "-50% 0", opacity: fru }}>🍎 fruta del bueno</div>
      <div style={{ ...pill(GREEN, INK, 34), left: 660, top: 200, translate: "-50% 0", ...pop(v, ig - 0.05) }}>✓ igualita</div>
    </div>
  );
};

const Layer: React.FC<{ v: number }> = ({ v }) => {
  const ca = w("c3", /^capita$/), co = w("c3", /^corre$/), pe = w("c3", /^pegada$/), ds = w("c3", /^dos$/);
  const glow = prog(v, ca - 0.2, 0.4);
  const flow = prog(v, co - 0.2, 0.4);
  const join = prog(v, ds - 0.2, 0.6, INOUT);
  const gap = lerp(join, 30, 0);
  const strip = (x: number, y1: number, y2: number) => <rect x={x} y={y1} width={12} height={y2 - y1} fill={CAMB} opacity={0.35 + glow * 0.65} style={{ filter: glow > 0.5 ? `drop-shadow(0 0 10px ${CAMB})` : undefined }} />;
  const drops = (x: number) => Array.from({ length: 6 }, (_, i) => { const ph = (v * 0.6 + i / 6) % 1; return <ellipse key={`${x}${i}`} cx={x + 6} cy={lerp(ph, 600, 90)} rx={9} ry={12} fill={AQUA} opacity={flow * Math.sin(ph * Math.PI) * (ph > 0.55 && join < 0.9 ? 0.15 : 1)} />; });
  return (
    <svg width={860} height={660} style={{ position: "absolute" }}>
      {/* palo de abajo (tronco) */}
      <g>
        <rect x={300} y={360} width={260} height={260} fill={WOOD} />
        <rect x={300} y={360} width={16} height={260} fill={BARK} /><rect x={544} y={360} width={16} height={260} fill={BARK} />
        {strip(316, 360, 620)}{strip(532, 360, 620)}
      </g>
      {/* ramita de arriba */}
      <g transform={`translate(0 ${-gap})`}>
        <rect x={300} y={70} width={260} height={290} fill={WOOD} />
        <rect x={300} y={70} width={16} height={290} fill={BARK} /><rect x={544} y={70} width={16} height={290} fill={BARK} />
        {strip(316, 70, 360)}{strip(532, 70, 360)}
      </g>
      {drops(316)}{drops(532)}
      <text x={170} y={230} fill={CREAM} fontFamily="Nunito" fontWeight={1000} fontSize={30} textAnchor="middle" opacity={prog(v, 32.3, 0.3)}>cáscara</text>
      <text x={630} y={210} fill={CAMB} fontFamily="Nunito" fontWeight={1000} fontSize={30} textAnchor="start" opacity={glow}>capita</text><text x={630} y={244} fill={CAMB} fontFamily="Nunito" fontWeight={1000} fontSize={30} textAnchor="start" opacity={glow}>verde</text>
      <path d="M622 222 L548 222" stroke={CAMB} strokeWidth={5} opacity={glow} />
      <text x={690} y={470} fill={AQUA} fontFamily="Nunito" fontWeight={1000} fontSize={30} textAnchor="middle" opacity={flow}>↑ agua</text>
      <text x={430} y={650} fill={join > 0.9 ? GREEN : CREAM} fontFamily="Nunito" fontWeight={1000} fontSize={34} textAnchor="middle" opacity={prog(v, ds - 0.2, 0.3)}>{join > 0.9 || v > pe - 0.1 ? "✓ pegadas, el agua pasa" : "tienen que tocarse…"}</text>
    </svg>
  );
};

const Heal: React.FC<{ v: number }> = ({ v }) => {
  const hu = w("c5", /^hueso$/), sa = w("c5", /^sana$/), ra = w("c5", /^ramita$/), ho = w("c5", /^hojas$/);
  const bone = popS(v, Math.min(hu, st("c5") + 0.3));
  const heal = prog(v, sa - 0.1, 0.6, INOUT);
  const leaves = prog(v, ho - 0.3, 0.9, EXPO);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Ico n="bone" x={220} y={280} h={120} o={bone.o} s={bone.s} r={-20} />
      <svg width={860} height={640} style={{ position: "absolute" }}>
        <path d="M205 230 L225 262 L210 290 L232 330" stroke={RED} strokeWidth={7} fill="none" opacity={bone.o * (1 - heal)} strokeLinecap="round" />
        <text x={220} y={450} fill={heal > 0.5 ? GREEN : CREAM} fontFamily="Nunito" fontWeight={1000} fontSize={32} textAnchor="middle" opacity={bone.o}>{heal > 0.5 ? "✓ sana" : "hueso roto"}</text>
        {/* ramita que brota */}
        <g opacity={prog(v, ra - 0.3, 0.3)}>
          <rect x={600} y={200} width={30} height={330} rx={8} fill={LEAF} />
          <rect x={596} y={440} width={38} height={24} fill={CREAM} opacity={0.8} />
          {[[615, 210, -35], [615, 250, 35], [615, 300, -40], [615, 345, 40]].map(([x, y, r], i) => {
            const q = prog(v, ho - 0.3 + i * 0.15, 0.6, EXPO);
            return <ellipse key={i} cx={x} cy={y} rx={lerp(q, 0, 46)} ry={lerp(q, 0, 20)} fill={LEAF} stroke="#2E8B3E" strokeWidth={3} transform={`rotate(${r} ${x} ${y}) translate(${r > 0 ? 40 : -40} 0)`} />;
          })}
          <text x={615} y={590} fill={GREEN} fontFamily="Nunito" fontWeight={1000} fontSize={32} textAnchor="middle" opacity={leaves}>hojas nuevas 🌱</text>
        </g>
      </svg>
    </div>
  );
};

// ---------- escenas ----------
const Hook: React.FC<{ v: number }> = ({ v }) => {
  const ra = w("hook", /^ramita$/), ot = w("hook", /^otro$/);
  const [cx, cy] = scr(v, [668, 640]);
  const z = zoomAt(v);
  return (
    <>
      {v < 6.2 && (
        <Full o={prog(v, ra - 0.1, 0.3) * (1 - prog(v, 6.0, 0.2))}>
          <ellipse cx={cx} cy={cy} rx={120 * z} ry={560 * z} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="20 12" strokeDashoffset={-v * 40} />
        </Full>
      )}
      <div style={{ ...pill(YEL, INK, 50), ...center(1400), ...pop(v, ra - 0.05, ot - 0.1) }}>🌿 no es de este árbol</div>
      <div style={{ ...pill(GREEN, INK, 50), ...center(1400), ...pop(v, ot - 0.05, 6.2) }}>metida en otro</div>
      <Card o={cardO(v, 6.3, st("c1"))} top={560} h={560}><Fruits v={v} /></Card>
    </>
  );
};

const C1: React.FC<{ v: number }> = ({ v }) => <Card o={cardO(v, st("c1"), st("c2"))} top={560} h={640}><Seed v={v} /></Card>;

const C2: React.FC<{ v: number }> = ({ v }) => {
  const inj = w("c2", /^injerto$/), bu = w("c2", /^bueno$/), fu = w("c2", /^fuerte$/);
  return (
    <>
      <div style={{ ...pill(YEL, INK, 50), ...center(1400), ...pop(v, inj - 0.05, bu - 0.1) }}>el injerto ✂</div>
      <div style={{ ...pill(RED, CREAM, 46), ...center(1400), ...pop(v, bu - 0.05, fu - 0.1) }}>🍎 ramita del árbol bueno</div>
      <div style={{ ...pill(GREEN, INK, 46), ...center(1400), ...pop(v, fu - 0.05, 23.6) }}>💪 sobre un árbol fuerte</div>
      <Card o={cardO(v, 23.7, st("c3"))} top={560} h={660}><Graft v={v} /></Card>
    </>
  );
};

const C3: React.FC<{ v: number }> = ({ v }) => {
  const pu = w("c3", /^punta$/), ab = w("c3", /^abren$/);
  return (
    <>
      <div style={{ ...pill(YEL, INK, 50), ...center(1400), ...pop(v, pu - 0.05, 30.2) }}>✏ punta como lápiz</div>
      <div style={{ ...pill(GREEN, INK, 50), ...center(1400), ...pop(v, ab - 0.05, 32.1) }}>abren el tronco</div>
      <Card o={cardO(v, 32.2, st("c4"))} top={560} h={660}><Layer v={v} /></Card>
    </>
  );
};

const C4: React.FC<{ v: number }> = ({ v }) => {
  const am = w("c4", /^amarran$/), mu = w("c4", /^mueva$/), bo = w("c4", /^bolsita$/), inv = w("c4", /^invernadero$/), hu = w("c4", /^humedad$/);
  return (
    <>
      <div style={{ ...pill(YEL, INK, 50), ...center(1400), ...pop(v, am - 0.05, mu + 0.6) }}>amarrada: no se mueve</div>
      <div style={{ ...pill(AQUA, INK, 50), ...center(1400), ...pop(v, bo - 0.05, inv - 0.1) }}>una bolsita</div>
      <div style={{ ...pill(GREEN, INK, 48), ...center(1400), ...pop(v, inv - 0.05, st("c5") - 0.1) }}>🏠 invernadero chiquito</div>
      {v > hu - 0.3 && (
        <Full o={prog(v, hu - 0.3, 0.4) * (1 - prog(v, st("c5") - 0.2, 0.2))}>
          {Array.from({ length: 14 }, (_, i) => { const ph = (v * 0.35 + rnd(i)) % 1; const x = 540 + (rnd(i + 9) - 0.5) * 300; return <ellipse key={i} cx={x} cy={lerp(ph, 500, 1100)} rx={9} ry={12} fill={AQUA} opacity={0.75 * Math.sin(ph * Math.PI)} />; })}
        </Full>
      )}
    </>
  );
};

const C5: React.FC<{ v: number }> = ({ v }) => {
  const se = w("c5", /^semanas$/);
  return (
    <>
      <div style={{ ...pill(YEL, INK, 46), left: 540, top: 470, translate: "-50% 0", ...pop(v, se - 0.1, st("cierre") - 0.25) }}>📅 en unas semanas</div>
      <Card o={cardO(v, st("c5"), st("cierre"))} top={600} h={640}><Heal v={v} /></Card>
    </>
  );
};

const Cierre: React.FC<{ v: number }> = ({ v }) => {
  const ra = w("cierre", /^raices$/), fr = w("cierre", /^fruta$/), ma = w("cierre", /^manana$/);
  const out = 1 - prog(v, ma - 0.1, 0.3);
  return (
    <>
      <div style={{ ...pill(RED, CREAM, 44), left: 380, top: 640, translate: "-50% 0", ...pop(v, fr - 0.05), opacity: prog(v, fr - 0.1, 0.3) * out }}>🍎 fruta de otro →</div>
      <div style={{ ...pill(GREEN, INK, 44), left: 380, top: 1420, translate: "-50% 0", opacity: prog(v, ra - 0.1, 0.3) * out }}>💪 raíces de uno →</div>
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
      <Img src={staticFile("img/cover.jpg")} style={{ width: 1080, height: 1920, filter: "contrast(1.06) saturate(1.05)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,.75) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <ellipse cx={665} cy={640} rx={125} ry={580} fill="none" stroke={YEL} strokeWidth={10} strokeDasharray="22 12" />
      </svg>
      <div style={{ position: "absolute", left: 120, right: 120, top: 1330, textAlign: "center" }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 1000, fontSize: 100, lineHeight: 1, color: CREAM, letterSpacing: -2, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke" }}>NO ES DE</div>
        <div style={{ display: "inline-block", marginTop: 18, fontFamily: "Nunito", fontWeight: 1000, fontSize: 100, lineHeight: 1, color: INK, background: YEL, borderRadius: 18, padding: "6px 30px 14px", rotate: "-2deg" }}>ESTE ÁRBOL</div>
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
    <Sequence name="voz" from={Math.round(COVER * FPS)}><Audio src={staticFile("voz.wav")} volume={0.62} /></Sequence>
    {SFX.map((s, i) => (
      <Sequence key={`fx${i}`} name={`fx-${s.file}`} from={Math.max(0, Math.round(s.at * FPS))} durationInFrames={Math.ceil(s.d * FPS) + 2}>
        <Audio src={staticFile(s.file)} volume={Math.min(1, s.vol) * 0.28} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
